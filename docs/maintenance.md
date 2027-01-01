# 内容与网站维护

## 权威资料

| 文件 | 用途 |
| --- | --- |
| `data/cases.json` | 展示案例、作者、模型证据、材料和缺失字段 |
| `data/videos.json` | 完整原版 / 播放版、Release 地址、字节与 SHA-256 |
| `data/topics.json` | 中英文专题说明及案例顺序，slug 用于公开 URL |
| `data/research.json` | 实际检索、访问限制、未采用线索和排除理由 |
| `data/demo-audit.json` | 作者演示入口的可达性观察，不等于完整试玩 |
| `data/link-audit.json` · `data/media-audit.json` | 链接、预览、播放与增量检查，保留原核查日期 |
| [审核档案](archive/unlisted-cases-2026-09-25.json) | 已下架案例的原始记录与理由 |

`data/catalog-index.json`、公开 JSON、目录与 sitemap 由事实源生成，不能独立编辑。这五个受控产物在 GitHub PR 中默认折叠，仍可展开查看；请优先审查 `data/cases.json` 和作者证据。收录规则见 [CONTRIBUTING.md](../.github/CONTRIBUTING.md)，检索与页面契约见 [DESIGN.md](../DESIGN.md)。

## Issue 投稿与补充

1. 优先处理仓库 Issue。核实原作者、模型说明、预览和实际入口，查重后再收录。作者补充资料时更新原条目，保留原收录日期。
2. 把对应的本仓库 Issue 链接放入 `sourceUrl` 或 `evidenceUrls`。目录自动识别并优先展示，保留原始作品和制作记录的链接。
3. 发布后确认线上案例与相关材料可打开。在原 Issue 简短致谢，写明已处理的内容并附实际案例页，再以已完成关闭。仍待核查的内容说明缺口并保留开启状态。已经回复过同一结果的无需重复留言。

## 热点选题

- 按北京时间先检查投稿，再查看今天及未来七天的节日、赛事、模型发布和创作社区热门作品。用日期、节日别名、城市、模型与工具交叉检索，中英文都查。以作者发布、项目源码或官方活动页核对时间和关联。
- 有可查看的三维成果再选题。新作品保持原始发布日期，复用旧案例 ID，不把旧作计入新增。优先提供可试、可看、可读源码的不同入口。缺少合适作品时保留常规首页。
- 限时推荐要给出明确的开始和结束时间，测试前后边界、双语路径和窄屏。到期撤下首页入口，下次日更同步仓库介绍和实拍，保留可分享的专题地址。参见 [F-0007](features/F-0007-seasonal.md)。

## 收录与下架

模型记录在 `modelLabel`。仅在作者明确说明 Claude Code 用于制作或同题对照时，填写 `claudeCode` 为 `creation` 或 `comparison`，并在作品说明、署名工具或证据说明中注明出处。补资料保留原始 `addedAt`。若原作者希望用特定文字链接到原始提示词，可连同 `promptUrl` 提供中英文 `promptLinkLabel`。

1. 回到原作者文章、帖子或仓库确认模型归属。跨平台转载、同一作品的多个阶段或合集不重复计数；混合流程逐项记录模型、资产与人工职责。
2. 分开记录 `sourceDate`、`addedAt`、`observedAt`。首次发布日期无法确认时保持 null，仓库提交日或今天的收录日不能代替首发。
3. 完整获取并实际查看成果图或录像。检查响应类型和文件内容，不能把 HTML 响应、输入参考图或宣传封面当作成果预览。作者演示有硬件限制时如实注明。
4. 将实际检索范围、受限平台和排除理由追加到研究资料。增量检查只更新本次真实访问的记录，不把本轮日期改写成全库复查。
5. 预览失效且无可播放录像时从展示库撤下，并保存原记录和原因；仅有来源或演示入口不能代替可查看成果。恢复须有新的可核查媒体。

提示词优先链接回原文，短摘录按同页合计限制。署名、可编辑工程、原作者自述和独立验证分别说明；不能把公开入口写成已独立复现或已获得商业许可。

## 分步对照与提示词

在 `data/cases.json` 记录模型、对照依据和两个演示。对照专题要求明确的对照标签。第二版地址也要进入 `evidenceUrls`。逐一打开对应页面再填写 `demoPair`，仅有成品截图或联合署名不填。两个版本仍占一条案例记录。

当前专题的首项为带 `comparisonSteps` 的作品。每步记录稳定的片段 ID、双语操作和两组图与链接。最后一步使用作品主图与成对的演示。调整选题时同步更新专题说明、README 操作示例与测试，并确认每个公开片段仍有落点。

原始提示词筛选只认 `full`、`full-linked` 和 `full-prompt-*` 加非空 `promptUrl`。完整任务不代表公布了后续全部追问。其他状态保留在档案中供核查。

## 动手练习

轮换选题时在 `data/topics.json` 的 `hands-on` 选集保留六件作品，先核对每件作品的演示、源码与完整任务，再在 [练习文案](../scripts/static-pages/exercises.mjs) 补齐两种语言。首项同时更新双语 README 和站点专题推荐。第一项若为多版本对照，逐个打开版本链接并确认署名、画面与原始参考图。单项练习只需该案例已核实的主图和演示。通过 `npm run catalog` 生成，正常日更无需再改选题。

## 完整 X 录像

同一原帖的每个片段保留最高码率原版和原平台提供的较小完整播放版。下载前确认作者、帖子及媒体 ID；下载后核对 MIME、Content-Length、来源时长、字节数和 SHA-256，并对两版本进行完整解码。不能裁剪、转码或把其他模型的片段归为 Astra。

严格解码示例：

```sh
ffmpeg -v error -xerror -err_detect explode -i FILE -f null -
```

检查失败须定位原因后再发布。名义帧率时间基导致的 null 输出 DTS 警告可用 `-fps_mode passthrough -enc_time_base demux` 保留输入精度复核；这不是修改原 MP4 或绕过损坏。记录实际命令、结果及来源时长误差，不只写“可播放”。

媒体发布到 GitHub Release，核对服务器附件尺寸与 digest，再关联 `data/videos.json` 和案例的 `archivedVideos`。清单中的播放版可使用 `delivery: "release"` 直接为案例页提供完整录像。旧的站内 `/videos/` 地址使用 Pages 工作流从 Release 获取的文件。MP4、调研下载与本地交接资料留在 Git 之外；第三方媒体的权利与移除入口照常保留。

## 生成、验证与发布

使用 Node.js 22.22.0+，推荐 `.node-version` 固定的 22.22.0。在本项目 Git 根执行：

```sh
npm ci
npm run catalog
npm run check
npm run lint
npm run build
npm start
```

运行 `npm run catalog` 更新 [中文首页](../README.md)、[英文首页](en/README.md)、[案例目录](catalog/README.md)、[收录记录](catalog/updates.md)、轻量索引、公开 JSON 和 sitemap。改案例从 `data/cases.json` 入手，自动生成区块外的介绍与截图按需修改。

`npm run lint` 和 `npm run format` 会加载 [Oxlint](../scripts/config/oxlint.json) 和 [Oxfmt](../scripts/config/oxfmt.json) 规则。直接调用工具或配置编辑器时，请显式指定对应配置文件。要只检查某个文件的格式，可运行 `npm run format -- --check vite.config.ts`。

`check` 验证数据、行为和 TypeScript；`build` 校验导出页面与本地资源，`start` 在默认 4173 端口预览 `dist/client`。`npm run dev` 供 React 首页开发；独立详情、专题和分页目录需要构建后预览。Windows Node 24+ 的兼容构建使用官方 npm 发行的 Node 22.22.0。

`npm run dev` 启动前自动准备轻量索引与单条 JSON，因此刚克隆也能打开首页弹窗。专题的作品与顺序改 `data/topics.json`，页面样式改 `public/static-pages.css`，模板与文案在 `scripts/static-pages/`。

构建后运行 `node scripts/fetch-videos.mjs` 可在本地预览使用 `/videos/` 地址的录像。下载流先写入临时文件，长度和 SHA-256 均与清单匹配才替换 `dist/client/videos/` 中的播放文件。Pages 发布自动执行这一步。标记为 Release 分发的录像直接从 GitHub 加载，验证时同时检查播放器能否播完及原版下载是否可达。

发布前同时检查普通构建与 Pages 子路径构建：在命令环境设置 `GITHUB_PAGES=true`，再运行 `npm run build`。本地浏览器需实际检查中文 / 英文、筛选与清除、复制或新标签链接、静态详情、旧 `#case=`、视频与失败回退。桌面、手机和窄屏应无页面横向溢出；检查控制台，并保存真实截图。

当前只保留项目首页和英文介绍使用的四张网站实拍与 `public/share.jpg`。截图更新时同步中英文引用和 [媒体说明](README.md#网站实拍)，确认分享封面一致，删除被替换且无当前消费者的旧图。素材不能用生成图替代真实页面；不提交本地迁移 README、缓存或构建产物。

面向 `main` 的 PR 运行检查、lint 和 Pages 构建，并用 `git diff --exit-code --stat` 确认受控的派生文件已随源数据提交。PR 不下载视频、不部署，也没有 Pages 写权限。[Pages 工作流](../.github/workflows/pages.yml) 在推送 `main` 或手动发布时才获取并校验完整播放文件，再部署。部署后核对公开 JSON、双语详情、metadata、截图和媒体地址；必要时全量 GET 新视频并比对 hash。

## 对外引用

分享时使用当前统计与真实截图，保留作品名、原作者和来源链接；自己的练习建议不能当成原作者提示词或已经执行的实验。公开可看和署名不等于取得再发布许可。比较 GitHub 流量与 Star 时使用相同观察窗口，不据累计数字归因于某篇帖子。

## Analytics

正式站点通过 [CountAPI](https://countapi.mileshilliard.com/) 分别累计可见页面打开次数和 GitHub Star 按钮点击次数。每份页面文档只计一次打开，刷新会重新计入，筛选与弹窗不另计。启用浏览器的 Do Not Track 或 Global Privacy Control 可关闭这两项请求。计数请求不附带 Cookie、来源页、网址参数或访客标识。服务方会收到 IP 地址、浏览器类型等常规网络信息。

The published site uses CountAPI for two public totals, visible page loads and clicks on GitHub Star links. Enable Do Not Track or Global Privacy Control to opt out. Requests omit cookies, referrers, search terms and user IDs. The service receives standard network information such as your IP address and browser type.

公开计数可能被拦截、重复触发或人为修改，只用来观察趋势。Star 点击不能证明访客已收藏。仓库实际 Star 总数及访问来源以 GitHub 数据为准。流量接口返回滚动窗口，相邻快照不可相加。每日快照仅在本机保存，不提交访问明细或密钥。

## 原生 GIF 核查

GIF 分组的字段与交互见 [F-0001](features/F-0001-gif-gallery.md#设计)。完整 GET 原始文件，核对 GIF 格式、帧数、每帧时长与尺寸；所有帧需解码且至少两帧不同。记录原始 SHA-256，不重编码成替代动画。将同一文件的首帧编码为 JPEG，放入 Release 并标注提取来源；GIF 卡片与详情默认自动播放；停止或系统减少动态效果时显示首帧，用户仍可手动播放。新增后检查双语分类链接、独立统计、播放 / 停止、原文件入口和 README 动图。

## 核查记录

日常收录日期和作品清单见 [按日期浏览](catalog/updates.md)，检索范围和排除理由见 [研究记录](../data/research.json)，预览与视频检查见 [媒体记录](../data/media-audit.json)。新增核查证据归入对应数据文件。流程变化在本页维护，避免重复抄录每日统计。

[2026 年 10 月至 12 月 15 日的逐次验证](https://github.com/carpentry-liu/awesome-astra-3d/blob/0b8fd4b630ebdc291297f1bcc40691a018e506fd/docs/maintenance.md#内容验证2026-12-15) 包含当时的适用范围、测试环境和已知限制。
