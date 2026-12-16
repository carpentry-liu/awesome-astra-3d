# F-0004 搜索入口与访问统计

关联 [R-0002](../requirements/R-0002-catalog-growth.md) 和 [R-0005](../requirements/R-0005-discovery.md)。基线为 `eb90553`。

## 设计

1. 恢复四个仍有访问的 GitHub 文件路径。GitHub 文件页无法由 Pages 配置重定向，旧文件只保留导航。英文正文、指南和生成目录各自只有一份。
2. 提供可以直接抓取的英文入口 `/en/`，与中文首页互链。原有 `?lang=en` 继续提供交互筛选。专题由 `data/topics.json` 维护，复用双语静态模板和案例编号。对照页按版本区分，保留各条原始分组、作者声明和限制，不给模型排名。
3. 仓库快照按 GitHub 返回的 UTC 窗口记录访问、来源、热门页面和 Star。快照写入本机忽略目录，不公开后台数据或用户列表。每日窗口有重叠，不累加。缺失值不得补零。
4. 网站仅需统计页面打开和前往 GitHub 的 Star 按钮点击。统计与跳转解耦，尊重浏览器隐私选择。点击、仓库实际收藏及仓库浏览是三个不同指标。

## 验收

- 校验旧入口目标、英文 canonical、双向语言链接、站点地图与专题材料。检查中文和英文、手机和桌面、直接进入和保留筛选的链接。
- 验证快照无凭据、可重跑、缺失数据可识别。统计服务失败时，网站和 GitHub 跳转仍可用。

## 实现与验证

- 静态英文入口和对照页复用现有作品记录。GPT-6.3 的 3 件对照与 GPT-6.2 的 6 件分开，灯塔测试标明输出上限的调整。首页专题卡片和静态页使用同一份清单。
- [统计说明](../maintenance.md#analytics) 覆盖公开计数的局限及退出方法。仅在正式站点加载计数请求，只有标记的 Star 按钮计入点击。查询参数、筛选和弹窗不触发额外打开计数。私有采集使用只读接口，按北京时间保存一份当日快照。机器专用脚本、访问数据和检查截图保留在 Git 忽略目录。
- 2026-12-16 运行 `npm run catalog`、`npm run check`（52 项测试和类型检查）、`npm run lint`、`npm run build`，再设 `GITHUB_PAGES=true` 重新运行 `npm run build`。两种构建均验证 1,853 个静态页面、49,657 处本地引用、893 份详情及 1,854 条站点地图地址。
- 用 Chrome 在本地预览 Pages 构建，`node work/growth-discovery/qa.mjs` 通过 20 组页面检查。宽度 320、390 和 1440 像素无横向溢出，正常场景控制台无报错。使用请求拦截核对 20 次打开和 3 次有效点击，单独模拟计数端返回 503，GitHub 跳转仍然有效。实拍样本为 `work/growth-discovery/preview-english.jpg` 和 `preview-zh-model-comparison-mobile.jpg`。
- `node work/growth-discovery/count-smoke.mjs` 用独立测试键验证实际读写。浏览器请求不含 Cookie、Referer 或 Origin。重复运行 `py -3.13 -X utf8 work/star-growth/record-daily.py` 仅有一份当日 JSON，未观测的计数保留 null。离线报表使用本机数据，无额外网络请求。
