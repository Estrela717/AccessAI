'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const c = require('../lib/generated/engine.cjs');
const { base } = require('./guide-cases.cjs');
const pairs = require('./retrieval-pairs.cjs');
const ask = (message,hint) => c.answer({...base,message},hint);
const ids = answer => answer.sources.map(f=>f.id).sort();
test('an exit has to match exactly for the requested facility, including single letters and full-width input',()=>{
  for (const [query,expected] of [
    ['尖沙咀站Ａ出口有直梯吗？',['TST-INDEX']],
    ['尖沙咀站Ａ１出口有直梯吗？',['TST-AJ3']],
    ['金钟站a口有直梯吗？',['ADM-INDEX']],
    ['金钟站A口有升降台吗？',['ADM-AJ5']],
    ['金钟站 E 口有无障碍电梯吗？',['ADM-AJ3']],
    ['油塘站B2出口有没有斜道？',['YAT-INDEX','YAT-WORK']],
    ['油塘站B2出口有闸外洗手间吗？',['YAT-INDEX','YAT-WORK']],
    ['油塘站B2出口有直梯吗？',['YAT-AJ3','YAT-WORK']],
    ['油塘站E4出口有电梯吗？',['YAT-INDEX','YAT-WORK']]
  ]) {
    const result=ask(query);
    assert.equal(result.task,'search_facilities',query);
    assert.deepEqual(ids(result),expected,query);
    assert.equal(result.next,undefined);
  }
  assert.equal(ask('请比较油塘 A1 口和 B2 口的电梯').task,'clarify');
});
test('a sound emitter at the escalator is neither a lift nor a live status update',()=>{
  assert.equal(ask('中环站扶手电梯在哪儿').task,'clarify');
  assert.deepEqual(ids(ask('中環站有扶手電梯發聲提示嗎？')),['CEN-VJ2']);
  assert.deepEqual(ids(ask('油塘站扶梯有声音提示吗？')),['YAT-VJ2','YAT-WORK']);
  assert.equal(ask('北角站有可用的自动扶梯吗？').next,undefined);
});
test('Hong Kong facility names and ticket boundaries keep their meaning in traditional Chinese',()=>{
  for(const [message,expected] of [
    ['我未入閘，尖沙咀站有無障礙洗手間嗎？','TST-MJ4'],
    ['我已經拍卡，油塘站有無障礙衛生間嗎？','YAT-MJ5'],
    ['請問中環站的闊閘機在哪裡？','CEN-MJ1'],
    ['九龍塘站有電動輪椅專用充電插座嗎？','KOT-MJ8'],
    ['欣澳站有斜路嗎？','SUN-AJ2'],
    ['在香港大學站，哪裡有觸覺車站佈置圖？','HKU-VIn1'],
    ['北角站有乘客資訊顯示系統嗎？','NOP-HJ2']
  ])assert.ok(ids(ask(message)).includes(expected),message);
  for(const message of ['油塘站唔使入閘有洗手間嗎？','未拍卡，油塘站外的閘外洗手間開放嗎？']){
    assert.deepEqual(ids(ask(message)),['YAT-INDEX','YAT-WORK'],message);
  }
});
test('an unrelated semantic hint cannot substitute a gate or wrong fare zone for a restroom',()=>{
  const hint={task:'search_facilities',topics:['gate'],profile:'vision',zone:'inside'};
  const a=ask('油塘站，我想在检票前解手，哪里方便？',hint);
  assert.deepEqual(ids(a),['YAT-INDEX','YAT-WORK']);
  assert.match(a.detail,/未检索到闸外/);
  const b=ask('油塘站，刷卡过闸后，家人想解手，能去哪儿？',{...hint,zone:'outside'});
  assert.deepEqual(ids(b),['YAT-MJ5','YAT-WORK']);
  assert.equal(b.next,undefined);
  for(const station of c.stations){
    for(const profile of Object.keys(c.profiles)){
      for(const [q,forbidden] of [['进站前有哪些设施',['MJ5','MJ6','AJ8']],['我已经付费',['MJ4','MJ6','AJ3','AJ4']]]){
        const results=c.retrieve(station.id,q,profile,[],36);
        for(const item of results) assert.ok(!forbidden.includes(item.id.split('-')[1]),item.id);
      }
    }
  }
});
test('the 28 facility phrasings retain the named station and never change a trip',context=>{
  let queries=0,listed=0;
  for (const [target,...messages] of pairs) {
    for (const s of c.stations) for (const q of messages) {
      const phrase=c.nameOf(s.id)+'站，'+q;
      const response=ask(phrase);
      assert.equal(response.task,'search_facilities',phrase);
      assert.equal(response.focus,s.id,phrase);
      assert.equal(response.next,undefined,phrase);
      const available=Object.hasOwn(s.yes,target);
      assert.equal(ids(response).includes(s.id+'-'+target),available,phrase);
      if(available)listed++;
      queries++;
    }
  }
  context.diagnostic(JSON.stringify({facilityQueries:queries,listed}));
});
