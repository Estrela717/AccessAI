# AccessAI 国赛材料

- [《地铁无障碍设施检索与换乘规划系统的设计与实现》](AccessAI-national.pdf)共 12 页。第 4 页比较北角与鲗鱼涌换乘，第 7 页复查油塘闸外洗手间问题，第 8 页给出目录检索对照，第 10 至 11 页记录测试和部署。可编辑版本为 [report.html](report.html) 和 [report.css](report.css)。
- [演示说明](video/README.md)提供普通话讲解的章节、讲稿、字幕、录制方式和复验指令。1080p 视频在参赛材料中单独提供。
- [评测记录](evidence/README.md)保留调试前后的记录、错误案例、单独重试和实验限制。
- [项目首页](../../README.md)包含安装、使用、数据范围、团队与第三方声明。

技术报告引用的是生成报告时的项目版本。当前分支保留了该版本的应用和报告，更新了演示视频的讲解、字幕、章节及相关校验材料。

## 从完整 Git 仓库导出

使用 Python 3.10+、Node.js 20.12+ 和非浅克隆的 `national-2026-video` 分支。工作树应已提交，忽略目录中可以放本机配置和原始视频。工具只从当前 Git 提交导出，不会把本机配置或未跟踪文件加入源码压缩包。

```sh
node scripts/verify-national.cjs --video="已交付的 MP4 路径"
node scripts/check-fare-zones.cjs --list
python scripts/package-national.py --audit-only
python scripts/package-national.py --video="已交付的 MP4 路径" --output="artifacts/entry-2026"
```

指定尚不存在的输出目录，脚本不覆盖已有文件。导出目录及同名 ZIP 含技术报告、演示视频、源码 ZIP、字幕、完整 Git 历史、版本清单和 SHA-256 摘要。旧版省赛说明及交付文件不再装入源码 ZIP，历史保留在 Git 中。凭据扫描包括本机密钥、工作空间地址与常见凭据格式，不构成对所有可能敏感信息的保证。

收到离线材料时，可从“复核备份”目录还原历史。以下命令会在新的文件夹内检出参赛分支。

```sh
git clone -b national-2026-video AccessAI-national-2026.bundle AccessAI-review
cd AccessAI-review
git log --oneline
node scripts/verify-national.cjs
```

重新导出的 ZIP 可能因文件时间和压缩实现而改变摘要。核对提交版本请使用包内 `manifest.json` 的 commit、视频和报告摘要。
