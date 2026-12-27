'use strict';
// Generate cover and case-study plates separately so the live UI recording can be reused.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../../..');
const uri = file => 'data:' + (file.endsWith('.svg') ? 'image/svg+xml' : 'image/png') +
  ';base64,' + fs.readFileSync(file).toString('base64');
const logo = uri(path.join(root, 'dist/assets/mark.svg'));
const shots = {
  'opening-1': 'origin', 'opening-2': 'origin', 'opening-3': 'intro', 'opening-4': 'intro',
  'engineering-1': 'tools', 'engineering-2': 'tools', 'engineering-3': 'tech', 'engineering-4': 'metrics',
  'ending-1': 'finish', 'ending-2': 'finish', 'ending-3': 'finish'
};
const content = {
  origin: ['港铁 · 中环至油塘', '出口的电梯停了，<br>轮椅从哪儿出去？', '油塘站 B2 出口有电梯，也有一份停用公告。'],
  intro: ['第九届传智杯 AI Web 网页开发挑战赛 · 国赛 A 组', '无障碍出行助手', '出发前查设施，到站后向站员说明需要的帮助。'],
  tools: ['模型与程序的分工　/　文本问答', '一句提问，怎样找到对应的车站记录？', '以“终点有没有不必买票就能到的洗手间？”为例。'],
  tech: ['测试案例 F11　/　油塘站', '问的是闸外，为什么答成了闸内？', '“在终点，有没有不必买票就能到的洗手间？”'],
  metrics: ['本地复查　/　港铁无障碍洗手间', '95 个车站，每站问两遍', '先复测 4 个涉及闸内外的问题，全部通过。再逐站检查引用的编号。'],
  finish: ['油塘站 · 出发前向站员确认', 'B2 的电梯恢复了吗？<br>改走 A1 有台阶吗？', '从中环到油塘　/　轮椅出行']
};

function panel(key, png) {
  if (key === 'tools') return `
    <div class="check">
      <section class="roles"><b>通义千问　/　选择查询工具</b>
        <p>识别出要查的是洗手间，选择设施查询工具。</p>
        <b>查询程序　/　核对车站和区域</b>
        <p>沿用上一轮的终点油塘，筛选闸外的设施记录。</p>
      </section>
      <section class="after"><b>首次选对工具的题数</b>
        <div class="scores"><span>调整前</span><em>17 / 26</em><span>调整后</span><em>22 / 26</em></div>
        <p>调整了工具说明，补充了候选站名。</p>
      </section>
    </div>`;
  if (key === 'tech') return `
    <div class="case">
      <section class="before"><b>修正前　/　付费区记录 YAT-MJ5</b>
        <h3>“清单列有无障碍洗手间（付费区）。”</h3>
        <p>站名和设施都对，但乘客需要先过闸。</p>
      </section>
      <section class="after"><b>修正后　/　先筛选区域，再排序</b>
        <h3>“公开清单未检索到闸外对应的肯定记录，请向站方核实。”</h3>
        <p>只保留闸外的候选记录，避免误用付费区资料。</p>
      </section>
    </div>`;
  if (key === 'metrics') return `
    <div class="check">
      <section><b>港铁设施表中有无对应记录</b>
        <table>
          <thead><tr><th>区域</th><th>有记录</th><th>未列出</th><th>合计</th></tr></thead>
          <tbody>
            <tr><td>闸内 · MJ5</td><td>59</td><td>36</td><td>95</td></tr>
            <tr><td>闸外 · MJ4</td><td>8</td><td>87</td><td>95</td></tr>
          </tbody>
        </table>
      </section>
      <section class="after"><b>本地查询与原表相符</b><strong>190 <small>/ 190</small></strong>
        <p>有 56 个站和油塘一样，<br>只查到付费区的记录。</p>
      </section>
    </div>`;
  return '<div class="hero"><img src="' + uri(png) + '" alt=""></div>';
}

function html(which, png) {
  const key = Object.values(shots)[which];
  const [sub, title, desc] = content[key];
  return `<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><style>
    *{box-sizing:border-box}
    body{margin:0;background:#f6f9ff;font-family:"Microsoft YaHei","Segoe UI",sans-serif;color:#122444;overflow:hidden}
    .brand{display:flex;align-items:center;gap:12px;font:800 35px "Segoe UI";letter-spacing:-1.8px}
    img.logo{width:45px;height:45px}
    main{position:relative;height:100vh;padding:57px 82px;isolation:isolate}
    header{display:flex;align-items:center;justify-content:space-between}
    header p{font-size:19px;color:#475c76}
    h1{font-size:62px;line-height:1.34;margin:18px 0 24px;letter-spacing:-1.5px}
    h2{color:#2455cd;margin:127px 0 0;font-size:22px;letter-spacing:.4px}
    p{margin:0;font-size:24px;color:#455c7a;line-height:1.65}
    footer{position:absolute;left:82px;bottom:50px;font-size:20px;color:#536580}
    .hero{position:absolute;right:-8%;top:14%;height:79%;width:55%;border-radius:52% 0 0 52%;overflow:hidden;border:12px solid white;box-shadow:0 12px 44px #1737711a;z-index:-1}
    .hero img{height:111%;width:auto;position:absolute;right:10%;top:-7%}
    .tools h2,.tech h2,.metrics h2{margin-top:48px}
    .tools h1,.tech h1,.metrics h1{font-size:48px;margin:12px 0 10px}
    .case,.check{display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:40px}
    .check{grid-template-columns:1.4fr 1fr}
    section{display:flex;flex-direction:column;background:white;border:1px solid #dce5f1;border-radius:22px;
      padding:27px 34px 26px;min-height:246px;border-top:6px solid #3464e6}
    section b{font-size:22px;color:#2455cd;font-weight:600}
    section.after{border-top-color:#088875}
    section.after b,.after strong{color:#087669}
    section.before{border-top-color:#cc7632}
    section.before b{color:#9e501d}
    h3{margin:21px 0 18px;line-height:1.54;font-size:29px;text-wrap:balance}
    section p{margin-top:auto;font-size:21px}
    strong{font:700 62px/1.25 "Segoe UI";margin:7px 0}
    small{font-size:38px}
    .roles{justify-content:space-between}.roles p{margin:3px 0 0;font-size:23px}
    .roles b:nth-of-type(2){border-top:1px solid #dce5f1;padding-top:16px;margin-top:14px}
    .scores{display:grid;grid-template-columns:1fr auto;align-items:center;gap:6px;margin-top:14px;color:#455c7a;font-size:22px}
    .scores em{font:700 33px "Segoe UI";color:#405b82}
    .scores em:last-child{color:#087669}
    table{margin-top:12px;border-collapse:collapse;font-size:23px;font-variant-numeric:tabular-nums}
    th,td{text-align:right;padding:10px 0 10px 18px;line-height:1.32}
    th{font-size:20px;color:#455c7a;font-weight:500}
    td{border-top:1px solid #dce5f1;font-weight:600}
    th:first-child,td:first-child{text-align:left;padding-left:0}
  </style><body><main class="${key}">
    <header><div class="brand"><img class="logo" src="${logo}" alt=""><span>Access<span style="color:#2658d9">AI</span></span></div><p>无障碍出行助手</p></header>
    <h2>${sub}</h2><h1>${title}</h1><p>${desc}</p>${panel(key, png)}
    <footer>云南大学　/　Estrela717　/　曲珈莹</footer>
  </main></body></html>`;
}

async function render() {
  const { exe } = require('../../../tests/browser-tools.cjs');
  const browser = await require('puppeteer-core').launch({headless:true, executablePath:exe,
    args:['--no-first-run','--disable-features=msEdgeSidebarV2','--lang=zh-CN']});
  try {
    const page = await browser.newPage();
    await page.setViewport({width:1536,height:776,deviceScaleFactor:1.25});
    await page.setOfflineMode(true);
    const folder = path.join(root, process.env.ACCESSAI_VIDEO_DIR || 'artifacts/national-video', 'titles');
    fs.mkdirSync(folder,{recursive:true});
    for (const key of Object.keys(content)) {
      const n = Object.values(shots).indexOf(key);
      await page.setContent(html(n, path.join(root, 'docs/national/screens/home.png')));
      await page.evaluate(() => document.fonts.ready.then(() => Promise.all([...document.images].map(i=>i.decode()))));
      const layout = await page.evaluate(() => {
        const rect = sel => document.querySelector(sel).getBoundingClientRect();
        return {credit:document.querySelector('footer').textContent, space:rect('footer').top -
          (document.querySelector('section') ? rect('.case,.check').bottom : rect('main>p').bottom)};
      });
      assert.equal(layout.credit, '云南大学　/　Estrela717　/　曲珈莹');
      assert.ok(layout.space > 25, key + ' overlaps credits');
      await page.screenshot({path:path.join(folder, key+'.jpg'),type:'jpeg',quality:98});
    }
    fs.writeFileSync(path.join(folder,'frames.json'),JSON.stringify(shots,null,2)+'\n');
    console.log('Rendered',Object.keys(content).length,'plates for',Object.keys(shots).length,'clips.');
  } finally {
    await browser.close();
  }
}
if (require.main === module) render().catch(error => { console.error(error); process.exitCode=1; });
module.exports={html};
