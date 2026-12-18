'use strict';
// Keep untrusted/provider internals out of public builds. Project only a few
// reviewed fields from the published fixed tests, never browser chat history.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const dir = path.join(__dirname,'../docs/national/evidence');
const read = file => JSON.parse(fs.readFileSync(path.join(dir,file+'.json'),'utf8'));
const final = read('final-live');
const retry = read('study-t01-retry');
const file = path.join(__dirname,'../data/public-examples.json');
const dateCN = report => new Date(Date.parse(report.started)+8*3600_000).toISOString().slice(0,10);
function item(label,id,report=final){
  const t=report.text.find(row=>row.id===id);
  assert.ok(report.kind==='live' && t && t.pass && !t.error);
  const {message,title,detail,firstTool,task,sourceIds,ms}=t;
  return {id,label,date:dateCN(report),model:report.model,message,title,detail,firstTool,task,sourceIds,ms,
    reviewed:t.trace.some(s=>s.tool==='rerank'&&s.status==='ok'),
    corrected:t.trace.some(s=>s.tool==='guard'&&s.status==='adjusted')};
}
const examples = {
  text:[item('电梯公告','R01'),item('闸外设施','F11'),item('换乘备选','T01',retry),item('错误拦截','G03')],
  images:final.images.filter(s=>['elevator','unknown'].includes(s.id)).map(s=>{
    assert.ok(s.synthetic&&s.pass);
    const {id,title,caption,facility,status,quote,ms}=s;
    return {id,date:dateCN(final),model:final.visionModel,title,caption,facility,status,quote,ms};
  })
};
assert.equal(examples.images.length,2);
const data=JSON.stringify(examples,null,2)+'\n';
if(process.argv.includes('--check')){
  assert.equal(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'),data);
}else{
  fs.writeFileSync(file,data);
}
