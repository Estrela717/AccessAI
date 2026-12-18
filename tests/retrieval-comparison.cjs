'use strict';
// Compare exactly one change in the retrieval layer. No model, user data, or network.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const pairs = require('./retrieval-pairs.cjs');
const liveBuild = require('../lib/generated/engine.cjs');
const data = require('../data/transit.json');
const profiles = ['wheelchair','vision','hearing'];
const root = path.resolve(__dirname,'..');
const dir = path.join(root,'artifacts/national');
const sources = ['tests/retrieval-pairs.cjs','tests/retrieval-comparison.cjs','src/core/guide.ts',
  'src/core/retrieval.ts','src/core/transit.ts','data/transit.json'];
const sha = file => createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');

// Use the actual guide.ts twice. The control removes only the topic and scores
// returned by the facility catalogue. It keeps rules, profile fallback, facts,
// ranking heuristics and fare filters. Never edit the distributed build.
function makeRetriever(dir, enabled) {
  const { buildSync } = require('esbuild');
  const sourcefile='guide.ts';
  const resolveDir=path.join(root,'src/core');
  const source=fs.readFileSync(path.join(resolveDir,sourcefile),'utf8');
  const marker="import {catalogSearch} from './retrieval';";
  assert.equal(source.split(marker).length,2,'Check the import before making the test control');
  const contents=enabled?source:source.replace(marker,
    'const catalogSearch = (_text:string) => ({topic:undefined,scores:new Map<string,number>()});');
  const outfile=path.join(dir,enabled?'catalogue.cjs':'control.cjs');
  buildSync({stdin:{sourcefile,resolveDir,loader:'ts',contents},outfile,platform:'node',
    charset:'utf8',bundle:true,format:'cjs',target:'node20'});
  return require(outfile).retrieve;
}
function count() {
  return {queries:0, positives:0, first:0, top4:0, absent:0, unlisted:0};
}
function measure(retrieve, question, target, checkBuild) {
  const tally=count();
  for (const station of data.stations) for (const profile of profiles) {
    const ids = fn => fn(station.id,question,profile,[],4).map(s=>s.id);
    const raw = ids(retrieve);
    if(checkBuild)assert.deepEqual(raw,ids(liveBuild.retrieve),'Current build differs from the test build');
    const returned=raw.filter(id=>!id.endsWith('-WORK'));
    assert.ok(returned.length<=4);
    for(const id of returned){
      const [stop,code]=id.split('-');
      assert.equal(stop,station.id);
      if(!Object.hasOwn(station.yes,code))tally.unlisted++;
    }
    const index=returned.indexOf(station.id+'-'+target);
    tally.queries++;
    if(Object.hasOwn(station.yes,target)){
      tally.positives++;
      if(index===0)tally.first++;
      if(index>=0)tally.top4++;
    }else{
      tally.absent++;
      assert.equal(index,-1,'A missing target must not have been invented');
    }
  }
  assert.equal(tally.unlisted,0);
  return tally;
}
function total(rows) {
  const result=count();
  for(const row of rows) for(const key of Object.keys(result)) result[key]+=row[key];
  result.firstPercent=Math.round(1e3*result.first/result.positives)/10;
  result.top4Percent=Math.round(1e3*result.top4/result.positives)/10;
  return result;
}
function summarize(rows) {
  const byGroup={};
  for (const kind of ['direct','informal','all']) {
    const selection=rows.filter(r=>kind==='all'||r.kind===kind);
    const control=total(selection.map(r=>r.control));
    const catalogue=total(selection.map(r=>r.catalogue));
    const fieldDelta=selection.map(r=>r.catalogue.top4-r.control.top4);
    byGroup[kind]={control,catalogue,improved:fieldDelta.filter(n=>n>0).length,
      tied:fieldDelta.filter(n=>n===0).length,regressed:fieldDelta.filter(n=>n<0).length};
  }
  return byGroup;
}
function audit(report,recheck=true) {
  assert.deepEqual(report.hashes,Object.fromEntries(sources.map(f=>[f,sha(f)])));
  assert.deepEqual(report.profiles,profiles);
  assert.equal(new Set(pairs.map(p=>p[0])).size,pairs.length);
  assert.equal(report.rows.length,2*pairs.length);
  for(const [i,[target,direct,informal]] of pairs.entries()) {
    for(const [j,question] of [direct,informal].entries()) {
      const row=report.rows[i*2+j];
      assert.equal(row.kind,j===0?'direct':'informal');
      assert.equal(row.target,target);
      assert.equal(row.question,question);
      const eligible=data.stations.filter(s=>Object.hasOwn(s.yes,target)).length*profiles.length;
      for(const tally of [row.control,row.catalogue]){
        assert.equal(tally.positives,eligible);
        assert.equal(tally.absent+tally.positives,tally.queries);
        assert.equal(tally.queries,data.stations.length*profiles.length);
        assert.ok(tally.first<=tally.top4 && tally.top4<=eligible);
        assert.equal(tally.unlisted,0);
      }
      if(recheck)assert.deepEqual(row.catalogue,measure(liveBuild.retrieve,question,target,false));
    }
  }
  assert.deepEqual(report.results,summarize(report.rows));
}
function run() {
  fs.mkdirSync(dir,{recursive:true});
  const temp=fs.mkdtempSync(path.join(dir,'retrieval-'));
  const control = makeRetriever(temp,false);
  const catalogue = makeRetriever(temp,true);
  const rows=[];
  for(const [target,direct,informal] of pairs) {
    for(const [kind,question] of [['direct',direct],['informal',informal]]) {
      rows.push({target,kind,question,control:measure(control,question,target,false),
        catalogue:measure(catalogue,question,target,true)});
    }
  }
  const report={hashes:Object.fromEntries(sources.map(f=>[f,sha(f)])),profiles,
    method:'14 authored pairs x 95 station IDs x 3 profiles per arm. Same code, with or without catalogue topic and BM25 scores. Excludes separate works notices from rank. Hit rate denominators count only listed station/target pairs. No model calls.',
    results:summarize(rows),rows};
  audit(report,false);
  const out=path.join(dir,'retrieval-comparison.json');
  fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report.results,null,2));
  console.log('Wrote',out);
}
if(require.main===module)run();
module.exports={audit};
