'use strict';
// Local sources only. External links remain clickable annotations in the PDF.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const puppeteer = require('puppeteer-core');
const { exe } = require('../../tests/browser-tools.cjs');
const out = path.resolve(__dirname,'../../output/pdf');
const target = path.join(out,'AccessAI-national.pdf');
(async()=>{
  if(!exe)throw Error('Set BROWSER_PATH to Edge or Chrome.');
  const browser = await puppeteer.launch({executablePath:exe,headless:true,args:['--no-first-run','--lang=zh-CN']});
  try {
    const page = await browser.newPage();
    await page.emulateMediaType('print');
    await page.goto(pathToFileURL(path.join(__dirname,'report.html')).href);
    const result = await page.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all([...document.images].map(img=>img.decode()));
      return [...document.querySelectorAll('.sheet')].map((sheet,index)=>{
        const main=sheet.querySelector('main');
        const area=main.getBoundingClientRect();
        const foot=sheet.querySelector('footer').getBoundingClientRect();
        // SVG marker definitions are not drawn in place. Check visible paths and text.
        const all=[...main.querySelectorAll('*:not(defs, defs *)')].map(el=>el.getBoundingClientRect());
        const spare=Math.floor(foot.top - Math.max(area.bottom,...all.map(r=>r.bottom)));
        const overhang=Math.max(0,...all.map(r=>Math.ceil(r.right-area.right)),...all.map(r=>Math.ceil(area.left-r.left)));
        const overflow=[...main.querySelectorAll('td,th,p,h1,h2,h3,pre,aside,figcaption')].filter(el=>el.scrollWidth>el.clientWidth+2);
        return {page:index+1,spare,overhang,overflow:overflow.map(el=>el.textContent.slice(0,18))};
      });
    });
    console.log('Clearance above footer (CSS px):',result.map(p=>p.spare).join(' '));
    const bad = result.filter(r=>r.spare<12 || r.overhang>2 || r.overflow.length);
    if (bad.length) console.log(JSON.stringify(bad));
    if (result.length!==12 || bad.length) throw Error('Check print layout before continuing.');
    fs.mkdirSync(out,{recursive:true});
    await page.pdf({path:target,printBackground:true,preferCSSPageSize:true,
      tagged:true,outline:true,displayHeaderFooter:false,waitForFonts:true});
    console.log('Wrote',target,fs.statSync(target).size,'bytes');
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
