'use strict';
// Locally typeset evaluation fixtures. No field images or third-party media.
const {start,out}=require('../tests/browser-tools.cjs');
const path=require('node:path');
const fs=require('node:fs');
const {validateImage}=require('../lib/vision.cjs');
const cases=[
  ['elevator','E4 无障碍电梯','维修期间 暂停使用','lift','closed'],
  ['ramp','东侧坡道','施工封闭 禁止通行','ramp','closed'],
  ['reopen','E4 无障碍电梯','已恢复运行','lift','open_notice'],
  ['unknown','云桥街区','欢迎光临','unknown','uncertain'],
  ['vague','无障碍电梯','请爱护设施','lift','uncertain'],
  ['passage','医院入口通道','施工封闭','passage','closed'],
];
async function fixtures(){
  const {page,close}=await start();
  try{
    for(const [name,title,notice] of cases){
      const image=await page.evaluate(({title,notice})=>{
        const canvas=document.createElement('canvas');canvas.width=980;canvas.height=630;
        const ctx=canvas.getContext('2d');
        ctx.fillStyle='#f8f7ef';ctx.fillRect(0,0,980,630);
        ctx.strokeStyle='#283544';ctx.lineWidth=8;ctx.strokeRect(24,24,932,582);
        ctx.textAlign='center';
        ctx.fillStyle='#ffdb53';ctx.fillRect(28,28,924,124);
        ctx.font='bold 56px "Microsoft YaHei", sans-serif';ctx.fillStyle='#142037';ctx.fillText('云桥街区 · 演练告示',490,112);
        ctx.font='bold 76px "Microsoft YaHei", sans-serif';ctx.fillText(title,490,284);
        ctx.font='bold 92px "Microsoft YaHei", sans-serif';ctx.fillStyle='#b5392e';ctx.fillText(notice,490,430);
        ctx.fillStyle='#424c5f';ctx.font='38px "Microsoft YaHei", sans-serif';ctx.fillText('模拟场景，仅供功能测试',490,548);
        return canvas.toDataURL('image/jpeg',.89);
      },{title,notice});
      const b=Buffer.from(image.split(',')[1],'base64');
      fs.writeFileSync(path.join(out,name+'.jpg'),b);
      try{validateImage({image,consent:true});console.log(name,b.length,'valid')}
      catch(err){
        console.log(name,err.stack.split('\n').slice(0,3),b.length,b.indexOf(Buffer.from([0xff,0xd9])));
        for(let i=2;i+4<b.length-2;){i++;const marker=b[i++],size=b.readUInt16BE(i);
          console.log(marker.toString(16),size,marker>224?b.slice(i+2,i+16).toString('ascii'):'');if(marker===218)break;i+=size}
      }
    }
  }finally{await close()}
}
if(require.main===module)fixtures();
module.exports={cases,fixtures};
