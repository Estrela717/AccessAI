# AccessAI 国赛演示

交付版本为 6 分 44 秒的 1920 × 1080 MP4，H.264、30 帧/秒、AAC 48 kHz。普通话女声采用百炼语音合成，55 段字幕已嵌入画面。[独立字幕](AccessAI.srt)可用于文本查阅或无障碍播放，播放时无需重复叠加。[逐段讲稿](plan.json)与[媒体核验记录](verification.json)随源码提供。

| 时间 | 内容 | 观察要点 |
| --- | --- | --- |
| 00:00 | 为什么要做出行预检 | 从电梯清单到实际出行之间的信息差 |
| 00:27 | 一趟港铁行程 | 中环至油塘的站序和换乘 |
| 00:55 | 设施与工程 | B2 设备、公告与 A1 使用边界 |
| 01:25 | 模型调用 | 真实提问、调用步骤与证据 |
| 01:57 | 保留上下文 | 终点与闸外限制 |
| 02:26 | 换乘备选 | 不在北角换乘，列车仍经北角 |
| 02:56 | 现场沟通 | 求助卡、朗读和听力辅助 |
| 03:24 | 昆明乘车协助 | 生成联系站员的文字 |
| 03:51 | 街区演练 | 虚构路网、净宽与受阻原因 |
| 04:20 | 读取告示 | 自制样图、同意上传、核对与确认 |
| 04:53 | 无可行路 | 同时受阻时保留净宽和封闭条件 |
| 05:23 | 无障碍与弱网 | 大字、高对比度与本地查询 |
| 05:49 | 评测和改进 | 首次选工具、F11 失败与修正 |
| 06:22 | 下一步 | 真实用户和现场验证计划 |

## 录制与校验

Edge 实际运行本机前后端，脚本通过浏览器操作并捕获画面。演示包含三次真实文本提问与一次自制告示识别。文本每次各有一次选工具和一次重排，侧栏标注和标题页为后期制作。交互后有为讲解增加的画面停留时间，模型实际用时见 [verification.json](verification.json)。视频在补充口语、出口和繁体回归前录制，这些后续改动保留了原有页面和示范流程。

随国赛材料单独交付视频文件，仓库保存制作脚本和校验摘要。拿到 MP4 后，在项目根目录可运行以下命令核对文件摘要与字幕时序。

```sh
node scripts/verify-national.cjs --video="完整的 MP4 文件路径"
```

## 重新制作

使用干净的源码副本。Node.js 24、`npm ci`，本机安装 Edge 或 Chrome。合成与录制需要有效的百炼北京工作空间配置、模型访问权限和网络，**以下两个带 `--live` 的步骤会产生服务调用费用**。重录会更新副本里的示例截图，输出文件保存在 `artifacts/national-video/`，请另存已交付版本。

```sh
node docs/national/video/synthesize.cjs --live
node docs/national/video/record.cjs --live
python docs/national/video/build.py
python docs/national/video/build.py --verify-only
```

语音脚本可追加 `--preview` 先听首句。配置见 [voice-config.json](voice-config.json)，使用 `qwen-audio-3.1-tts-plus` 的龙安灵心音色。[百炼语音合成接口](https://help.aliyun.com/zh/model-studio/qwen-audio-tts-http-api)与[音色说明](https://help.aliyun.com/zh/model-studio/qwen-audio-tts-voice-list)列有服务要求。

后期脚本需要 Python 3.10+、Pillow 和支持 libass 的 FFmpeg，可安装 `imageio-ffmpeg` 或用 `FFMPEG_EXE` 指定路径。默认读取本机微软雅黑，可用 `ACCESSAI_FONT` 和 `ACCESSAI_FONT_NAME` 指定有权使用的中文字体。字体、临时音频、账号凭据、模型原始响应和私人图片均不随源码分发。模型响应、浏览器、字体和编码器变化会导致重新制作的文件与原视频摘要不同。
