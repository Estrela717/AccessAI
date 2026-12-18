'use strict';
// Deterministic browser checks. The main run deliberately uses no API key.
const {start,wait}=require('./browser-tools.cjs');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const axe=require('axe-core');
const hasArg=name=>process.argv.includes(name);
(async()=>{
  const checks=[],violations=[],screens=[];
  const {page,base,out,errors,shot,viewport,close,browser}=await start();
  const note=message=>{checks.push(message);console.log('ok',message)};
  const check=async selector=>page.waitForSelector(selector,{visible:true,timeout:4000});
  const press=async selector=>{await check(selector);await page.click(selector);await wait(120)};
  const hit=async (selector,text)=>{
    const found=await page.evaluate((s,t)=>{
      const targets=[...document.querySelectorAll(s)];
      const el=targets.find(b=>b.innerText.includes(t));if(!el)return false;
      el.scrollIntoView({block:'center'});el.click();return true;
    },selector,text);
    assert.ok(found,text+' not found '+selector);await wait(140);
  };
  const esc=async()=>{await page.keyboard.press('Escape');await wait(120);assert.equal(await page.$('dialog[open]'),null)};
  const read=async s=>page.$eval(s,e=>e.innerText);
  const audit=async name=>{
    await wait(150);
    if(!await page.evaluate(()=>!!window.axe))await page.evaluate(axe.source);
    const result=await page.evaluate(async()=>{
      const report=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
      return {hits:report.violations.map(r=>({id:r.id,impact:r.impact,count:r.nodes.length,
        examples:r.nodes.slice(0,4).map(n=>[n.target.join(', '),n.failureSummary?.slice(0,200)])})),
        passed:report.passes.length,manualReview:report.incomplete.map(i=>i.id)};
    });
    if(result.hits.length)violations.push({name,items:result.hits});
    screens.push({name,passRules:result.passed,needsReview:result.manualReview});
  };
  const noOverflow=async label=>{
    const result=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,
      ...[...document.querySelectorAll('.panel-scroll,.modal-pad,.chat-log,.topbar')].filter(x=>x.scrollWidth>x.clientWidth+3).map(x=>x.className)]);
    assert.ok(result[0]<=result[1]+2 && result.length===2,label+JSON.stringify(result));
  };
  try{
    await viewport();
    await page.goto(base);await check('.place');await wait(300);
    assert.equal(await page.$$eval('.visits li',els=>els.length),3);
    assert.match(await read('.work-note'),/B2/);
    assert.match(await read('.assistant-open'),/出行助手/);
    await shot('offline');await audit('行程预检');
    await page.keyboard.press('Tab');await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'controls');note('键盘跳至行程');
    await press('.other-transfer');assert.match(await read('.transfer-plan'),/仍经过北角/);
    assert.match(await read('.transfer-plan'),/鲗鱼涌/);await audit('比较备选换乘站');await shot('transfer');
    await press('.transfer-plan .primary');assert.match(await read('.visits'),/鲗鱼涌/);
    assert.match(await read('.skip-transfer'),/不在北角换乘/);
    await press('.actions .primary');await hit('dialog button','给站员看');
    assert.match(await read('.show-card'),/不方便在北角/);await esc();
    await press('[aria-label="分享行程"]');
    const retained=await page.$eval('dialog textarea',el=>el.value);assert.match(retained,/noTransfer=NOP/);await esc();
    await page.goto(retained);await page.reload();await check('.skip-transfer');
    assert.match(await read('.visits'),/鲗鱼涌/);
    await viewport(320,720);await noOverflow('transfer-mobile');
    await press('.skip-transfer');await noOverflow('transfer-dialog');
    await hit('dialog button','解除换乘限制');assert.match(await read('.visits'),/北角/);await viewport();
    await page.goto(base);await check('.work-note');
    note('换乘备选、经停提示、求助卡、分享恢复与解除限制');
    await press('.assistant-open');await press('.review-button');await check('.review-examples');
    assert.match(await read('.example-result'),/YAT-WORK/);await hit('.review-examples button','错误拦截');
    assert.match(await read('.example-result'),/真实站点与虚构街区/);
    await audit('历史实测');await shot('examples');
    await hit('.review-examples button','告示识别');assert.match(await read('.example-result'),/无法判定/);
    await viewport(320,640);await noOverflow('examples mobile');await hit('.review-examples button','换乘备选');
    await noOverflow('transfer example');await hit('.review-examples button','填入助手');
    assert.match(await page.$eval('.composer textarea',e=>e.value),/北角/);
    assert.equal(await page.$('.answer'),null);await esc();await viewport();
    note('无密钥阅读历史调用、拒答、告示与重试记录，填入示例不自动发送');
    await press('.work-note');
    assert.match(await read('dialog'),/非港铁管理/);
    assert.equal(await page.$$eval('dialog a[href^="tel:"]',a=>a.length),1);
    await hit('dialog .pills button','洗手间');
    assert.match(await read('.facility-list'),/付费区/);
    await audit('站点详情');await shot('station');await esc();
    assert.ok(await page.evaluate(()=>document.activeElement.classList.contains('work-note')),'focus should return');
    note('工程公告、原文、洗手间分区与弹层焦点恢复');
    await press('.choose-city');await hit('dialog .choices button','昆明');
    await page.focus('.city-fields label:first-child input');await page.keyboard.sendCharacter('大学城站');
    await page.focus('.city-fields label:last-child input');await page.keyboard.sendCharacter('昆明南火车站');
    await hit('dialog button','生成沟通卡');assert.match(await read('.show-card'),/大学城站前往昆明南火车站/);
    assert.match(await read('dialog'),/不会代为预约/);await shot('kunming');await audit('昆明协助');await esc();
    assert.ok(await page.evaluate(()=>!JSON.stringify(localStorage).includes('大学城站')));
    note('昆明乘车沟通卡与本机隐私');
    await press('.field-pair button:nth-child(2)');await page.type('input[type=search]','TST');await page.keyboard.press('Enter');await wait(100);
    assert.match(await read('.endpoints'),/尖沙咀/);
    await press('.swap');assert.match(await read('.field-pair button'),/尖沙咀/);
    await press('.profile-select button:nth-child(3)');assert.match(await read('.visits'),/乘客资讯|咨询卡|感应环/);
    await press('.summary .text-btn');await hit('.choices button','少经停');
    await press('.save');await page.reload();await check('.place');await press('nav button:nth-child(3)');
    await press('.recall');assert.match(await read('.summary'),/少经停/);
    note('站码搜索、交换、听力辅助、少经停及刷新后恢复收藏');
    await press('.map-extra button[aria-label="分享行程"]');
    const hash=await page.$eval('dialog textarea',el=>new URL(el.value).hash);
    assert.ok(!hash.includes('message'));await esc();
    await page.goto(base+hash);await wait(220);
    assert.match(await read('.endpoints'),/尖沙咀/);
    await press('.map-toggle button:nth-child(2)');await check('.route-list article');await audit('文字步骤');
    await press('.map-toggle button:first-child');await press('.layers button');
    await press('.layers input');await press('.layers button');await press('[aria-label=放大]');await press('[aria-label=查看全程]');
    note('还原链接、文字步骤、图层、地图缩放');
    await press('.actions .primary');await press('.checks input');
    assert.match(await read('.trip-card'),/1 \//);await hit('.tabs button','给站员看');
    assert.match(await read('.show-card'),/听力/);await audit('求助卡');await esc();
    note('自查清单与面向站员的求助卡');
    await press('nav button:nth-child(2)');
    assert.match(await read('.summary'),/560/);
    await hit('.walking .pills button','E4');assert.match(await read('.summary'),/890/);
    assert.match(await read('.summary'),/330/);await audit('街区绕行');await shot('detour');
    await hit('.walking .pills button','坡道');assert.match(await read('.summary'),/没有已知/);
    await press('.detail-link');assert.match(await read('dialog'),/台阶/);await esc();
    await press('.summary button');await press('.actions .primary');
    await hit('dialog button','已走完');await hit('dialog button','此段受阻');
    assert.match(await read('.field-pair button'),/西路口/);
    note('560 至 890 米、双重封闭无路、分步模拟中途改道');
    await press('.walking .obstacle-head button');
    await page.select('.sign-reader select','hospital-entry');
    assert.ok(await page.$eval('.sign-reader .primary',b=>b.disabled));
    await press('.consent input');await press('.sign-reader .primary');
    assert.match(await read('.walking .pills button[aria-pressed=true]:last-child'),/受阻|施工/);
    note('未配置时手动指定并确认受阻');
    await press('.assistant-open');await check('.composer textarea');
    await page.focus('textarea');await page.keyboard.sendCharacter('中环到油塘，B2 电梯现在能用吗？');await press('.composer .send');
    await check('.answer');assert.match(await read('.answer'),/无法核验/);
    await press('.answer .citation summary');assert.match(await read('.citation'),/YAT-WORK/);
    await audit('助手引用');await shot('assistant-local');
    await press('.answer .primary');await check('.visits');note('离线自然语言、原文引用与行程应用');
    await press('.display-btn');await press('dialog input');await press('dialog label:nth-child(2) input');await esc();
    await viewport(390,844);await noOverflow('mobile large');await shot('mobile-large');await audit('手机高对比大字');
    await press('.actions .primary');await noOverflow('mobile large card');await esc();
    await press('.display-btn');await press('dialog input');await press('dialog label:nth-child(2) input');await esc();
    await viewport(320,640);await noOverflow('320');await press('.assistant-open');await noOverflow('320 assistant');await esc();
    await viewport(375,812);await noOverflow('375');await viewport(768,1024);await noOverflow('768');
    await viewport(1024,740);await noOverflow('1024');await viewport(1366,768);await noOverflow('1366');
    await shot('qa-laptop');
    note('320 至 1440 像素布局、大字、对比度与手机助手');
    await page.goto(base);
    await page.waitForFunction(()=>navigator.serviceWorker?.controller,{timeout:7000});
    await page.setOfflineMode(true);
    await page.reload({waitUntil:'domcontentloaded'});
    await check('.work-note');
    assert.match(await read('.assistant-open'),/离线/);
    await press('nav button:nth-child(2)');await hit('.walking .pills button','E4');
    assert.match(await read('.summary'),/890/);
    assert.ok(await page.evaluate(async()=>{
      const keys=(await caches.keys()).filter(k=>k.startsWith('accessai-v5-'));
      if(keys.length!==1)return false;
      const requests=await (await caches.open(keys[0])).keys();
      return requests.length===5 && requests.every(r=>!r.url.includes('api/')&&!r.url.includes('?'));
    }));
    await page.setOfflineMode(false);
    note('断网刷新，缓存只包含五个静态资源，离线仍可绕行');
    await page.goto(base);await check('.assistant-open');await press('.assistant-open');
    for(const [q,label] of [
      ['从中环到尖沙咀','中环 到 尖沙咀'],['终点有没有闸外洗手间？','尖沙咀站'],
      ['起点有电梯吗？','中环站'],['终点有盲道吗？','尖沙咀站']
    ]){
      await page.focus('.composer textarea');await page.keyboard.sendCharacter(q);await press('.composer .send');
      assert.ok((await read('.chat-log article:last-child h3')).includes(label));
      assert.match(await read('.context-line'),/中环 至 尖沙咀/);
    }
    await esc();note('四轮追问保留用户指定行程，起终点不回退到示例');
    // Enable the photo picker in a browser fixture only. Fail if an image
    // escapes before the user explicitly consents and presses Recognize.
    const preload=await page.evaluateOnNewDocument(()=>{
      window.photoTestCalls=0;
      const send=window.fetch;
      window.fetch=async(url,opts)=>{
        if(url==='api/capabilities')return Response.json({configured:true,model:'fixture',vision:'fixture'});
        if(opts?.method==='POST'){window.photoTestCalls++;throw Error('No upload allowed')}
        return send(url,opts);
      };
    });
    await page.goto(base);await check('.visits');
    await press('nav button:nth-child(2)');
    await page.focus('#width');await page.keyboard.press('Home');await page.keyboard.down('Shift');
    await page.keyboard.press('End');await page.keyboard.up('Shift');
    await page.keyboard.type('115');await page.keyboard.press('Enter');await wait(120);
    await hit('.walking .pills button','坡道');await press('.walking .obstacle-head button');
    await hit('.sign-reader button','演练样图');await page.select('.sign-reader select','lift-E4');
    assert.match(await read('.sign-reader'),/115 厘米/);
    await press('.sign-reader select + .consent input');await press('.sign-reader select + .consent + .primary');
    assert.equal(await page.$('dialog[open]'),null);
    assert.equal(await page.$eval('#width',e=>e.value),'115');
    assert.equal(await page.$$eval('.walking .pills button[aria-pressed=true]',a=>a.length),2);
    assert.equal(await page.evaluate(()=>window.photoTestCalls),0);
    await hit('nav button','行程预检');await check('.visits');
    await press('.assistant-open');await check('.composer textarea');
    await page.focus('.composer textarea');await page.keyboard.sendCharacter('如果不方便在北角换乘呢？');await press('.composer .send');
    await check('.try-local');assert.match(await page.$eval('.composer textarea',t=>t.value),/北角/);
    await press('.try-local');await check('.answer');
    assert.match(await read('.answer'),/本地查询/);assert.match(await read('.answer'),/鲗鱼涌/);
    assert.equal(await page.evaluate(()=>window.photoTestCalls),1);
    await press('.answer .primary');await check('.skip-transfer');
    note('模拟模型连接失败，保留问题并切到本地，未重发请求');
    await page.removeScriptToEvaluateOnNewDocument(preload.identifier);
    note('样图手动标记保留 115 厘米与原有封闭，未同意识别时零上传');
    await page.goto(pathToFileURL(path.join(__dirname,'../dist/index.html')).href);
    await check('.visits');await press('nav button:nth-child(2)');assert.match(await read('.summary'),/560/);
    note('直接打开 file 协议可离线使用');
    const result={browser:await browser.version(),axe:axe.version,checks,screens,violations,errors};
    fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify(result,null,2)+'\n');
    if(violations.length)console.log('axe',violations.map(v=>[v.name,v.items.map(i=>i.id+':'+i.count).join(',')]));
    if(errors.length)console.log('errors',errors.slice(0,2));
    assert.equal(errors.length,0);
    if(!hasArg('--report-only'))assert.equal(violations.length,0);
  }catch(e){await shot('qa-failure');throw e}
  finally{await close()}
})();
