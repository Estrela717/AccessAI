'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const core=require('../lib/generated/engine.cjs');
const {cases,extraCases,base,evaluate}=require('./guide-cases.cjs');
const {validateJourney,guide}=require('../lib/journey.cjs');
const {inspectImage,validateImage}=require('../lib/vision.cjs');
const {validateRequest,executeTool}=require('../lib/assistant.cjs');
const {createServer}=require('../server.cjs');
const request=(message,more)=>({...base,message,...more});
const config={configured:true,model:'mock',visionModel:'mock-vision',endpoint:'http://127.0.0.1/provider',timeoutMs:2000,apiKey:'test-private'};
const choice=m=>new Response(JSON.stringify({choices:[{message:m}]}),{status:200});
const call=(name,args={profile:'keep',topics:[]})=>({id:'tool1',type:'function',function:{name,arguments:JSON.stringify(args)}});
const context=provider=>({config,signal:new AbortController().signal,emit:()=>{},fetchImpl:provider});

for(const c of [...cases,...extraCases])test('offline national '+c[0]+' '+c[1],()=>{
  const result=core.answer(validateJourney(request(c[1],c[5])));
  assert.equal(evaluate(c,result).pass,true,JSON.stringify(result));
});
test('fare-boundary constraints take priority over a conflicting model parameter',()=>{
  for(const m of ['不用进闸','无需购票','未付费','进闸前','不必买票','没刷卡','还没有进站','未过闸']){
    const s=core.retrieve('YAT',m+'的厕所','wheelchair',[],4,'inside');
    assert.ok(!s.some(r=>r.id==='YAT-MJ5'),m);
    assert.equal(core.retrieve('TST',m+'的厕所','wheelchair',[],4,'inside')[0]?.id,'TST-MJ4');
  }
  assert.equal(core.zoneOf('已过闸的洗手间','outside'),'inside');
  assert.equal(core.zoneOf('闸内和闸外都可以'),'any');
});
test('Kunming and Hong Kong remain separate, date not invented',()=>{
  const res=core.answer(request('昆明，从大学城站到昆明南火车站，怎么申请轮椅？'));
  assert.equal(res.kunming.from,'大学城站');
  assert.equal(res.kunming.to,'昆明南火车站');
  assert.equal(res.kunming.time,'');
  assert.ok(res.sources.every(s=>s.id.startsWith('KM-')));
  assert.equal(res.next,undefined);
  assert.ok(core.answer(request('从昆明到香港有无障碍地铁吗？')).clarification);
  assert.ok(!core.assistanceText(res.kunming).includes('已预约'));
});
test('no unsupported route from the user’s campus or foreign stations',()=>{
  for(const m of ['北京大学有电梯吗','我要查云南大学站','罗湖东站电梯','从北角站到西九龙站','深圳罗湖站','从广州出发到中环站']){
    const value=core.answer(request(m));
    assert.deepEqual(value.sources,[],m);
    assert.equal(value.next,undefined,m);
  }
});
test('unlisted gate and non-station locations are not replaced by the first hit',()=>{
  assert.equal(core.retrieve('CEN','F9 口电梯','wheelchair').length,0);
  assert.equal(core.retrieve('CEN','闸外洗手间','wheelchair').length,0);
  assert.ok(core.retrieve('YAT','A1 口电梯','wheelchair').some(r=>r.id==='YAT-AJ4'));
  assert.equal(core.retrieve('XXX','洗手间','wheelchair').length,0);
});
test('malformed or additional client controls are rejected',()=>{
  for(const override of [{focus:'fake'}, {history:['secret']},{mode:'reference'}, {message:'a'.repeat(501)},
    {endpoint:'https://example.com'},{view:'demo'}, {rail:{...base.rail,from:'XYZ'}},
    {walk:{...base.walk,width:10}},{walk:{...base.walk,closed:['unknown-link']}},
    {walk:{...base.walk,closed:['east-ramp','east-ramp']}},{rail:{...base.rail,profile:'constructor'}}]){
    assert.throws(()=>validateJourney(request('a',override)),/条件|控制/);
  }
});
test('ranked citations are allowlisted, warnings are pinned and invented prose is discarded',async()=>{
  const run=async secondary=>{
    let round=0;
    const ctx=context(async(_,opts)=>{
      assert.equal(opts.redirect,'error');
      const body=JSON.parse(opts.body);
      if(!round++){assert.equal(body.tools.length,5);return choice({content:'编造的实时状态',tool_calls:[call('search_facilities',{topics:['lift'],profile:'keep'})]})}
      assert.equal(body.messages.at(-2).role,'tool');
      return choice({content:JSON.stringify(secondary)});
    });
    return guide(validateJourney(request('油塘站有电梯吗？')),ctx);
  };
  const ok=await run({references:['YAT-AJ4'],ask:'exit'});
  assert.equal(ok.sources[0].id,'YAT-WORK');
  assert.equal(ok.ranked,true);
  assert.match(ok.suggestion,/工程|公告/);
  assert.doesNotMatch(JSON.stringify(ok),/编造的实时状态/);
  for(const obj of [{references:['FAKE'],ask:'exit'}, {references:['YAT-AJ4'],ask:'exit',extra:'恶意链接'},
    {references:['YAT-AJ4','YAT-AJ4'],ask:'exit'},{references:[],ask:'exit'},{references:['YAT-AJ4'],ask:'__proto__'}]){
    const r=await run(obj);assert.equal(r.ranked,undefined);assert.ok(r.trace.some(t=>t.status==='fallback'));
    assert.doesNotMatch(JSON.stringify(r),/FAKE|恶意链接/);
  }
});
test('provider cannot add parameters or choose unregistered tools',async()=>{
  for(const fn of [call('constructor'),call('search_facilities',{topics:['lift'],profile:'keep',forceStation:'HOK'}),call('check_journey',{topics:['fake'],profile:'keep'})])
    await assert.rejects(guide(request('中环'),context(async()=>choice({tool_calls:[fn]}))),{code:'UNVERIFIED_OUTPUT'});
});
test('provider errors and oversize upstream messages do not reach the browser',async()=>{
  for(const response of [new Response('unsafe-provider-message',{status:403}),new Response('x'.repeat(72000)),new Response('invalid JSON')]){
    await assert.rejects(guide(request('中环'),context(async()=>response)),e=>!e.message.includes('unsafe-provider-message')&&e.status===502);
  }
});
test('legacy assistant cannot swap station names',()=>{
  const r=validateRequest({mode:'live',message:'我想查北京南站的电梯',context:{}});
  assert.equal(executeTool('search_station_knowledge',{query:'中环站电梯'},r).sources.length,0);
});
test('recognition needs explicit consent and a bounded JPEG, never a URL',()=>{
  for(const obj of [{image:'https://example.org/file',consent:true},{image:'data:image/jpeg;base64,aA==',consent:true},
    {image:'file://test',consent:true},{image:'a'.repeat(1250001),consent:true},{image:'data:image/jpeg;base64,',consent:false}])
    assert.throws(()=>validateImage(obj),{code:'INVALID_IMAGE'});
});
test('a visual hint cannot create routes or invoke any tool, and ambiguous notices stay uncertain',async()=>{
  for(const [quote,status,want] of [['维修期间暂停使用','closed','closed'],['欢迎光临','closed','uncertain'],
    ['没有停用','closed','uncertain'],['已恢复运行','open_notice','open_notice'],['停用后已恢复','closed','uncertain']]){
    const r=await inspectImage({image:'test-fixture'},context(async(_,opts)=>{
      const body=JSON.parse(opts.body);assert.equal(body.model,'mock-vision');assert.ok(!body.tools);
      return choice({content:JSON.stringify({facility:'lift',status,quote})});
    }));
    assert.equal(r.status,want);assert.equal(r.next,undefined);
  }
  await assert.rejects(inspectImage({image:'test'},context(async()=>choice({content:'{"quote":"https://foreign.example","status":"closed","facility":"lift"}'}))),{code:'UNVERIFIED_OUTPUT'});
});
test('same origin and redaction are enforced across both new APIs',async t=>{
  const server=createServer({config,fetchImpl:async()=>choice({tool_calls:[call('compare_detour')]})});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  t.after(()=>{server.closeAllConnections();server.close()});
  const url='http://127.0.0.1:'+server.address().port;
  const body=JSON.stringify(request('E4 停运后去商场'));
  for(const p of ['sign','journey']){
    const res=await fetch(url+'/api/'+p,{method:'POST',body,headers:{Origin:'https://example.com','Content-Type':'application/json'}});
    assert.equal(res.status,403);
  }
  const post=await fetch(url+'/api/journey',{method:'POST',body,headers:{'Content-Type':'application/json'}});
  assert.equal(post.status,200);
  const sse=await post.text();assert.match(sse,/event: stage/);assert.match(sse,/event: result/);assert.match(sse,/890 米/);assert.doesNotMatch(sse,/test-private/);
  const cap=await (await fetch(url+'/api/capabilities')).json();
  assert.deepEqual(Object.keys(cap).sort(),['configured','model','vision']);
});
