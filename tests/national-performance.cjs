'use strict';
// A localhost development benchmark, not user telemetry or a public network SLA.
const {start,wait}=require('./browser-tools.cjs');
const fs=require('node:fs');
const path=require('node:path');
const {gzipSync}=require('node:zlib');
const {createHash}=require('node:crypto');
const assert=require('node:assert/strict');
const {lines}=require('../lib/generated/engine.cjs');

const root=path.resolve(__dirname,'..');
const shell=['index.html','app-v5.css','app-v5.js','app.webmanifest','assets/mark.svg','sw.js'];
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const files=shell.map(name=>{
  const bytes=fs.readFileSync(path.join(root,'dist',name));
  return {name,bytes:bytes.length,gzipBytes:gzipSync(bytes,{level:9}).length,sha256:digest(bytes)};
});
function luminance(rgb){
  return rgb.map(v=>v/255).map(c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4))
    .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
}
function ratio(a,b){
  const r=luminance(a)+.05,s=luminance(b)+.05;
  return Math.max(r,s)/Math.min(r,s);
}
function median(a){return [...a].sort((x,y)=>x-y)[Math.floor(a.length/2)]}

(async()=>{
  const {page,browser,base,viewport,out,errors,close}=await start();
  try{
    await page.setCacheEnabled(false);
    await page.setBypassServiceWorker(true);
    await page.bringToFront();
    await page.evaluateOnNewDocument(()=>{
      // Time only the first commit that contains the real route and map.
      // This metric is separate from FCP, unavailable in some headless runs.
      const observer=new MutationObserver(()=>{
        if(document.querySelector('.place.start')&&document.querySelectorAll('.visits li').length===3){
          window.routeReadyMs=Math.round(performance.now());
          observer.disconnect();
        }
      });
      observer.observe(document,{childList:true,subtree:true});
    });
    const measured={date:new Date().toISOString(),browser:await browser.version(),node:process.version,
      host:'127.0.0.1',method:'New navigations, browser cache and service worker bypassed, no network/CPU emulation. 7 measured runs per viewport after one warm-up. Machine-local samples only. Gzip is an offline estimate, not HTTP transfer size.',
      files,tests:[],contrast:[]};
    for(const [width,height] of [[1440,900],[390,844]]){
      await viewport(width,height);
      const runs=[];
      for(let i=0;i<8;i++){
        await page.goto(base,{waitUntil:'load'});
        await page.waitForSelector('.place.start');
        await wait(450);
        const timing=await page.evaluate(()=>{
          const nav=performance.getEntriesByType('navigation')[0];
          const paint=performance.getEntriesByName('first-contentful-paint')[0];
          return {fcpMs:paint?.startTime??null,routeReadyMs:window.routeReadyMs,domMs:Math.round(nav.domContentLoadedEventEnd),
            loadedMs:Math.round(nav.loadEventEnd),count:document.querySelectorAll('.visits li').length};
        });
        assert.ok(timing.routeReadyMs>0&&timing.count===3,JSON.stringify(timing));
        if(i)runs.push(timing);
      }
      measured.tests.push({width,height,medianFCP:runs.every(r=>r.fcpMs>0)?median(runs.map(r=>r.fcpMs)):null,
        medianRouteReady:median(runs.map(r=>r.routeReadyMs)),runs});
    }
    await viewport(1440,900);
    for(const high of [false,true]){
      const current=await page.evaluate(isHigh=>{
        document.documentElement.dataset.contrast=isHigh?'high':'normal';
        const channels=s=>s.match(/\d+(\.\d+)?/g).map(Number).slice(0,3);
        return ['.place.start span','.place.transfer span','.place.finish span','.actions .primary',
          '.profile-select button[aria-pressed=true]','.save','.map-toggle button[aria-pressed=true]',
          '.assistant-open','.region','.work-note.compact strong'].map(selector=>{
          const element=document.querySelector(selector);
          if(!element)throw Error(selector);
          let parent=element;
          while(parent&&getComputedStyle(parent).backgroundColor==='rgba(0, 0, 0, 0)')parent=parent.parentElement;
          const bg=parent?getComputedStyle(parent).backgroundColor:'rgb(255,255,255)';
          return {selector,fg:channels(getComputedStyle(element).color),bg:channels(bg)};
        });
      },high);
      for(const e of current)measured.contrast.push({...e,mode:high?'high':'normal',ratio:+ratio(e.fg,e.bg).toFixed(3)});
    }
    for(const [id,value] of Object.entries(lines)){
      const fg=[255,255,255],bg=value.color.match(/\w\w/g).map(x=>parseInt(x,16));
      measured.contrast.push({selector:'line-'+id,mode:'all',fg,bg,ratio:+ratio(fg,bg).toFixed(3)});
    }
    fs.writeFileSync(path.join(out,'performance.json'),JSON.stringify(measured,null,2)+'\n');
    const failed=measured.contrast.filter(r=>r.ratio<4.5);
    console.log(JSON.stringify({times:measured.tests.map(t=>[t.width,t.medianFCP,t.medianRouteReady]),
      totalBytes:files.reduce((n,f)=>n+f.bytes,0),gzip:files.reduce((n,f)=>n+f.gzipBytes,0),
      colorPairs:measured.contrast.length,lowest:Math.min(...measured.contrast.map(r=>r.ratio)),failed}));
    assert.deepEqual(failed,[]);
    assert.deepEqual(errors,[]);
  }finally{await close()}
})().catch(e=>{console.error(e.message.slice(0,480));process.exitCode=1});
