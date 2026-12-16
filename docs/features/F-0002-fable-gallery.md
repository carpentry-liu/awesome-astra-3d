# F-0002 Claude Fable 5.2 案例

[文档索引](../README.md) · [调研](#调研) · [设计](#设计) · [实施](#实施) · [验证](#验证)

## 调研

[Anthropic 发布说明](https://www.anthropic.com/claude-fable-and-mythos-5-2) 的正式名称为 Claude Fable 5.2，公告日期为 2026-11-09。

| 来源类型 | 首批核查的材料 |
| --- | --- |
| 原作者仓库 | [RealCodeBear 的三项 Blender 实验](https://github.com/realcodebear/blender-fable-5.2)，比对作者说明、原始成果图与工程入口。 |
| 作者博客 | [Simon Willison 的 Yonkers Rises](https://simonwillison.net/2026/Nov/10/yonkers-rises/)，核查 Fable 5.2 Medium 的会话与在线场景。 |
| Reddit 原帖 | [达芬奇机械展](https://www.reddit.com/r/TopologyAI/comments/1xvghw6/used_fable_52_to_build_an_interactive_3d_da_vinci/)，核查作者公开源码与可操作的机械动画。 |
| X 原帖 | [Shelby 建模](https://x.com/maxt3chno/status/2121603388009775599)、[照片重建](https://x.com/Trace_AR/status/2121284000232714559)、[Meng To 的浏览器游戏](https://x.com/MengTo/status/2121896633848017145)，核查原帖身份、精确版本与完整录像。 |

模型归属来自官方或作者的原始声明。二次汇总用于找线索。使用联合工作流的项目保留各阶段说明。未知提示词和日期保持空值。上线清单以通过媒体与入口检查的案例为准。

## 设计

| 方案 | 影响 |
| --- | --- |
| Astra 目录增加模型标签 | 可保留四个标签页。现有 Astra 计数、默认检索、专题约束和分享地址需扩展，用户进入时需再选模型。 |
| 增加独立的 Fable 5.2 分组 | 复用 GIF 已验证的分组和筛选方式。新增稳定入口 `?group=fable#collection`，作品按既有 ID 生成中英详情和静态目录。 |

采用独立分组。以 `fable` 作为稳定 URL 和数据键，界面显示 Fable 5.2。公共分组键、校验、检索、只读 WebMCP 和构建生成器同步。首页保留 Astra 作为默认，新增首页直达入口和选项卡，README 增加可识别的精选成果与链接。四组分别显示计数。

新记录使用已有字段存放模型声明、来源证据和材料。模型声明须明确 5.2；混合工作流说明各方贡献。X 录像沿用完整原版与播放版 Release 资产，沿用现有播放逻辑和完整性验证。优先使用作者成果图，按记录保存归属和限制。

验证分组 URL、关键词和材料筛选、语言切换、旧入口、GIF 以及页面导出。宽屏和手机核查版面、控制台及新媒体播放。代码、数据和生成物按同一发布版本回滚。

### 分语言试玩入口

[战舰工坊投稿](https://github.com/carpentry-liu/awesome-astra-3d/issues/33) 和 [桥梁压力测试投稿](https://github.com/carpentry-liu/awesome-astra-3d/issues/34) 各提供两个试玩地址。只把英文链接放在证据区会让英文读者从主按钮进入中文游戏。每件作品保留一份档案，默认入口用 `demoUrl`，有独立英文页面时可增补 `demoUrlEn`。索引、弹窗、静态页与双语 README 按语言取链接，未提供英文地址的作品沿用原入口。两种链接都应为 HTTPS 且指向实际演示。

作者在投稿里说明模型与编程工具的分工。投稿原文、试玩页面和外链短片分开记录。原始提示词与源码尚未公开，外链预告片不计入站内完整录像。验证两种语言的试玩目标、原有单地址回退、模型筛选与材料筛选。回滚可整体还原本次提交。

## 实施

2026-12-16 补入 Ant Games 的两件作品。卡片、弹窗、静态详情、目录和双语 README 共用试玩地址选择逻辑。仅给有英文入口的作品增加索引字段。两个案例都按投稿作者的说明归入 Fable 5.2 和 Claude Code 参与制作。桥梁游戏的投稿日期说明与站点元数据冲突，保留两种说法，首发日留空。

- 首页入口和案例选项卡共用 `fable` URL 键。过滤、分享、只读检索、分组统计、分页目录与中英静态详情沿用现有数据流。
- 首批录入日落浮岛、达芬奇手稿、Yonkers Rises、Shelby GT500、餐厅 AR 和暗黑风浏览器游戏。浮岛、手稿、Yonkers 提供作者演示与源码或工程。联合使用 Opus、Seedream 或 Tripo 的内容在作者证据中标注。
- 三条 X 录像的两种完整原版由 [媒体 Release](https://github.com/carpentry-liu/awesome-astra-3d/releases/tag/media-fable-5-2-2026-11-16) 持久保存。Yonkers 使用同批 Release 中的作者演示实拍作为案例预览。播放文件由既有 Pages 流程下载并验证。
- 中英文 README 各展示四幅作品预览与直达材料链接。分组链接为 [中文](https://carpentry-liu.github.io/awesome-astra-3d/?group=fable#collection) 与 [English](https://carpentry-liu.github.io/awesome-astra-3d/?lang=en&group=fable#collection)。

案例事实、录像校验和核查证据位于 `data/`。浏览体验与命令结果见 [测试](#验证)。

## 验证

### 2026-12-16 社区投稿

- `npm run catalog`、`npm run check`、`npm run lint` 通过。865 条记录中有 63 条 Fable 5.2，46 项测试通过。对照 `8f501ec`，此前 863 条案例和索引逐条一致。
- `npm run build` 和 `GITHUB_PAGES=true` 构建均校验 1,788 张静态页面、38,896 条本地引用、865 份详情和 1,789 个站点地图地址。
- Chrome 在 1,440 和 390 像素宽度检查中英文页面。两组筛选、卡片、弹窗与独立详情链接通过，两张署名封面均能解码。本站无控制台错误或警告。
- 作者站中英文界面均已加载。中文试玩进入《战舰工坊》第一场训练结算和《桥梁压力测试》第一关。四条 YouTube 链接均曾起播，桥梁短片播放到结尾。其余三段复测时出现登录提示或播放错误，仅作为外部资料。

### 首批案例

2026-11-16（Asia/Shanghai）。

| 命令 | 结果 |
| --- | --- |
| `npm.cmd run catalog` | 生成网站和双语仓库目录，共 510 条，其中 Astra 480、Fable 5.2 为 6、GIF 12、方法参考 12。 |
| `npm.cmd run check` · `npm.cmd run lint` | 34 项测试、数据校验、TypeScript 与 lint 通过。覆盖 Fable 分享参数、分组检索和中英文静态页。 |
| `npm.cmd run build` · 设定 `GITHUB_PAGES=true` 后再次构建 | 两次均通过。验证 1,058 个静态页、22,786 条本地引用、510 份详情 JSON 和 1,059 个 sitemap 地址。编译器报告现有大 chunk 与 Windows Node 启动包装警告。 |
| `py -3.13 -X utf8 work/fable-5-2/download-social.py` · `verify-sources.py` · `publish-media.py` | 三个原帖的作者、时间、媒体 ID 和两版地址匹配。6 个 MP4 全长解码，7 个 Release 附件字节及 SHA-256 验证通过。 |
| `node work/fable-5-2/source-browser.mjs` | 浮岛加载 v2 GLB，达芬奇手稿响应换页，Yonkers 绘制动画并响应暂停。浮岛的 `.blend` 完整下载并核对文件签名。 |
| `node work/fable-5-2/atlas-browser.mjs` | 本地生产构建的八项浏览器场景全部通过，控制台警告与错误为零。 |

Fable 入口显示六条案例，六张预览均解码。工程、演示及录像筛选各三条。关键词和材料可组合，分享与语言切换保留当前筛选，旧 `#case=` 链接仍可打开档案。1440、390 和 320 像素视口均无页面横向溢出。

Shelby、AR 导览和暗黑风游戏分别播放至 25.63、68.46、99.18 秒结尾，位置与时长一致。窗台小猫 GIF 在列表自动播放，按停止后恢复首帧，再次播放恢复原始 GIF。见 [11 月 16 日 Fable 分组实拍](https://github.com/carpentry-liu/awesome-astra-3d/blob/69f3b9ffbe6332326a701c69913d0be4c0404a51/docs/media/collection-2026-11-16.jpg)。核查范围是公开结果、工程下载与运行入口。
