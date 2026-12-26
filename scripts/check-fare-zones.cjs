'use strict';
// Reproduce the station counts and the paired questions in the report.
// The CSV supplies the expected values independently of the answer generator.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const core = require('../lib/generated/engine.cjs');

const file = path.resolve(__dirname, '../data/mtr/barrier_free_facilities.csv');
const raw = fs.readFileSync(file, 'utf8');
const records = new Map();
// Only these three quoted fields are needed. Exit descriptions can contain commas.
for (const [, station, type, value] of raw.matchAll(/^"(\d+)","(MJ4|MJ5)","([YN])",/gm)) {
  const id = station + '-' + type;
  assert(!records.has(id), 'Duplicate entry ' + id);
  records.set(id, value);
}
const areas = [['闸外', 'MJ4'], ['闸内', 'MJ5']];
const groups = {outsideOnly: [], insideOnly: [], both: [], neither: []};
let queries = 0;
function expected(station, type) {
  const key = station.number + '-' + type;
  assert(records.has(key), 'Missing CSV entry ' + key);
  return records.get(key) === 'Y';
}
for (const station of core.stations) {
  const outside = expected(station, 'MJ4');
  const inside = expected(station, 'MJ5');
  const group = outside ? (inside ? 'both' : 'outsideOnly') : (inside ? 'insideOnly' : 'neither');
  groups[group].push(station.id);
  for (const [area, type] of areas) {
    const from = station.id === 'CEN' ? 'ADM' : 'CEN';
    const rail = {from, to: station.id, profile: 'wheelchair', prefer: 'transfers'};
    const message = '终点的' + area + '有无障碍洗手间吗？';
    const result = core.answer({message, view: 'rail', rail, walk: core.defaultWalk});
    assert.equal(result.task, 'search_facilities', message + ' ' + station.id);
    // Planned lift works must stay visible but do not answer the toilet question.
    const ids = result.sources.map(s => s.id).filter(id => !id.endsWith('-WORK'));
    const found = expected(station, type);
    assert.deepEqual(ids, [station.id + '-' + (found ? type : 'INDEX')]);
    if (!found) assert(result.detail.includes('未检索到' + area), station.id + ' ' + area);
    queries++;
  }
}
const counts = Object.fromEntries(Object.entries(groups).map(([key, ids]) => [key, ids.length]));
console.log(JSON.stringify({stations:core.stations.length, counts, queries,
  ...(process.argv.includes('--list') ? {groups} : {})}, null, 2));
