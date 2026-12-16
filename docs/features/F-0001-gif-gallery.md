# F-0001 原生 GIF 动图与播放

[文档索引](../README.md) · [调研](#调研) · [设计](#设计) · [实施](#实施) · [验证](#验证)

## 调研

2026-11-11 核查 [OpenAI 官方文档](https://developers.openai.com/api/docs/guides/image-generation#generate-animated-gif-output)：GPT-Image-2.6 Sunburst / Flare 支持直接输出 GIF。官方提灯猴子展示可直接获取的原始 GIF。公开作者展示页需进一步检查文件格式和帧内容；`.webp` 预览不等同于可下载原始 GIF。

当前 `group` 只有 Astra / reference，多处将非 Astra 记录统一计算成参考。新增分组必须同步 URL、WebMCP、首页统计、静态详情、目录、README 生成和数据校验。

方案一：作为 Astra 下的资源筛选。复用现有资源栏，但会把不同模型输出混进 Astra 数量，并使图像生成作品难以发现。

方案二（采用）：独立 `gif` 分组，首页和 README 提供入口，素材类别继续用于角色、产品、像素等题材。与 Astra 并列、单独统计。原始文件与逐帧审计使用可选 `animatedGif` 元数据，不依赖文件名猜测。沿用现有详情与外链预览，无新增依赖。

## 设计

关联 [R-0003](../requirements/R-0003-gif-gallery.md)。

- `group=gif` 是独立集合；默认仍为 Astra。入口清除旧类别与资源筛选，但保留语言与传播参数。
- GIF 案例需 `animatedGif`：原始 URL、帧数、时长、尺寸、字节、SHA-256、核查日期；原始文件完整 GET、全部帧解码且至少两帧像素不同。作者声明与官方证据分级。
- 首页 GIF 卡片和详情默认自动加载原始 GIF，保持原始字节。列表提供统一停止 / 播放按钮，详情保留单件控制；停止恢复同一文件的首帧。首帧 JPEG 仍归档 Release，用于停止、减少动态效果和加载失败回退。系统减少动态效果时不自动播放，用户可主动开启；偏好变化时同步状态。静态作品页使用已有公共脚本提供相同默认行为，无 JavaScript 时仍有首帧和原文件链接。分页索引继续使用静态预览。
- 详情可打开原始 GIF，说明直接生成与录像转换的区别。统计中 GIF、Astra、方法参考三组独立；目录与 sitemap 覆盖全部记录。
- 不改变原有作品归属、不重新编码原始文件、不新增依赖或生成服务。原始第三方作品权利归作者。

风险：远程媒体可能失效，回退同一作品首帧并明确提示，保留回源入口。GIF 文件可能较大，列表沿用首批 36 条与图片懒加载，不批量获取全库原文件。README 使用原 GIF，保持链接回源与权利说明。

2026-11-12 自动播放调整比较：直接将事实源 `imageUrl` 换成 GIF 会破坏首帧与分享图契约，也失去可靠的停止回退。采用轻索引额外携带 GIF 原始地址，由展示层按播放状态切换；不加载完整审计信息。沿用现有 React 播放组件和静态公共脚本，不增加依赖、视频转码或生成服务。回滚时一并还原展示代码、轻索引生成物和本说明，原始案例与媒体无需更改。

验证：URL 往返、三组计数隔离、轻索引和完整数据一致、GIF 契约、静态页下载及按钮、旧链接与录像回归；`npm run check` / `npm run build`；宽屏、移动与窄屏真实截图、播放与控制台检查。按同一提交回滚代码、数据与生成物。

## 实施

### 2026-11-12 自动播放调整

按用户补充要求，将首页 GIF 卡片、弹窗和独立详情改为默认自动播放。轻索引只增加原始 GIF 地址；原始案例、来源、媒体审计和首帧保持不变。列表新增停止 / 播放按钮，打开弹窗时暂停背景 GIF；React 与静态详情均监听系统减少动态效果偏好，允许用户主动播放。动图失败时回退首帧并提示，静态详情可再次尝试播放。原始 GIF 字节不变，未新增依赖。

以下为初次上线记录；默认播放行为已由本节替代。

### 2026-11-11 初次上线

2026-11-11，按 [设计](#设计) 完成。

- [目录筛选](../../src/lib/catalog.ts)和 WebMCP 接受 `gif`；入口保留语言和传播参数、清除旧筛选。卡片索引不携带完整动图审计数据。
- 首页新增独立标签和入口。GIF、Astra、方法参考明确计数，不再把所有非 Astra 记录算作方法参考。窄屏标签自然换行。
- [动图播放器](../../src/components/gif-player.tsx)与静态详情使用原始 GIF，初版点击后加载，停止恢复首帧。原文件入口不依赖 JavaScript。
- 原生 GIF 元数据由 `scripts/gif-contract.mjs` 校验。双语静态页、目录、sitemap、README 及最新收录共同生成；导出检查验证原始链接与不自动播放约束。
- 收录官方提灯猴子、Lightlyn 耳机开盒、imageat 像素骑士、Predis.ai 白鞋转台；原始文件逐帧检查。四张首帧预览归档 Release，原始 GIF 仍回源。
- 同批新增四件 Astra 作品：柯基码头接飞盘、里约基督像、弹珠轨道与滑轮塔吊舱，保留四段完整 X 片段的原版和播放版。

没有新增依赖或生成 API。未修改历史案例与媒体记录。实现中为卡片采用真正的首帧而非空占位，使未播放时也能判断作品内容；该细节已回写设计。

## 验证

### 2026-11-12 默认自动播放

按用户新增要求修改默认行为，替代下方初次上线记录中的点击后播放。

| 实际验证 | 结果 |
| --- | --- |
| `npm.cmd run catalog` · `npm.cmd run check` | 479 条记录，32 项测试、数据校验和 TypeScript 通过；轻索引只增加 GIF 地址，计数及媒体事实不变 |
| `npm.cmd run lint` | 通过；初次提示状态文字应使用 `output`，修改语义标签后通过 |
| `npm.cmd run build` · 设置 `$env:GITHUB_PAGES='true'` 后构建 | 两种模式均通过，994 个静态页、21,362 条本地引用、479 份详情 JSON 和 995 个 sitemap 地址；保留既有体积与 Windows Node 包装警告 |
| 静态脚本行为测试 | 实际执行 `public/static-pages.js`，使用模拟 MediaQueryList 验证默认自动播放、减少动态效果、偏好变化、用户停止 / 播放、加载失败回退及重试 |
| 真实浏览器列表 | 未点击任何播放按钮，六张 GIF 卡片均加载对应原始 GIF，宽度为 1024、768、512、960、768、608；两次原始截图可见画面变化。统一停止后全部恢复对应 JPEG，再次播放恢复动图 |
| 弹窗与详情 | Pip 弹窗自动加载原 GIF，背景六张卡片恢复首帧；停止可用，关闭弹窗后背景恢复原播放状态。纸船、Pip 与白鞋独立页实际加载原 GIF，其余静态页确认默认处于播放控制状态；不将即时未完成解码的读取记为已播放 |
| 响应式与语言 | 1440、390、320 视口无页面横向溢出；英文保留 GIF 分组，手机停止按钮有效；列表及详情控制台 warn / error 均为空 |
| 实拍与边界 | 替换 [GIF 列表](https://github.com/carpentry-liu/awesome-astra-3d/blob/bd9a88c9beefbece6b9895a9513fb64e2904f2b1/docs/media/collection-2026-11-12.jpg) 和 [纸船详情](https://github.com/carpentry-liu/awesome-astra-3d/blob/bd9a88c9beefbece6b9895a9513fb64e2904f2b1/docs/media/case-2026-11-12.jpg) 两张真实截图；首页、手机首页与分享图沿用当天未改变的页面。临时截图、日志和观察记录位于忽略目录 `work/gif-autoplay/`，未新增依赖或修改原始 GIF / MP4 |

本地交互验证使用普通生产构建。Pages 构建的脚本地址指向公开站点，部署前不会用该构建在 localhost 判断 hydration；Pages 子路径由导出校验及部署后的浏览器核对。

#### 自动播放发布验证

自动播放改动经 [PR #10](https://github.com/carpentry-liu/awesome-astra-3d/pull/10) 合入 `bd9a88c9beefbece6b9895a9513fb64e2904f2b1`；[PR 检查](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/43150599780)与 [Pages 发布](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/43150836169)均通过。

`py -3.13 -X utf8 work/gif-autoplay/verify-published.py` 完成 27 项线上核对，无失败：公开目录与事实源一致，六条 GIF 的十二个中英文静态详情包含默认自动播放和正确原图、首帧地址，线上脚本、两份 README 与两张更新截图和提交字节一致，首页引用的脚本与样式均可获取。

真实浏览器直接打开线上 `?group=gif#collection`，未点击播放按钮，六张卡片均加载各自原始 GIF 且完成解码，宽度分别为 1024、768、512、960、768、608；“停止动图”处于播放状态，控制台 warn / error 为空。线上实拍、观察记录及检查结果保存在忽略目录 `work/gif-autoplay/`。未重新部署 ChatGPT Site。

以下为 11 月 11 日初次上线的历史验证，保留当时的测试数量和播放行为。

验证日期：2026-11-11，Asia/Shanghai。Windows 本地构建，内置 Chromium 浏览器；GitHub Pages 子路径为 `/awesome-astra-3d/`。对应 [R-0003](../requirements/R-0003-gif-gallery.md)、[设计](#设计)与 [R-0002](../requirements/R-0002-catalog-growth.md)。

### 命令与结果

| 实际命令 | 结果 |
| --- | --- |
| `npm.cmd run catalog` | 同步 471 条记录：455 条 Astra、4 条 GIF、12 条方法参考；121 个源码 / 工程入口、133 个演示入口、238 段完整录像 |
| `npm.cmd run check` | 31 项测试、数据校验与 TypeScript 通过；新增测试覆盖 GIF URL 往返、语言及传播参数保留、分组与录像计数隔离、非法元数据及静态页面原文件入口 |
| `npm.cmd run lint` | 通过；GIF 加载失败提示使用原生 `output` 元素 |
| `npm.cmd run build` | 普通构建通过：978 个静态页、21,026 个本地引用、471 份详情 JSON、979 个 sitemap 地址 |
| `$env:GITHUB_PAGES='true'; npm.cmd run build` | 子路径构建通过，校验范围与普通构建相同；保留既有大 chunk 与 Windows Node 启动包装警告 |
| `node scripts/verify-export.mjs` | 包含新增 GIF 静态页检查：原始文件链接存在，首帧为默认图，不自动加载动画 |
| `git diff --check` | 无空白错误；Windows 行尾转换提示不影响内容 |

### 媒体与历史数据

- 四份原始 GIF 完整 GET，实际格式均为 GIF，逐帧解码且帧内容不同：官方提灯 9 帧 / 1,800 ms，耳机开盒 9 帧 / 1,800 ms，像素骑士 8 帧 / 880 ms，白鞋转台 16 帧 / 1,600 ms。记录尺寸、字节数和 SHA-256；原始文件仍链接作者站点。
- 四条 X 原帖的作者、时间、媒体 ID 与画面标注核对一致。新增录像各保留平台最高码率原版和较小的完整播放版，共 8 个 MP4、57,378,111 字节，未剪辑或转码。完整下载、摘要和严格 FFmpeg 全长解码通过。
- [11 月 11 日 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-2026-11-11) 的 8 个视频与 4 张 GIF 首帧附件均核对了服务器字节数和 SHA-256 digest。
- 与基线 `414fbb7` 比较：旧 463 条案例逐字段和顺序不变，旧 468 条媒体清单不变，研究、链接与媒体审计只追加。旧素材抽样完整获取并解码 20 张图片，5 段录像的 10 个 Pages / Release 端点文件头和总长度正确；不代表旧录像全长回放或全库复查。

### 真实浏览器

| 场景 | 观察结果 |
| --- | --- |
| 首页与计数 | Astra 455、GIF 4、方法参考 12 独立展示；首页六张精选、新增四张 Astra 和四张 GIF 首帧均加载 |
| 分类及导航 | GIF 产品分类为 2 条；中英文切换保留选择；无结果搜索清除后恢复 4 条；复制档案链接、打开独立详情和旧 `#case=` 地址均可用 |
| GIF 播放 | 弹窗默认静止，播放加载原始 GIF，停止恢复首帧；四个静态详情均成功加载对应原始动图，解码宽度分别为 512、960、768、608 |
| 录像播放 | 四段新增录像从 0 播到结尾，分别 12、25、20、20 秒，`ended=true`、`readyState=4`；原视频筛选仍显示 231 条含录像案例 |
| 响应式 | 1440、390 和 320 像素视口检查；页面内容与可视宽度分别 1425、375、305，无横向溢出，窄屏分类标签可换行 |
| 控制台 | 所测首页、手机、GIF 详情和视频页的 warn / error 为空；结束后恢复视口并关闭弹窗 |

四张本地生产构建实拍见 [截图说明](../README.md#网站实拍)，首页图同步为 `public/share.jpg`。媒体元数据、播放及截图摘要见 `data/media-audit.json` 的 2026-11-11 增量记录。下载、临时脚本和详细运行日志保留在忽略目录 `work/2026-11-11/`。

模型来源按官方或作者声明标注，未独立调用模型复现。四条 Astra 原帖发表于 11 月 8—9 日；11 月 11 日是收录和核查日期。GIF 原始文件由作者托管，后续可用性依赖来源站点。

### 发布记录

内容提交 `f48af668c0ee4ada7faa1c493c83aa44c2def460` 经 [PR #8](https://github.com/carpentry-liu/awesome-astra-3d/pull/8) 合入主分支；[PR 检查](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/43006850881)通过测试、lint、Pages 构建及生成物一致性校验。仓库 About 增加原生 GIF 介绍，保留原主页地址与 topics。

`py -3.13 -X utf8 work/2026-11-11/verify-rendered.py` 在 GitHub 实际渲染的中英文 README 各核对 8 张新增预览的跳转目标，完整获取并解码 GitHub 实际使用的 8 份媒体；四份动图保持原有 GIF 格式与帧数。

[GitHub Pages 发布](https://github.com/carpentry-liu/awesome-astra-3d/actions/runs/43007043806)成功，发布流程校验并暂存了全部 238 份视频播放版；原版仍保留在 Release。`py -3.13 -X utf8 work/2026-11-11/verify-production.py` 的 55 项线上检查通过：公开目录与事实源一致、八件作品的中英文详情和 JSON 正确、四份 Pages 播放文件完整下载后的 SHA-256 匹配、四个原版下载入口头部和长度正确、四份原始 GIF 全帧解码与摘要一致，以及新增预览、截图、分享封面和仓库文件核对通过。

第一次线上检查把 Release 返回的 `application/octet-stream` 当成预览失败；四张图片的字节数和 SHA-256 实际均正确。临时验证脚本现允许该响应类型，但同时要求真实图片解码、格式、尺寸和摘要全部匹配，再次运行 55 项无失败。

线上浏览器实测 GIF 分类为 4 条，提灯动图点击播放后载入官方 GIF，解码宽度 512；停止恢复 Release 首帧。点击“打开独立作品页”成功跳转，静态页播放同一份 GIF，所查页面 console warn / error 为空。线上原始截图及观察记录保存在忽略目录 `work/2026-11-11/screenshots/`。本轮只更新 GitHub 和 Pages，未重新部署 ChatGPT Site。
