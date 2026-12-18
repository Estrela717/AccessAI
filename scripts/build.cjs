'use strict';
const { buildSync } = require('esbuild');
const path = require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const banner={ js:'/*! MTR open data © 香港铁路有限公司 · 香港特别行政区政府 · DATA.GOV.HK | https://data.gov.hk/en/terms-and-conditions */' };
const base = {bundle:true, charset:'utf8', logLevel:'info', banner};
buildSync({...base,entryPoints:['src/core/index.ts'],platform:'node',target:'node20',format:'cjs',outfile:'lib/generated/engine.cjs'});
if (process.argv.includes('--core')) process.exit(0);
buildSync({...base,entryPoints:['src/main.tsx'],platform:'browser',format:'iife',target:['chrome105','firefox115','safari16'],
  outfile:'dist/app-v5.js',minify:true,legalComments:'eof',define:{'process.env.NODE_ENV':'"production"'}});
