'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const c=require('../lib/generated/engine.cjs');
const {base,evaluate}=require('./guide-cases.cjs');
const {transferCases,spokenCases}=require('./study-cases.cjs');

for(const entry of [...transferCases,...spokenCases])test('retrieval regression '+entry[0],()=>{
  const result=c.answer({...base,...entry[5],message:entry[1]});
  assert.ok(evaluate(entry,result).pass,JSON.stringify(result));
});
test('category scores may never fabricate an unlisted station facility',()=>{
  for(const station of c.stations){
    assert.equal(c.catalogSearch(c.nameOf(station.id)+'站有哪些设施').topic,undefined);
    for(const [query,allowed] of [['我的电池电量不够','MJ8'],['我想看文字通知','HJ2'],['检票口外有洗手间吗','MJ4'],['过闸后有没有厕所','MJ5']]){
      const sources=c.retrieve(station.id,query,'wheelchair');
      for(const fact of sources.filter(s=>!s.id.endsWith('-WORK'))){
        const key=fact.id.split('-')[1];
        assert.ok(Object.hasOwn(station.yes,key),fact.id);
        if(allowed!=='HJ2')assert.equal(key,allowed);
        else assert.ok(c.topics.display.includes(key));
      }
      if(Object.hasOwn(station.yes,allowed))assert.ok(sources.some(s=>s.id===station.id+'-'+allowed),station.id+' '+allowed);
    }
  }
});
test('explicit needs override conflicting model topics without weakening geographic or fare limits',()=>{
  const hint={task:'search_facilities',topics:['vision'],zone:'inside',profile:'vision'};
  const display=c.answer({...base,message:'北角站，想看电子屏幕'},hint);
  assert.ok(display.sources.some(s=>s.id==='NOP-HJ2'));
  assert.ok(display.sources.every(s=>!s.id.includes('VJ')));
  const free=c.answer({...base,message:'油塘闸外有厕所吗？'},hint);
  assert.deepEqual(free.sources.map(s=>s.id),['YAT-WORK','YAT-INDEX']);
  assert.match(free.retrieval,/油塘 · 闸外/);
  for(const message of ['我附近哪里有直梯','昆明怎么去油塘站','离我最近的站有洗手间吗？']){
    const result=c.answer({...base,message},hint);
    assert.equal(result.task,'clarify',message);assert.equal(result.sources.length,0);
  }
});
test('model can supply synonyms that did not match an authored pattern or an index term',()=>{
  const message='在香港大学站，可以通过指尖来辨认整体方位吗？';
  const local=c.answer({...base,message});
  assert.doesNotMatch(local.retrieval,/模型提取/);
  const result=c.answer({...base,message},{task:'search_facilities',topics:['vision']});
  assert.match(result.retrieval,/模型提取/);
  assert.ok(result.sources.some(s=>s.id==='HKU-VIn1'));
  assert.equal(result.next,undefined);
});
