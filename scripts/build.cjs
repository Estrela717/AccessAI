'use strict';
const { buildSync } = require('esbuild');
const path = require('node:path');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
process.chdir(path.resolve(__dirname,'..'));
const banner={ js:'/*! MTR open data © 香港铁路有限公司 · 香港特别行政区政府 · DATA.GOV.HK | https://data.gov.hk/en/terms-and-conditions */' };
const base = {bundle:true, charset:'utf8', logLevel:'info', banner};
buildSync({...base,entryPoints:['src/core/index.ts'],platform:'node',target:'node20',format:'cjs',outfile:'lib/generated/engine.cjs'});
if (process.argv.includes('--core')) process.exit(0);
buildSync({...base,entryPoints:['src/main.tsx'],platform:'browser',format:'iife',target:['chrome105','firefox115','safari16'],
  outfile:'dist/app-v5.js',minify:true,legalComments:'eof',define:{'process.env.NODE_ENV':'"production"'}});
const files = ['index.html','app-v5.js','app-v5.css','assets/mark.svg','app.webmanifest'];
const hash = createHash('sha256');
for(const name of [...files,'../src/offline.js']){
  hash.update(fs.readFileSync(path.join('dist',name),'utf8').replace(/\r\n/g,'\n'));
}
const worker=fs.readFileSync('src/offline.js','utf8').replace('__REV__',hash.digest('hex').slice(0,14)).replace('__FILES__',JSON.stringify(files));
fs.writeFileSync('dist/sw.js',worker);
const notices = ['react','react-dom','scheduler','lucide-react'].map(name=>{
  const folder=path.join('node_modules',name);
  const {version}=JSON.parse(fs.readFileSync(path.join(folder,'package.json'),'utf8'));
  return name+' '+version+'\n\n'+fs.readFileSync(path.join(folder,'LICENSE'),'utf8').trim();
});
notices.unshift('AccessAI · 第三方组件与资料\n\n'+fs.readFileSync('data/mtr/README.md','utf8').trim());
fs.writeFileSync('dist/THIRD-PARTY-NOTICES.txt',notices.join('\n\n------------------------------------------------\n\n').replace(/\r\n/g,'\n')+'\n');
