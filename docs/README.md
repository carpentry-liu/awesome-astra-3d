# Astra 3D Atlas 文档

[项目首页](../README.md) · [English](en/README.md) · [在线作品库](https://carpentry-liu.github.io/awesome-astra-3d/)

| 想做什么 | 从这里开始 |
| --- | --- |
| 找作品和原作者 | [按模型和类别](catalog/README.md) · [按收录日期](catalog/updates.md) |
| 试着改一个工程 | [Blender](guide.md#blender) · [Three.js](guide.md#web) · [浏览器游戏](guide.md#game) · [English guide](en/guide.md) |
| 提交作品、补充来源或纠错 | [贡献指南](../.github/CONTRIBUTING.md) · [直接提交](https://github.com/carpentry-liu/awesome-astra-3d/issues/new?template=case.yml) |
| 维护数据、检查媒体、发布网站 | [维护流程](maintenance.md) · [产品与技术设计](../DESIGN.md) · [下架记录](archive/unlisted-cases-2026-09-25.json) |

## 项目结构

| 目录 | 内容与修改入口 |
| --- | --- |
| [data](../data/) | 编辑 [案例](../data/cases.json)、[专题](../data/topics.json) 或 [录像清单](../data/videos.json)。收录证据及媒体检查随数据保存。 |
| [src/app](../src/app/) | 交互首页、模型导航、案例详情和响应式样式 |
| [src/components](../src/components/) | GIF 和视频播放器、输入框与对话框 |
| [src/lib](../src/lib/) | 筛选逻辑、站点链接、双语文案和 WebMCP |
| [public](../public/) | 公开的案例 JSON、站点地图、分享图和静态详情页资源 |
| [scripts](../scripts/) · [tests](../tests/) | 生成目录、构建[静态页](../scripts/static-pages/)、校验导出与回归测试 |
| [构建配置](../vite.config.ts) · [代码检查与格式化](../scripts/config/) | 开发服务器、静态导出、预览和代码风格 |
| [.github](../.github/) | 贡献指南、投稿表单和 [Pages 工作流](../.github/workflows/pages.yml) |

修改作品后在仓库根目录运行 `npm run catalog`。该命令会更新 [catalog](catalog/) 下的两份目录以及中英文首页的统计、预览和最新收录。请从案例数据入手修改这些内容。

## 网站实拍

[动手练习](https://carpentry-liu.github.io/awesome-astra-3d/topics/hands-on/) · [桌面首页与最新作品](media/homepage-2027-01-02.jpg) · [模型筛选](media/collection-2027-01-02.jpg) · [手机布局](media/mobile-2027-01-02.jpg) · [作品详情](media/case-2027-01-02.jpg)

2027-01-02 从本地生产构建实拍，详情图为《月下拾灯》的试玩、源码与逐轮提示词。中英文首页共用四张截图，分享封面与桌面首页图一致。第三方作品权利归原作者。

## 需求与实现

[初始范围](requirements/R-0001-astra-3d-atlas.md) · [案例扩充与传播](requirements/R-0002-catalog-growth.md)

| 功能 | 需求 | 实现和验证 |
| --- | --- | --- |
| 原生 GIF 动图 | [R-0003](requirements/R-0003-gif-gallery.md) | [F-0001](features/F-0001-gif-gallery.md) |
| Claude Fable 5.2 | [R-0004](requirements/R-0004-fable-gallery.md) | [F-0002](features/F-0002-fable-gallery.md) |
| 按模型和工具浏览 | [R-0005](requirements/R-0005-discovery.md) | [F-0003](features/F-0003-discovery.md) |
| 搜索入口与访问统计 | [R-0002](requirements/R-0002-catalog-growth.md) | [F-0004](features/F-0004-discovery-metrics.md) |
| 可试玩的同题对照 | [R-0002](requirements/R-0002-catalog-growth.md) · [R-0005](requirements/R-0005-discovery.md) | [F-0005](features/F-0005-playable-comparisons.md) |
| 动手练习与材料筛选 | [R-0002](requirements/R-0002-catalog-growth.md) · [R-0005](requirements/R-0005-discovery.md) | [F-0006](features/F-0006-hands-on.md) |
| 限时节日选集 | [R-0002](requirements/R-0002-catalog-growth.md) · [R-0005](requirements/R-0005-discovery.md) | [F-0007](features/F-0007-seasonal.md) |

## 工程维护记录

[仓库清理](refactoring/REF-0001-repository-cleanup.md) · [生成与发布](refactoring/REF-0002-catalog-build.md) · [模型导航](refactoring/REF-0003-model-navigation.md) · [文档整理](refactoring/REF-0004-documentation.md) · [源码与配置](refactoring/REF-0005-source-layout.md)

新增需求归入 `requirements/`。功能和重构在 `features/`、`refactoring/` 下分阶段评审，结项后按编号合并，长期约束归入设计和维护说明。[整理前的文件与旧版核查记录](https://github.com/carpentry-liu/awesome-astra-3d/tree/0b8fd4b630ebdc291297f1bcc40691a018e506fd) 可按原路径查阅。
