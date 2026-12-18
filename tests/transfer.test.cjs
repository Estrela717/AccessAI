'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const c = require('../lib/generated/engine.cjs');
const {lines,stations} = require('../data/transit.json');
const {base} = require('./guide-cases.cjs');
const {validateJourney} = require('../lib/journey.cjs');
const {rail} = base;

// Independent test oracle. The product searches (station, service) states by
// extending train hops. Here each stop occurrence has its own vertex and
// changing platforms is an explicit edge. Compute *all* costs for the banned
// interchange by Floyd–Warshall. Use a different multiplier from the app.
function distances(excluded,prefer) {
  const bound=lines.reduce((n,s)=>n+s.stops.length,0)+1;
  const platformCost=prefer==='transfers'?bound:1;
  const rideCost=prefer==='transfers'?1:bound;
  const platforms=new Map(stations.map(s=>[s.id,[]]));
  const n=bound-1;
  const matrix=Array.from({length:n},()=>new Float64Array(n).fill(Infinity));
  let row=0;
  for(const line of lines)for(const [i,id] of line.stops.entries()){
    matrix[row][row]=0;
    if(i)matrix[row][row-1]=matrix[row-1][row]=rideCost;
    if(id!==excluded)for(const other of platforms.get(id))matrix[row][other]=matrix[other][row]=platformCost;
    platforms.get(id).push(row++);
  }
  for(let k=0;k<n;k++)for(let i=0;i<n;i++){
    if(!Number.isFinite(matrix[i][k]))continue;
    for(let j=0;j<n;j++){
      const via=matrix[i][k]+matrix[k][j];
      if(via<matrix[i][j])matrix[i][j]=via;
    }
  }
  return {
    from:(a,b)=>Math.min(...platforms.get(a).flatMap(i=>platforms.get(b).map(j=>matrix[i][j]))),
    cost:t=>t?t.count*rideCost+t.transfers*platformCost:Infinity
  };
}

test('every single interchange restriction agrees with independent all-pairs costs',context=>{
  let cases=0,none=0,alternatives=0,passThrough=0,ordinary=0;
  for(const prefer of ['transfers','stops']){
    const oracles=new Map();
    const baseline=distances(null,prefer);
    for(const {id:from} of stations)for(const {id:to} of stations){
      const input={...rail,from,to,prefer};
      const t=c.planRail(input);
      assert.equal(baseline.cost(t),baseline.from(from,to),from+'-'+to);
      ordinary++;
      for(const avoidTransfer of t.visits.slice(1,-1)){
        if(!oracles.has(avoidTransfer))oracles.set(avoidTransfer,distances(avoidTransfer,prefer));
        const oracle=oracles.get(avoidTransfer);
        const candidate=c.planRail({...input,avoidTransfer});
        assert.equal(oracle.cost(candidate),oracle.from(from,to),from+'-'+to+' '+avoidTransfer);
        cases++;
        if(!candidate){none++;continue}
        assert.ok(!candidate.visits.includes(avoidTransfer));
        const steps=candidate.segments.flatMap(s=>s.stops.slice(1));
        assert.equal(steps.at(-1),to);
        assert.equal(steps.length,candidate.count);
        if(steps.includes(avoidTransfer))passThrough++;
        alternatives++;
      }
    }
  }
  assert.ok(none>0 && alternatives>0 && passThrough>0);
  context.diagnostic(JSON.stringify({ordinary,cases,none,alternatives,passThrough}));
});
test('a train can pass a skipped interchange, a lost connection never silently restores it',()=>{
  const [change]=c.transferOptions(rail);
  assert.equal(change.id,'NOP');
  assert.equal(change.trip.count,8);
  assert.deepEqual(change.trip.visits,['CEN','QUB','YAT']);
  assert.match(change.change,/仍经过北角/);
  assert.match(c.requestCard(change.rail,change.trip),/不方便在北角换乘/);
  assert.ok(c.validateState({...base,rail:change.rail}));
  const dis=c.transferOptions({...rail,to:'DIS'}).find(v=>v.id==='SUN');
  assert.equal(dis.trip,null);
  assert.match(dis.change,/未找到/);
  assert.ok(!c.validateState({...base,rail:dis.rail}));
  for(const invalid of [dis.rail,{...rail,avoidTransfer:'CEN'},{...rail,avoidTransfer:'NOT_FOUND'},{...rail,avoidTransfer:123}]){
    assert.throws(()=>validateJourney({...base,rail:invalid,message:'换乘'}));
  }
  assert.match(c.transferOptions({...rail,from:'LOW',to:'LMC'})[0].change,/折返/);
});
test('natural-language comparison follows the active trip and limits a second restriction',()=>{
  for(const message of ['如果不方便在北角换乘呢？','改在其他站换乘可以吗','换乘站电梯坏了，怎么办？','北角换乘受阻怎么办']){
    const result=c.answer({...base,message});
    assert.equal(result.task,'compare_transfer',message);
    assert.match(result.detail,/鲗鱼涌/);
    assert.ok(result.sources.some(s=>s.id==='QUB-AJ8'));
    assert.ok(result.sources.some(s=>s.id==='YAT-WORK'));
    assert.equal(result.next.rail.avoidTransfer,'NOP');
    assert.ok(!c.answer({...result.next,message:'不在鲗鱼涌换乘'}).next);
    assert.match(c.answer({...result.next,message:'换乘站有没有电梯？'}).title,/鲗鱼涌/);
  }
  const no=c.answer({...base,rail:{...rail,to:'DIS'},message:'不在欣澳换乘'});
  assert.match(no.title,/未找到备选/);
  assert.equal(no.next,undefined);
  for(const message of ['整站关闭，要避开北角站','不经过北角','别在中环换乘','不在太平山站换乘']){
    const r=c.answer({...base,message});
    assert.ok(r.clarification,message);assert.equal(r.next,undefined);
  }
});
test('unknown suffixes, partial places and unrelated questions cannot reference the demo trip',()=>{
  for(const message of ['太平山站内有电梯吗？','太平山地铁站有电梯吗？','太古站到陌生站内可换乘吗？',
    '请去太古城，怎么走','中环到春熙路怎么换乘','油塘站外的卫生间呢','尖沙咀站的天气怎么样？']){
    const r=c.answer({...base,message},{task:'search_facilities',topics:['lift']});
    assert.equal(r.task,'clarify',message);assert.deepEqual(r.sources,[]);
  }
  for(const {id} of stations){
    const message=c.nameOf(id)+'站内有电梯吗？';
    const r=c.answer({...base,message});
    assert.equal(r.focus,id,message);
  }
});
test('a toilet at the origin is not evidence for the destination',()=>{
  const a=c.answer({...base,message:'从尖沙咀到油塘，终点闸外有洗手间吗？'});
  assert.match(a.detail,/油塘站，公开清单未检索到闸外/);
  assert.deepEqual(a.sources.map(s=>s.id).sort(),['MTR-LINES','YAT-INDEX','YAT-WORK']);
  const b=c.answer({...base,message:'从油塘到尖沙咀，终点闸外有洗手间吗？'});
  assert.match(b.detail,/尖沙咀站，清单列有无障碍洗手间（闸外）/);
  assert.ok(b.sources.some(x=>x.id==='YAT-WORK'));
  assert.ok(b.sources.some(x=>x.id==='TST-MJ4'));
  const d=c.answer({...base,message:'从中环到油塘，有台阶吗？'});
  assert.match(d.detail,/无法确认全程无台阶/);
});
