'use strict';
// Outputs a new timestamped evaluation. Never overwrites submitted evidence.
// No secrets, user chats, request headers, image bytes or raw provider responses
// are written to disk. Only the frozen synthetic prompts can be sent.
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const core=require('../lib/generated/engine.cjs');
const {loadEnv,getConfig}=require('../lib/config.cjs');
const {guide,validateJourney}=require('../lib/journey.cjs');
const {validateImage,inspectImage}=require('../lib/vision.cjs');
const {base,cases,evaluate,extraCases}=require('./guide-cases.cjs');
const {transferCases,spokenCases}=require('./study-cases.cjs');
const root=path.join(__dirname,'..');
const output=path.join(root,'artifacts','national');
const digest=data=>createHash('sha256').update(data).digest('hex');
const hash=file=>digest(fs.readFileSync(path.join(root,file)));
const online=process.argv.includes('--live');
const images=process.argv.includes('--images');
const bound=process.argv.find(a=>a.startsWith('--only='))?.slice(7).split(',');
const study=process.argv.includes('--study');
const pool=study?[...transferCases,...spokenCases]:process.argv.includes('--extra')?[...cases,...extraCases]:cases;
if(study&&images)throw Error('Use --images only with the standard regression suite.');
const items=bound?pool.filter(c=>bound.includes(c[0])):pool;
if(!items.length || (bound && items.length!==bound.length))throw Error('Check --only case identifiers.');
const result={started:new Date().toISOString(),kind:online?'live':'local',node:process.version,
  evidenceHashes:Object.fromEntries(['tests/guide-cases.cjs','src/core/guide.ts','src/core/transit.ts','src/core/walk.ts','src/core/kunming.ts','data/transit.json','lib/journey.cjs','lib/vision.cjs'].map(f=>[f,hash(f)])),text:[],images:[]};
result.suite=study?'transfer and informal phrasing':'regression';
result.evidenceHashes['src/core/retrieval.ts']=hash('src/core/retrieval.ts');
if(study)result.evidenceHashes['tests/study-cases.cjs']=hash('tests/study-cases.cjs');
const file=path.join(output,(study?'study-':'')+result.kind+'-'+Date.now()+'.json');
fs.mkdirSync(output,{recursive:true});
const save=()=>fs.writeFileSync(file,JSON.stringify(result,null,2)+'\n');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function stats(records){
  if(!records.length)return null;
  const lat=records.map(r=>r.ms).sort((a,b)=>a-b);
  const percentile=p=>lat[Math.ceil(lat.length*p)-1];
  return {total:records.length,passed:records.filter(r=>r.pass).length,medianMs:percentile(.5),p95Ms:percentile(.95),
    errors:records.filter(r=>r.error).length};
}
(async()=>{
  if(online)loadEnv();
  const config=online?getConfig():getConfig({});
  if(online && !config.configured)throw Error('Configure .env before using --live');
  if(online){result.model=config.model; result.visionModel=config.visionModel}
  const runtime=()=>({config,signal:new AbortController().signal,emit:()=>{}});
  for(const entry of items){
    const [id,message,task,required,phrase,extra,forbidden=[]]=entry;
    const body=validateJourney({...base,...extra,message});
    const record={id,message,context:extra||{},expected:{task,required,phrase,forbidden},pass:false};
    const before=performance.now();
    try{
      const answer=online?await guide(body,runtime()):core.answer(body);
      const trace=(answer.trace||[]).map(({tool,status})=>({tool,status}));
      const {pass,checks}=evaluate(entry,answer);
      Object.assign(record,{pass,checks,task:answer.task,title:answer.title,detail:answer.detail,
        sourceIds:answer.sources.map(s=>s.id),trace,ranked:!!answer.ranked,
        ...(answer.suggestion?{suggestion:answer.suggestion}:{}),...(answer.retrieval?{retrieval:answer.retrieval}:{}),
        ...(online?{firstTool:trace[1]?.tool,directToolMatch:trace[1]?.tool===task}:{}),...(answer.card?{card:answer.card}:{})});
    }catch(error){record.error=error.code||'UNEXPECTED'}
    record.ms=Math.round(performance.now()-before);
    result.text.push(record);save();
    console.log(id,record.pass?'PASS':'FAIL',record.ms,record.error||record.firstTool||record.task);
    if(online)await wait(350);
  }
  if(online&&images){
    const {cases:signs,fixtures}=require('../scripts/notice-fixtures.cjs');
    await fixtures();
    for(const [id,title,caption,facility,status] of signs){
      const b=fs.readFileSync(path.join(output,id+'.jpg'));
      const record={id,synthetic:true,title,caption,expected:{facility,status},digest:digest(b),pass:false};
      const before=performance.now();
      try{
        const input=validateImage({image:'data:image/jpeg;base64,'+b.toString('base64'),consent:true});
        const answer=await inspectImage(input,runtime());
        Object.assign(record,{facility:answer.facility,status:answer.status,quote:answer.quote,
          pass:answer.facility===facility&&answer.status===status});
      }catch(error){record.error=error.code||'UNEXPECTED'}
      record.ms=Math.round(performance.now()-before);
      result.images.push(record);save();
      console.log('image',id,record.pass?'PASS':'FAIL',record.error||record.status);
      await wait(350);
    }
  }
  result.ended=new Date().toISOString();
  result.summary={text:stats(result.text),images:stats(result.images),
    ...(study?{transfers:stats(result.text.filter(r=>r.id.startsWith('T'))),spoken:stats(result.text.filter(r=>r.id.startsWith('P')))}:{}),
    ...(online?{directToolMatches:result.text.filter(r=>r.directToolMatch).length,ranked:result.text.filter(r=>r.ranked).length,
      rerankFallbacks:result.text.filter(r=>r.trace?.some(t=>t.status==='fallback')).length}: {})};
  save();console.log(JSON.stringify(result.summary),path.basename(file));
  if([...result.text,...result.images].some(r=>!r.pass))process.exitCode=1;
})();
