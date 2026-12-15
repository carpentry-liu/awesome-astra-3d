# REF-0002 目录生成、完整录像与发布

[文档索引](../README.md) · [动机与方案](#动机与方案) · [实施](#实施) · [验证](#验证)

## 动机与方案

基线为 2026-10-31 的 `c02a817`。保留首页、旧分享链接、两种语言的静态页、公开 JSON、原作者链接及全部录像地址。此次调整的是贡献者从修改数据到发布网站的路径。

| 审查发现 | 处理与验收 |
| --- | --- |
| README 的首次启动流程没有生成被 Git 忽略的单条 JSON，首页能打开，点开作品却读不到详情 | 开发和生产复用同一套数据生成代码；用干净目录验证首次启动 |
| 专题内容、双语文案、路由、HTML 和文件写入都在一个脚本中；视频校验只为站点地址也要导入整套模板 | 将专题移到数据目录，分离模板和路由，保留现有 CLI 与所有公开路径；逐文件比较改动前后导出 |
| GitHub 只在推送 main 后检查。构建自动重写派生文件，可能掩盖 PR 遗漏的 README、索引或目录变动 | PR 运行只读检查和 Pages 构建，并检查受 Git 跟踪的生成结果。媒体归档下载及部署仍仅用于发布 |
| 完整录像直接写入最终 MP4，网络中断会留下看似可用的残片 | 下载到同目录临时文件，长度和 SHA-256 都通过才替换。用截断响应、校验失败和成功下载复测 |

参考 [Awesome Selfhosted Data 的 PR 检查](https://github.com/awesome-selfhosted/awesome-selfhosted-data/blob/master/.github/workflows/pull-request.yml) 和 [Eleventy Base Blog 的内容与模板分层](https://github.com/11ty/eleventy-base-blog#implementation-notes)。选择调整现有生成流程；整站迁移框架或改成多包仓库会增加部署和 URL 回归风险，不能解决上述问题。无新增依赖、不移动公开资源。修改可通过还原本次 Git 差异回滚。

### 2026-11-30 完整录像的发布体积

11 月 28 日的 Pages 发布文件已达 989,125,430 字节，其中 405 段站内播放文件占 968,273,363 字节。本轮已下载的播放文件会使构建超过 [GitHub Pages 公布的 1 GB 站点限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)。

继续打包到 Pages 会耗尽剩余空间。将已发布录像切换地址可以腾出空间，但会波及历史链接和已有使用者。采用现有同仓库 Release 播放本轮新增文件，保留以前的 Pages 播放路径和下载流程。清单只有播放副本能显式标为 Release 分发，案例只能引用对应的同仓库 Release 完整文件，原版仍可下载。Chrome 和 Edge 已从 Pages 来源分别将 3 个历史 Release 样例播完，覆盖了分段请求及 156 秒长片。

验收包括新增录像从公开案例页播到结尾、完整文件与 Release SHA-256 一致、旧 Pages 地址保留、两种构建和旧分享地址通过。代码和对应数据应在同一提交回滚，原始 Release 文件可保留。

## 实施

- **首次启动**：在仅含基线 Git 文件的副本运行 README 的开发命令，`/case-data/teddy-rooftop-laundry.json` 返回 HTML 404。`predev` 现在和生产构建共用 `prepareCatalog`；先检查所有 ID，再更新索引、完整 JSON 和单条详情。重复或不安全的 ID 不会删掉上次生成的详情。只改一件作品时，其余作品文件不重写，避免触发数百次开发服务器刷新。
- **仓库分层**：从原静态生成脚本提取双语文案、HTML 模板、路由和 sitemap。专题清单移入 `data/topics.json`，浏览器的静态媒体回退脚本与样式并排放在 `public/`。原脚本仍支持单独生成、`--sitemap-only` 和既有导出函数。视频校验无需导入渲染器。首页、README 生成和静态构建共用站点配置。
- **完整录像**：临时文件与最终 MP4 位于同一目录。仅在完整读取、字节数与 SHA-256 均通过后更名；异常流和校验失败清理本次临时文件，保留已有播放文件。归档 URL、发布目录和媒体内容没有变化。
- **贡献检查**：PR 和发布共用同一套检查与 Pages 构建。PR 的令牌只有读取仓库权限，跳过视频下载、构件上传和部署；部署任务才持有 Pages 写权限。生成后检查工作树差异；README 自动区块缺少或重复标记会明确报错，标题中的美元符号按原文写入。

Git 属性按 [GitHub 的生成文件规则](https://docs.github.com/en/repositories/working-with-files/managing-files/customizing-how-changed-files-appear-on-github) 标出五个受控产物，案例事实、专题和双语 README 仍默认显示完整差异。单独固定媒体回退脚本的 LF 行尾，保持 Windows 检出与原模板字符串生成的字节一致。

没有新增运行依赖。四个专题的名称、作品顺序、全部案例及既有公开链接保持不变。完整结果见[验证记录](#验证)。

## 验证

2026-10-31；基线 `c02a817`。对照使用同一台 Windows 机器和同一份锁文件，分别在普通、`GITHUB_PAGES=true` 两种模式生成前后版本。

| 命令或操作 | 实际结果 |
| --- | --- |
| 干净副本执行 `npm ci`、`npm run dev`，请求同一个详情 JSON | 改前 HTML 404；改后 HTTP 200、`application/json`，返回正确 ID、证据链接和录像字段。432 份详情由首次启动生成 |
| `npm run check`、`npm run lint` | 432 条数据、27 项测试、TypeScript 和 lint 通过。基线原有的 24 项测试均保留 |
| Node 22.22.0 执行新增的两份测试文件 | 3 项通过。覆盖新建目录、下架清理、非法或重复 ID、下载中断、长度错误、同长度错误哈希、成功替换 |
| `npm run build`；设置 `GITHUB_PAGES=true` 后再构建 | 两种模式均通过 896 个静态页、19,208 个本地引用、432 份详情 JSON、897 个 sitemap URL 的导出校验 |
| 前后导出逐路径对照与 SHA-256 比较 | 两种模式下各 1,336 个文件逐字节相同：896 个中英静态页、432 份详情 JSON 和 8 个公开资源（含 sitemap、路由清单、公开案例 JSON、样式和媒体回退脚本）。首页由框架打包，另以真实浏览器验证 |
| 事实与材料对照 | 基线 `data/` 的七个文件 hash 全部一致；仍为 420 个 Astra 案例、12 条方法参考、206 段完整录像 |
| 提取改前线上首页与改后生产首页的公开内容并依次比较 | 699 段正文、171 个链接目标、42 组图片来源与替代文本、15 项页面标题和元数据均相同 |
| 在临时副本修改英文 README 的自动区块标记、使用含美元符号的标题 | 缺少 summary 结束标记、缺少 latest 开始标记均以非零退出；特殊字符保留原文 |
| 在独立 Git 索引模拟已提交的 sitemap 过期，运行 CI 的 `git diff --exit-code --stat` | 已同步时退出 0；与实际生成内容不一致时准确指出 `public/sitemap.xml` 并退出 1 |
| `git check-attr`；用 `git -c core.autocrlf=true checkout-index` 检出独立副本 | 五个派生文件被标记，案例、专题及中英文 README 未被折叠。媒体回退脚本在 Windows 检出后与基线发布字节相同（SHA-256 `482912c38dcba161a7715ff22c921bbbbb17778b98e64907ea30b614368db7be`） |

实际浏览器打开从零启动的旧链接 `#case=teddy-rooftop-laundry`，能看到标题、完整录像和“观察与局限”，Escape 可关闭。普通生产构建中，搜索“晾衣天台”得到一个结果，切换英文后查询参数和结果仍在；清空搜索后从 36/420 加载到 72/420。独立作品页实际播放完整 20 秒，`ended=true`、`readyState=4`、媒体错误为空。

桌面 1366×900、手机 390×844 保存真实截图，另检查 320×720。三个尺寸的页面内容宽度分别为 1351、375、305，均无横向溢出。生产首页、作品页和手机页面的控制台均无 warn/error。截图、完整哈希清单和构建日志仅存本地验证目录，不将测试产物或第三方录像提交进仓库。

辅助工具 `ocr llm test` 返回本机选用的 siliconflow provider 未配置，因此未使用其模型审查。以上结果来自实际读码、故障复现、测试、构建对照和浏览器操作。

### 2026-11-30 Release 播放

- `node --test tests/video-contract.test.mjs` 校验本仓库 Release 与原有 Pages 两类地址。不同仓库、外域以及带额外查询参数的播放地址均被拒绝。
- Chrome 和 Edge 从 Pages 来源分别实际播放 3 个 Release 样例到结尾，GitHub 媒体端返回 206 并支持分段读取。
- 普通与 Pages 子路径完整构建通过。本地案例页播完 13 段新增 Release 录像、两段旧 Pages 录像，React 弹窗也实际播完一段完整录像。
- 本批新增播放文件共 35,646,169 字节。包含 405 段历史播放的 Pages 输出预计 989,639,448 字节，使用 GitHub Release 存放新增播放副本后低于 1 GB。
