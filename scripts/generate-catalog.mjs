import { isNewYear, newYear } from '../src/lib/seasonal.ts';
import fs from 'node:fs';
import { exercises, studyViews } from './static-pages/exercises.mjs';
import { selectTopicRecords } from './static-pages/render.mjs';
import {
  ASTRA_VERSIONS,
  collectionHref,
  communityFirst,
  communityIssue,
  demoHref,
  latestModelWorks,
  fullPromptUrl,
  matchesGroup,
  newestFirst,
} from '../src/lib/catalog.ts';
import { RECENT_MODELS, REPOSITORY_URL } from '../src/lib/site.mjs';
import { prepareCatalog } from './catalog-index.mjs';
import {
  casePath,
  topicPath,
  TOPICS,
  escapeHtml,
  renderSitemap,
  SITE_URL,
} from './static-pages/routes.mjs';
const root = new URL('../', import.meta.url),
  data = prepareCatalog(root);
const labels = {
  official: '官方展示',
  author: '作者自述',
  secondary: '转引待复核',
  reference: '方法参考',
};
const safe = (s) =>
  String(s ?? '未核实')
    .replaceAll('|', '\\|')
    .replaceAll('\n', ' ');
const gif = data.filter((c) => c.group === 'gif');
const references = data.filter((c) => c.group === 'reference');
const latest = data
  .map((c) => c.observedAt)
  .sort((a, b) => a.localeCompare(b))
  .at(-1);
const comparison = TOPICS.find((topic) => topic.slug === 'model-comparison');
const study = data.find((c) => c.comparisonSteps && comparison.ids.includes(c.id));
const guide = TOPICS.find((topic) => topic.slug === 'hands-on');
const [lead, ...more] = selectTopicRecords(guide, data);
const previews = latestModelWorks(data.filter((c) => c !== study && c !== lead), 6);

function guidePreview(language) {
  const en = language === 'en';
  const path = SITE_URL + topicPath(guide.slug, language);
  const exercise = exercises[lead.id][language];
  const views = lead.demoViews ? studyViews(lead) : [{
    label: en ? lead.titleEn : lead.title,
    imageUrl: lead.imageUrl,
    url: demoHref(lead, language),
  }];
  const row = (render) => '| ' + views.map(render).join(' | ') + ' |';
  const links = [
    lead.demoViews && `[${en ? 'Floor plan' : '原始户型图'}](${lead.demoViews.referenceUrl})`,
    `[${en ? 'Original prompt' : '原始提示词'}](${lead.promptUrl})`,
    `[${en ? 'Source code' : '项目源码'}](${lead.repositoryUrl})`,
    `[${en ? 'Case notes' : '作品档案'}](${SITE_URL + casePath(lead.id, language)})`,
  ];
  const picks = more.slice(0, 2).map(({ id }) =>
    `[${safe(exercises[id][language].title)}](${path}#${id})`
  );
  return [
    `## [${safe(exercise.title)}](${path})`,
    '',
    safe(exercise.try),
    '',
    row((view) => `[▶ ${safe(view.label)}](${view.url})`),
    row(() => '---'),
    row((view) => `[<img src="${escapeHtml(view.imageUrl)}" width="${Math.floor(930 / views.length)}" alt="${escapeHtml(view.label)}">](${view.url})`),
    '',
    `${safe(lead.author)} · ${links.filter(Boolean).join(' · ')}`,
    '',
    `**[${en ? 'All hands-on projects' : '全部动手练习'} · ${guide.ids.length}](${path})** · ${picks.join(' · ')}`,
  ].join('\n');
}

function comparisonPreview(english) {
  if (!study) return '';
  const path = SITE_URL + topicPath('model-comparison', english ? 'en' : 'zh');
  const pair = study.demoPair;
  const cover = (src, alt, demo) =>
    `[<img src="${escapeHtml(src)}" width="460" alt="${escapeHtml(alt)}">](${demo})`;
  const steps = study.comparisonSteps.map((step) =>
    `[${safe(english ? step.titleEn : step.title)}](${path}#${step.id})`
  ).join(' → ');
  const play = english ? 'Play' : '试玩';
  const title = english ? study.titleEn : study.title;
  return [
    `## [${safe(title)}](${path})`,
    '',
    `| [▶ ${play} ${safe(pair.primary)}](${study.demoUrl}) | [▶ ${play} ${safe(pair.secondary)}](${pair.url}) |`,
    '| --- | --- |',
    `| ${cover(study.imageUrl, pair.primary, study.demoUrl)} | ${cover(pair.imageUrl, pair.secondary, pair.url)} |`,
    '',
    steps,
    '',
    `**[${english ? 'Five original prompts' : '五段原始提示词'}](${study.promptUrl}) · [${english ? 'Source for both versions' : '两版源码'}](${study.repositoryUrl})** · ${safe(study.author)} · ${english ? 'The author made additional corrections to Astra.' : '作者给 Astra 版追加过纠错。'}`,
  ].join('\n');
}
const countView = (group) => data.filter((c) => matchesGroup(c, group)).length;

function previewTable(english) {
  const language = english ? 'en' : 'zh';
  const link = (group, label) => {
    const path = collectionHref('all', 'curated', english ? '?lang=en' : '', group);
    return `[${label} · ${countView(group)}](${new URL(path, SITE_URL)})`;
  };
  const versions = [
    ...RECENT_MODELS.map(({ key, label }) => link(key, label)),
    ...Object.entries(ASTRA_VERSIONS).map(([key, item]) => link(key, item.label)),
    link('fable', 'Fable 5.2'),
  ];
  const sections = [
    `**${english ? 'Models' : '生成模型'}** · ${versions.join(' · ')}`,
    `**${english ? 'Tool' : '创作工具'}** · ${link('claude-code', 'Claude Code')}`,
  ];
  for (let offset = 0; offset < previews.length; offset += 3) {
    const row = previews.slice(offset, offset + 3);
    const title = (c) =>
      safe(english ? c.titleEn || c.title : c.title)
        .replaceAll('[', '\\[')
        .replaceAll(']', '\\]');
    const page = (c) => SITE_URL + casePath(c.id, language);
    const cells = (render) => '| ' + row.map(render).join(' | ') + ' |';
    sections.push(
      [
        cells((c) => `[${title(c)}](${page(c)})`),
        cells(() => '---'),
        // GitHub sizes table columns using intrinsic image widths unless specified.
        cells(
          (c) =>
            `[<img src="${escapeHtml(c.imageUrl)}" width="310" alt="${escapeHtml(title(c))}">](${page(c)})`,
        ),
        cells((c) => {
          const demo = demoHref(c, language);
          const links = [
            demo && `[${english ? 'Play' : '试玩'}](${demo})`,
            c.archivedVideos?.length && `[${english ? 'Watch' : '播放原片'}](${page(c)}#videos)`,
            c.repositoryUrl && `[${english ? 'Code' : '源码'}](${c.repositoryUrl})`,
            fullPromptUrl(c) && `[${english ? 'Prompt' : '提示词'}](${c.promptUrl})`,
          ].filter(Boolean);
          if (!links.length) links.push(`[${safe(c.platform)}](${c.sourceUrl})`);
          return `${safe(c.author)} · ${links.join(' · ')}`;
        }),
      ].join('\n'),
    );
  }
  return sections.join('\n\n');
}
const catalogDir = new URL('docs/catalog/', root);
fs.mkdirSync(catalogDir, { recursive: true });
let text = `# 案例目录\n\n[文档首页](../README.md) · [上手路线](../guide.md) · [按日期浏览](updates.md)\n\n根据 [案例数据](../../data/cases.json) 生成，最近核查于 ${latest}。作品归属依据公开来源，未逐项独立复现。\n\n`;
for (const [group, title] of [
  ...RECENT_MODELS.map(({ key, label }) => [key, label + ' 案例']),
  ['astra', 'GPT-6 系列 Astra 案例'],
  ['fable', 'Claude Fable 5.2 案例'],
  ['gif', 'GPT-Image-2.6 GIF 动图'],
  ['reference', '独立方法参考'],
]) {
  const rows = data.filter((c) => c.group === group);
  text += `## ${title}（${rows.length}）\n\n`;
  for (const category of new Set(rows.map((c) => c.category))) {
    text += `### ${category}\n\n| 作品 | 作者 / 来源 | 证据 | 产物与过程 |\n|---|---|---|---|\n`;
    for (const c of rows.filter((c) => c.category === category).sort(communityFirst)) {
      const links =
        [
          c.demoUrl ? `[在线作品](${c.demoUrl})` : null,
          c.repositoryUrl ? `[源码](${c.repositoryUrl})` : null,
          c.animatedGif ? `[原始 GIF](${c.animatedGif.url})` : null,
          c.videoUrl ? `[视频](${c.videoUrl})` : null,
          c.promptUrl ? `[提示词/过程](${c.promptUrl})` : null,
        ]
          .filter(Boolean)
          .join(' · ') || '原帖展示';
      text += `| [${safe(c.title)}](${c.sourceUrl}) | ${safe(c.author)} · ${c.platform} | ${labels[c.evidenceLevel]} | ${links} |\n`;
    }
    text += '\n';
  }
}
fs.writeFileSync(new URL('README.md', catalogDir), text.trimEnd() + '\n');
let updates = `# 最新收录 / Latest additions\n\n[按类别浏览](README.md) · [浏览网站](${SITE_URL}?order=newest#collection) · [收录规则](../../.github/CONTRIBUTING.md)\n\n根据 [案例数据](../../data/cases.json) 按收录日期排列。作品首次发布日期可能更早。\n\n`;
for (const date of [...new Set(data.map((c) => c.addedAt))].sort((a, b) =>
  b.localeCompare(a),
)) {
  const rows = data.filter((c) => c.addedAt === date).sort(communityFirst);
  updates += `## ${date} · ${rows.length} 个案例\n\n| 作品 / Example | 作者 | 可用材料 |\n| --- | --- | --- |\n`;
  for (const c of rows) {
    const materials =
      [
        c.repositoryUrl ? '源码 / 工程' : null,
        c.demoUrl ? '演示入口' : null,
        c.archivedVideos?.length ? '完整视频' : null,
        RECENT_MODELS.find(({ key }) => key === c.group)?.label,
        c.group === 'fable' ? 'Fable 5.2' : null,
        c.animatedGif ? 'GIF 动图（独立分组）' : null,
        c.promptUrl ? '提示词 / 过程' : null,
      ]
        .filter(Boolean)
        .join(' · ') || '作者展示';
    updates += `| [${safe(c.title)}${c.titleEn ? ' / ' + safe(c.titleEn) : ''}](${SITE_URL}${casePath(c.id)}) | ${safe(c.author)} | ${materials} |\n`;
  }
  updates += '\n';
}
fs.writeFileSync(new URL('updates.md', catalogDir), updates.trimEnd() + '\n');
const sourceCount = data.filter((c) => c.repositoryUrl).length;
const demoCount = data.filter((c) => c.demoUrl).length;
const workCount = data.length - references.length - gif.length;
const clipCount = data.reduce((n, c) => n + (c.archivedVideos?.length ?? 0), 0);
const highlights = data
  .toSorted((a, b) => communityFirst(a, b) || newestFirst(a, b))
  .slice(0, 8);
for (const [file, language, summary] of [
  [
    'README.md',
    'zh',
    `更新于 **${latest}（Asia/Shanghai）** · **${data.length}** 条记录（**${workCount}** 件三维作品、**${gif.length}** 件 GIF 动图、**${references.length}** 条方法参考） · **${sourceCount}** 个源码或工程入口、**${demoCount}** 个演示入口、**${clipCount}** 段完整录像。跨模型作品只计一次。`,
  ],
  [
    'docs/en/README.md',
    'en',
    `Updated **${latest} (Asia/Shanghai)** · **${data.length}** records (**${workCount}** 3D projects, **${gif.length}** GIFs, **${references.length}** method references) · **${sourceCount}** source or project links, **${demoCount}** demos and **${clipCount}** full recordings. Each collaboration counts once.`,
  ],
]) {
  const url = new URL(file, root),
    body = fs.readFileSync(url, 'utf8');
  const english = language === 'en';
  const seasonal = TOPICS.find((topic) => topic.slug === newYear.slug);
  let intro = summary;
  if (seasonal && isNewYear(Date.parse(latest + 'T00:00:00+08:00'))) {
    const heading = english ? seasonal.titleEn : seasonal.title;
    const count = seasonal.ids.length + (english ? ' projects' : ' 件作品');
    const link = SITE_URL + topicPath(seasonal.slug, language);
    const note = english ? seasonal.descriptionEn : seasonal.description;
    intro += '\n\n**[🎆 ' + heading + ' · ' + count + '](' + link + ')** ' + note;
  }
  const stats = replaceSection(body, file, 'summary', intro);
  const withGuide = replaceSection(stats, file, 'hands-on', guidePreview(language));
  const withStudy = replaceSection(withGuide, file, 'comparison', comparisonPreview(english));
  const updated = replaceSection(
    withStudy,
    file,
    'update-previews',
    previewTable(english),
  );
  let additions = english
    ? '| Example | Creator | Resources |\n| --- | --- | --- |\n'
    : '| 作品 | 原作者 | 直接入口 |\n| --- | --- | --- |\n';
  for (const c of highlights) {
    const issue = communityIssue(c);
    const issueUrl = issue ? `${REPOSITORY_URL}/issues/${issue}` : null;
    const demo = demoHref(c, language);
    const links = [
      demo ? `[${c.demoPair?.primary ?? (english ? 'Demo' : '演示')}](${demo})` : null,
      c.demoPair ? `[${c.demoPair.secondary}](${c.demoPair.url})` : null,
      fullPromptUrl(c) ? `[${english ? 'Prompt' : '提示词'}](${c.promptUrl})` : null,
      c.repositoryUrl
        ? `[${english ? 'Source' : '源码'}](${c.repositoryUrl})`
        : null,
      c.animatedGif ? `[GIF](${c.animatedGif.url})` : null,
      issue ? `[Issue #${issue}](${issueUrl})` : null,
      c.sourceUrl !== issueUrl ? `[${english ? 'Original' : '原始来源'}](${c.sourceUrl})` : null,
    ]
      .filter(Boolean)
      .join(' · ');
    additions += `| [${safe(english ? (c.titleEn ?? c.title) : c.title)}](${SITE_URL}${casePath(c.id, language)}) | ${safe(c.author)} | ${links} |\n`;
  }
  fs.writeFileSync(
    url,
    replaceSection(updated, file, 'latest', additions.trimEnd()),
  );
}
function replaceSection(body, file, name, value) {
  const start = `<!-- atlas:${name}:start -->`;
  const end = `<!-- atlas:${name}:end -->`;
  const a = body.indexOf(start),
    b = body.indexOf(end);
  if (
    a < 0 ||
    b < a + start.length ||
    body.lastIndexOf(start) !== a ||
    body.lastIndexOf(end) !== b
  )
    throw new Error(`${file}: expected one ordered pair of ${name} markers`);
  return body.slice(0, a + start.length) + '\n' + value + '\n' + body.slice(b);
}
fs.writeFileSync(new URL('public/sitemap.xml', root), renderSitemap(data));
console.log(
  `Generated catalogs, README statistics, public JSON and sitemap from ${data.length} source records.`,
);
