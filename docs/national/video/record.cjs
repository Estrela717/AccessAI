'use strict';
// Record actual UI events, including signed provider waits. There is one clip
// per narration sentence. The editor adds reading time after each interaction.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {start,wait}=require('../../../tests/browser-tools.cjs');
const {html}=require('./titles.cjs');
const {sections}=require('./plan.json');
const root=path.resolve(__dirname,'../../..');
const out=path.join(root,process.env.ACCESSAI_VIDEO_DIR || 'artifacts/national-video');
const live=process.argv.includes('--live');
const capture=path.join(out,'capture-'+Date.now());
const shots=path.join(root,'docs/national/screens');
fs.mkdirSync(capture,{recursive:true});fs.mkdirSync(shots,{recursive:true});
if(!live)throw Error('Use --live to record the three public questions and one synthetic sign.');
const log={recordedAt:new Date().toISOString(),browser:'',source:'Edge browser screencast with real local HTTP and live model calls. Holds after interactions are added for narration.',clips:[],requests:[],provider:[],ok:false};
async function fetchImpl(url,opts){
  const before=Date.now(),payload=JSON.parse(opts.body);
  const response=await fetch(url,opts);
  log.provider.push({model:payload.model,status:response.status,ms:Date.now()-before});
  return response;
}
(async()=>{
  const {page,base,browser,viewport,close,errors,server}=await start({live,fetchImpl});
  const cdp=await page.createCDPSession();
  let active=null, first=0,counter=0;
  const writeLog=()=>fs.writeFileSync(path.join(capture,'recording.json'),JSON.stringify(log,null,2)+'\n');
  const check=async s=>page.waitForSelector(s,{visible:true,timeout:7500});
  const read=s=>page.$eval(s,el=>el.innerText);
  const photo=async name=>{
    await wait(180);
    await page.evaluate(()=>{const cur=document.getElementById('demo-mouse');if(cur)cur.style.visibility='hidden'});
    await page.screenshot({path:path.join(shots,name+'.png')});
  };
  async function mouse(){
    await page.evaluate(()=>{
      if(document.getElementById('demo-mouse'))return;
      const cur=document.createElement('div');cur.id='demo-mouse';
      cur.style.cssText='position:fixed;z-index:99999;left:0;top:0;width:31px;height:31px;pointer-events:none;display:none;border-radius:50%;background:#1f54ff23;border:2px solid #1b55eccc;box-shadow:0 0 0 2px white';
      document.body.append(cur);
      document.addEventListener('mousemove',e=>{
        const host=document.querySelector('dialog[open] .modal-body')||document.body;
        if(cur.parentNode!==host)host.append(cur);
        cur.style.visibility='visible';cur.style.display='block';cur.style.left=(e.clientX-15)+'px';cur.style.top=(e.clientY-15)+'px';
      });
      document.addEventListener('mousedown',()=>cur.style.background='#2257df85');
      document.addEventListener('mouseup',()=>cur.style.background='#1f54ff23');
    });
  }
  async function focus(sel,match,click=true){
    const h=await page.evaluateHandle(({sel,match})=>{
      const el=[...document.querySelectorAll(sel)].find(e=>(!match||e.innerText.includes(match))&&e.getBoundingClientRect().width>0);
      if(!el)return null;
      el.scrollIntoView({block:'nearest'});return el;
    },{sel,match});
    const el=h.asElement();assert.ok(el,sel+' / '+match);
    await wait(95);
    const b=await el.boundingBox();
    const x=b.x+b.width/2,y=b.y+b.height/2;
    await page.mouse.move(x,y,{steps:11});await wait(150);
    if(click){await page.mouse.down();await wait(115);await page.mouse.up()}
    await h.dispose();await wait(270);
  }
  const click=(s,t='')=>focus(s,t,true);
  const hover=(s,t='')=>focus(s,t,false);
  const esc=async()=>{await page.keyboard.press('Escape');await wait(210);assert.equal(await page.$('dialog[open]'),null)};
  const type=async(s,text)=>{await click(s);for(const char of text){await page.keyboard.sendCharacter(char);await wait(37)}};
  const load=async()=>{
    await page.goto(base,{waitUntil:'domcontentloaded'});await check('.place');
    await wait(460);await mouse();
  };
  const title=async n=>{
    if(!page.url().startsWith('about:'))await page.goto('about:blank');
    await page.setContent(html(n,path.join(shots,'home.png')));await wait(250);
  };
  const captureFrame=async(name)=>{
    const file=String(counter++).padStart(5,'0')+'.jpg';
    const bytes=await page.screenshot({type:'jpeg',quality:94});
    fs.writeFileSync(path.join(capture,file),bytes);
    active.frames.push({file,t:(Date.now()-first)/1000,kind:name});
  };
  cdp.on('Page.screencastFrame',ev=>{
    const t=(Date.now()-first)/1000;
    cdp.send('Page.screencastFrameAck',{sessionId:ev.sessionId}).catch(()=>{});
    if(!active || t<0 || t-(active.frames.at(-1)?.t||0)<.045)return;
    const file=String(counter++).padStart(5,'0')+'.jpg';
    fs.writeFileSync(path.join(capture,file),Buffer.from(ev.data,'base64'));
    active.frames.push({file,t});
  });
  // Measure at the HTTP server because service workers can take ownership
  // of a Puppeteer request without forwarding requestfinished to the page.
  server.prependListener('request',(req,res)=>{
    if(req.method!=='POST')return;
    const started=Date.now();
    res.once('finish',()=>log.requests.push({endpoint:new URL(req.url,base).pathname,status:res.statusCode,ms:Date.now()-started}));
  });
  async function clip(name,index,fn){
    const id=name+'-'+index;
    const plan=sections.find(s=>s.id===name);
    assert.ok(plan?.sentences[index-1],id);
    first=Date.now();active={id,chapter:plan.title,frames:[]};
    await fn();
    await page.evaluate(()=>{const cur=document.getElementById('demo-mouse');if(cur)cur.style.visibility='hidden'});
    await wait(180);await captureFrame('still');
    active.elapsed=(Date.now()-first)/1000;log.clips.push(active);active=null;
    writeLog();
    console.log(id,log.clips.at(-1).elapsed,log.clips.at(-1).frames.length);
  }
  async function send(message,expected){
    const n=await page.$$eval('.answer',list=>list.length);
    await type('.composer textarea',message);await click('.composer .send');
    await page.waitForFunction(n=>document.querySelectorAll('.answer').length>n || !!document.querySelector('.chat-log .error'),{timeout:60000},n);
    const answers=await page.$$eval('.answer',list=>list.map(e=>e.innerText));
    assert.ok(answers.length>n,'Model response missing');
    assert.match(answers.at(-1),expected);
    assert.ok(answers.at(-1).includes('工具核验'));
    await page.evaluate(()=>document.querySelector('.chat-log article:last-child').scrollIntoView({block:'start'}));await wait(230);
  }
  try{
    log.browser=await browser.version();
    await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    await viewport(1536,776,1.25);
    await load();await page.waitForFunction(()=>document.querySelector('.assistant-open')?.innerText.includes('AI'),{timeout:7000});
    await photo('home');
    await page.evaluate(()=>navigator.serviceWorker.ready);
    await title(0);
    await cdp.send('Page.startScreencast',{format:'jpeg',quality:93,maxWidth:1920,maxHeight:970,everyNthFrame:1});
    const still=()=>wait(200);
    for(let i=1;i<=4;i++)await clip('opening',i,i===3?()=>title(2):still);
    await load();
    await clip('preflight',1,async()=>{await hover('.field-pair');await click('.profile-select button:first-child')});
    await clip('preflight',2,async()=>{await hover('.line-sequence');await hover('.place.transfer')});
    await clip('preflight',3,async()=>{await click('.map-toggle button','步骤');await hover('.route-list h3');await photo('itinerary')});
    await clip('preflight',4,async()=>{await click('.map-toggle button','示意图');await hover('.work-note')});
    await clip('evidence',1,async()=>{await click('.work-note');await check('dialog .facility-list');await photo('works')});
    await clip('evidence',2,()=>hover('.facility-list li','B2'));
    await clip('evidence',3,async()=>{await hover('dialog .work-note');await hover('dialog a','工程公告')});
    await clip('evidence',4,async()=>{await hover('.facility-list li','非港铁管理');await wait(500)});
    await clip('agent',1,async()=>{await esc();await click('.assistant-open');await check('.composer textarea');await hover('.assistant-mode .pills')});
    await clip('agent',2,()=>send('从中环到油塘，B2 电梯现在能用吗？',/无法核验/));
    await clip('agent',3,async()=>{await hover('.answer h3');await photo('answer')});
    await clip('agent',4,async()=>{await click('.answer .citation summary','依据');await hover('.citation li','工程公告');await photo('sources')});
    await clip('follow',1,()=>send('终点有没有不必买票就能到的洗手间？',/未检索到闸外/));
    await clip('follow',2,async()=>{await hover('article:last-child .answer h3');await photo('follow')});
    await clip('follow',3,()=>hover('article:last-child .answer p'));
    await clip('follow',4,async()=>{
      await click('article:last-child summary','处理过程');
      await hover('article:last-child details:last-of-type p:last-of-type');await photo('trace');
    });
    await clip('transfer',1,()=>send('如果不方便在北角换乘呢？',/鲗鱼涌/));
    await clip('transfer',2,async()=>{await hover('article:last-child .answer h3');await photo('transfer-answer')});
    await clip('transfer',3,async()=>{
      await click('article:last-child .answer .primary');await check('.skip-transfer');
      assert.match(await read('.visits'),/鲗鱼涌/);await hover('.place.transfer');await photo('alternative');
    });
    await clip('transfer',4,async()=>{
      assert.match(await read('.skip-transfer'),/仍经过北角/);await hover('.skip-transfer');
      await click('.map-toggle button','步骤');await hover('.route-list li','北角');await photo('through');
    });
    await clip('assist',1,async()=>{await click('.map-toggle button','示意图');await click('.actions .primary');await click('.checks label:first-child');await photo('checklist')});
    await clip('assist',2,async()=>{await click('.tabs button','给站员看');await photo('card')});
    await clip('assist',3,async()=>{await esc();await click('.profile-select button','听力');await click('.actions .primary');await click('.tabs button','给站员看');await photo('hearing')});
    await clip('assist',4,async()=>{await esc();await click('.profile-select button','视力');await click('.visits button','中环');await wait(260);await photo('vision-access')});
    await clip('kunming',1,async()=>{await esc();await click('.profile-select button','轮椅');await click('.choose-city')});
    await clip('kunming',2,async()=>{await click('dialog .choices button','昆明');await type('.city-fields label:first-child input','大学城站');await type('.city-fields label:last-child input','昆明南火车站');await click('.checks label','引导')});
    await clip('kunming',3,async()=>{await click('dialog button','生成沟通卡');await hover('dialog .tel');await photo('city')});
    await clip('kunming',4,async()=>{await click('dialog summary');await hover('dialog details .row')});
    await clip('walk',1,async()=>{await esc();await click('nav button','街区演练');assert.match(await read('.summary'),/560/);await photo('walk')});
    await clip('walk',2,async()=>{await hover('.field-pair');await hover('.walk-width')});
    await clip('walk',3,async()=>{await click('.detail-link');await hover('dialog .facts');await photo('compare')});
    await clip('walk',4,async()=>{await esc();await hover('.edge-pin','E4');await hover('.walking .summary')});
    await clip('vision',1,async()=>{await click('.walking .obstacle-head button');await hover('dialog .file-upload')});
    await clip('vision',2,async()=>{
      await click('.sign-reader button','演练样图');await click('.consent input');
      await click('.sign-reader button','识别告示');await check('.image-preview');
      await page.waitForSelector('.recognition,.sign-reader .error',{timeout:60000});
      assert.match(await read('.recognition'),/电梯.*停用/s);
    });
    await clip('vision',3,async()=>{await hover('.recognition');await photo('vision');assert.match(await read('.summary'),/560/)});
    await clip('vision',4,async()=>{
      await hover('.sign-reader select');
      await page.select('.sign-reader select','lift-E4');await wait(300);await click('.consent input');
      await click('dialog button','应用到街区演练');assert.match(await read('.summary'),/890/);
    });
    await clip('detour',1,async()=>{await hover('.edge-pin','坡道');await hover('.summary');await photo('detour')});
    await clip('detour',2,async()=>{await click('.walking .pills button','坡道');assert.match(await read('.summary'),/没有已知/);await photo('noroute')});
    await clip('detour',3,async()=>{await click('.detail-link');await hover('dialog .facts')});
    await clip('detour',4,async()=>{await esc();await click('.walking .pills button','坡道');await click('.actions .primary');await click('dialog button','已走完');await hover('dialog .detail-link');await photo('practice')});
    await clip('access',1,async()=>{await esc();await click('nav button','行程预检');await click('.save')});
    await clip('access',2,async()=>{
      await page.setOfflineMode(true);await page.reload({waitUntil:'domcontentloaded'});await check('.visits');await mouse();
      await click('nav button','街区演练');await click('.walking .pills button','E4');assert.match(await read('.summary'),/890/);
    });
    await clip('access',3,async()=>{await click('.assistant-open');await hover('.assistant-mode');await photo('offline')});
    await clip('access',4,async()=>{await esc();await click('.display-btn');await click('dialog label','放大');await click('dialog label','高对比');await click('dialog label','减少动态');await esc();await photo('display')});
    await page.setOfflineMode(false);
    await title(4);
    for(let i=1;i<=4;i++)await clip('engineering',i,i>2?()=>title(i+3):still);
    await title(8);
    for(let i=1;i<=3;i++)await clip('ending',i,still);
    assert.deepEqual(log.clips.map(c=>c.id),sections.flatMap(s=>s.sentences.map((_,i)=>s.id+'-'+(i+1))));
    assert.deepEqual(log.requests.map(r=>r.endpoint),['/api/journey','/api/journey','/api/journey','/api/sign']);
    assert.ok(log.requests.every(r=>r.status===200));
    assert.ok(log.provider.every(r=>r.status===200));assert.equal(log.provider.length,7);
    assert.equal(errors.length,0,errors.join(' '));
    log.ok=true;
  }catch(err){console.log('Stopped at',active?.id,errors.slice(0,2));await page.screenshot({path:path.join(capture,'record-error.png')});throw err}
  finally{
    active=null;
    await cdp.send('Page.stopScreencast').catch(()=>{});
    writeLog();
    if(log.ok)fs.writeFileSync(path.join(out,'capture.txt'),path.basename(capture));
    await close();
  }
  console.log('Validated',log.clips.length,'clips with',counter,'captured frames',log.requests);
})().catch(e=>{console.error(e.message,e.stack?.split('\n').slice(1,4));process.exitCode=1});
