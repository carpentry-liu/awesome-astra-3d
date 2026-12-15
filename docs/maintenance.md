# 内容与网站维护

## 权威资料

| 文件 | 用途 |
| --- | --- |
| `data/cases.json` | 展示案例、作者、模型证据、材料和缺失字段 |
| `data/videos.json` | 完整原版 / 播放版、Release 地址、字节与 SHA-256 |
| `data/topics.json` | 四个专题的中英文说明及案例顺序；slug 用于公开 URL |
| `data/research.json` | 实际检索、访问限制、未采用线索和排除理由 |
| `data/demo-audit.json` | 作者演示入口的可达性观察，不等于完整试玩 |
| `data/link-audit.json` · `data/media-audit.json` | 链接、预览、播放与增量检查，保留原核查日期 |
| [审核档案](archive/unlisted-cases-2026-09-25.json) | 已下架案例的原始记录与理由 |

`data/catalog-index.json`、公开 JSON、目录与 sitemap 由事实源生成，不能独立编辑。这五个受控产物在 GitHub PR 中默认折叠，仍可展开查看；请优先审查 `data/cases.json` 和作者证据。收录规则见 [CONTRIBUTING.md](../CONTRIBUTING.md)，检索与页面契约见 [DESIGN.md](../DESIGN.md)。

## 收录与下架

模型记录在 `modelLabel`。仅在作者明确说明 Claude Code 用于制作或同题对照时，填写 `claudeCode` 为 `creation` 或 `comparison`，并在作品说明、署名工具或证据说明中注明出处。补资料保留原始 `addedAt`。若原作者希望用特定文字链接到原始提示词，可连同 `promptUrl` 提供中英文 `promptLinkLabel`。

1. 回到原作者文章、帖子或仓库确认模型归属。跨平台转载、同一作品的多个阶段或合集不重复计数；混合流程逐项记录模型、资产与人工职责。
2. 分开记录 `sourceDate`、`addedAt`、`observedAt`。首次发布日期无法确认时保持 null，仓库提交日或今天的收录日不能代替首发。
3. 完整获取并实际查看成果图或录像。检查响应类型和文件内容，不能把 HTML 响应、输入参考图或宣传封面当作成果预览。作者演示有硬件限制时如实注明。
4. 将实际检索范围、受限平台和排除理由追加到研究资料。增量检查只更新本次真实访问的记录，不把本轮日期改写成全库复查。
5. 预览失效且无可播放录像时从展示库撤下，并保存原记录和原因；仅有来源或演示入口不能代替可查看成果。恢复须有新的可核查媒体。

提示词优先链接回原文，短摘录按同页合计限制。署名、可编辑工程、原作者自述和独立验证分别说明；不能把公开入口写成已独立复现或已获得商业许可。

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

`catalog` 同步中英文 README 自动统计与最新收录、CATALOG、UPDATES、轻量索引、公开 JSON 和 sitemap。`check` 验证数据、行为和 TypeScript；`build` 校验导出页面与本地资源，`start` 在默认 4173 端口预览 `dist/client`。`npm run dev` 供 React 首页开发；独立详情、专题和分页目录需要构建后预览。Windows Node 24+ 的兼容构建使用官方 npm 发行的 Node 22.22.0。

`npm run dev` 启动前自动准备轻量索引与单条 JSON，因此刚克隆也能打开首页弹窗。专题的作品与顺序改 `data/topics.json`，页面样式改 `public/static-pages.css`，模板与文案在 `scripts/static-pages/`。

构建后运行 `node scripts/fetch-videos.mjs` 可在本地预览使用 `/videos/` 地址的录像。下载流先写入临时文件，长度和 SHA-256 均与清单匹配才替换 `dist/client/videos/` 中的播放文件。Pages 发布自动执行这一步。标记为 Release 分发的录像直接从 GitHub 加载，验证时同时检查播放器能否播完及原版下载是否可达。

发布前同时检查普通构建与 Pages 子路径构建：在命令环境设置 `GITHUB_PAGES=true`，再运行 `npm run build`。本地浏览器需实际检查中文 / 英文、筛选与清除、复制或新标签链接、静态详情、旧 `#case=`、视频与失败回退。桌面、手机和窄屏应无页面横向溢出；检查控制台，并保存真实截图。

当前只保留 README 使用的四张网站实拍与 `public/share.jpg`。截图更新时同步中英文引用和 [媒体说明](media/README.md)，确认分享封面一致，删除被替换且无当前消费者的旧图。素材不能用生成图替代真实页面；不提交本地迁移 README、缓存或构建产物。

面向 `main` 的 PR 运行检查、lint 和 Pages 构建，并用 `git diff --exit-code --stat` 确认受控的派生文件已随源数据提交。PR 不下载视频、不部署，也没有 Pages 写权限。[Pages 工作流](../.github/workflows/pages.yml) 在推送 `main` 或手动发布时才获取并校验完整播放文件，再部署。部署后核对公开 JSON、双语详情、metadata、截图和媒体地址；必要时全量 GET 新视频并比对 hash。

## 内容验证（2026-12-15）

新增 17 件当日发布的 GPT-6.3 Astra 作品，目录共 863 件。3 段 X 录像分别保留完整原版和播放版，14 条 B 站视频在原站验证起播。核对 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-12-15) 的 23 个文件与 SHA-256。另按 [#29](https://github.com/carpentry-liu/awesome-astra-3d/issues/29) 补充《亚洲一号》建模仓库与两段提示词原文。

新增 [GPT-6.3 Astra](https://carpentry-liu.github.io/awesome-astra-3d/?group=astra63&order=newest#collection) 与 [Claude Code](https://carpentry-liu.github.io/awesome-astra-3d/?group=claude-code&order=newest#collection) 视图。前者 68 件，后者 7 件参与制作、4 件用于对照。详见 [F-0003 验证](features/F-0003-discovery/04-测试.md) 和 [本轮实拍](media/README.md)。

## 内容验证（2026-12-14）

收录 12 月 12 日至 14 日首发的 24 个案例。Astra 新增 23 件，Fable 5.2 新增一项三模型灯塔对照，总计 846 条记录。

| 范围 | 实际检查 |
| --- | --- |
| X 原片与预览 | 13 段录像各保留最高码率原版和原平台完整播放版。26 份 MP4 共 1,093,238,254 字节，经严格 FFmpeg 全长解码。圆明园与新版《清明上河图》保留原帖完整成片，同一份清明档案提供两版。GitHub 返回的大小和 SHA-256 与 26 份视频及 21 张预览一致。[媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-12-14) |
| B 站来源 | 8 条原作者录像在 Chrome 起播，页面的 8 张剧照取自对应视频。两个虹桥版本分别来自数字生命卡兹克和 _不是小火龙。 |
| 作者演示与工程 | 《桃花源记》动画版完成启动，扶桑神树切到十日树冠，鸾鸟切到装甲拆解，DeepSeek-chan 角色在拖动时响应。两份作者 ZIP 通过 CRC，两段原站录像通过全长解码。Afterlight 和高圆寺站的公开录像均可在档案中播放。 |
| 本地命令 | `npm.cmd run catalog`、`npm.cmd run check` 与 `npm.cmd run lint` 通过，35 项测试通过。普通与 Pages 构建各核查 1,748 个静态页、37,960 条本地引用、846 份详情 JSON 和 1,749 个 sitemap URL。 |
| 页面与截图 | 1440 像素桌面、390 与 320 像素移动端通过宽度检查，双语独立档案及浏览器入口核对通过。更新四张生产页面实拍和网站分享图。 |

[四张网站实拍](media/README.md) · [本轮收录](../UPDATES.md#2026-12-14--24-个案例)

## 内容验证（2026-12-12）

补录 12 月 8 日至 12 日的 24 件三维作品，包括 22 件 Astra、2 件 Fable 5.2。两件 Runblob 原生 GIF 来自 12 月 6 日，目录共 822 条。GPT-6.3 Astra 的发布说明已加入中英文入口，发布前的作品沿用作者标注。

| 范围 | 实际检查 |
| --- | --- |
| X 完整录像 | 12 段各保留最高码率原版和原平台播放版。24 个 MP4 共 1,199,881,370 字节，通过 FFmpeg 全长解码。服务器核对 41 项附件的大小与 SHA-256。 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-12-12) |
| B 站来源 | 6 条作者原片在 Chrome 起播。金鱼群游与《天环》采用原片第 71 秒和第 25 秒的成果画面。 |
| 作者演示与工程 | 四组 Astra 与 Neon 同屏打开，悬浮山切到飞瀑石拱，太空电梯与发动机切到拆解，第一舰队切到前锋视角。五个源码 ZIP 通过 CRC，六段作者自托管影片通过全长解码。 |
| 原生 GIF | 星象馆 12 帧、攀岩馆 10 帧，原始文件完成全帧解码。Chrome 通过自动播放、暂停、恢复和减少动态效果检查。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check` 和 `npm.cmd run lint` 通过，35 项测试通过。普通和 Pages 构建各核查 1,698 个静态页、36,818 条本地引用、822 份详情 JSON 和 1,699 个 sitemap URL。 |
| 浏览器 | 本地通过 26 项。12 段新录像、三段历史录像和详情弹窗播到结尾。宽屏与窄屏没有横向溢出，案例站控制台无错误或警告。 |
| 发布体积 | Pages 内容估算为 992,874,810 字节，含 405 段历史播放文件。新录像由本仓库的 Release 提供。 |

[四张网站实拍](media/README.md) · [本轮收录](../UPDATES.md#2026-12-12--26-个案例)

## 内容验证（2026-12-07）

新增 15 件 Astra、2 件 Claude Fable 5.2 和 1 件原生 GIF，目录共 796 条。17 件三维作品中，7 日首发 6 件、6 日首发 11 件。磁带贴纸补录自 ChatCut 11 月 15 日的原文。

| 范围 | 实际检查 |
| --- | --- |
| X 完整录像 | 15 段各保留最高码率原版和原平台播放版。30 个 MP4 共 627,343,979 字节，通过 FFmpeg 全长解码。Release 共 49 个附件，GitHub 返回的文件大小与 SHA-256 均匹配。 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-12-07) |
| 来源与 B 站录像 | 冰面拉力赛按 X 附件 ID 追溯到原视频发布者。3 条 B 站原帖的完整文件通过解码，Chrome 实测在原作者页起播。 |
| 作者演示与工程 | 昆仑天宫按 2 切到玉桥，同屏对照加载了 Astra 与 Neon，领航员号按 4 显示八组标注，果冻河豚按 1 后膨胀读数从 0% 到 35%。3 个源码 ZIP 共 41 项通过 CRC，3 段作者展示片完成全长解码。 |
| 原生 GIF | 960 × 960、8 个不同帧，每帧 150 毫秒且含透明背景。Chrome 验证分类和详情自动播放、暂停、恢复与减少动态效果设置。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check` 和 `npm.cmd run lint` 通过，共 35 项测试。普通和 Pages 构建各核查 1,646 个静态页、35,726 条本地引用、796 份详情 JSON 与 1,647 个 sitemap URL。 |
| 浏览器 | `node work/2026-12-07/browser-qa.mjs` 本地通过 26 项检查。15 段新录像、三段历史录像和一个详情弹窗播到结尾。桌面、手机和窄屏无横向溢出，控制台错误与警告均为零。 |
| 发布体积 | Pages 内容估算为 992,225,292 字节，包含 405 段历史播放文件。新增录像通过本仓库 Release 播放。 |

中英文 README 更新了预览和跳转。 [四张实拍](media/README.md)

## 内容验证（2026-12-06）

覆盖北京时间 12 月 5 日和 6 日。新增 14 件 Astra 和 3 件 Claude Fable 5.2，其中 5 日首发 9 件、6 日首发 8 件。蒸汽火车和 Toycraft 各补一段新录像，目录共 778 条。

| 范围 | 实际检查 |
| --- | --- |
| X 完整录像 | 13 段各保留最高码率原版和原平台播放版，26 个 MP4 共 401,777,637 字节。执行 FFmpeg 全长解码，GitHub 返回的 44 个 Release 附件尺寸与 SHA-256 均匹配。 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-12-06) |
| B 站原片 | 5 个新案例和 Toycraft 的原片均通过全长解码，Chrome 在原作者页验证实际起播，其中 Toycraft 实机长 30 分 47.7 秒。 |
| 演示与工程 | 九龙城寨浏览器实测按 4 显示八组拆解标注，13 项源码 ZIP 通过 CRC，24.07 秒作者展示片通过全长解码。 |
| 模型与动图 | 两件标为 GPT-6.3 Astra 的作品记录作者自己的灰测或路由标注。ChatCut 原有 9 帧 GIF 在分类和详情的自动播放、暂停、恢复和减少动态效果设置均实测通过。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check` 和 `npm.cmd run lint` 通过，共 35 项测试。普通和 Pages 子路径构建各核查 1,608 个静态页、34,840 条本地引用、778 份详情 JSON 与 1,609 个 sitemap URL。 |
| 浏览器 | `node work/2026-12-06/browser-qa.mjs` 本地通过 25 项检查。13 段新录像、四段历史录像和一个详情弹窗播到结尾。桌面、手机和窄屏无横向溢出，控制台错误与警告均为零。 |
| 发布体积 | Pages 内容估算为 991,742,080 字节，包含 405 段旧播放文件。新增 13 段通过本仓库 Release 播放。 |

中英文 README 更新了预览和跳转。 [四张实拍](media/README.md)

## 内容验证（2026-12-04）

新增 11 件 Astra、2 件 Claude Fable 5.2 和 1 件原生 GIF。三维作品中，12 月 4 日原帖 5 件、12 月 3 日 8 件。另补录 ChatCut 11 月 15 日发布的 ON AIR 动图和《Serpent’s Sun》的后续录像，目录共 761 条。

| 范围 | 实际检查 |
| --- | --- |
| X 完整录像 | 15 段各保留最高码率原版和原平台播放版，30 个 MP4 共 768,648,063 字节。FFmpeg 全长解码通过，47 个 Release 附件的字节数和 SHA-256 与本地一致。 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-12-04) |
| 演示与工程 | 悬空寺实测按 4 拆解并显示八组构件，12 项源码 ZIP 通过 CRC，24.07 秒作者展示片全长解码通过。克尔黑洞的顶部视角和光子环开关实测生效。 |
| B 站原片 | 54.93 秒维生素 C 短片通过全长解码，Chrome 打开作者页后实际起播。 |
| 原生 GIF | ChatCut Flare 的 1280 × 720 动图共 9 帧，1.62 秒循环。Chrome 验证分类与详情自动播放、暂停、恢复和减少动态效果设置。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check` 和 `npm.cmd run lint` 通过，共 35 项测试。普通和 Pages 子路径构建各核对 1,574 个静态页、34,126 条本地引用、761 份详情 JSON 与 1,575 个 sitemap URL。 |
| 浏览器 | `node work/2026-12-04/browser-qa.mjs` 本地通过 27 项场景，15 段新录像、四段历史录像和一个详情弹窗播到结尾。桌面、手机和窄屏无横向溢出，控制台错误与警告均为零。 |
| 发布体积 | 估算 Pages 构建内容为 991,308,545 字节，包含 405 段历史播放文件。新增录像通过本仓库 Release 播放。 |

两份 README 的预览跳转和四张截图已更新。 [网站实拍](media/README.md)

## 内容验证（2026-12-03）

新增 10 件 Astra、2 件 Claude Fable 5.2 和 1 件原生 GIF，补充雪橇对照和《Exponential》飞船完工版，目录共 747 条。新收录的三维作品中，12 月 3 日原帖 5 件、12 月 2 日 6 件、12 月 1 日 1 件。向日葵 GIF 补录自 11 月 9 日 Runway 原文。

| 范围 | 实际检查 |
| --- | --- |
| X 完整录像 | 14 段各保留最高码率原版和原平台播放版，共 803,819,598 字节，28 个 MP4 通过 FFmpeg 全长解码。42 个 Release 附件的尺寸和 SHA-256 均核对通过。 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-12-03) |
| 作者演示与工程 | 红岸基地实测按 4 展开天线、地面和地下机房，显示八组标注。源码 ZIP 共 14 项通过 CRC，24.07 秒作者自托管录像全长解码。《Serpent’s Sun》在本次 Chrome 检查限制自动化访客试玩，案例页有完整录像。 |
| 原生 GIF | Runway 的 512 × 512 向日葵动图包含 12 个不同帧，循环 1.8 秒。Chrome 验证分类与详情自动播放、暂停、恢复和减少动态效果设置。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check` 和 `npm.cmd run lint` 通过，共 35 项测试。普通和 Pages 子路径构建各核对 1,544 个静态页、33,412 条本地引用、747 份详情 JSON 与 1,545 个 sitemap URL。 |
| 浏览器 | `node work/2026-12-03/browser-qa.mjs` 本地通过 24 项场景。14 段新增录像、三段历史录像和一个详情弹窗逐一播到结尾。桌面、手机和窄屏无横向溢出，控制台错误与警告均为零。 |
| 发布体积 | 估算 Pages 发布内容为 990,917,705 字节，包含 405 段历史播放文件。新增 14 段由本仓库 Release 提供在线播放。 |

中英文 README 刷新作品预览与直达链接。 [四张页面实拍](media/README.md)

## 内容验证（2026-12-02）

新增 15 件 Astra、2 件 Claude Fable 5.2 和 1 件原生 GIF，补充《三国塔防》的街亭关卡，目录共 734 条。新收录原帖中，12 月 2 日 6 件、12 月 1 日 11 件。堪萨斯风暴的 Neon 版于 12 月 2 日补发。木雕龙转台为 11 月 6 日公开的补录案例。

| 范围 | 实际检查 |
| --- | --- |
| X 完整录像 | 16 段各保留最高码率原版和原平台播放版，共 550,317,700 字节，32 个 MP4 通过 FFmpeg 全长解码。47 个 Release 附件的尺寸和 SHA-256 均核对通过。 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-12-02) |
| 作者媒体与演示 | 《夜纺》、海上木屋、四道同题 Three.js 的 B 站原片全长解码，并在作者页面启动播放。敦煌与三星堆在 Chrome 按 4 后实际呈现拆解与八组构件标注。每个源码 ZIP 的 16 项通过 CRC，两段作者自托管录像全长解码。 |
| 原生 GIF | Segmind 的 960 × 960 木雕龙动图包含 9 个不同帧，循环 1.8 秒。Chrome 验证分类与详情自动播放、暂停、恢复及减少动态效果设置。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check` 和 `npm.cmd run lint` 通过，共 35 项测试。普通和 Pages 子路径构建各核对 1,518 个静态页、32,866 条本地引用、734 份详情 JSON 与 1,519 个 sitemap URL。 |
| 浏览器 | `node work/2026-12-02/browser-qa.mjs` 本地通过 26 项场景，16 段新增 Release 录像逐段播到结尾，三段历史录像与一个详情弹窗也实测完整播放。1440、390 与 320 像素宽度无横向溢出，控制台错误与警告均为零。 |
| 发布体积 | 估算 Pages 发布内容为 990,564,076 字节，包含 405 段历史播放文件。新增的 16 段由本仓库 Release 提供在线播放。 |

中英文 README 刷新作品预览与直达链接。 [四张页面实拍](media/README.md)

## 内容验证（2026-12-01）

新增 13 件 Astra、2 件 Claude Fable 5.2 和 1 件原生 GIF，补充 1 件已有作品的录像，目录共 716 条。按已确认的原帖日期，12 月 1 日 2 件、11 月 30 日 8 件、11 月 29 日 4 件、11 月 28 日 1 件。江南沙盘的成片原帖发于 11 月 30 日。Predis.ai 的咖啡杯 GIF 生成于 11 月 8 日，首发日期待确认。

| 范围 | 实际检查 |
| --- | --- |
| X 完整录像 | 15 段各保留最高码率原版和原平台播放版，共 473,149,959 字节，30 个 MP4 通过 FFmpeg 全长解码。45 个 Release 附件的尺寸与 SHA-256 均核对通过。《大唐上元夜》补入作者对照录像。 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-12-01) |
| 作者媒体与演示 | 两段 B 站录像全长解码并在作者页面启动播放。江南沙盘在 Chrome 按 4 后实际展开高架、街巷和地铁，ZIP 的 17 项均通过 CRC。《8848》的作者试玩页在本次检查停在加载，案例页提供作者完整录像。 |
| 原生 GIF | Predis.ai 的 960 × 960 咖啡杯动图包含 8 个不同帧，循环长度 1.6 秒。Chrome 验证分类、详情自动播放、暂停、恢复及减少动态效果设置。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check` 和 `npm.cmd run lint` 通过，共 35 项测试。普通构建和 Pages 子路径构建各核对 1,480 个静态页、31,988 条本地引用、716 份详情 JSON 与 1,481 个 sitemap URL。 |
| 浏览器 | `node work/2026-12-01/browser-qa.mjs` 在本地通过 24 项场景，15 段新增 Release 录像和两段历史 Pages 录像逐段播到结尾，详情弹窗也实测完整播放。桌面、手机、双语和旧分享地址通过，1440、390 与 320 像素宽度无横向溢出，受测页面的控制台错误与警告均为零。 |
| 发布体积 | 估算 Pages 发布内容为 990,070,024 字节，包含 405 段历史播放文件。新增的 15 段由本仓库 Release 提供在线播放。 |

中英文 README 刷新作品预览与直达链接。 [四张页面实拍](media/README.md)

## 内容验证（2026-11-30）

新增 15 件 Astra、3 件 Claude Fable 5.2 和 1 件原生 GIF，目录共 700 条。已确认日期的作品中，4 件为 11 月 30 日、9 件为 11 月 29 日、1 件为 11 月 28 日。Fini 的两个实验按作者目录记作 11 月 27 日，GifBunny 动图原文日期为 11 月 15 日。Shadewick 和 Blender 小三角龙的首次公开日期待确认。

| 范围 | 实际检查 |
| --- | --- |
| X 完整录像 | `py -3.13 work/2026-11-30/prepare-selected-media.py` 核对原帖、作者与全部附件。13 段录像各保留最高码率原版和原平台播放版，共 678,198,742 字节，26 个 MP4 通过全长解码。41 个 Release 附件尺寸与服务端 SHA-256 一致。 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-30) |
| 作者媒体与演示 | 5 段 B 站录像全长解码，`external-playback.mjs` 检查原帖可启动播放。《山城飞线》的作品页实测从 4 分 45 秒开始。Fini 两个演示按 4 实际展开三层，两个源码 ZIP 各 16 项通过 CRC，作者自托管 MP4 全长解码。Shadewick 实测进入森林并移动。飞车 GLB 头部与文件全长匹配，包含 20 个网格。 |
| 原生 GIF | GifBunny 的 512 × 512 GIF 含 8 个不同帧，循环 800 毫秒。Chrome 验证分类、详情自动播放、暂停恢复及减少动态效果。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check` 和 `npm.cmd run lint` 通过，共 35 项测试。普通与 Pages 子路径各核对 1,448 个静态页、31,316 条本地引用、700 份详情 JSON 与 1,449 个 sitemap URL。 |
| 浏览器 | `node work/2026-11-30/browser-qa.mjs` 在本地 Pages 子路径通过 22 项场景，13 段新增 Release 录像、两段早期 Pages 录像与弹窗录像均播到结尾。桌面、手机、双语和旧分享地址通过，1440、390 与 320 像素宽度无横向溢出，受测页面无控制台错误和警告。 |
| 发布体积 | 构建内容预计 989,639,448 字节，405 段较早的播放文件随 Pages 发布。新增 13 段播放文件由本仓库 Release 提供字节流。 [发布方案](refactoring/REF-0002-catalog-build/01-动机与方案.md) |

中英文 README 刷新作品直达预览与分享封面。 [四张页面实拍](media/README.md)

## 内容验证（2026-11-28）

新增 14 件 Astra 作品、3 件 Claude Fable 5.2 作品与 1 件原生 GIF，目录共 681 条。按上海时间，7 件首发于 11 月 28 日，9 件首发于 11 月 27 日。Oraclip 的 GIF 首发于 11 月 6 日，The Broken Sky 的首次公开发布日期待确认。

| 范围 | 实际检查 |
| --- | --- |
| 完整 X 录像 | `py -3.13 work/2026-11-28/prepare-media.py` 核对原帖、作者和媒体 ID。12 段附件各保留最高码率原版与完整原平台播放版，共 981,530,012 字节，均通过 FFmpeg 全长解码。服务器尺寸与 SHA-256 核对 35 个 Release 附件，包括 11 张真实预览。 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-28) |
| 作者媒体 | 4 段 B 站录像通过全长解码，`external-playback.mjs` 与 `external-retry.mjs` 确认均能启动。The Broken Sky 的 37.37 秒 Reddit 短实录播到结尾，作者 B 站长片也能启动。故宫角楼按 4 进入 100% 结构拆解，源码 ZIP 通过 CRC。VIBEVILLE 实拍成功，飞船与 Felix 的作者页核查到资源加载阶段。 |
| 原生 GIF | Oraclip 发布的 414 × 414 GIF 共 9 帧，帧间隔均为 200 毫秒。Chrome 收到的原始字节与 cURL 及 urllib 的 SHA-256 一致，分类和详情的自动播放、暂停、恢复和减少动态效果均通过。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check` 和 `npm.cmd run lint` 通过，共 34 项测试。普通和 Pages 子路径的 `npm.cmd run build` 各核查 1,408 个静态页、30,400 条本地引用、681 份详情 JSON 与 1,409 个 sitemap 地址。发布文件预计 989,125,430 字节，含 405 段站内录像。 |
| 网站 | `node work/2026-11-28/browser-qa.mjs` 在本地 Pages 子路径通过 18 项场景。12 段本轮新增站内录像全部播到结尾，桌面、手机、静态详情、双语和旧分享地址均可访问。1440、390 和 320 像素宽度无横向溢出，受测页面无控制台错误和警告。 |

中英文 README 刷新成果图、作品直达链接与分享封面。 [四张页面实拍](media/README.md)

## 内容验证（2026-11-27）

新增 14 件 Astra 作品、2 件 Claude Fable 5.2 作品与 1 件原生 GIF，目录共 663 条。按上海时间，4 件首发于 11 月 27 日，8 件首发于 11 月 26 日。其余四件三维作品发表于 11 月 24–25 日，Kingy AI 的 GIF 首发于 11 月 5 日。

| 范围 | 实际检查 |
| --- | --- |
| 原始录像 | `py -3.13 work/2026-11-27/prepare-media.py` 核对 11 个 X 作者原帖、发布时间和全部 11 段附件。22 个最高码率原版与原平台播放版共 239,811,130 字节，均通过 FFmpeg 全长解码。Release 的 34 个附件尺寸和 SHA-256 一致，包括 11 张成果帧和 1 个原始 GIF。 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-27) |
| 作者演示与外部录像 | `node work/2026-11-27/demo-retry.mjs` 在支持 WebGPU 的 Chrome 中实测 Cloud Pass 的滚动控制与光与破片的光点交互。两段 B 站录像均通过全长解码，`bili-start.mjs` 与 `bili-retry.mjs` 确认原帖开始播放。三段 Reddit 画面在 `external-player.mjs` 中播到结尾，时长 70、10、10 秒。漓江的配乐随作者原帖播放。 |
| 原生 GIF | Kingy AI 的公开 Sunburst API 输出经完整 GET 和逐帧解码，512 × 512、10 帧各 200 毫秒。浏览器检查了列表与详情的自动播放、暂停、恢复和减少动态效果。作者站会按客户端提供 WebP 动图，案例使用 Release 中经 SHA-256 核对的原始 GIF，并保留作者原站链接。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check` 和 `npm.cmd run lint` 通过，共 34 项测试。普通与 GitHub Pages 子路径的 `npm.cmd run build` 各核查 1,372 个静态页、29,644 条本地引用、663 份详情 JSON 与 1,373 个站点地图地址。 |
| 网站 | `node work/2026-11-27/browser-qa.mjs` 在本地 Pages 子路径通过 17 项检查，11 段新归档录像均播到结尾。首页、最新筛选、双语详情和旧分享地址通过。1440、390 与 320 像素下无页面横向溢出，受测页面无控制台错误或警告。 |

中英文 README 更新了案例预览、作品直达链接和分享封面。 [四张页面实拍](media/README.md)

## 内容验证（2026-11-26）

新增 8 件 Astra 作品和 3 件 Claude Fable 5.2 作品，目录共 646 条。按上海时间，5 件首发于 11 月 26 日，6 件为 11 月 25 日补录。

| 范围 | 实际检查 |
| --- | --- |
| 原始录像 | `py -3.13 work/2026-11-26/prepare-media.py` 对照 9 个 X 原帖和全部 10 段附件。20 个原版与原平台播放版共 426,536,346 字节，均通过 FFmpeg 全长解码。Release 上 26 个附件的尺寸与 SHA-256 核对通过，包括 6 张实际截帧。 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-26) |
| Reddit 与 GIF | `node work/2026-11-26/external-player.mjs` 实播两位原作者的完整公开静音画面，时长 52.50 秒和 24.53 秒。GIF 列表和详情复测首帧、自动播放、暂停、恢复与减少动态效果。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check`、`npm.cmd run lint` 通过，共 34 项测试。普通与 Pages 子路径的 `npm.cmd run build` 核查 1,336 个静态页、28,816 条本地引用、646 份详情 JSON 与 1,337 个站点地图地址。 |
| 页面 | `node work/2026-11-26/browser-qa.mjs` 通过 16 项检查，10 段新归档录像均播到结尾。桌面、手机、最新筛选、双语详情和旧分享地址通过。1440、390 与 320 像素下没有页面横向溢出，受测页面无控制台错误或警告。 |

中英文 README 同步更新作品预览、真实直达链接和网站分享封面。 [四张页面实拍](media/README.md)

## 内容验证（2026-11-25）

新增 11 件 Astra 作品、5 件 Claude Fable 5.2 作品与 1 件原生 GIF，目录共 635 条。按上海时间，7 件首发于 11 月 25 日、9 件发表于 11 月 24 日。GIF 首发于 11 月 23 日，次日由同一作者发到 Reddit，两处文件一致。

| 范围 | 实际检查 |
| --- | --- |
| 作者材料 | `node work/2026-11-25/play-demos.mjs` 验证 Saltmere 切换观察物和 Cinderwatch 的首波关卡，`probe-demos.mjs` 拍到了亚洲一号作者站的圆筒城 360° 全景。Brushwild 试玩页启动慢，本轮以实录核对。 |
| 完整录像 | `py -3.13 work/2026-11-25/prepare-media.py` 比对 14 个 X 原帖和全部 15 段录像。30 个原版及播放版 MP4 共 402,057,484 字节，均通过全长解码。服务器 SHA-256 与 37 个 Release 附件一致。两段 B 站录像均通过完整解码，`bili-start.mjs` 验证原帖开始播放。Reddit 的 18.10 秒完整角色录像在 Chrome 播到结束。 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-25) |
| 原生 GIF | 两处公开下载逐字节一致。12 帧像素各异，单帧 130 毫秒，循环 1.56 秒。Chrome 中首页与独立详情实拍帧均自动变化，暂停、恢复和减少动态效果均通过。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check` 和 `npm.cmd run lint` 通过，共 34 项测试。普通与 Pages 模式的 `npm.cmd run build` 各核查 1,314 个静态页、28,354 条本地引用、635 份详情 JSON 和 1,315 个站点地图地址。 |
| 网站 | `node work/2026-11-25/browser-qa.mjs` 通过 21 项检查。15 段 X 录像均播到结尾，首页、最新筛选、双语详情和旧分享地址通过。1440、390 与 320 像素下没有页面横向溢出，测试页面无控制台错误或警告。 |

中英文 README 同步更新作品实拍、直达链接和原始动图。 [四张页面实拍](media/README.md)

## 内容验证（2026-11-24）

新增 12 件作品，Astra 和 Claude Fable 5.2 各 6 件。其中 6 件发表于上海时间 11 月 24 日，6 件为 11 月 23 日补录。Bloom Pool 在原档案中加上 11 月 24 日的第二轮对比。目录共 618 条，包括 21 件原生 GIF 和 12 条方法参考。

| 范围 | 实际检查 |
| --- | --- |
| 原作者与演示 | 核对 X、Reddit 和 B 站原始来源。`node work/2026-11-24/playable.mjs` 在 Chrome 中实测擎天柱的自由旋转与 Windward 的低画质、飞行和泻湖场景。`node work/2026-11-24/bili-start.mjs` 确认厦门机场原帖能播放。`external-player.mjs` 验证 Snow Day 的 40.97 秒公开静音版播到结束。 |
| 完整录像 | `py -3.13 work/2026-11-24/prepare-media.py` 对照 9 个 X 原帖与录像 ID。最高码率原版和原平台播放版合计 437,037,892 字节，均通过 FFmpeg 全长解码。机场录像与 Snow Day 的公开静音画面也通过全长解码。发布脚本核对 22 个附件的服务端 SHA-256 与尺寸，包括 18 个 MP4 和 4 张成果帧。 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-24) |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check` 与 `npm.cmd run lint` 通过，34 项测试通过。普通与 Pages 子路径模式的 `npm.cmd run build` 各核对 1,280 个静态页、27,640 条本地引用、618 份详情 JSON 和 1,281 个 sitemap 地址。 |
| 浏览器 | `node work/2026-11-24/browser-qa.mjs` 通过 14 项检查，9 段新归档录像全部播放至结束。核对最新筛选、双语详情、旧分享地址及 GIF 自动播放、暂停、恢复与减少动态效果。1440、390、320 像素视口未发现页面横向溢出，受测页面无控制台错误或警告。 |

中英文 README 同步更新案例预览和直达链接。 [四张页面实拍](media/README.md)

## 内容验证（2026-11-23）

新增 24 个案例，包括 19 个 Astra 案例和 5 个 Claude Fable 5.2 案例。22 个作品原帖发布于上海时间 11 月 23 日，Studio Glass 和太空电梯短片于 11 月 22 日发布。目录共 606 条，包括 21 件原生 GIF 和 12 条方法参考。

| 范围 | 实际检查 |
| --- | --- |
| 来源与演示 | 本轮原作者来自 X 和 B 站。Chrome 渲染了 Momiji Creek 的溪流和红叶，并实测 Studio Glass 切换夕阳光。溪流原帖的 Astra 版本标注待确认。`node work/2026-11-23/bili-start.mjs` 确认花茶 AI 的原帖播放器可播放。 |
| 录像 | `py -3.13 work/2026-11-23/prepare-media.py` 对照 X 原帖、作者、日期和附件 ID。25 段录像各保留最高码率及原平台播放版，合计 1,076,409,090 字节，并通过严格 FFmpeg 全长解码。B 站原帖的 73.98 秒平台视频也完成全长解码。`publish-media.py` 核对媒体 Release 的 58 个附件及服务端 SHA-256。 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-23) |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check` 与 `npm.cmd run lint` 通过，共 34 项测试。`npm.cmd run build` 与 `GITHUB_PAGES=true` 构建各验证 1,254 个静态页、27,026 条本地引用、606 份详情 JSON 与 1,255 个 sitemap 地址。 |
| 浏览器 | `node work/2026-11-23/browser-qa.mjs` 覆盖桌面与手机、新收录、双语详情、旧分享链接和媒体。25 段归档录像均播到结尾，GIF 自动播放、暂停、恢复和减少动态效果也检查通过。1440、390、320 像素视口无横向溢出，测试页面没有控制台错误或警告。 |

中英文 README 更新了预览图、案例直达链接和分享封面。 [四张页面实拍](media/README.md)

## 内容验证（2026-11-22）

新增 36 个案例，包括 29 个 GPT-6.2 Astra 案例、4 个 Claude Fable 5.2 案例及 3 个原生 GIF。29 个作品原帖发布于上海时间 11 月 20–22 日，其余 7 个为补录。目录共 582 条，其中 Astra 531 条、Fable 18 条、GIF 21 条、方法参考 12 条。

| 范围 | 实际检查 |
| --- | --- |
| 来源与试玩 | 27 个案例来自 X，B 站和 Reddit 各 3 个，3 个 GIF 来自发布者站点。Chrome 核对了 Pocket City 的阿姆斯特丹、Castle Valley 的山谷与操作界面，以及进入亚特兰蒂斯、改变视点和向前飞行。6 段 B 站 / Reddit 的作者录像通过全长解码。 |
| X 原片 | `py -3.13 work/2026-11-22/prepare-media.py` 对照原帖与附件 ID，29 段原帖录像和 29 段原平台播放版通过全长解码，共 995,669,844 字节。`publish-media.py` 与 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-22) 核对 68 个附件的服务器 SHA-256。 |
| GIF | 原始纸狐狸、熔岩灯和香氛瓶 GIF 分别为 9、16、9 帧。Chrome 中预览自动播放，画面实拍帧有变化，停止、恢复和减少动态效果均通过。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check`、`npm.cmd run lint` 通过，共 34 项测试。`npm.cmd run build` 在普通模式与 `GITHUB_PAGES=true` 模式均验证 1,206 个静态页、26,018 条本地引用、582 份详情 JSON 与 1,207 个站点地图地址。 |
| 本地浏览器 | `node work/2026-11-22/browser-qa.mjs` 通过 34 项场景，29 段归档录像均播到结尾。核对 Astra 新收录、Fable 手机筛选、双语详情、旧分享地址与 GIF，1440、390、320 像素视口无横向溢出，受测页面无控制台错误或警告。 |

双语 README 更新了案例预览与可直接访问的作品页，四张页面实拍见 [媒体说明](media/README.md)。

首次部署后，公开站的 29 段 X 录像全部播到结尾，216 项页面与文件请求通过。B 站三个原帖均显示播放器；Reddit 网页出现访问验证时，三条详情可使用同页链接直接播放作者上传的原始录像。

## 内容验证（2026-11-19）

新增 11 件 GPT-6.2 Astra、2 件 Claude Fable 5.2 和 2 件原生 GIF；目录共 546 条，其中 Astra 502 条、Fable 14 条、GIF 18 条、方法参考 12 条。古罗马与埃菲尔铁塔分别将同题的两版原作合为一条档案，保留原帖和模型。

| 范围 | 实际检查 |
| --- | --- |
| 来源与试玩 | 在 Chrome 实际进入 Astra 的罗马城市并启动飞往斗兽场的镜头、进入 Paris Atlas 埃菲尔铁塔附近街道、操作 PELAGOS 告警面板，并开始 Boo-mas 的第一夜。阿江的 Bilibili 帖讲解内测试跑，公开演示链接为作者另行标注的正式版。Blender Bench 的屋顶追逐保留主渲染和完整环绕片段。 |
| 原片 | 两批 `download-social.py` 对照 X 原帖作者、发布时间、媒体 ID 和完整时长。`py -3.13 work/2026-11-19/prepare-media.py` 核实 24 个通过严格 FFmpeg 全长解码的原平台 MP4，共 1,291,692,134 字节。`publish-media.py` 核对 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-19) 32 个附件的服务端字节数和 SHA-256。 |
| GIF | 逐帧核验作者发布的结霜（8 帧、1.76 秒）与天灯（16 帧、2.88 秒），两件皆为原生循环 GIF。Chrome 实拍帧实际变化，停止、恢复和系统减少动态效果也通过检查。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check`、`npm.cmd run lint`、`npm.cmd run build` 通过。34 项测试通过，普通与 `GITHUB_PAGES=true` 两种构建均核对 1,132 个静态页、24,400 条本地引用、546 份详情 JSON 和 1,133 个 sitemap 地址。 |
| 本地浏览器 | `node work/2026-11-19/browser-qa.mjs` 通过 17 项场景。12 段录像全部播到结尾；新版关键词筛选、Fable 手机筛选、双语详情和旧分享地址通过。1440、390、320 像素视口无横向溢出，测试场景未出现控制台错误或警告。 |

双语 README 最新成果图与实际案例链接已更新，四张真实页面截图见 [媒体说明](media/README.md)。

## 内容验证（2026-11-18）

新增 7 件 GPT-6.2 Astra、2 件 Claude Fable 5.2、2 件原生 GIF。目录共 531 条：491 条 Astra、12 条 Fable、16 条 GIF、12 条方法参考。七件 Astra 的主要来源发布于上海时间 11 月 18 日；Fable 与 GIF 按各自的原始发布日标注。

| 范围 | 实际检查 |
| --- | --- |
| 来源和演示 | 核对 OpenAI 发布说明、X 原帖和作者工程。巴黎圣母院保存同一段分镜的 Three.js 与 Unreal 两版，Meridian Sound Racing 在 Chrome 中进入了真实车辆选择界面，Kasane Valley 的公开工程包含 `.blend`、脚本和材质。Cat Garden 的 110 秒成片从作者 Release 完整下载并解码，档案链接指向该原片。 |
| 完整录像 | `py -3.13 -u work/2026-11-18/inspect-media.py` 和 `complete-notre.py` 核对 X 来源和两种平台原文件。9 段录像的 18 个 MP4 共 899,178,156 字节，均通过 FFmpeg 严格全长解码。[媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-18) 上的 22 个附件（18 个视频、4 张预览）全部核对服务器字节数和 SHA-256。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check`、`npm.cmd run lint`、`npm.cmd run build` 通过，34 项测试通过。普通与 `GITHUB_PAGES=true` 两种构建均校验 1,100 个静态页、23,668 条本地引用、531 份详情 JSON、1,101 个 sitemap 地址。 |
| 浏览器 | `node work/2026-11-18/browser-qa.mjs` 及 GIF、Fable 定向复核合计通过 14 项场景。新版搜索显示 7 件案例，6 张首页精选加载，9 段录像播放至结束。两张原生 GIF（12 帧 / 1.92 秒和 9 帧 / 1.8 秒）实际自动播放，可暂停和恢复，系统减少动态时显示静态图。1440、390 和 320 像素视口无页面横向溢出，通过场景无控制台错误或警告。 |

中英文 README 的预览链接指向各自语言的案例页，四张页面实拍及分享封面同步更新。检索和源材料核对记录见 [研究档案](../data/research.json)。

## 内容验证（2026-11-17）

新增 4 件 Astra、4 件 Claude Fable 5.2 和 2 件原生 GIF。目录共 520 条，包括 484 条 Astra、10 条 Fable、14 条 GIF 和 12 条独立方法参考。X 原帖发布于上海时间 11 月 15—17 日。

| 范围 | 实际检查 |
| --- | --- |
| 原片与动图 | `py -3.13 -X utf8 work/2026-11-17/download-social.py` 与 `verify-assets.py` 核对作者、媒体 ID、原始 MP4 地址和时长。16 个 MP4 共 216,183,675 字节，全长解码通过。[Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-17) 的 21 个附件均核对服务器字节数和 SHA-256。两件原生 GIF 分别为 8 帧 / 1.2 秒与 9 帧 / 1.8 秒，逐帧解码并核对画面差异。 |
| 真实作品 | Hidden Layers 在作者备用部署实际绘制了温室，抓娃娃机页面可切换并播放 Fable 5.2 版本。VICE ’86 的试玩页在核查设备停在显卡检测，作品页提供其完整实机录像。埃菲尔铁塔的公开录像与作者付费工程页面分别标明。 |
| 构建 | `npm.cmd run catalog`、`npm.cmd run check`、`npm.cmd run lint` 和 `npm.cmd run build` 通过。普通与 `GITHUB_PAGES=true` 两种模式均导出并校验了 1,078 个静态页、23,206 条本地引用、520 份详情 JSON、1,079 个 sitemap 地址。34 项测试通过。 |
| 本地浏览器 | `node work/2026-11-17/browser-qa.mjs` 通过 13 项场景。十件新预览及六件稳定精选加载，八段录像播到结尾，GIF 实拍帧实际变化且可停止与恢复。1440、390 和 320 像素视口无横向溢出，所测页面控制台警告和错误均为零。 |

中英文 README 的作品图均链接到公开案例。四张页面实拍见 [截图](media/README.md)，原始下载和详细证据保留在本地忽略目录。

## 内容验证（2026-11-16）

新增 **7 件 Astra 作品、6 段完整 X 录像、1 个交互三维展示与 2 件原生 GIF**。下架一条作者教程与成果图均已失效的旧记录，现有 504 条记录，包括 480 件 Astra、12 件 GIF 和 12 件方法参考。Astra 案例提供 123 个源码 / 工程入口、135 个演示入口和 262 段站内录像。

| 范围 | 核验记录 |
| --- | --- |
| 来源 | 检索 X、GitHub、Reddit、Bilibili、小红书和作者站。六个录像原帖发表于上海时间 11 月 13—16 日。罗马竞技场的中文转发和 Rubens Soto 原帖媒体 ID 相同，保留原作者为主来源。打字机与两份 GIF 的首发日仍为空。 |
| 完整录像 | `py -3.13 -X utf8 work/2026-11-16/download-social.py` 核对原始帖、媒体 ID、时长和两种平台 MP4，12 个文件共 87,985,660 字节并通过严格 FFmpeg 全长解码。`prepare-release.py` 从无人机原片第 6.93 秒、V8 原片第 11.7 秒核对成果图。`publish-media.py` 校验 [Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-16) 16 个附件的尺寸与 SHA-256。 |
| 打字机 | `verify-sources.py` 读取 Frontier3DBench 的 Typewriter 结果，完整取得对应的 512×320 实际预览和 929,256 字节 GLB。GLB 2.0 解析含 21 个网格和 13 种材质。浏览器载入作者画廊的 Astra 画布、模型和视角控件。GitHub 入口提供评测框架，模型文件来自画廊。 |
| 原生 GIF | `download-gifs.py` 对窗台小猫（414×411、9 帧、1.62 秒）和逐字横幅（1008×672、12 帧、1.8 秒）执行完整获取与逐帧解码，两件均核对实际帧变化和原文件摘要。分别标注 ViNano 示例及 Predis.ai 的 Sunburst。 |
| 历史媒体 | `audit-old.py` 抽查 20 张旧图与 5 段历史录像的 10 个端点，19 张图解码成功且全部 10 个端点的 MP4 头和长度匹配。住宅案例封面两次返回 404，`repair-floor-plan.py` 复查原教程及另一成果图同为 404，原工程经 GitHub 复查亦为 404。公开目录、静态详情与建筑专题撤下该条，原数据完整保留于 [审核档案](archive/unlisted-cases-2026-09-25.json)。 |
| 浏览器 | 六张精选与七张新增 Astra 预览载入成功。12 张 GIF 卡片默认载入原始动图，两件新 GIF 的详情自动播放，窗台小猫停止后恢复 414 像素宽首帧。切换英文保留角色过滤，清除恢复 12 件。建筑专题剩 11 件，旧 `#case=` 仍可打开存在的记录。六段新录像均从 0 播至 ended，核对页控制台警告与错误为 0。1440、390、320 三种视口无横向溢出。 |
| 检查与构建 | `npm.cmd run check` 通过 32 项测试、数据及 TypeScript 校验，`npm.cmd run lint` 通过。普通和 GitHub Pages 两种 `npm.cmd run build` 各验证 1,044 个静态页面、22,408 个本地引用、504 份详情 JSON 与 1,045 个 sitemap 地址。四张 [当前实拍](media/README.md) 更新，分享封面与首页实拍一致。 |

留存原始下载及观察记录于忽略目录 `work/2026-11-16/`。录像和截图遵循原作者署名，运行观察限定于发布的媒体和演示。

`verify-diff.py` 确认保留的 495 条旧案例、512 个旧录像版本与历史审计一致。下架记录逐字段保留，建筑专题仅撤下该条。四张新截图与浏览器原文件的字节一致，`git diff --check` 通过。

内容经 [PR #13](https://github.com/carpentry-liu/awesome-astra-3d/pull/13) 合入 `f1dbdbe`。[Pages 工作流](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/43786226910) 校验全部 262 个播放文件并成功发布。`verify-production.py` 的 75 项线上检查全部通过，包含 504 条公开数据、9 件新作品的双语页面、12 份原始 GIF、六组录像、打字机 GLB、README 与截图。三个已下架页面或数据路径均返回 404。

`verify-rendered.py` 核对中英文 README 各 9 张新增预览及对应跳转。线上浏览器核对 12 张 GIF 自动加载原始动画，复古电车从 0 秒播放至 10 秒结尾，媒体错误为空，所查线上目录和录像页的控制台警告及错误为 0。

## 内容验证（2026-11-15）

本轮收录 **7 件 Astra 作品、6 段完整 X 录像、1 个带三维场景的 Blender 预演及 2 件原生 GIF**。总目录 496 条，包含 474 件 Astra、10 件 GIF 和 12 件方法参考。Astra 作品有 122 个源码 / 工程入口、135 个演示入口及 256 段完整站内录像。六条 X 原帖发表于上海时间 11 月 14—15 日。办公室预演和两份 GIF 的首发日保持空值。

| 范围 | 核验记录 |
| --- | --- |
| 来源 | 检索 X、GitHub、Reddit、Bilibili、小红书和作者站点，并检索 25 个发现入口。对六条 X 原帖的原始 HTML 核对作者、精确时间、媒体 ID 与实际 MP4 地址。里约基督像四栏更新与已有主题重合，未重复计入。 |
| 完整 X 录像 | `py -3.13 -X utf8 work/2026-11-15/download-social.py` 对候选原片执行完整 GET 和严格 FFmpeg 全长解码。选择六件作品归档 12 个原平台 MP4，共 26,440,007 字节，保留原时长。装机取原版第 11 秒，风车取第 6.825 秒作为成果预览。[Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-15) 的 17 个附件通过服务器尺寸与摘要核对。 |
| Blender 预演 | `verify-previs.py` 读取 VibePrevisBench 数据中的 B250_236，完整下载并解码 Astra 的 45 秒代理视频，核对 GLB 2.0 声明长度、网格、相机和动画结构。预览来自第 24 秒。浏览器打开作者画廊的同一案例，切换 Interactive 3D 后出现有效画布。GitHub 入口为作者评测框架，页面有单独的 GLB 和预演下载。 |
| 原生 GIF | `download-gifs.py` 全帧解码 Lightlyn 的提灯橘猫（960×960、9 帧、1.8 秒）与 Kasper Zack Games 的像素爆炸原始素材（316×301、16 帧、1.28 秒）。作者提供原始文件与提示词。两件保留原文件地址，首帧归档作为停止与失败回退。 |
| 本地浏览器 | 七张新增 Astra 预览和六张精选正常。10 张 GIF 卡片加载原文件，两个新详情页自动播放，提灯橘猫停止后恢复 960 像素首帧。像素分类筛出 2 件，英文切换保留筛选，清除类别恢复 10 件，旧 `#case=` 链接打开详情。六段新录像均从 0 播放至 ended，目录、动图和录像页控制台警告及错误为 0。1440、390、320 视口无页面横向溢出。 |
| 历史媒体 | `audit-old.py` 完整解码 20 张旧图，核对 5 段历史录像共 10 个 Pages 与 Release 端点的 MP4 头和总长度。结果为抽样检查。 |
| 构建与实拍 | `npm.cmd run check` 的 32 项测试、数据和 TypeScript 校验通过，`npm.cmd run lint` 通过。普通构建与 GitHub Pages 构建各通过 1,028 个静态页面、22,076 条本地引用、496 份详情 JSON 和 1,029 个 sitemap 地址的核对。保留现有 chunk 体积及 Node 包装警告。中英文 README 和分享封面同步实拍。 |

原始素材、浏览器截图和验证日志位于忽略目录 `work/2026-11-15/`。模型归属以原作者材料为依据，核验范围为已发布产物。

`verify-diff.py` 确认原 487 条案例、500 个录像版本和历史审计完整保留，四张新图与浏览器捕获字节一致。提交前 `git diff --check` 通过。

经 [PR #12](https://github.com/carpentry-liu/awesome-astra-3d/pull/12) 合入 `3a17f02`，[GitHub Pages 工作流](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/43671001411) 核对全部 256 个播放文件并发布成功。`verify-production.py` 的 71 项检查通过，覆盖 496 条公开目录、9 件新增作品的双语详情与 JSON、9 张预览、全部 10 份原始 GIF、六组新录像、办公室预演 MP4 和 GLB、首页、sitemap、README 和实拍。新 Pages 视频完整 GET 的长度与 SHA-256 匹配，Release 原版的 MP4 头与总长度匹配。

`verify-rendered.py` 核对 GitHub 中英文 README 各 9 个新增预览跳转，解码 9 张实际服务的图。线上浏览器确认 10 张 GIF 卡片自动加载原图，晶矿列车由 0 播到 10 秒结尾，媒体错误为空。已检目录与录像页控制台警告及错误为 0。

## 内容验证（2026-11-13）

新增 **6 件 Astra 作品、6 段完整录像、1 个演示入口与 2 件原生 GIF**：雪山缆车、锻锤、摩洛哥庭院、雾中城堡、狐狸扑雪、Hollybrook 网球场，以及落日海岸公路和茶馆微动。当前 487 条记录包含 **467 条 Astra、8 条 GIF、12 条方法参考**，提供 121 个源码 / 工程入口、134 个演示入口和 250 段完整录像。

六条 X 原帖发表于上海时间 11 月 12—13 日；两份 GIF 的首次发布日期无法确认，保持 null。城堡正文与录像的费用 / 时间标签不一致，不据此作性能结论。原帖默认封面明确写着 The reference，因此改用原版录像第 6.825 秒的实际成果帧，保留 Astra 下栏与 Opus 上栏，并在图注说明截取来源。网球场只链接作者回复对应的 Astra 演示地址。

| 范围 | 实际命令、结果与边界 |
| --- | --- |
| 来源 | 搜索 X、GitHub、Reddit、Bilibili、小红书和 GIF 展示页，并检查 16 个发现入口。Web 工具读取所选 X 原帖返回 403；另行完整 GET 的原始 HTML 与同帖辅助元数据核对作者、时间戳和媒体 ID 通过。Vanikya 当前页面只确认海报 WebP，未取得原始 GIF，暂不收录。 |
| 完整录像 | `py -3.13 -X utf8 work/2026-11-13/download-social.py` 获取 12 个 MP4，共 34,439,766 字节；MIME、长度、时长、SHA-256 和严格 FFmpeg 全长解码通过，无裁剪或转码。`publish-media.py` 核对 [Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-13) 的 12 个视频、2 张 GIF 首帧和 1 张城堡成果帧，全部服务器大小与摘要一致。 |
| 原生 GIF | `download-gifs.py` 对海岸公路与茶馆动图完整 GET、全部帧解码并确认内容变化；分别为 1024×576 / 12 帧 / 1.44 秒、816×816 / 8 帧 / 1.6 秒。原文件外链作者 CDN，保持自动播放和停止控制。未复跑模型生成。 |
| 浏览器 | 普通生产构建六段录像均从 0 播到 ended，readyState 为 4、error 为空；八张 GIF 卡片载入原始动图，两件新增独立详情分别加载 1024、816 宽度的原文件，茶馆停止后恢复同源首帧。原生视频键盘操作返回定位超时时，另用实际播放状态与最终 ended 核实，不将调用结果当播放证明。 |
| 页面与实拍 | 中英文切换保留 GIF 分组及最新排序，Scene loops 筛出 3 件、All 恢复 8 件。1440、390、320 视口无横向溢出，首页、详情、视频控制台 warn / error 为空。双语 README 更新原作预览和四张真实截图，分享封面与首页实拍一致；替换的旧截图从 Git 历史恢复。 |
| 旧素材 | `audit-old.py` 对 20 张旧图完整 GET / 解码，5 段旧录像在 Pages / Release 的共 10 个端点核对 MP4 头和总长度，全部通过。这是抽查，不是全库复查或历史录像全长重播。 |
| 工程检查 | `npm.cmd run check`：32 项测试、数据和 TypeScript 通过；`npm.cmd run lint` 通过。普通 `npm.cmd run build` 和设置 `$env:GITHUB_PAGES='true'` 后构建均核对 1,010 个静态页、21,698 条本地引用、487 份详情 JSON 和 1,011 项 sitemap。保留既有 chunk 体积、插件耗时与 Windows Node 包装警告。 |
| 增量边界 | `py -3.13 -X utf8 work/2026-11-13/verify-diff.py` 确认旧 479 条案例、488 个录像版本与历史审计保持不变，演示审计只追加一条；四张发布截图与浏览器捕获字节一致。`git diff --check` 通过。未改应用代码、依赖、专题或部署工作流。 |

新增演示完整 HTML 返回 200，浏览器显示比赛、场地和视角控件；外站操作检查超时，未宣称完整试玩。原始资料和运行日志留在忽略目录 `work/2026-11-13/`，不提交下载、原作者全文、迁移资料或临时脚本；不重新部署 ChatGPT Site。

内容经 [PR #11](https://github.com/carpentry-liu/awesome-astra-3d/pull/11) 合入 `b6ad25e`，[Pages 工作流](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/43360665114) 构建与发布成功，并获取、校验全部 250 个播放版视频。`py -3.13 -X utf8 work/2026-11-13/verify-production.py` 的 63 项线上检查通过：公开目录与 487 条本地记录一致，八件新增作品的中英详情和 JSON、八张预览、全部八份原始 GIF、首页、sitemap、截图及 README 等发布文件正常；六个新 Pages 视频完整 GET 的长度与 SHA-256 匹配，六个 Release 原版的 MP4 头和总长度匹配。

`verify-rendered.py` 核对 GitHub 实际渲染的中英文 README 各八个预览跳转，并成功解码八张实际服务的图片。线上浏览器确认 467 / 8 / 12 分组、八张 GIF 自动载入原始动画，以及雪山缆车录像从 0 播到 12 秒 ended，readyState 为 4、媒体错误为空；目录与录像页控制台 warn / error 均为空。线上实拍及交互记录保存在忽略目录，不将这次抽样描述为全部历史作品逐一试玩。

## 内容验证（2026-11-12）

本轮新增 **6 件 Astra 作品、6 段完整 X 录像与 2 件原生 GIF**：冰峡航船、雪夜除雪车、鼓楼灯车、刺猬野餐、纸艺邮递村、飞轮印花机，以及月夜纸船和 Pip 小狐狸 GIF。当前 479 条记录包含 **461 条 Astra、6 条 GIF、12 条方法参考**，提供 121 个源码 / 工程入口、133 个演示入口和 244 段完整录像。

六条 X 原帖发表于上海时间 11 月 10—12 日。两件 GIF 的作者注明制作于 11 月 4—5 日，但单件首发时间未确认，`sourceDate` 保持 null。冰峡作品的原帖任务名为 Cathedral of Ice，实际成果是冰壁间的航船；标题和核查说明按画面记录，不将其称为教堂建筑。对照录像保留全部模型栏，并逐条标明 Astra 位置。

| 范围 | 实际命令、结果与边界 |
| --- | --- |
| 来源检索 | 检索 X、GitHub、Reddit、Bilibili、小红书及作者网站，补查 16 个作者公开时间线。镜像仅用于发现；六条 X 原始 HTML 的作者、时间和媒体 ID 与来源数据一致。`verify-gif-sources.py` 确认 varg.ai 制作说明中的 GPT Image 2.6 归属和两个原始 GIF 文件。混合 Tripo 流程、缺少原文件的推广页、转载及未公开模型产物的基准库未计入。 |
| 完整录像 | `py -3.13 -X utf8 work/2026-11-12/download-social.py` 获取 12 个完整 MP4，共 53,859,135 字节。来源时长、MIME、长度、媒体 ID、SHA-256 与 `ffmpeg -v error -xerror -err_detect explode -i FILE -f null -` 全长解码通过，无裁剪或转码。`publish-media.py` 校验 [Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-12) 的 12 个 MP4 和 2 张 GIF 首帧，共 14 个附件的尺寸与服务器摘要。 |
| 原生 GIF | `download-gifs.py` 完整获取并逐帧解码两件原始 GIF，均为九帧且帧内容不同；纸船为 1024×768、1.35 秒，Pip 为 768×768、1.26 秒。全部帧未改写，首帧 JPEG 归档 Release。模型子型号和创作流程没有独立复跑。 |
| 本地浏览器 | 六段新录像均用原生控件从 0 播至 ended，时长分别为 25、20、20、12、20、20 秒，readyState 为 4、媒体错误为空。两件新 GIF 均加载原文件并停止恢复首帧；六张精选与八张新预览正常。英文切换保留 GIF 分类及排序，Scene loops 筛出一条，All 恢复六条。1440、390、320 视口无横向溢出，四个检查标签页的控制台警告 / 错误为 0。 |
| 实拍与旧素材 | 双语 README 更新六张 Astra 预览、两张 GIF 展示和四张真实网站截图，分享封面与首页图字节一致。`audit-old.py` 完整获取并解码 20 张历史图，对 5 段旧录像的 Pages / Release 共 10 个端点核对 MP4 头和总长度，全部通过；未重新全程播放历史视频或宣称全库复查。 |
| 命令与构建 | `npm.cmd run catalog` 同步 479 条记录；`npm.cmd run check` 通过 31 项测试、数据校验和 TypeScript，`npm.cmd run lint` 通过。普通 `npm.cmd run build` 及设置 `$env:GITHUB_PAGES='true'` 后的子路径构建均验证 994 个静态页、21,362 条本地引用、479 份详情 JSON 和 995 个 sitemap 地址。保留既有 chunk 体积和 Node shell API 弃用警告。 |
| 增量边界 | `py -3.13 -X utf8 work/2026-11-12/verify-diff.py` 确认原有 471 条案例、476 个录像版本和历史研究 / 审计保持不变。应用代码仅补充“场景动图”的英文标签，未修改依赖、工作流、专题或演示审计。 |

原始资料、检查脚本与浏览器记录保留于忽略目录 `work/2026-11-12/`。视频保存在 Release；不提交媒体下载、缓存或迁移说明，不重新部署 ChatGPT Site。

内容提交经 [PR #9](https://github.com/carpentry-liu/awesome-astra-3d/pull/9) 合入 `d8e5ebe`，[GitHub Pages 工作流](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/43146443963) 发布成功。工作流下载并核验全部 244 个播放版文件；原版保留在 Release。`py -3.13 -X utf8 work/2026-11-12/verify-production.py` 的 61 项线上检查通过：公开目录与本地 479 条记录一致，八件作品的中英详情和单条 JSON、八张预览、全部六份原始 GIF、首页、sitemap、四张实拍、分享图、双语 README 和录像清单均正常。六个新 Pages 播放文件完整 GET 的长度和 SHA-256 匹配，六个 Release 原版的 MP4 头及总长度匹配。

`verify-rendered.py` 在 GitHub 实际渲染的中英文 README 各核对八张新增作品预览与跳转，并解码八张实际服务的图片。线上浏览器确认 461 / 6 / 12 分组、冰峡航船从 0 播至 25 秒 ended，以及纸船原始 GIF 加载和停止恢复首帧。远程浏览器指针激活未改变页面时改用键盘打开档案；不据此声称线上指针操作已复核。六段录像及两件 GIF 的逐项完整交互记录以本地生产构建为准。

## 内容验证（2026-11-11）

新增 4 件 Astra 作品、4 段完整录像与 4 件独立分类的 GPT-Image-2.6 GIF。当前 455 条 Astra、4 条 GIF、12 条方法参考，121 个源码 / 工程入口、133 个演示入口、238 段录像。四条 Astra 原帖发表于 11 月 8—9 日；收录日期为 11 月 11 日。

经 [PR #8](https://github.com/carpentry-liu/awesome-astra-3d/pull/8) 合入，GitHub Pages 发布成功。31 项测试、双模式构建、55 项线上内容 / 媒体核查与双语 README 实际渲染检查通过；四个 GIF 和四段录像已在本地浏览器验证，线上补核了官方 GIF 的播放、停止与独立详情跳转。README 四张实拍、动图展示及 About 同步更新。详细命令、范围和限制见 [F-0001 测试记录](features/F-0001-gif-gallery/04-测试.md)。未重新部署 ChatGPT Site。

## 内容验证（2026-11-08）

本轮新增 **8 件作品、6 段完整 X 录像、2 份公开工程与 1 个演示入口**：Lumière Park、云上飞艇、灯塔透镜、霜岭索道救援、月面机械蜘蛛、埃菲尔铁塔导览、雨夜电车和迷你高尔夫。当前 463 条记录包含 **451 条 Astra 案例**与 12 条方法参考，提供 121 条源码 / 工程入口、133 个演示入口和 234 段完整录像。六条 X 原帖的上海日期为 11 月 6—8 日；两份工程的首次公开时间未单独核实，保持 null。游乐园作者注明制作日为 11 月 7 日，不将制作日替代首发日。

| 范围 | 实际验证与边界 |
| --- | --- |
| 来源检索 | 检索 X、GitHub、Reddit、Bilibili、小红书及作者网站，并补查 16 个作者公开时间线。aivs.tv 和时间线镜像仅用于发现；收录的六条 X 原帖另核对原始 HTML、作者、精确时间与媒体 ID。其他模型作品、来源角色不明的转载和旧内容未凑入本轮。 |
| 工程与演示 | `py -3.13 -X utf8 work/2026-11-08/probe-repos.py` 获取两个固定提交的模型说明、工程入口和成果媒体。游乐园 GIF 的 88 帧完整解码，公开页面实际渲染与昼夜切换通过，控制台警告 / 错误为 0。霜岭截图完整解码并目视核对；未运行其 Windows 游戏，未将作者静止场景性能采样当成全流程性能。 |
| 完整录像 | `download-social.py` 下载六段最高码率原版与平台提供的完整播放版，共 12 个 MP4、51,432,833 字节。MIME、长度、来源时长、媒体 ID、SHA-256 和 `ffmpeg -v error -xerror -err_detect explode -i FILE -f null -` 全长解码全部通过，无裁剪或转码。`publish-media.py` 核对 [Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-08) 的 12 个附件尺寸与服务器摘要。 |
| 本地浏览器 | 六段录像均用原生控件从 0 播至 ended，媒体错误为空、readyState 为 4；四段为 12 秒，铁塔为 40.064 秒，高尔夫为 12.051156 秒。1440、390、320 像素视口没有页面横向溢出，八张新预览和六张精选正常加载。英文切换保留视频筛选，清除筛选、复制链接与独立详情跳转通过。首页、手机及播放检查的控制台警告 / 错误为 0；部署前旧 hash 弹窗的新增公网录像尚未上线，正确显示成果图回退，另记录为预期状态。 |
| 截图与旧素材 | 四张真实浏览器 JPEG 更新至 11 月 8 日，中英 README 和分享封面同步。`audit-old.py` 完整获取并解码 20 张旧图，对 5 段旧录像的 10 个端点核对 MP4 头与长度，未发现失败；此抽样不代表全库全程播放。 |
| 命令与构建 | `npm run catalog` 同步 463 条记录；`npm run check` 通过 27 项测试、数据与 TypeScript 校验，`npm run lint` 通过。普通 `npm run build` 与设置 `GITHUB_PAGES=true` 后的构建均验证 960 个静态页、20,598 条本地引用、463 份详情 JSON 与 961 个 sitemap 地址。保留既有 chunk 体积、plugin timing 和 Node shell API 弃用警告。 |
| 增量边界 | `py -3.13 -X utf8 work/2026-11-08/verify-diff.py` 确认原有 455 条记录、456 个录像版本、历史研究和审计不变；演示审计只追加一条。应用代码、依赖、专题与工作流无修改，双语八张预览均链接对应档案。 |

临时脚本、源页面与详细检查保留于忽略目录 `work/2026-11-08/`。视频在 Release，不向 Git 提交 MP4、下载缓存、第三方工程或迁移说明；不重新部署 ChatGPT Sites。

内容提交 `087079d` 经 [PR #7](https://github.com/carpentry-liu/awesome-astra-3d/pull/7) 合入，[GitHub Pages 工作流](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/42435830852)首次部署成功。`py -3.13 -X utf8 work/2026-11-08/verify-production.py` 的 55 项线上核验全部通过：公开 463 条 JSON 与事实源一致，八件作品的中英详情与单条 JSON、八张成果预览、首页、sitemap、四张仓库实拍、分享图、双语 README 和录像清单均正常；六个 Pages 播放文件完整 GET 的长度和 SHA-256 匹配，六个 Release 原版端点的 MP4 头与总长度匹配。`verify-rendered.py` 在 GitHub 实际渲染的中英文 README 各核对八张预览与跳转，并完整获取、解码八张实际服务的图片。

线上浏览器另将飞艇录像用原生控件从 0 播至 12 秒 ended，readyState 为 4、媒体错误为空。旧 `#case=teddy-ivory-skyship` 地址打开正确弹窗，视频与原版下载指向本轮发布地址，无错误回退。六段逐条全程播放的完整记录仍以本地生产构建检查为准。

## 内容验证（2026-11-06）

本轮新增开顶天文台、海岸浑天仪、山村水车、怪兽卡车、小行星足球场和 Blender 鸡脚屋六件作品，原帖发表于上海时间 11 月 4—6 日。当前为 443 条 Astra 案例、12 条方法参考、119 个源码 / 工程入口、132 个演示入口与 228 段完整录像。本轮没有新增公开工程或试玩地址，应用代码和依赖不变。

| 核查 | 实际结果 |
| --- | --- |
| 来源与收录 | 六条 X 原帖完整 GET，作者、精确时间与同帖媒体 ID 一致；六张成果封面完整下载、解码和目视检查。正文标明 Astra 在对比画面中的位置，鸡脚屋保留作者对屋顶衔接的批评。卡车帖的订阅支出没有误记为单次生成费用。 |
| 跨平台检索 | 搜索 X、GitHub、Reddit、Bilibili、小红书和作者网站。机械蛇、章鱼的画面注明摆拍对比或概念示意，排除；室内模型案例页未明确 GPT-6 归属，暂缓。转载森林视频未匹配到原始作品，不重复收录。受限平台和未采用线索记录于研究资料。 |
| 完整录像 | 六段各保留最高码率原版与平台提供的较小完整播放版，共 12 个 MP4、62,127,231 字节。MIME、长度、来源时长、媒体 ID、SHA-256 与 `ffmpeg -v error -xerror -err_detect explode -i FILE -f null -` 全长解码均通过，无裁剪或转码。`py -3.13 work/2026-11-06/publish-media.py` 核对 [Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-06) 的 12 个附件尺寸和服务器摘要。 |
| 本地浏览器 | 六段播放文件均用原生控件从 0 播至 ended，媒体错误为空、readyState 为 4。播放器时长依次为 12、12、20、25.045333、17.045333、26.819048 秒。首页、手机及播放检查的控制台警告 / 错误均为 0。1440、390、320 像素视口没有横向溢出，英文切换保留视频筛选，清除材料筛选有效。部署前旧 hash 弹窗的公开视频尚未上线，正确回退至成果图，发布后另验。 |
| 实拍与旧素材 | 更新双语 README 的六张成果预览和对应语言详情链接，替换四张浏览器原生实拍并同步分享图。旧图抽样 20 张：19 张位图全解码，1 张 SVG 完整获取、解析并在浏览器确认显示；5 段旧视频的 Pages / Release 共 10 个端点的 MP4 头及清单长度匹配，未作旧片全长播放或全库复查。 |
| 命令与构建 | `npm run catalog` 同步 455 条记录；`npm run check` 通过 27 项测试、数据与 TypeScript 校验，`npm run lint` 通过。普通 `npm run build` 与设置 `GITHUB_PAGES=true` 后的构建均验证 944 个静态页、20,262 条本地引用、455 份详情 JSON 与 945 个 sitemap 地址。保留既有 chunk 体积、plugin timing 和 Node shell API 弃用警告。 |
| 增量边界 | `py -3.13 work/2026-11-06/verify-diff.py` 确认原有 449 条记录、444 个录像版本与历史研究 / 审计不变，应用代码、依赖、工作流、专题和演示审计无修改。双语图片跳转与截图引用一致。 |

详细下载和浏览器证据仅保留于忽略目录 `work/2026-11-06/`。原片归档在 Release，没有向 Git 提交 MP4、调研全文、缓存、上游源码或迁移说明；不重新部署 ChatGPT Sites。

内容提交 `c3c83fb` 经 [PR #6](https://github.com/carpentry-liu/awesome-astra-3d/pull/6) 合入。首次 Pages 部署在 `syncing_files` 阶段持续十分钟后超时，构建与媒体校验已通过；只重试部署 job，复用相同产物，[工作流第 2 次尝试](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/42169701068)成功。

`py -3.13 work/2026-11-06/verify-production.py` 的 47 项线上检查全部通过：公开 455 条 JSON 与事实源一致，覆盖六件作品的中英详情、单条 JSON、首页、sitemap、六张成果预览、四张仓库实拍、分享图、双语 README 和录像清单；六个 Pages 播放文件完整 GET 后的长度和 SHA-256 均匹配，六个 Release 原版端点的 MP4 头与总长度匹配。`verify-rendered.py` 另核对 GitHub 实际渲染的双语 README 各六张预览及跳转地址，并完整获取、解码六张实际服务的图片。

正式站点的望远镜详情录像用原生控件从 0 播到 12 秒 ended，readyState=4、媒体错误为空、控制台无警告和错误。公开首页的旧 `#case=` 地址已显示对应作品弹窗、完整录像与下载入口，未见部署前的回退提示；随后额外读取弹窗播放器状态超时，未将此计为第二次全长播放。其余五段线上录像以完整 GET/hash 与已通过本地全长播放的文件对照，未表述为线上六段全部浏览器复播。

## 内容验证（2026-11-05）

本轮收录海湾水母、钟楼铜钟、道路地毯赛车、光剑走廊和官方设备外壳图纸五件作品，来源发表于 11 月 3—5 日。当前为 437 条 Astra 案例、12 条方法参考、119 个源码或工程入口、132 个演示入口与 222 段完整录像。本轮未新增公开工程或试玩地址。

| 核查 | 结果 |
| --- | --- |
| 来源与模型 | 四条 X 原帖完整获取，作者、精确时间和媒体 ID 与同帖元数据一致；四张封面及官方 PNG 图纸完整获取、解码并目视核对。官方文章可通过网页读取，本地直接 HTTP 返回 403，如实记录。首发、收录和核查日期分开。 |
| 收录边界 | 保留赛车作者的负面反馈，游戏素材来源不明处保持未知。机械水母候选明确写着概念示意、非模型评测，未采用；街区长视频的原始创作者未确认，暂缓。只有材质或代码、没有成果预览的新仓库未收入展示库。 |
| 完整录像 | 四段各取最高码率原版和平台较小的完整播放版，共 8 个 MP4、57,710,856 字节。MIME、长度、来源时长、媒体 ID、SHA-256 与严格 FFmpeg 全长解码均通过，无剪辑或转码。`py -3.13 work/2026-11-05/publish-media.py` 核对 [Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-05) 的八个附件尺寸与服务器摘要。 |
| 本地浏览器 | 四段播放文件均用原生控件从 0 播至 ended，媒体错误为空；播放器报告时长分别为 20、20、67.456、12.051156 秒。1440、390、320 像素视口无横向溢出，页面与视频检查的控制台警告、错误均为 0。英文切换保留视频筛选，清除材料筛选正常。部署前旧 hash 弹窗的视频地址尚未上线，正确回退成果图，发布后另行核验。 |
| 实拍与存量 | 双语 README 更新五张成果预览及对应语言详情链接，替换四张真实网站实拍并同步分享图。旧图抽样 20 张：19 张位图完整解码，1 张 SVG 完整获取、XML 解析并在浏览器确认显示。5 段旧视频的 Pages / Release 共 10 个端点文件头及清单长度匹配，未作旧视频全长播放或全库复查。 |
| 命令与构建 | `npm run catalog` 同步 449 条记录；`npm run check` 通过 27 项测试、数据和 TypeScript 校验，`npm run lint` 通过。普通 `npm run build` 与 `GITHUB_PAGES=true npm run build` 均验证 932 个静态页、20,010 条本地引用、449 份详情 JSON 与 933 个 sitemap 地址；仍有既有 chunk 体积与 Node shell API 弃用警告。 |

脚本、下载和详细浏览器证据仅保留于忽略目录 `work/2026-11-05/`；视频位于 Release，未提交 MP4、缓存、上游源码或迁移说明。应用代码和依赖不变。`py -3.13 work/2026-11-05/verify-diff.py` 确认原有 444 条记录、436 个录像版本及历史审计逐字段不变，双语新增预览链接与截图引用一致。


内容提交 `715b3d4` 经 [PR #5](https://github.com/carpentry-liu/awesome-astra-3d/pull/5) 合入，[Pages 工作流](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/41950680203)成功。`py -3.13 work/2026-11-05/verify-production.py` 的 39 项部署后核验全部通过：线上 449 条 JSON 与事实源一致，覆盖五件作品的中英详情与 JSON、首页、sitemap、五张预览、四张仓库截图、分享图、双语 README 和视频清单；四个 Pages 播放文件完整 GET 后的字节数与 SHA-256 匹配，四个 Release 原版端点的 MP4 头与长度匹配。`verify-rendered.py` 另核对 GitHub 实际渲染的中英文 README 各五张新预览及详情链接，并完整获取、解码五张实际服务的图片。

公开首页在浏览器初次读取时显示新统计，后续页面读取超时，因此播放器复查改用本地生产页面加载实际公开 MP4。水母片段从 0 播至 20 秒 ended、readyState=4、媒体错误为空，原先的未部署回退已消失。其余三段线上视频以完整 GET/hash 与已通过本地全长播放的文件对照，未表述为线上四段浏览器复播。ChatGPT Sites 未重新部署。详细记录保留在 `work/2026-11-05/`。

## 内容验证（2026-11-02）

本次收录 6 件作品。按上海时间，机器人冰壶工程和赛道跑车发表于 11 月 2 日。微缩城市首轮发表于 11 月 1 日，次日增加第二段对照录像，两段合为一件作品。熊猫外卖、Brain Jelly 和海带森林发表于 11 月 1 日。

| 核查 | 结果 |
| --- | --- |
| 模型和出处 | 冰壶作者的首个公开提交、模型披露、Python 入口及结果截图均已核对。作者说明 Astra 与 Sol 共同辅助开发，冰面参数由另一个回归模型估计。五件 X 作品对应六条原帖，作者、来源时间、媒体 ID 与画面标签均匹配。 |
| 提示词与演示 | 微缩城市、果冻脑有作者公开的任务，熊猫原帖左上角展示共用提示词。果冻脑的作者回复列出 Astra 专属演示。外站 HTML 完整返回 200，在本地浏览器打开相同文件能切换为青柠色并触发放电反馈。外站浏览器直连检查超时。 |
| 录像 | 六段原帖各取最高码率原版和一个较小的完整平台版，共 12 个 MP4、73,429,264 字节。核对来源标识、长度、时长与 SHA-256，逐份严格全长解码成功。`py -3.13 work/2026-11-02/publish-media.py` 核对了 [Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-02) 的全部附件尺寸和服务器摘要。 |
| 浏览器与实拍 | 六段录像在本地案例页均从 0 播到结尾，媒体错误为空。城市的第一段标出 Astra 在左下，第二段标出在右下，弹窗两组地址与封面均匹配。桌面 1440、手机 390 和窄屏 320 像素均无横向溢出，所测页面控制台无警告或错误。中英文 README 更新了新作链接与四张实拍，分享图使用同一张首页截图。 |
| 旧素材抽样 | 完整下载并解码 20 张旧图，5 段旧录像的 10 个端点核对了 MP4 文件头和清单长度。CRISPR 案例有两段录像，第一次抽样错配了清单行。按具体录像重查后，第一段在 Pages 和 Release 的播放版全部字节均与清单一致。 |
| 构建 | `npm run catalog` 同步 438 条记录。`npm run check` 通过 27 项测试、数据与 TypeScript 校验，`npm run lint` 通过。普通构建和 `GITHUB_PAGES=true npm run build` 均通过 910 个静态页、19,548 个本地引用、438 份详情 JSON 和 911 个 sitemap 地址的校验。 |

内容提交 `04cf0af` 通过 [PR #3](https://github.com/carpentry-liu/awesome-astra-3d/pull/3) 合入，[GitHub Pages 发布成功](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/41378351199)。`py -3.13 work/2026-11-02/verify-production.py` 对公开站和仓库执行了 48 项检查。六份线上播放文件完整下载后的 SHA-256 与归档相同，两种语言的 12 个详情页和两段城市录像各自的链接均已核对。浏览器从本地案例弹窗直接请求六个已部署的 Pages 视频地址，六段均从 0 播到结尾，媒体错误为空。`verify-rendered.py` 另在 GitHub 实际渲染的中英文 README 各核对了六张图片的跳转目标，并完整获取、解码了六张预览。

## 内容验证（2026-10-31）

按上海时间，天台晾衣发表于 10 月 31 日，红树林、雪岛缆车、暮色渔船和机械颌骨发表于 10 月 30 日，果冻绿洲发表于 10 月 28 日。六件作品均于 10 月 31 日收录。当前共 420 条 Astra 案例、12 条方法参考、118 个源码或工程入口、131 个演示入口和 206 段完整录像。

| 核查 | 结果 |
| --- | --- |
| 来源和画面 | 六条 X 原帖的作者与时间都与同帖元数据吻合，六张封面完整下载、解码并核对模型位置。果冻绿洲采用作者标明 Astra 在左栏的双栏录像。红树林的作者回复给出了 Astra 专属演示和完整任务，演示 HTML 完整返回 200，交互检查超时。乐高候选的片段与模型对应关系仍不明确，暂缓收录。 |
| 视频归档 | 先下载六段原帖的最高码率和较小播放版，共 12 份 MP4、100,068,017 字节。逐份核对媒体 ID、大小、时长与 SHA-256，严格 FFmpeg 全长解码通过。雪岛原版的整文件下载与 26 段连续字节范围重组结果相同。所有附件与 [Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-10-31) 的服务器大小和摘要相符。 |
| 浏览器 | 在本地生产构建用原生控件从头播放六段录像，均到达结尾，媒体错误为空。桌面六张新增卡片图与六张精选图全部加载。390 和 320 像素宽度均无横向溢出，手机视频筛选与清除、英文入口正常。所查首页、手机页及六个详情页的控制台 error / warn 均为零。README 四张实拍和分享封面同步更新。 |
| 旧素材抽样 | 完整获取并解码 20 张旧图。5 段旧录像在 Pages 与 Release 的 10 个端点均返回 MP4 文件头及清单对应的总长度。 |
| 本地命令 | `npm run catalog` 生成目录与公开索引。`npm run check` 验证 432 条数据、24 项行为测试及 TypeScript，`npm run lint` 通过。普通构建和设置 `GITHUB_PAGES=true` 后的 `npm run build` 均验证 896 个静态页、19,208 条本地引用、432 个详情 JSON 和 897 项 sitemap。 |

内容提交 `3ce6aa2c1cf0973255595f28b6b16c54f758860e` 的 [GitHub Pages 工作流](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/41182286064)已成功部署。`py -3.13 work/2026-10-31/verify-production.py` 的 47 项线上检查通过。六份 Pages 播放文件完整下载后的 SHA-256 与本地播放版一致，六个原版下载入口的 MP4 文件头与总长度正确，12 个 Release 附件的服务器摘要均与归档一致。线上浏览器打开播放器超时，全长播放记录取自本地生产构建。`py -3.13 work/2026-10-31/verify-rendered.py` 从 GitHub 实际渲染的中英文 README 分别核对了六个图片跳转目标，并完整获取和解码了 GitHub 页面使用的六张预览。

## 内容验证（2026-10-30）

实测日期为 2026-10-30（Asia/Shanghai）。新增 **3 件作品、2 段完整 X 录像和 1 个演示入口**：冰湖极光、三维叠骑与阿尔卑斯湖泊。当前共 426 条记录，其中 **414 条 Astra 案例**、12 条方法参考，含 118 条源码 / 工程入口、130 个演示入口和 200 段完整录像。作品发表于 10 月 27—28 日；10 月 30 日是本库收录与核查日期。

| 检查 | 实际命令与结果 |
| --- | --- |
| `npm run catalog` | 从 426 条事实源生成双语目录、README 统计、公开 JSON 和 sitemap |
| `npm run check` · `npm run lint` | 426 条数据、24 项行为测试、TypeScript 与 lint 通过 |
| `npm run build` | 普通构建通过：884 静态页、18,956 条本地引用、426 详情 JSON 和 885 项 sitemap；既有 chunk 体积、plugin timing 与 Node 包装告警保留 |
| 设置 `GITHUB_PAGES=true` 后 `npm run build` | GitHub Pages 子路径构建通过，检查范围与普通构建一致 |
| 来源与预览 | 两条 X 原帖完整 GET，其作者、时间与同帖辅助元数据一致；极光平台提供明确的 Astra 成果图。三张预览完整 GET、解码及目视检查通过；极光演示入口 GET 200，浏览器访问超时，未独立试玩 |
| 完整录像 | 两帖各保留平台最高码率原版及较小的完整播放版，共 4 个 MP4、23,816,842 字节；核对原帖媒体 ID、时长、长度和 SHA-256，严格 FFmpeg 全长解码通过，无剪辑或转码。四个 [Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-10-30) 附件服务器大小与 digest 匹配 |
| 浏览器播放 | 内置浏览器在本地生产构建中通过原生控件从头播放两段录像至结尾，时长分别为 41.05 和 25.05 秒，`ended` 为 true、`error` 为空、`readyState` 为 4；两页控制台 error / warn 均为零 |
| 旧素材抽样 | 最新 10 张及分散的 10 张旧图完整 GET 和解码通过；5 条旧视频的 Pages 与 Release 共 10 个端点 MP4 头和总长度匹配。这是抽样与范围请求，不代表旧视频全长播放或全库复查 |
| 页面与截图 | 首页、案例区与详情页使用 1440×1100 桌面视口，手机首页使用 390×844 视口，检查时无页面横向溢出；首页六张精选图、新增卡片图和详情图可加载。首页、详情和视频页控制台 error / warn 均为零。四张实拍与 `public/share.jpg` 已更新，临时视口已恢复 |
| 归属与限制 | 高山湖泊帖子写 Astra 成本 45 美元，视频末帧为 46 美元，未将其作为独立性能结论；Blender MCP 栏未推断模型。另一果冻绿洲对照常用封面属于 Claude，Astra 图返回 500，故暂缓收录 |

内容提交 `8df4c836cf624044a2e5cdf9cb4260925f0ed13a` 的 [GitHub Pages 工作流](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/40985637890)成功。部署后执行 `python work/2026-10-30/verify-production.py`，25 项完整 GET 和内容 / hash 核验通过，覆盖线上首页、目录、sitemap、三件案例的中英文详情与 JSON、两份播放视频、三张预览、分享封面、四张仓库截图和双语 README / 视频清单。四个 Release 附件的服务器大小与 SHA-256 digest 另经 GitHub 接口核对一致。线上视频验证为完整下载与 hash 比对，浏览器全长播放在本地生产构建完成；案例库 ChatGPT Site 未重新部署。

## 精选入口调整与核查（2026-10-29）

中英文 README 与网站精选换入入画 WITHIN、CityMaker、深圳雨夜市集和 Embryo Explorer，保留 Jetis 与五个三维故事。标题和图片直接链接作者演示，另保留作品档案；README 增加源码入口。深圳夜市的 Blender 成果图与 Three.js 演示明确区分。未改案例事实源、视频或收录数量。

本地临时脚本 `py -3.13 work/spotlights-2026-10-29/check-candidates.py` 对候选作品完整 GET；`py -3.13 work/spotlights-2026-10-29/verify-selection.py` 检查最终六项与双语 README 的对应关系、补核英文档案。六个作者演示入口、六张预览图及中英文各六个本站档案均返回 200；图片完整解码，六个源码仓库经 GitHub 接口确认为公开。GET 成功只证明入口响应，不能证明所有三维交互可运行。临时核查脚本和下载缓存未提交。

本地生产构建的内置浏览器核对六张图均加载，六组图片、标题和演示链接指向对应作者地址，档案入口实际打开案例详情。点击 CityMaker 标题后新标签页显示其作者域名与页面标题；内置浏览器读取外站三维页面超时，本轮未完整试玩这六个演示。中文桌面 1440×1100、中文与英文手机 390×844 无页面横向溢出，本地首页控制台 warn/error 均为零。重新拍摄桌面首页及手机首页，JPEG 原样保存；`public/share.jpg` 与首页截图字节一致。

执行 `npm run check`（423 条记录、24 项测试与 TypeScript 通过）、`npm run lint`、`npm run build`，以及设置 `GITHUB_PAGES=true` 后的 `npm run build`；普通构建和 Pages 构建各校验 878 静态页、18,830 条本地引用、423 详情 JSON 和 879 项 sitemap。既有 chunk 体积、插件耗时及 Node 包装告警仍存在。

内容提交 `0bff38701e93a3489916fb123e08b8c72606cde6` 的 [GitHub Pages 工作流](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/40832629129)成功。部署后运行临时脚本 `py -3.13 work/spotlights-2026-10-29/verify-public.py`：公开 GitHub 渲染的 README 六组图片、标题、档案和源码链接对应正确；线上首页六组演示和档案地址与事实源一致；线上分享封面完整 GET 的 SHA-256 与本地相同。此检查不代表外站已完整试玩。

## 内容验证（2026-10-29）

实测日期为2026-10-29（Asia/Shanghai）。新增 **4件作品、2段完整X录像、1条源码和2个演示入口**：入画WITHIN、暴风雨灯塔、火箭发射回收与MOXstrike。当前423条记录包括 **411条Astra案例**与12条方法参考，保留118条源码/工程入口、129个演示入口和198段归档录像。两条X原帖上海日期为10月27、28日；两个项目首次发布日期未核实，保持null；10月29日是收录与核查日期。MOXstrike的模型归属按转引待复核标记。

| 检查 | 实际命令与结果 |
| --- | --- |
| `npm run catalog` | 从423条事实源同步中英文README统计、目录、公开JSON与sitemap |
| `npm run check` · `npm run lint` | 423条数据、24项行为测试、TypeScript与lint通过 |
| `npm run build` | 普通构建通过：878静态页、18,830本地引用、423详情JSON与879项sitemap；既有chunk体积、plugin timing和Node包装告警保留 |
| 设置 `GITHUB_PAGES=true` 后 `npm run build` | 子路径构建通过：878静态页、18,830本地引用、423详情JSON与879项sitemap，含10月29日分享封面 |
| 来源与模型归属 | 两条完整X HTML的作者和时间与精确同帖元数据一致，录像保留各模型位置；作者对照与成本说法不是独立基准。WITHIN投稿账号与仓库所有者均为fatasia；MOXstrike投稿署名与提交账号之间的关系未独立核实 |
| 工程、演示与成果图 | WITHIN原仓库README完整GET且Git blob SHA与连接器一致；两处作者演示入口完整GET200，不等于独立试玩。四张成果预览完整GET、Pillow解码及目视检查通过，图像由原作者仓库、原帖或投稿提供 |
| 完整录像 | 两帖×最高码率原版/较小完整平台版，共4个MP4、25,333,366字节。来源标示12秒和38秒，总共50秒；媒体探测时长与来源均相差小于0.2秒。完整GET、MIME/长度/媒体ID/SHA-256核对，严格FFmpeg全长解码exit0且stderr空，无剪辑或转码；四个Release视频附件服务器size/digest匹配 |
| 旧素材抽样 | 最新30加其余分散10，共40张旧图全帧解码通过；10个旧视频在Pages/Release共20端点的MP4头和总长度匹配。无待解决失效、未下架；不是全库复查，也不是旧视频全长播放证明 |
| 真实浏览器完整播放 | 内置浏览器打开普通生产构建，两份经hash核对的本地播放文件由原生控件完整播放至ended，error为空、readyState为4；播放结束时间12秒与38秒。线上文件在部署后另行完整GET/hash核验 |
| 页面与控制台 | 首页/案例区1440×1100、手机首页/案例区390×844均无横向溢出；桌面四张新卡片图及画馆详情图正常加载。手机案例区第四张图在检查时尚未进入懒加载范围；首页、手机、详情和两个视频页console error/warn均0，临时视口已恢复 |
| 截图与分享封面 | 重新拍摄首页、案例区、手机首页与画馆详情，原生JPEG逐字节保存，无裁剪、重编码或修饰；桌面捕获1425×1057、手机375×812。中英README和share.jpg同步；替换10月28日的四张实拍，历史观察路径和hash保留，旧图可从Git历史恢复 |
| 基线与仓库边界 | 上一版419案例与相对顺序、392视频及旧研究/媒体/链接审计不变，演示审计只追加2条。4个视频的hash、Release digest、媒体ID和original/web映射通过；公开JSON一致，不提交下载、原始录像、作者全文、调研脚本、缓存或迁移说明 |

录像见[10月29日Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-10-29)。内容提交 `3f5d78bc7e2654cdfcb6b6320cdd79a5b79e4269` 已推送；[GitHub Pages工作流](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/40797396988)成功。部署后29项完整GET与hash核验通过，覆盖线上首页、目录、sitemap、四个案例的中英详情与JSON、两份播放视频、四张预览、分享封面、四张仓库截图和中英文README/视频清单；4个Release附件服务器digest匹配。本地浏览器完成两段视频全长播放和响应式检查；本轮线上以HTTP与GitHub接口核对，未作线上浏览器完整播放。案例库ChatGPT Site未重新部署。

## 小王子制作流程复核（2026-10-18）

本轮仅补核既有 `sac-little-prince-explorable-game` 的制作过程，不增加案例、录像或宣传指标。核对[作者流程帖](https://x.com/Saccc_c/status/2110694725640474759)与当前文章文本，并实际查看署名转载提供的场景多视角参考、角色四视图和持壶绑定截图。前两类是制作输入，未作为新案例成果或媒体提交。Astra仍只归于作者明确的迭代优化与修复；当前原文没有转载中的独立agent盲审句，未将其归为作者原话。未取得可核验的公开小王子工程，仓库字段保持空。

实际运行 `npm run catalog`、`npm run check`、`npm run lint`、`npm run build`，以及设置 `GITHUB_PAGES=true` 后的 `npm run build`，均通过：24项行为测试、TypeScript、764静态页、16,394本地引用、367详情JSON与765项sitemap。独立差异核查确认另外366条案例逐字段不变、视频清单完全不变，首发与初次收录日期保持原值。仅修改案例事实、研究记录及相应生成数据，无UI代码或截图变化；作者全文、研究图片、本地脚本和原创项目制作方案均不上传此仓库。

## 对外引用

分享时使用当前统计与真实截图，保留作品名、原作者和来源链接；自己的练习建议不能当成原作者提示词或已经执行的实验。公开可看和署名不等于取得再发布许可。现阶段无网站点击分析系统，不虚构访问量或转化率；GitHub 流量与 Star 比较须使用相同观察窗口，不据累计数字归因于某篇帖子。

## 原生 GIF 核查

GIF 分组的字段与交互见 [F-0001](features/F-0001-gif-gallery/02-设计.md)。完整 GET 原始文件，核对 GIF 格式、帧数、每帧时长与尺寸；所有帧需解码且至少两帧不同。记录原始 SHA-256，不重编码成替代动画。将同一文件的首帧编码为 JPEG，放入 Release 并标注提取来源；GIF 卡片与详情默认自动播放；停止或系统减少动态效果时显示首帧，用户仍可手动播放。新增后检查双语分类链接、独立统计、播放 / 停止、原文件入口和 README 动图。
