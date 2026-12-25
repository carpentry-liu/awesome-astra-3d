# F-0005 可试玩的同题对照

关联 [R-0002](../requirements/R-0002-catalog-growth.md) 和 [R-0005](../requirements/R-0005-discovery.md)，基线为 `35bce79`。

## 调研与目标

首页主图、英文入口和 GitHub 预览目前要经过档案或证据列表才能找到第二个版本。同题专题只包含 Fable 5.2。作者 [jayl-dev](https://github.com/jayl-dev/shaders/blob/83baf7b5735af9423ff3c236a18ad8c873b78756/README.md) 公布了五轮任务和两组 WebGL 演示，并提到 Astra 用过追加提示。读者应能直接打开两个结果，按同一步骤观察，带走源码与提示词。

## 设计

1. 可新开专题页面，也可扩充既有双语对照页。选择后者，保留分享地址和早期样本。按明确的对照对象分段，区分补充提示、任务差异和旧版数据。共同署名本身不足以证明两版对照，不给模型打分。
2. 案例只存一条。主入口复用已有字段，成对的演示单独标记两侧模型与第二个入口。四个前置实验附原作者截图与演示地址，最后一步回到成品。专题按片段链接直接定位，禁用脚本也可浏览。页面不自动加载第三方应用。
3. 最新收录和社区优先规则不变。首屏按真实材料提供操作，首页、GitHub 和静态目录从同一事实源读取链接。避免将完整案例或全部实验图片打包进 React 首页。截图失败后链接仍可使用。
4. 保持既有隐私开关及两项统计口径。按改动后的两个完整七日窗口分别比较网站每千次打开的 GitHub 点击、实际净增 Star 与仓库访问。缺少边界快照或日表时明确标示。数据与外部平台备稿仅保留在本机。

## 验收与回滚

验证两种语言的主图、试玩、原文、源码、主题片段导航、键盘与返回、失效回退、投稿顺序和单条计数。桌面、手机实拍并核对控制台。保留原有专题与详情 URL。若作者撤下其中一版，移除对应的配对材料并更新专题，保留仍可验证的原作。整批可回退该提交及同步生成物。

## 实现与验证

- 共用 `demoPair` 和 `comparisonSteps`。专题按 Opus 5.6、Fable 5.2 对照对象与 Astra 版本分段。原始提示词视图沿用材料筛选和分享格式。六件最新预览跳过已出现在 README 顶部的分步实验。
- 2026-12-24 在 Windows 运行 `npm run catalog`、`npm run check`（62 项测试和类型检查）、`npm run lint`、`npm run build`，再设置 `GITHUB_PAGES=true` 运行 `npm run build`。两个构建都验证了 2,715 个静态页、73,796 处本地引用、1,312 份详情和 2,716 条站点地图地址。
- Chrome 实测 `node work/growth-picks/playable.mjs` 打开 12 个作者演示，逐一确认画布，在两版积雪实验里拖出 V 形轨迹。保留了[第二版小镇的实拍](https://github.com/carpentry-liu/awesome-astra-3d/releases/download/media-2026-12-24-pm/winter-shader-pair-opus.jpg)和[演示核查](../../data/demo-audit.json)。
- Pages 预览使用 `node work/growth-picks/qa.mjs preview`。中英文首页、筛选、弹窗、步骤、键盘、分享目标、返回、换语言与详情共 20 组通过，控制台和资源错误均为零。两段原片分别播放至 46 秒和 30 秒结束。[桌面实拍](https://github.com/carpentry-liu/awesome-astra-3d/blob/0026816500d4381fe8ebd670d78603d8a9f46628/docs/media/homepage-2026-12-24.jpg) · [手机筛选](https://github.com/carpentry-liu/awesome-astra-3d/blob/0026816500d4381fe8ebd670d78603d8a9f46628/docs/media/mobile-2026-12-24.jpg)。
- `node work/growth-picks/fallback.mjs preview` 另测 5 组场景，宽度从 320 至 1280 像素。禁用步骤脚本时 10 个演示链接可用，拦截一张图和一段视频只出现预期的网络错误，回退入口可用。`node work/growth-picks/retest.mjs preview` 模拟 6 次点击，拦截到 6 次计数，不触发真实请求。本地检查工具和日志不随仓库分发。
