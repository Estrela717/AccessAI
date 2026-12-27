'use strict';
// Run from any working directory. No .env loading, model requests or package installs.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const root = path.join(__dirname, '..');
const videoArg = process.argv.find(s => s.startsWith('--video='));
const videoPath = videoArg && path.resolve(videoArg.slice(8));
const save = process.argv.includes('--save');
process.chdir(root);
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const fixedSource = file => {
  // Only allow the repository folders used by the evidence manifest.
  assert.match(file, /^(?:tests|lib|src\/core|data)\/[a-zA-Z0-9._-]+\.(?:ts|cjs|json)$/);
  return fs.readFileSync(file);
};
function child(args) {
  const r = spawnSync(process.execPath, args, { cwd: root, encoding:'utf8', maxBuffer:8*1024*1024 });
  if (r.error) throw r.error;
  if (r.status !== 0) {
    process.stderr.write(r.stdout + r.stderr);
    throw Error('Check failed: node ' + args.join(' '));
  }
  return r.stdout;
}
function runTests() {
  const files = fs.readdirSync('tests').filter(f => f.endsWith('.test.cjs')).sort().map(f => 'tests/' + f);
  assert.ok(files.length > 0);
  const tap = child(['--test', '--test-reporter=tap', ...files]);
  const count = name => Number(new RegExp('^# ' + name + ' (\\d+)$','m').exec(tap)?.[1]);
  const tested = count('tests');
  assert.ok(tested > 0);
  assert.equal(count('fail'), 0);
  assert.equal(count('pass'), tested);
  const diagnostic = key => {
    const row = tap.split(/\r?\n/).find(l => l.includes('{"' + key + '":'));
    assert.ok(row, 'Missing test diagnostic ' + key);
    return JSON.parse(row.slice(row.indexOf('{')));
  };
  const rail = diagnostic('ordinary');
  const street = diagnostic('streetCases');
  const facilities = diagnostic('facilityQueries');
  assert.equal(rail.cases, rail.none + rail.alternatives);
  assert.ok(rail.passThrough <= rail.alternatives);
  assert.ok(street.streetCases > 0);
  return {tested, passed:count('pass'), ...rail, ...street,...facilities};
}
function stats(rows) {
  if (!rows.length) return null;
  const times = rows.map(r => r.ms).sort((a,b)=>a-b);
  assert.ok(times.every(ms => Number.isFinite(ms) && ms >= 0));
  return {
    total:rows.length, passed:rows.filter(r=>r.pass).length,
    medianMs:times[Math.ceil(rows.length * .5) - 1], p95Ms:times[Math.ceil(rows.length * .95) - 1],
    errors:rows.filter(r=>r.error).length
  };
}
// Keep earlier model measurements tied to the source used for recording.
// Two source files were subsequently revised. The full Git repository lets
// us read the exact original bytes. ZIP-only copies verify the stored digests.
const recordedRevision = '1bb7e673e09dea602bcc18c48057925e8740de22';
const original = read('docs/national/evidence/retrieval-before.json');
const originalFiles = new Set(['src/core/guide.ts','src/core/transit.ts']);
function referenceDigests() {
  // ZIP exports may be unpacked inside another Git checkout.
  if(!fs.existsSync(path.join(root,'.git')))return 0;
  let checked = 0;
  for (const key of originalFiles) {
    const r = spawnSync('git',['cat-file','blob',recordedRevision+':'+key],{cwd:root,windowsHide:true});
    if(r.status === 0) {
      assert.equal(sha(r.stdout),original.hashes[key],key);
      checked++;
    }
  }
  return checked;
}
function checkRun(name, revision) {
  const file = 'docs/national/evidence/' + name + '.json';
  const d = read(file);
  // Historical failures belong to their original source revision, never to the new one.
  if (revision) for (const [rel, digest] of Object.entries(d.evidenceHashes)) {
    const wanted = revision===recordedRevision && originalFiles.has(rel)
      ? original.hashes[rel] : sha(fixedSource(rel));
    assert.equal(wanted, digest, name + ' source snapshot mismatch: ' + rel);
  }
  assert.equal(new Set(d.text.map(t=>t.id)).size, d.text.length);
  for (const r of d.text) {
    const tag = name + ' ' + r.id;
    if (r.error) {assert.equal(r.pass, false, tag);continue;}
    const {task, required, forbidden, phrase} = r.expected;
    const expected = {
      action:r.task===task, required:required.every(id=>r.sourceIds.includes(id)),
      forbidden:forbidden.every(id=>!r.sourceIds.includes(id)),
      phrase:[r.title,r.detail,r.card].join('\n').includes(phrase)
    };
    for (const [k,v] of Object.entries(expected)) assert.equal(r.checks[k], v, tag+' '+k);
    // The evaluator records clarification/no-state-change at runtime. The raw state is not persisted.
    if (task === 'clarify' && r.checks.refusal) assert.equal(r.sourceIds.length, 0, tag);
    assert.equal(r.pass, Object.values(r.checks).every(Boolean), tag);
    if (d.kind==='live') assert.equal(r.directToolMatch, r.trace[1]?.tool===task, tag);
  }
  for (const r of d.images) {
    assert.equal(r.synthetic, true);
    assert.equal(r.pass, !r.error && r.facility===r.expected.facility && r.status===r.expected.status, name+' '+r.id);
  }
  assert.deepEqual(d.summary.text, stats(d.text), name);
  assert.deepEqual(d.summary.images, stats(d.images), name);
  if ('spoken' in d.summary) {
    assert.deepEqual(d.summary.spoken, stats(d.text.filter(r=>r.id.startsWith('P'))));
    assert.deepEqual(d.summary.transfers, stats(d.text.filter(r=>r.id.startsWith('T'))));
  }
  if (d.kind==='live') {
    assert.equal(d.summary.directToolMatches, d.text.filter(t=>t.directToolMatch).length, name);
    assert.equal(d.summary.ranked, d.text.filter(t=>t.ranked).length, name);
    assert.equal(d.summary.rerankFallbacks, d.text.filter(t=>t.trace?.some(s=>s.status==='fallback')).length, name);
  }
  return {fileHash:sha(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')),revision:revision||'historical',
    text:d.summary.text, images:d.summary.images, direct:d.summary.directToolMatches,
    failed:d.text.filter(r=>!r.pass).map(r=>r.id)};
}

function browserEvidence() {
  const audit = read('docs/national/evidence/browser.json');
  const perf = read('docs/national/evidence/performance.json');
  assert.deepEqual(audit.errors, []);
  assert.deepEqual(audit.violations, []);
  for (const file of perf.files) {
    assert.match(file.name, /^(assets\/)?[a-zA-Z0-9_-]+\.[a-z]+$/);
    const raw = fs.readFileSync('dist/'+file.name,'utf8');
    const lf = raw.replace(/\r\n/g,'\n');
    assert.ok([lf,lf.replace(/\n/g,'\r\n')].some(s=>sha(s)===file.sha256 && Buffer.byteLength(s)===file.bytes),
      'Built file differs from recorded benchmark: ' + file.name);
  }
  for (const t of perf.tests) {
    const times = t.runs.map(r=>r.fcpMs).sort((a,b)=>a-b);
    assert.equal(times[Math.floor(times.length/2)],t.medianFCP);
  }
  const minContrast = Math.min(...perf.contrast.map(pair=>pair.ratio));
  assert.ok(minContrast>=4.5);
  return {browser:audit.browser, checks:audit.checks.length, axe:audit.axe, scans:audit.screens.length,
    contrastPairs:perf.contrast.length, minContrast,
    bytes:perf.files.reduce((n,f)=>n+f.bytes,0), gzipBytes:perf.files.reduce((n,f)=>n+f.gzipBytes,0),
    medianFCP:perf.tests.map(t=>[t.width,t.height,t.medianFCP])};
}
function videoEvidence() {
  const v = read('docs/national/video/verification.json');
  assert.ok(v.durationSec>=300 && v.durationSec<=480 && v.video.includes('1920x1080'));
  const plan = read('docs/national/video/plan.json');
  assert.deepEqual(v.chapters.map(c=>c.title),plan.sections.map(s=>s.title));
  assert.equal(v.chapters[0].startSec,0);
  assert.ok(v.chapters.every((c,i)=>c.startSec<v.durationSec && (i===0 || c.startSec>v.chapters[i-1].startSec)));
  assert.ok(Math.abs(v.decodedFrames-30*v.durationSec)<=2);
  assert.equal(v.voice,read('docs/national/video/voice-config.json').voice);
  const srt = fs.readFileSync('docs/national/video/AccessAI.srt','utf8').replace(/\r\n/g,'\n').trim();
  const times = s => s.split(/[:,]/).map(Number).reduce((v,b,i)=>v+b*[3600,60,1,.001][i],0);
  let end = 0;
  const items = srt.split(/\n\n+/);
  assert.equal(items.length,v.captions);
  for (const [index,item] of items.entries()) {
    const [n,stamp,line,...more] = item.split('\n');
    assert.ok(!more.length && line?.length<=26,'Check subtitle width or line break at '+n);
    const [start,stop] = stamp.split(' --> ').map(times);
    assert.ok(Number(n)===index+1 && start>=end && stop>start && line && stop<=v.durationSec+.1,'Caption '+n);
    end = stop;
  }
  if (videoPath) {
    assert.equal(fs.statSync(videoPath).size,v.bytes);
    assert.equal(sha(fs.readFileSync(videoPath)),v.sha256);
  }
  return {captions:items.length, seconds:v.durationSec, sha256:v.sha256, checkedFile:!!videoPath};
}
function main() {
  const unit = runTests();
  child(['scripts/prepare-examples.cjs','--check']);
  const t = read('data/transit.json');
  for (const [name,hash] of Object.entries(t.hashes)) {
    assert.match(name,/^[a-z_]+\.csv$/);
    assert.equal(sha(fs.readFileSync('data/mtr/'+name)),hash);
  }
  const data = {date:t.checked, stations:t.stations.length, lines:new Set(t.lines.map(v=>v.name)).size,
    patterns:t.lines.length, kinds:Object.keys(t.labels).length,
    records:t.stations.reduce((sum,s)=>sum+Object.keys(s.yes).length,0)};
  assert.equal(unit.ordinary, data.stations**2*2);
  const runs = {};
  for (const id of ['initial-live','second-live','zone-retest','study-local','study-live','local']) runs[id]=checkRun(id,false);
  for (const id of ['final-live','final-local','study-tuned-local','study-tuned-live','study-t01-retry']) runs[id]=checkRun(id,recordedRevision);
  for (const id of ['release-local','release-study-local']) runs[id]=checkRun(id,'current');
  const comparison = read('docs/national/evidence/retrieval-release.json');
  require('../tests/retrieval-comparison.cjs').audit(comparison);
  const historicalFiles = referenceDigests();
  const retrieval = {historicalFiles,results:comparison.results};
  assert.equal(unit.facilityQueries * comparison.profiles.length,comparison.results.all.catalogue.queries);
  assert.equal(unit.listed * comparison.profiles.length,comparison.results.all.catalogue.positives);
  assert.deepEqual(runs['second-live'].failed,['F11']);
  assert.deepEqual(runs['study-tuned-live'].failed,['T01']);
  assert.equal(runs['study-t01-retry'].text.passed,1);
  const browser = browserEvidence();
  const video = videoEvidence();
  if (save) {
    fs.mkdirSync('artifacts/national',{recursive:true});
    fs.writeFileSync('artifacts/national/verification.json',
      JSON.stringify({node:process.version,unit,data,runs,retrieval,browser,video},null,2)+'\n');
  }
  console.log('PASS · offline unit tests and graph comparisons',unit);
  console.log('PASS · source CSVs, generated examples and recorded scores',data);
  console.log('PASS · current retrieval and published comparison. Historical Git blobs verified:',historicalFiles,'of 2');
  if(historicalFiles<2)console.log('Source-only checkout: prior revision files checked by recorded digest only. Use full history to compare original bytes.');
  console.log('PASS · archived UI checks and build hashes',browser);
  console.log('PASS · subtitles' + (videoPath?' and MP4 SHA-256':' (MP4 not supplied; use --video=PATH to verify bytes)'));
  console.log('No online calls. Recorded evaluations retain failures, including the separate T01 retry.');
}
main();
