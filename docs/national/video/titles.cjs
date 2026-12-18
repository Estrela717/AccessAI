'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../../..');
const uri=p=>'data:'+(p.endsWith('.svg')?'image/svg+xml':'image/png')+';base64,'+fs.readFileSync(p).toString('base64');
const logo=uri(path.join(root,'dist/assets/mark.svg'));
const order=['origin','origin','intro','intro','tech','tech','metrics','metrics','finish','finish','finish'];
const content={
  origin:['出行前的一次核对','站里有电梯，<br>今天就能用吗？','同一部电梯，同时出现在设施清单与停用公告里。'],
  intro:['全国高校 AI Web 开发挑战赛 · A 组','无障碍出行助手','核实车站设施，准备求助信息，演练受阻绕行。'],
  tech:['AI 与确定性计算','把每条结论交给依据','模型理解出行需要，工具计算路线，程序检查依据。'],
  metrics:['本机实测 · 固定案例','记录第一次选什么，也检查最后答什么','同一批 26 题，工具选择与最终结果分开统计。'],
  finish:['云南大学 · 曲珈莹','把不确定的地方，<br>变成能问清的问题。','95 座港铁车站  ·  昆明乘车协助  ·  云桥受阻演练']
};
function html(which,png){
  const key=order[which];
  const [sub,h1,desc]=content[key];
  const wall=uri(png);
  const art=key==='tech'?'<div class="flow">'+[
    ['理解需求','通义千问','函数选择 · 设施主题 · 票务区域'],
    ['核对资料','站点检索','95 站 · 36 类设施 · 工程公告'],
    ['计算路线','约束最短路','筛除台阶、受阻、未知和过窄通道'],
    ['交给用户','核验与确认','原文、限制与可撤销的演练操作']
  ].map(([s,t,v],i)=>'<section><i>'+s+'</i><strong>'+t+'</strong><p>'+v+'</p></section>').join('')+'</div>':
  key==='metrics'?'<div class="results"><div class="bars"><p>初次选择工具符合预期</p><label>首轮</label><b style="width:65.38%"></b><em>17 / 26</em><label>调整后</label><b style="width:84.62%"></b><em>22 / 26</em></div><article><p>第二轮最终断言通过</p><strong>37 / 38</strong><p>一次误把付费区洗手间列入闸外候选</p><hr><strong>4 / 4</strong><p>修复后票务区域定向复测</p></article></div>':
  '<div class="hero"><img src="'+wall+'"></div>';
  return '<!DOCTYPE html><html lang="zh"><meta charset="utf-8"><style>'+
  '*{box-sizing:border-box}body{margin:0;background:#f6f9ff;font-family:"Microsoft YaHei","Segoe UI",sans-serif;color:#122444;overflow:hidden}.brand{display:flex;align-items:center;gap:12px;font:800 35px "Segoe UI";letter-spacing:-1.8px}img.logo{width:45px;height:45px}main{position:relative;height:100vh;padding:57px 82px;isolation:isolate}header{display:flex;align-items:center;justify-content:space-between}header p{font-size:19px;color:#475c76}h1{font-size:66px;line-height:1.34;margin:18px 0 24px;letter-spacing:-2px}h2{color:#2455cd;margin:127px 0 0;font-size:22px;letter-spacing:1px}p{margin:0;font-size:24px;color:#455c7a;line-height:1.75}footer{position:absolute;left:82px;bottom:50px;font-size:20px;color:#536580}.hero{position:absolute;right:-8%;top:14%;height:79%;width:55%;border-radius:52% 0 0 52%;overflow:hidden;border:12px solid white;box-shadow:0 12px 44px #1737711a;z-index:-1}.hero img{height:111%;width:auto;position:absolute;right:10%;top:-7%}'+
  'main.tech h2,main.metrics h2{margin-top:42px}main.tech h1,main.metrics h1{font-size:48px;margin:10px 0 14px}.flow{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;margin-top:56px}.flow section,.results>div,.results>article{border:1px solid #dce5f1;background:white;border-radius:22px;padding:32px}.flow section{min-height:232px;border-top:6px solid #3464e6}.flow section:nth-child(3){border-top-color:#0a9486}.flow strong{font-size:32px;display:block;margin:15px 0}.flow p,.results p{font-size:20px}i,em{font-style:normal;color:#2d53a8;font-size:20px;font-weight:600}.results{margin-top:32px;display:grid;grid-template-columns:1.3fr 1fr;gap:35px}.results article{padding:21px 32px}.results strong{font:700 38px "Segoe UI";color:#0a776c}.results hr{border:0;border-bottom:1px solid #d2e2ed}.bars{display:grid;grid-template-columns:85px 1fr 100px;align-items:center;gap:10px}.bars p{grid-column:1/-1}.bars label{font-size:21px}.bars b{height:38px;background:#93b7ed;border-radius:6px}.bars b:last-of-type{background:#2658d9}'+
  '</style><body><main class="'+key+'"><header><div class="brand"><img class="logo" src="'+logo+'"><span>Access<span style="color:#2658d9">AI</span></span></div><p>无障碍出行助手</p></header><h2>'+sub+'</h2><h1>'+h1+'</h1><p>'+desc+'</p>'+art+'<footer>云南大学　/　Estrela717　/　曲珈莹　　　普通话合成旁白</footer></main></body></html>';
}
module.exports={html};
