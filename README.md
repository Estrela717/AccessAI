# AccessAI · 无障碍出行助手

**云南大学 · Estrela717 · 曲珈莹 · A 组**　|　[国赛技术报告](docs/national/AccessAI-national.pdf)　|　[实测与复现](docs/national/evidence/README.md)　|　[演示章节与字幕](docs/national/video/README.md)

“站里有电梯，今天这趟行程就能顺利完成吗？” AccessAI 帮乘客在出发前核对车站设施和工程公告，比较不便换乘时的备选方案，把仍需确认的细节写成给站员看的求助卡。

![中环到油塘的行程预检，地图标出北角换乘和油塘电梯工程，左栏可切换轮椅、视力或听力辅助](docs/national/screens/home.png)

> 国赛版位于 [national-2026-submission](https://github.com/Estrela717/AccessAI/tree/national-2026-submission) 分支。项目用公开资料做站级预检，无法确认实时设备状态、站内连续无台阶通道、实际班次或可通行性。地图为路线示意，出行请先向运营方确认。

## 在三分钟内体验核心功能

解压源码，直接打开 `dist/index.html`，Windows 也可双击 `打开演示.cmd`。无需注册、安装依赖或提供 API 密钥。支持现代 Edge、Chrome 等浏览器。

1. **核对行程。** 保留默认的中环到油塘、轮椅出行、少换乘。打开油塘站工程提示，核对 B2 电梯的清单和停用计划。A1 属于其他机构管理，使用情况需另外确认。
2. **连续提问。** 打开“出行助手”，依次问“从中环到油塘，B2 电梯现在能用吗？”“在终点，有没有不必买票就能到的洗手间？”“如果不方便在北角换乘呢？” 展开依据，查看记录编号、查阅时间和原文。助手空白时可在“AI 实测”中查看已保存的真实调用，示例不会自动发送。
3. **比较换乘。** 确认改在鲗鱼涌换乘，仍是 8 个区间、1 次换乘。列车仍会经过北角。查看出行卡，切换到“给站员看”，试用复制、朗读和打印。若不能在欣澳换乘，试试中环到迪士尼的无备选情形。
4. **切换城市与沟通方式。** 在城市选择中进入昆明乘车协助，填写两站和需要的帮助，生成沟通卡。用户自行联系运营方，页面不会自动提交预约。视力与听力辅助会改变资料优先级和求助内容。
5. **演练受阻。** 进入“街区演练”，保持最小净宽 100 厘米。云桥西侧至星河商场为 560 米。标记 E4 停用后改为 890 米，再封闭东侧坡道会提示无可行路径。可以在演练中途重算。云桥是虚构路网，距离和净宽都是演练参数。

## 运行与配置

获取完整 Git 历史和已构建版本。若使用提供的源码压缩包，进入解压后的 `AccessAI` 目录即可。

```sh
git clone --branch national-2026-submission https://github.com/Estrela717/AccessAI.git
cd AccessAI
node server.cjs
```

使用 Node.js 20.12 或更新版本，开发验证环境为 Windows、Node.js 24.11 和 Edge 159。预构建版本可直接由 Node.js 启动，或双击 `启动完整演示.cmd`。打开 [本机页面](http://127.0.0.1:4173)，停止服务按 Ctrl+C。应用不请求设备定位。直接打开文件和静态镜像只使用本地查询。

### 可选的真实模型

将 [配置模板](.env.example) 复制成**项目根目录**的 `.env`，已存在时按需编辑。进程环境变量优先，修改后重启。项目已验证百炼北京工作空间的 OpenAI 兼容 Chat Completions 接口。

| 配置项 | 用途 |
| --- | --- |
| `AI_BASE_URL` | 工作空间控制台中的 OpenAI 兼容基础地址，保留 `/compatible-mode/v1`，不要追加 `/chat/completions` |
| `AI_MODEL` | 文本模型 `qwen-plus`，需支持函数调用和 JSON 响应 |
| `AI_VISION_MODEL` | 视觉模型 `qwen3.6-flash`，明确设为空值可关闭图像识别 |
| `AI_API_KEY` | 对应工作空间的密钥，仅由本机 Node.js 服务读取。留空关闭模型 |
| `PORT` | 默认 `4173`，冲突时可改为未占用端口，按启动日志访问 |

配置完整只表示具备尝试条件。可在出行助手选择“云端 AI”，用上面的固定问题检查实际回复、工具步骤及引用。在告示识别中选“演练样图”，同意后再识别。失败时问题和行程会保留，可以改用本地查询。**云端请求可能产生费用。**

文本模式向配置的服务商发送本轮提问、选中的行程条件和必要候选资料。照片在浏览器重编码，最长边不超过 1,280 像素，需用户确认发送。请先去除画面内的人脸和个人信息。项目不持久化上传照片。语音输入由浏览器提供，可能联网。请勿将真实密钥、`.env`、请求日志或私人照片提交到仓库、参赛包或静态服务器。

## 技术架构

| 层次 | 入口 | 实现 |
| --- | --- | --- |
| 页面与状态 | [React 入口](src/main.tsx) · [组件](src/view/) | React 19 + 严格 TypeScript，SVG 示意图与文字步骤共用已确认行程。支持键盘、焦点恢复、大字、高对比度、减少动态效果、收藏与分享。 |
| 模型编排 | [服务端](server.cjs) · [工具调用](lib/journey.cjs) | 本机回环服务校验 Host、来源和请求体，按地址限流，限制并发和时长。SSE 返回处理阶段、结果或错误，支持取消。 |
| 资料检索 | [目录检索](src/core/retrieval.ts) · [问题与证据](src/core/guide.ts) | 明确用词、中文二元词项 BM25、模型提示和偏好按优先顺序选主题。按站点、出口和票务区过滤，工程公告置顶。未检索到肯定记录时给出核实渠道。 |
| 路径与约束 | [港铁](src/core/transit.ts) · [街区](src/core/walk.ts) | 在“车站、行车路径”状态上求少换乘或少经停方案。限制某站换乘仍可经停。街区在排除楼梯、未知、封闭及不够宽的路段后求最短距离。 |
| 告示识别 | [图片处理](src/view/cloud.ts) · [结果校验](lib/vision.cjs) | 仅提取设施、状态和短引文。校验停用、否定及冲突表达，乘客亲自确认后才能修改演练条件。 |
| 构建与离线 | [双端构建](scripts/build.cjs) · [静态缓存](src/offline.js) | esbuild 打包浏览器和 Node.js 共享的计算内核。支持 Service Worker 的环境首次缓存成功后可断网刷新，仅缓存五个静态文件。 |

服务端将问题和行程传给文本模型，从 `check_journey`、`search_facilities`、`compare_transfer`、`compare_detour`、`prepare_assistance`、`clarify` 中选一个函数。工具使用受校验的参数执行。候选证据由程序查得，第二轮模型可选择已有记录编号和追问类别。无效选择退回本地排序。模型不能写入站名、距离、电话或任意链接，变更行程仍需用户确认。

### 数据范围与许可

港铁资料于 2026 年 12 月 18 日获取，覆盖 9 条重铁线路、11 组站序、95 站、36 类设施和 1,996 条肯定记录。机场快线、轻铁和不同站名间的步行接驳未纳入。另整理油塘与迪士尼站两项电梯工程计划，可能变动。详见 [数据来源、原文件和使用条款](data/mtr/README.md)、[运营方工程公告](https://www.mtr.com.hk/ch/customer/services/lift_replacement.html)及[第三方组件声明](dist/THIRD-PARTY-NOTICES.txt)。鸣谢香港特别行政区政府、香港铁路有限公司和 DATA.GOV.HK，数据集知识产权归香港铁路有限公司。

[昆明协助](src/core/kunming.ts)参考[昆明信息港](https://www.kunming.cn/news/c/2023-06-20/13721952.shtml)和[云南网](https://yn.yunnan.cn/system/2024/05/17/033058960.shtml)的服务报道。没有据此生成昆明站内设施或线路。

## 测试与复现

快速核验使用 Node.js 自带模块和已提交构建，无需密钥。它重新运行测试、计算检索命中、核对评测汇总、构建摘要、数据源和字幕。历史模型和浏览器结果从文件检查，不会自动发起调用。

```sh
node scripts/verify-national.cjs
node scripts/check-fare-zones.cjs --list
node tests/national-eval.cjs --extra
node tests/national-eval.cjs --study
```

重建时按 [package-lock.json](package-lock.json) 安装依赖。浏览器测试、生成报告与制作告示样图需要本机 Edge 或 Chrome，可通过 `BROWSER_PATH` 指定可执行文件。构建之外的复现说明见 [评测说明](docs/national/evidence/README.md)。

```sh
npm ci
npm run build
npm run verify
npm run test:browser
npm run test:performance
npm run test:retrieval
npm run report
```

- [报告表 3 的复核脚本](scripts/check-fare-zones.cjs)按 95 站的原始 MJ4、MJ5 字段核对 190 次本地查询。56 站仅付费区标为 Y，5 站仅闸外标为 Y，3 站两者都为 Y，31 站两者都为 N。员工专用区另列。
- 145 项测试通过，含 18,050 组常规行程、24,150 组禁止在指定站换乘的比较、21,600 组街区条件及 2,660 组带站名的设施问句。17 组浏览器流程通过。10 个状态的 axe 自动扫描未发现可自动判定的违规，仍需实地及读屏器验证。
- [实测时的版本](https://github.com/Estrela717/AccessAI/tree/1bb7e673e09dea602bcc18c48057925e8740de22)在 38 题中首次选对工具 31 题，校验后 38 题达标，另有 6 张合成告示。单列的换乘与口语题为 19/20，保留 T01 服务连接失败和独立重试记录。后续提交改进了出口、口语及繁体匹配，使用离线 38 + 20 题和检索对照复测。上述数据来自自编案例，无法代表真实用户的准确率。
- `npm run report` 输出到 `output/pdf/AccessAI-national.pdf`，使用本地字体，建议安装微软雅黑和 Noto Serif SC。`python scripts/prepare-transit.py` 根据随附 CSV 重新生成数据，更新源文件前请先复核日期、授权和工程范围。重建网页需再次运行 `npm run build`。
- 纯静态部署只需托管 `dist/` 内容，HTTPS 下可启用离线缓存。完整模型服务仅供本机，避免将本机开发服务直接暴露到公网。

## 团队与版本

| 项目 | 信息 |
| --- | --- |
| 赛事 | [第九届传智杯 AI Web 网页开发挑战赛](https://www.boxuegu.com/matchTrack/detail/?id=10037) · 国赛 A 组 |
| 学校与团队 | 云南大学 · Estrela717 |
| 成员与分工 | 曲珈莹，单人负责产品设计、开发、数据整理、测试和演示材料，无指导教师 |
| 项目来源 | 参赛者原有 AccessAI 项目，未基于其他完整项目改造。本届省赛获三等奖。开发、测试、文档与视频使用 AI 辅助，讲解为合成女声。 |

[省赛版本](https://github.com/Estrela717/AccessAI/tree/b08a52f5468d4f29fc8f0690cf8b4932cab8f449)保留在 `main`。国赛版重写交互与计算内核，接入站序和工程资料、换乘备选、告示识别、昆明沟通卡、离线模式与检索对照。`docs/competition/`、根目录旧版演示与导航说明、`dist/legacy.html` 仅供追溯省赛过程。国赛材料请以 `docs/national/` 为准。
