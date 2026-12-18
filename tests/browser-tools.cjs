'use strict';
const path=require('node:path');
const fs=require('node:fs');
const {createServer}=require('../server.cjs');
const {getConfig,loadEnv}=require('../lib/config.cjs');
const puppeteer=require('puppeteer-core');
const out=path.join(__dirname,'../artifacts/national');
const exe=[process.env.BROWSER_PATH,'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/chromium','/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).find(p=>fs.existsSync(p));
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function start(options={}){
  if(!exe)throw Error('Set BROWSER_PATH to Edge or Chrome');
  if(options.live)loadEnv();
  const config=options.config || getConfig(options.live ? process.env : {});
  fs.mkdirSync(out,{recursive:true});
  const server=createServer({...options,config});
  const browser=await puppeteer.launch({headless:true,executablePath:exe,defaultViewport:null,args:['--no-first-run','--disable-features=msEdgeSidebarV2','--lang=zh-CN']});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port;
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message.slice(0,250)));
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,150))});
  const viewport=async (width=1440,height=900,dpr=1)=>{await page.setViewport({width,height,deviceScaleFactor:dpr});await wait(240)};
  const shot=async (name,options={})=>{await wait(200);await page.screenshot({path:path.join(out,name+'.png'),...options})};
  const close=async()=>{await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r))};
  return {server,browser,page,base,out,errors,shot,viewport,close};
}
module.exports={start,wait,out,exe};
