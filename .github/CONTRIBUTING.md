# 贡献案例

[提交作品或纠错](https://github.com/carpentry-liu/awesome-astra-3d/issues/new?template=case.yml) · [项目首页](../README.md) · [维护流程](../docs/maintenance.md)

必须提供可直接显示的作品效果图或可播放的完整录像；仅有原帖、源码或演示链接的条目先留在研究资料，不进入展示目录。媒体应实际加载核验，HTML 页面响应不能当作图片/视频成功。请注明：作品名、作者、发布日期（未知填 null）、来源 URL、输出类型、提示词/源码/在线体验链接、媒体归属、效果局限。

1. 在 `data/cases.json` 添加唯一 kebab-case ID。
   `addedAt` 为本库收录日期，`observedAt` 为核查日期，`sourceDate` 为可核实的原始日期；三者不要混用。同一作品的转载或后续展示不重复计数。
2. 有明确 Astra 归属证据的条目进入 `group: astra`。Claude Fable 5.2 的三维案例使用 `group: fable`，附官方或原作者明确写出 5.2 的出处和联合创作工具。GPT-Ada、Claude Opus 5.6 和 Sonnet 5.6 分别使用 `ada`、`opus56`、`sonnet56`，需官方或作者明确署名。联合制作或对照只提交一条记录，在 `modelLabel` 中保留版本，在证据说明中写明分工。方法参考使用 `reference`。
3. 官方、作者原文、转引分别设置 evidenceLevel。不把演示或作者自报性能标为独立复现。
4. 仅添加 HTTPS 链接，不能包含登录 token、个人地址或秘密信息。图片需来自该作品并有图注，不用另一作品代替。
5. 提示词最多摘录 25 个英文单词；优先中文简述和回源链接。多个案例来自同页时合并核算摘录与摘要长度。
6. 运行 `npm run catalog`、`npm run check`、`npm run lint`、`npm run build`，一起提交事实源和受 Git 跟踪的派生文件。PR 会重新生成并检查差异。不要提交 `public/case-data/`、`dist/` 或 MP4。UI 修改需补充真实截图与控制台检查。

调整已有专题的作品顺序或中英文说明，编辑 [data/topics.json](../data/topics.json)。其中的 ID 引用已有 Astra 案例；专题的 slug 已用于公开链接。

`repositoryUrl` 仅填写有实现代码或工程的仓库，纯对照报告请使用 `sourceUrl` / `evidenceUrls`。在线体验填写 `demoUrl`，有独立英文页面时可补充 `demoUrlEn`。两个地址共用一条案例。作者公开演示地址不等于本库已独立验证可玩。新 X 视频沿用完整视频清单；缺失或失效材料要明确写在来源说明中。

预览优先使用原作者成果图。原帖默认封面为黑屏或尚未展示成果时，可从已完整核验的原帖录像截取实际成果帧，并将 JPEG 与完整录像一起归档到 Release；必须注明截帧时间、原帖、文件校验和及原作者权利。截帧不能替代完整视频，不提交第三方媒体到代码目录。

开源网页演示缺少成果图时，可提供真实运行截图，注明实拍、演示出处和权利。

贡献通过 GitHub Issue 或 Pull Request；不自动发布社媒内容。

## GIF 动图

原生 GIF 输出使用 `group: "gif"`，当前 GPT-Image-2.6 作品与 Astra 三维、方法参考分别统计。需官方或作者原始来源、可获取的原始 GIF，以及 `animatedGif` 元数据：`url`、`frames`、`durationMs`、`width`、`height`、`bytes`、`sha256`、`checkedAt`。核查完整文件、全部帧解码与不同帧内容；卡片使用 `imageKind: "gif-frame"` 的首帧预览，并注明来源。只有静态封面、视频转 GIF、或子型号不明的作品不能凭猜测填入原生模型归属。未知日期与子型号如实保留。
