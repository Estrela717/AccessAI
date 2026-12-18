const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const core = require('../lib/generated/engine.cjs');
const data = require('../data/transit.json');
const rail = (from, to, prefer='transfers') => ({ from, to, profile:'wheelchair', prefer });

test('attributed CSV snapshots match hashes, schema, station IDs and generated index', () => {
  for (const [file,hash] of Object.entries(data.hashes)) {
    const raw = fs.readFileSync(path.resolve(__dirname,'../data/mtr',file));
    assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),hash);
  }
  assert.deepEqual(core.stations, data.stations);
  assert.equal(core.byId.size,95);
  assert.equal(new Set(core.stations.map(s=>s.number)).size,95);
  assert.deepEqual(Object.keys(data.labels).sort(),Object.keys(core.labels).sort());
  assert.deepEqual(Object.values(core.groups).flat().sort(),Object.keys(core.labels).sort());
  assert.deepEqual(Object.keys(core.lines).sort(),[...new Set(data.lines.map(l=>l.name))].sort());
  assert.equal(core.byId.get('HOK').number,'39');
  assert.ok(!core.byId.has('AIR'));
});

test('all 9,025 station pairs in both preferences have continuous, published links and correct costs', () => {
  const seen = new Set();
  for (const a of core.stations) for (const b of core.stations) {
    const t = core.planRail(rail(a.id,b.id));
    const few = core.planRail(rail(a.id,b.id,'stops'));
    assert.ok(t && few && t.transfers<=few.transfers && t.count>=few.count);
    assert.equal(t.count===0,a.id===b.id);
    for (const trip of [t,few]) {
      let current=a.id, count=0;
      for (const leg of trip.segments) {
        assert.equal(leg.stops[0],current);
        assert.ok(leg.stops.length>1);
        const key = leg.line+leg.direction+leg.stops.join();
        if (!seen.has(key)) {
          assert.ok(data.lines.some(l=>{
            if (l.name!==leg.line) return false;
            const seq = l.stops.at(-1)===leg.direction ? l.stops : [...l.stops].reverse();
            const k = seq.indexOf(current);
            return seq.at(-1)===leg.direction && k>=0 && leg.stops.every((s,i)=>s===seq[k+i]);
          }),key);
          seen.add(key);
        }
        current=leg.stops.at(-1);
        count+=leg.stops.length-1;
      }
      assert.equal(current,b.id);
      assert.equal(count,trip.count);
      assert.equal(trip.visits.length,trip.transfers+(count?2:1));
    }
  }
});
test('branches, aliases, multilingual lookup, same station and invalid inputs', () => {
  assert.deepEqual(core.matches('從香港大學到九龍塘'),['HKU','KOT']);
  assert.deepEqual(core.matches('Central 到 油塘站'),['CEN','YAT']);
  assert.deepEqual(core.matches('旺角东→尖沙咀'),['MKK','TST']);
  assert.deepEqual(core.matches('TST to HKU'),['TST','HKU']);
  assert.deepEqual(core.planRail(rail('LOW','LMC')).visits,['LOW','SHS','LMC']);
  assert.deepEqual(core.planRail(rail('POA','LHP')).visits,['POA','TKO','LHP']);
  assert.equal(core.planRail(rail('AIR','ADM')),null);
  assert.equal(core.planRail(rail('TST','TST')).count,0);
});
test('works notices stay bounded to the affected lift, not a blanket closure', () => {
  assert.equal(core.facility(core.byId.get('YAT'),'AJ3').warning,true);
  assert.equal(core.facility(core.byId.get('YAT'),'AJ4').warning,false);
  assert.equal(core.facility(core.byId.get('YAT'),'MJ4'),null);
  assert.deepEqual(core.planRail(rail('NOP','TIK')).notices,[]);
  const target=rail('CEN','YAT');
  assert.match(core.requestCard(target,core.planRail(target)),/B2/);
  assert.equal(core.planRail(target).notices.length,1);
  assert.match(core.requestCard({...target,profile:'hearing'},core.planRail(target)),/文字/);
});

test('street plan compares detours without silently dropping any constraints', () => {
  const normal = core.planWalk(core.defaultWalk);
  assert.equal(normal.distance,560);
  const reroute=core.alternatives(core.defaultWalk).find(d=>d.edge.id==='lift-E4');
  assert.equal(reroute.delta,330);
  assert.equal(reroute.trip.distance,890);
  const blocked = core.planWalk({...reroute.changed,avoidRamp:true});
  assert.equal(blocked.possible,false);
  assert.equal(blocked.steps.length,0);
  assert.ok(blocked.frontier.includes('lift-E4'));
  assert.equal(core.planWalk({...core.defaultWalk,width:120}).distance,890);
  assert.equal(core.planWalk({...core.defaultWalk,width:90,closed:['lift-E4']}).distance,610);
  assert.equal(core.planWalk({...core.defaultWalk,destination:'hospital',closed:['hospital-entry']}).possible,false);
  assert.throws(()=>core.planWalk({...core.defaultWalk,width:0}));
});

test('every street plan obeys hard exclusions and has the shortest feasible length against Floyd–Warshall',context=>{
  let streetCases=0;
  for(const width of [60,80,90,91,100,110,111,120,140,141,180,200]) {
    for(const closed of [[],['lift-E4'],['hospital-entry'],['lift-E4','east-ramp']]) {
      for(const avoidRamp of [false,true]){
        const ids=core.nodes.map(n=>n.id);
        const ok=core.edges.filter(e=>e.known && e.width>=width && e.kind!=='stairs' &&
          !(avoidRamp && e.kind==='ramp') && !closed.includes(e.id));
        const d=ids.map(a=>ids.map(b=>a===b?0:Infinity));
        for (const edge of ok) {
          const x=ids.indexOf(edge.from),y=ids.indexOf(edge.to);
          d[x][y]=d[y][x]=edge.distance;
        }
        for(let k=0;k<ids.length;k++) for(let i=0;i<ids.length;i++) for(let j=0;j<ids.length;j++)
          d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j]);
        for (const [x,origin] of ids.entries()) for (const [y,destination] of ids.entries()) {
          const route=core.planWalk({width,origin,destination,closed,avoidRamp});
          streetCases++;
          assert.equal(route.distance??Infinity,d[x][y]);
          let position=origin;
          for(const e of route.steps){
            assert.equal(position,e.from);
            assert.ok(ok.some(o=>o.id===e.id));
            position=e.to;
          }
          if(route.possible)assert.equal(position,destination);
        }
      }
    }
  }
  context.diagnostic(JSON.stringify({streetCases}));
});
