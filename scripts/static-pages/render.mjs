import { newYear } from '../../src/lib/seasonal.ts';
import { readerStatus } from '../../src/lib/case-copy.ts';
import {
  collectionHref, communityIssue, demoHref, filterCases, hasHandsOnMaterials, latestModelWorks, matchesGroup,
} from '../../src/lib/catalog.ts';
import { exercises, studyViews } from './exercises.mjs';
import {
  CASE_GROUPS,
  RECENT_MODELS,
  ENGLISH_HOME,
  METRICS_NOTICE,
  METRICS_NOTICE_URL,
  REPOSITORY_URL,
} from '../../src/lib/site.mjs';
import { labels } from './labels.mjs';
import {
  PAGE_SIZE,
  SITE_URL,
  TOPICS,
  browsePath,
  casePath,
  escapeHtml,
  mediaHref,
  relativeHref,
  topicPath,
} from './routes.mjs';

function external(value) {
  const url = new URL(value);
  if (!['https:', 'http:'].includes(url.protocol))
    throw new Error(`Unsafe source URL: ${value}`);
  return escapeHtml(url.href);
}

function imageAbsolute(value) {
  return value
    ? new URL(value, SITE_URL).href
    : new URL('share.jpg', SITE_URL).href;
}
function languageTitle(record, lang) {
  return lang === 'en' ? record.titleEn || record.title : record.title;
}
function evidenceLabel(level, lang) {
  const t = labels[lang];
  return (
    {
      official: t.official,
      author: t.authorLevel,
      secondary: t.secondaryLevel,
      reference: t.referenceLevel,
    }[level] || t.unknown
  );
}
function link(url, text, className = '') {
  const star = url === REPOSITORY_URL && (text === labels.zh.star || text === labels.en.star);
  return `<a${star ? ' data-atlas-star' : ''}${className ? ` class="${escapeHtml(className)}"` : ''} href="${external(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(text)}<span class="sr-only"> ↗</span></a>`;
}

function sourceLanguageAttribute(text, lang) {
  return lang === 'en' &&
    /[\u3400-\u9fff]/u.test(text || '') &&
    !/[\u3040-\u30ff]/u.test(text || '')
    ? ' lang="zh-Hans"'
    : '';
}
function sourceText(text, lang) {
  // Descriptions are normalized in Chinese, but labels and missing-value copy
  // may be English. Do not mark every source field as Chinese indiscriminately.
  const languageAttribute = sourceLanguageAttribute(text, lang);
  return `<p${languageAttribute}>${escapeHtml(text || labels[lang].unknown)}</p>`;
}
function metaRow(name, value, lang, sourceLanguage = false) {
  return `<div><dt>${escapeHtml(name)}</dt><dd${sourceLanguage ? sourceLanguageAttribute(value, lang) : ''}>${escapeHtml(value || labels[lang].unknown)}</dd></div>`;
}
function resources(record, lang) {
  const t = labels[lang];
  const demo = demoHref(record, lang);
  return `<div class="resource-links">${[
    record.repositoryUrl
      ? link(record.repositoryUrl, t.source, 'button primary')
      : null,
    demo ? link(demo, record.demoPair?.primary ?? record.demoViews?.primary ?? t.demo, 'button') : null,
    ...(record.demoViews?.alternates ?? []).map((view) => link(view.url, view.label, 'button')),
    record.demoPair ? link(record.demoPair.url, record.demoPair.secondary, 'button') : null,
    record.animatedGif ? link(record.animatedGif.url, t.gifOriginal, 'button') : null,
    link(record.sourceUrl, t.original, 'button'),
    record.promptUrl ? link(record.promptUrl, t.process, 'button') : null,
  ]
    .filter(Boolean)
    .join('')}</div>`;
}

function imageMarkup(
  url,
  alt,
  currentPath,
  lang,
  className = '',
  eager = false,
) {
  const t = labels[lang];
  return `<div class="image-container ${className}">${url ? `<img src="${escapeHtml(mediaHref(url, currentPath))}" alt="${escapeHtml(alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" referrerpolicy="no-referrer"/>` : ''}<p class="image-fallback"${url ? ' hidden' : ''}>${escapeHtml(t.imageUnavailable)}</p></div>`;
}

function pageTemplate({
  currentPath,
  language,
  title,
  description,
  image,
  body,
  type = 'website',
  modified,
}) {
  const t = labels[language];
  const canonical = new URL(currentPath, SITE_URL).href;
  const english = currentPath.startsWith('en/')
    ? currentPath
    : `en/${currentPath}`;
  const chinese = currentPath.startsWith('en/')
    ? currentPath.slice(3)
    : currentPath;
  const home =
    relativeHref(currentPath, '') + (language === 'en' ? '?lang=en' : '');
  const zhURL = new URL(chinese, SITE_URL).href,
    enURL = new URL(english, SITE_URL).href;
  const cover = imageAbsolute(image);
  return `<!doctype html>
<html lang="${language === 'en' ? 'en' : 'zh-CN'}"><head>
<meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${escapeHtml(title)} · Astra 3D Atlas</title><meta name="description" content="${escapeHtml(description)}"/>
<meta name="robots" content="index, follow"/><link rel="canonical" href="${canonical}"/>
<link rel="alternate" hreflang="zh-CN" href="${zhURL}"/><link rel="alternate" hreflang="en" href="${enURL}"/><link rel="alternate" hreflang="x-default" href="${zhURL}"/>
<meta property="og:type" content="${type}"/><meta property="og:site_name" content="Astra 3D Atlas"/><meta property="og:title" content="${escapeHtml(title)}"/><meta property="og:description" content="${escapeHtml(description)}"/><meta property="og:url" content="${canonical}"/><meta property="og:image" content="${escapeHtml(cover)}"/><meta property="og:locale" content="${language === 'en' ? 'en_US' : 'zh_CN'}"/>
<meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="${escapeHtml(title)}"/><meta name="twitter:description" content="${escapeHtml(description)}"/><meta name="twitter:image" content="${escapeHtml(cover)}"/>
${type === 'article' && modified ? `<meta property="article:modified_time" content="${escapeHtml(modified)}"/>` : ''}
<link rel="icon" href="${relativeHref(currentPath, 'favicon.svg')}" type="image/svg+xml"/><link rel="stylesheet" href="${relativeHref(currentPath, 'static-pages.css')}"/>
<script src="${relativeHref(currentPath, 'static-pages.js')}" defer></script>
<script src="${relativeHref(currentPath, 'atlas-metrics.js')}" defer></script></head>
<body><a class="skip-link" href="#main">${t.skip}</a>
<header class="site-header"><a class="brand" href="${home}">ASTRA<span>3D ATLAS</span></a><nav aria-label="${language === 'en' ? 'Main navigation' : '主导航'}"><a href="${home}#collection">${t.home}</a><a href="${relativeHref(currentPath, browsePath(1, language))}">${t.browse}</a><a href="${relativeHref(currentPath, language === 'en' ? 'en/#topics' : '#topics-title')}">${t.topics}</a><a href="${relativeHref(currentPath, language === 'en' ? chinese : english)}" lang="${language === 'en' ? 'zh-CN' : 'en'}">${language === 'en' ? '中文' : 'English'}</a>${link(REPOSITORY_URL, t.star, 'star-link')}</nav></header>
<main id="main" tabindex="-1">${body}</main>
<footer><a class="brand" href="${home}">ASTRA<span>3D ATLAS</span></a><p>${t.credits} ${link(METRICS_NOTICE_URL, METRICS_NOTICE[language])}</p>${link(REPOSITORY_URL, t.star)}</footer>
</body></html>\n`;
}

function card(record, currentPath, lang) {
  const t = labels[lang],
    title = languageTitle(record, lang);
  const issue = communityIssue(record);
  const badges = [
    issue ? `Issue #${issue}` : null,
    record.animatedGif ? 'GIF' : null,
    record.repositoryUrl ? t.source : null,
    record.demoUrl ? t.demo : null,
    record.archivedVideos?.length
      ? `${record.archivedVideos.length} ${t.video}`
      : null,
  ].filter(Boolean);
  return `<article class="work-card" data-case-id="${escapeHtml(record.id)}" data-group="${escapeHtml(record.group)}"><a class="card-image" href="${relativeHref(currentPath, casePath(record.id, lang))}">${imageMarkup(record.imageUrl, title, currentPath, lang)}</a><div class="card-content"><p class="eyebrow">${escapeHtml(t[record.group])}</p><h3><a href="${relativeHref(currentPath, casePath(record.id, lang))}">${escapeHtml(title)}</a></h3><p class="creator">${escapeHtml(record.author || t.unknown)} · ${escapeHtml(record.platform)}</p><div class="badges">${badges.map((v) => `<span>${escapeHtml(v)}</span>`).join('')}</div>${resources(record, lang)}</div></article>`;
}

function topicLinks(currentPath, lang) {
  return `<div class="topic-links">${TOPICS.map((topic) => {
    const target = topicPath(topic.slug, lang);
    return `<a href="${relativeHref(currentPath, target)}"${currentPath === target ? ' aria-current="page"' : ''}>${escapeHtml(lang === 'en' ? topic.titleEn : topic.title)}</a>`;
  }).join('')}</div>`;
}

export function renderCase(record, language = 'zh') {
  const t = labels[language],
    currentPath = casePath(record.id, language),
    title = languageTitle(record, language);
  const description =
    language === 'en'
      ? `${title}. ${t[record.group]} · ${record.author || t.unknown}. ${t.intro}`
      : `${title} · ${t[record.group]}。${record.summary}`.slice(
          0,
          200,
        );
  const videos = (record.archivedVideos || [])
    .map((v, i) => {
      const playback = mediaHref(v.playbackUrl, currentPath);
      const poster = v.posterUrl || record.imageUrl;
      const heading = `${t.video} ${i + 1}`;
      return `<article class="clip"><h3>${heading}</h3>${v.label ? sourceText(v.label, language) : ''}<video controls playsinline preload="none"${poster ? ` poster="${escapeHtml(mediaHref(poster, currentPath))}"` : ''} src="${escapeHtml(playback)}" aria-label="${escapeHtml(title + ' — ' + heading)}">${t.videoUnavailable}</video><div class="video-fallback" hidden>${imageMarkup(poster, record.imageCaption || title, currentPath, language)}<p role="status">${t.videoUnavailable}</p></div><p class="media-note">${t.archiveNote} · ${Math.round(v.durationSeconds)}s</p><div class="resource-links">${link(v.downloadUrl, t.videoOriginal, 'button')}${link(v.sourceUrl, t.videoSource, 'button')}</div></article>`;
    })
    .join('');
  const prompt = record.promptExcerpt
    ? `<h3>${t.excerpt}</h3><blockquote>${escapeHtml(record.promptExcerpt)}</blockquote>`
    : '';
  const gif = record.animatedGif;
  const hero = gif ? `<div class="gif-player" data-autoplay="true" data-gif="${external(gif.url)}"><img src="${escapeHtml(mediaHref(record.imageUrl, currentPath))}" data-poster="${escapeHtml(mediaHref(record.imageUrl, currentPath))}" alt="${escapeHtml(title)}" width="${gif.width}" height="${gif.height}" referrerpolicy="no-referrer"/><div class="gif-controls"><button type="button" hidden aria-pressed="false" data-play="${t.gifPlay}" data-stop="${t.gifStop}">${t.gifPlay}</button><span>${gif.frames} ${t.gifFrames} · ${gif.durationMs / 1000}s · ${gif.width} × ${gif.height}</span></div><p role="status" hidden>${t.gifFailed}</p><noscript>${link(gif.url, t.gifOriginal)}</noscript></div>` : imageMarkup(record.imageUrl, record.imageCaption || title, currentPath, language, '', true);
  const body = `<div class="breadcrumbs"><a href="${relativeHref(currentPath, browsePath(1, language))}">${t.browse}</a><span aria-hidden="true">/</span><span>${escapeHtml(t[record.group])}</span></div>
<section class="record-heading"><p class="eyebrow">${escapeHtml(record.category)} · ${escapeHtml(evidenceLabel(record.evidenceLevel, language))}</p><h1>${escapeHtml(title)}</h1><p class="creator">${escapeHtml(record.author || t.unknown)} · ${escapeHtml(record.platform)}</p>${record.group === 'reference' ? `<p class="notice">${t.methods}</p>` : record.group === 'gif' ? `<p class="notice">${t.gifNotice}</p>` : ''}${resources(record, language)}${record.comparisonSteps ? `<a class="study-link" href="${relativeHref(currentPath, topicPath('model-comparison', language))}">${language === 'en' ? 'Play all five stages side by side' : '逐步试玩两版，从河流到小镇'} →</a>` : ''}</section>
<figure class="hero-image">${hero}<figcaption${sourceLanguageAttribute(record.imageCaption, language)}>${escapeHtml(record.imageCaption)} · ${escapeHtml(record.author || t.unknown)}</figcaption></figure>
<div class="record-layout"><div class="record-main"><section aria-labelledby="summary"><h2 id="summary">${t.summary}</h2>${sourceText(record.summary, language)}<h3>${t.output}</h3><ul${language === 'en' ? ' lang="zh-Hans"' : ''}>${record.outputType.map((output) => `<li>${escapeHtml(output)}</li>`).join('')}</ul></section>
${videos ? `<section aria-labelledby="videos"><h2 id="videos">${t.video}</h2><div class="clips">${videos}</div></section>` : ''}
<section aria-labelledby="prompt"><h2 id="prompt">${t.prompt}</h2><h3>${t.availability}</h3>${sourceText(readerStatus('promptAvailability', record.promptAvailability, language), language)}${prompt}${record.promptSummary ? `<h3>${t.task}</h3>${sourceText(record.promptSummary, language)}` : ''}<p>${record.promptUrl ? t.fullPrompt : t.noPrompt}</p>${record.promptUrl ? link(record.promptUrl, record.promptLinkLabel?.[language] ?? t.process, 'button') : ''}</section>
<section aria-labelledby="evidence"><h2 id="evidence">${t.evidence}</h2><h3>${t.note}</h3>${sourceText(record.evidenceNote, language)}<h3>${t.access}</h3>${sourceText(record.sourceAccess, language)}<h3>${t.outcome}</h3>${sourceText(readerStatus('outcome', record.outcome, language), language)}<ul class="evidence-links">${[...new Set([record.sourceUrl, ...(record.evidenceUrls || [])])].map((url) => `<li>${link(url, url)}</li>`).join('')}</ul></section>
<section aria-labelledby="rights"><h2 id="rights">${escapeHtml(t.rights)}</h2>${sourceText(record.licenseNotes, language)}</section></div>
<aside class="record-facts" aria-label="${language === 'en' ? 'Record facts' : '档案信息'}"><h2>${t.materials}</h2><dl>${metaRow(t.author, record.author, language)}${metaRow(t.model, record.modelLabel, language, true)}${metaRow(t.level, evidenceLabel(record.evidenceLevel, language), language)}${metaRow(t.published, record.sourceDate, language)}${metaRow(t.secondary, record.secondaryPublishedAt, language)}${metaRow(t.added, record.addedAt, language)}${metaRow(t.observed, record.observedAt, language)}</dl><p class="media-note">${t.dateNote}</p>${record.evidenceStatus ? sourceText(readerStatus('evidenceStatus', record.evidenceStatus, language), language) : ''}</aside></div>
<section class="related"><h2>${t.related}</h2>${topicLinks(currentPath, language)}<a class="button" href="${relativeHref(currentPath, browsePath(1, language))}">${t.browse}</a></section>`;
  return pageTemplate({
    currentPath,
    language,
    title,
    description,
    image: record.imageUrl,
    body,
    type: 'article',
    modified: record.observedAt,
  });
}

export function selectTopicRecords(topic, records) {
  return topic.ids.map((id) => {
    const record = records.find((item) => item.id === id);
    const comparison = topic.slug === 'model-comparison';
    const allowed = comparison
      ? ['astra', 'fable', 'opus56']
      : topic.slug === newYear.slug ? ['astra', 'opus56'] : ['astra'];
    if (!record || !allowed.includes(record.group))
      throw new Error(`Invalid topic record: ${topic.slug}/${id}`);
    if (topic.slug === 'hands-on') {
      if (!hasHandsOnMaterials(record) || !exercises[id]?.zh || !exercises[id]?.en)
        throw new Error(`Missing exercise or materials: ${id}`);
    }
    if (comparison) {
      const label = record.modelLabel;
      const fable = /GPT-6\.[23] Astra\b/.test(label) && /Fable 5\.2\b/.test(label);
      const opus = /GPT-6\.3 Astra\b/.test(label) && /Opus 5\.6\b/.test(label);
      const compared = record.outputType.some((tag) => /^(?:同题|多?模型)对[比照]$/.test(tag));
      if (!compared || !(fable || opus)) throw new Error(`Missing comparison evidence: ${id}`);
    }
    return record;
  });
}

function workGrid(records, currentPath, language) {
  return `<div class="work-grid">${records.map((record) => card(record, currentPath, language)).join('')}</div>`;
}

function playableComparison(record, currentPath, language) {
  const t = labels[language];
  const en = language === 'en';
  const pair = record.demoPair;
  const steps = record.comparisonSteps;
  const tabs = steps.map((step, index) =>
    `<a href="#${escapeHtml(step.id)}"><small>0${index + 1}</small>${escapeHtml(languageTitle(step, language))}</a>`
  ).join('');
  const scenes = steps.map((step, index) => {
    const final = index === steps.length - 1;
    const title = languageTitle(step, language);
    const preview = (model, url, image) =>
      `<a class="scene-demo" href="${external(url)}" target="_blank" rel="noopener noreferrer">
         ${imageMarkup(image, model + ' · ' + title, currentPath, language, '', final)}
         <span><strong>${escapeHtml(model)}</strong> ${en ? 'Try demo' : '试玩'} ↗</span>
       </a>`;
    return `<section class="scene" id="${escapeHtml(step.id)}">
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(en ? step.instructionEn : step.instruction)}</p>
      <div class="scene-pair">
        ${preview(pair.primary, final ? record.demoUrl : step.demoUrl, final ? record.imageUrl : step.imageUrl)}
        ${preview(pair.secondary, final ? pair.url : step.alternateUrl, final ? pair.imageUrl : step.alternateImageUrl)}
      </div>
    </section>`;
  }).join('');
  const note = en
    ? 'Use the five prompts in order in a single chat for each model. The author made extra corrections to Astra. Compare the scenes with that in mind. Images by jayl-dev, except for our capture of Lanternfall. WebGL 2 required.'
    : '每个模型各开一段对话，按顺序输入五段提示词。作者给 Astra 追加过纠错，两版迭代次数不同。图片来自 jayl-dev，Lanternfall 为本库实拍。试玩需 WebGL 2。';
  return `<article class="play-study" data-case-id="${escapeHtml(record.id)}" data-group="${escapeHtml(record.group)}">
    <div class="study-title"><h2><a href="${relativeHref(currentPath, casePath(record.id, language))}">${escapeHtml(languageTitle(record, language))} ↗</a></h2>
      <div class="resource-links">
        ${link(record.promptUrl, en ? 'Five prompts' : '五段提示词', 'button primary')}
        ${link(record.repositoryUrl, en ? 'Source code' : '两版源码', 'button')}
        <button type="button" class="button share-step" hidden data-copied="${en ? 'Link copied' : '已复制链接'}" data-failed="${en ? 'Copy the address bar link' : '请复制地址栏链接'}">${en ? 'Copy step link' : '复制步骤链接'}</button>
      </div>
    </div>
    <nav aria-label="${en ? 'Shader experiments' : '分步实验'}">${tabs}</nav>
    <div aria-live="polite">${scenes}</div>
    <p class="media-note">${note}</p>
    <div class="save-study">
      <span>${en ? 'Save the gallery on GitHub to revisit the prompts and demos.' : '把作品库收藏到 GitHub，随时回来找提示词和源码。'}</span>
      ${link(REPOSITORY_URL, t.star, 'button')}
    </div>
  </article>`;
}

function comparisonGroups(records, currentPath, language) {
  const en = language === 'en';
  const study = records.find((r) => r.comparisonSteps);
  const otherOpus = records.filter((r) => r !== study && r.modelLabel.includes('Opus 5.6'));
  const opus = otherOpus.length ? `<section class="directory-group"><h2>GPT-6.3 Astra vs Claude Opus 5.6</h2>
    <p class="comparison-note">${en
      ? 'Watch the split-screen chase with Astra above and Opus below. In the interactive animation, pause the same scene and compare the labels. The anatomy has no independent expert review.'
      : '追逐录像上方为 Astra，下方为 Opus。交互动画可以停在同一幕，对照标注与视角。解剖内容未经独立专家审阅，仅供展示。'}</p>
    ${workGrid(otherOpus, currentPath, language)}</section>` : '';
  const groups = [
    ['6.3', en
      ? 'Compare the fine strands of the jellyfish and the surface of the sphere. For the lighthouse, the author raised the output limit for Fable after its first attempt. The runs used different budgets.'
      : '对照水母的细丝和球面的分块。灯塔测试里，作者在 Fable 首次未交付 HTML 后放宽了输出上限，两轮预算不同。'],
    ['6.2', en
      ? 'Earlier comparisons cover rain, moving subjects and architecture. The original recordings identify the models. Some include additional systems or third-party assets.'
      : '早期对照收录了雨夜、运动和建筑。原片标有模型位置，部分场景还用了其他模型或外部素材。'],
  ];
  return (study ? playableComparison(study, currentPath, language) : '') + opus + groups.map(([version, note]) => {
    const selected = records.filter((item) => !item.modelLabel.includes('Opus 5.6') && item.modelLabel.includes(`GPT-${version} Astra`));
    if (!selected.length) return '';
    const heading = `GPT-${version} Astra vs Claude Fable 5.2`;
    return `<section class="directory-group"><h2>${heading}</h2><p class="comparison-note">${note}</p>${workGrid(selected, currentPath, language)}</section>`;
  }).join('');
}

function handsOnGuide(selected, records, currentPath, language) {
  const en = language === 'en';
  const items = selected.map((record, index) => {
    const exercise = exercises[record.id][language];
    const detail = relativeHref(currentPath, casePath(record.id, language));
    const views = studyViews(record);
    const preview = (label, url, image) =>
      `<a class="exercise-demo" href="${external(url)}" target="_blank" rel="noopener noreferrer">
        ${imageMarkup(image, label, currentPath, language, '', index === 0)}
        <span>${escapeHtml(label)} ↗</span>
      </a>`;
    const gallery = views.length
      ? `<div class="exercise-views">${views.map((view) => preview(view.label, view.url, view.imageUrl)).join('')}</div>`
      : preview(en ? 'Try demo' : '打开演示', demoHref(record, language), record.imageUrl);
    const heading = `<div class="exercise-heading">
      <p class="eyebrow">${String(index + 1).padStart(2, '0')} / ${escapeHtml(record.author)}</p>
      <h2><a href="${detail}">${escapeHtml(exercise.title)}</a></h2>
      <p>${escapeHtml(exercise.try)}</p></div>`;
    return `<article id="${escapeHtml(record.id)}" data-case-id="${escapeHtml(record.id)}" data-group="${escapeHtml(record.group)}" class="exercise${views.length ? ' multi-view' : ''}">
      ${heading}${gallery}
      <div class="exercise-footer">
        <p><strong>${en ? 'Try changing' : '动手改'} · </strong>${escapeHtml(exercise.edit)}</p>
        <div class="resource-links">
          ${record.demoViews ? link(record.demoViews.referenceUrl, en ? 'Floor plan' : '原始户型图', 'button') : ''}
          ${link(record.promptUrl, en ? 'Original prompt' : '原始提示词', 'button primary')}
          ${link(record.repositoryUrl, en ? 'Project' : '源码 / 工程', 'button')}
          <a class="button" href="${detail}">${en ? 'Case notes' : '作品档案'}</a>
        </div>
      </div>
    </article>`;
  });
  const groups = [
    ['astra', 'GPT Astra'],
    ...RECENT_MODELS.map(({key, label}) => [key, label]),
    ['fable', 'Fable 5.2'],
  ];
  const more = groups.map(([key, label]) => {
    const count = filterCases(records, { group: key, resource: 'hands-on' }).length;
    if (!count) return '';
    const path = collectionHref('hands-on', 'curated', en ? '?lang=en' : '', key);
    return `<a class="button" href="${escapeHtml(relativeHref(currentPath, path))}">${escapeHtml(label)} · ${count} ↗</a>`;
  }).join('');
  return `<div class="exercise-list">${items.join('')}</div>
    <section class="exercise-more"><h2>${en ? 'More demos with code and original prompts' : '继续找有演示、源码和原始任务的作品'}</h2>
      <p>${en ? 'A project can appear under several models. Some sources require sign-in. These exercises are editorial suggestions. Check each project’s license before reusing assets.' : '同题作品可出现在多个模型下，部分原文需登录。动手练习由本库建议，未独立复现。使用前请查看各项目与素材的授权。'}</p>
      <div class="resource-links">${more}</div>
    </section>`;
}

export function renderEnglishHome(records) {
  const currentPath = ENGLISH_HOME;
  const title = 'GPT-Ada, Claude 5.6 & GPT-6.3 Astra 3D Examples';
  const description = 'Explore GPT-Ada, Claude Opus 5.6 and Sonnet 5.6 through game demos, Blender files, Three.js source code and original prompts. Walk through three apartments from the same floor plan and try six hands-on exercises.';
  const guide = TOPICS.find((topic) => topic.slug === 'hands-on');
  const [feature] = selectTopicRecords(guide, records);
  const links = TOPICS.map((topic) =>
    `<a href="${relativeHref(currentPath, topicPath(topic.slug, 'en'))}"><span>${escapeHtml(topic.titleEn)}</span><small>${topic.ids.length} projects ↗</small></a>`
  ).join('');
  const body = `<section class="directory-heading">
    <div class="guide-intro"><div><p class="eyebrow">ASTRA 3D ATLAS / PROJECT GUIDE</p>
    <h1>${escapeHtml(title)}</h1><p class="lede">${description}</p>
    <div class="resource-links"><a class="button primary" href="../?lang=en#collection">Search the gallery</a><a class="button" href="topics/hands-on/">Hands-on guide</a><a class="button" href="topics/model-comparison/">Compare models</a><a class="button" href="../?lang=en&amp;resource=prompt#collection">Original prompts</a><a class="button" href="browse/">All ${records.length} records</a></div></div>
    <a class="guide-preview" href="${relativeHref(currentPath, topicPath(guide.slug, 'en'))}">
      ${imageMarkup(feature.imageUrl, languageTitle(feature, 'en'), currentPath, 'en', '', true)}
      <span>${escapeHtml(feature.author)} · ${escapeHtml(languageTitle(feature, 'en'))} ↗</span>
    </a></div>
    <div class="resource-links">${RECENT_MODELS.map(({ key, label }) =>
      `<a class="button" href="../?lang=en&amp;group=${key}#collection">${label}</a>`
    ).join('')}</div>
    <nav id="topics" class="project-guides" aria-label="3D project collections">${links}</nav></section>
    <section class="directory-group"><h2>Latest 3D projects and community picks</h2>
    <p class="comparison-note">Open a project to see who made it, which tools they used and what you can download. Model credits come from the original sources.</p>
    ${workGrid(latestModelWorks(records, 6), currentPath, 'en')}</section>`;
  return pageTemplate({currentPath, language: 'en', title, description, image: feature.imageUrl, body});
}

export function renderTopic(topic, records, language) {
  const t = labels[language],
    currentPath = topicPath(topic.slug, language),
    selected = selectTopicRecords(topic, records);
  const title = language === 'en' ? topic.titleEn : topic.title,
    description = language === 'en' ? topic.descriptionEn : topic.description;
  let gallery;
  if (topic.slug === 'model-comparison') gallery = comparisonGroups(selected, currentPath, language);
  else if (topic.slug === 'hands-on') gallery = handsOnGuide(selected, records, currentPath, language);
  else gallery = `<section aria-label="${escapeHtml(title)}">${workGrid(selected, currentPath, language)}</section>`;
  const body = `<section class="directory-heading"><p class="eyebrow">ASTRA 3D ATLAS / ${t.topics}</p><h1>${escapeHtml(title)}</h1><p class="lede">${escapeHtml(description)}</p></section>${gallery}<section class="related"><h2>${t.related}</h2>${topicLinks(currentPath, language)}<p class="media-note">${t.topicIntro}</p><a class="button" href="${relativeHref(currentPath, browsePath(1, language))}">${t.browse}</a>${link(REPOSITORY_URL, t.star, 'button primary')}</section>`;
  return pageTemplate({
    currentPath,
    language,
    title: topic.slug === 'hands-on' ? `${exercises[selected[0].id][language].title} · ${title}` : title,
    description,
    image: selected[0]?.imageUrl,
    body,
  });
}

export function renderBrowse(records, page, language) {
  const t = labels[language],
    currentPath = browsePath(page, language),
    pageCount = Math.ceil(records.length / PAGE_SIZE);
  const selected = records.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const astra = records.filter((record) => record.group === 'astra').length,
    fable = records.filter((record) => record.group === 'fable').length,
    reference = records.filter((record) => record.group === 'reference').length,
    gif = records.filter((record) => record.group === 'gif').length;
  const title = `${t.browse} · ${t.page} ${page} / ${pageCount}`;
  const description =
    language === 'en'
      ? `${records.length} records including GPT-Ada, Claude Opus 5.6 and Sonnet 5.6, ${astra} Astra works, ${fable} Claude Fable 5.2 works, ${gif} GIFs and ${reference} method references. ${t.intro}`
      : `共 ${records.length} 条，包含 GPT-Ada、Claude Opus 5.6、Sonnet 5.6、${astra} 条 Astra 案例、${fable} 条 Claude Fable 5.2 案例、${gif} 件 GIF 动图与 ${reference} 条方法参考。${t.intro}`;
  const sections = CASE_GROUPS
    .map((group) => {
      const groupRecords = selected.filter((record) => record.group === group);
      return groupRecords.length
        ? `<section class="directory-group" aria-labelledby="${group}"><h2 id="${group}">${t[group]}</h2><div class="work-grid">${groupRecords.map((record) => card(record, currentPath, language)).join('')}</div></section>`
        : '';
    })
    .join('');
  const modelLinks = RECENT_MODELS.map(({ key, label }) => {
    const count = records.filter((record) => matchesGroup(record, key)).length;
    const url = `${relativeHref(currentPath, '')}?${language === 'en' ? 'lang=en&' : ''}group=${key}#collection`;
    return count ? `<a href="${escapeHtml(url)}">${count} ${label}</a> · ` : '';
  }).join('');
  const fableHref = `${relativeHref(currentPath, '')}?${language === 'en' ? 'lang=en&' : ''}group=fable#collection`;
  const body = `<section class="directory-heading"><p class="eyebrow">ASTRA 3D ATLAS / INDEX</p><h1>${t.browse}</h1><p class="lede">${t.intro}</p><p>${modelLinks}${astra} Astra · <a href="${escapeHtml(fableHref)}">${fable} Fable 5.2</a> · ${gif} GIF · ${reference} ${language === 'en' ? 'separate references' : '独立参考'} · ${t.page} ${page} / ${pageCount}</p><p class="media-note">${t.methods}</p>${topicLinks(currentPath, language)}</section>${sections}
<nav class="pagination" aria-label="${t.allPages}">${page > 1 ? `<a class="button" rel="prev" href="${relativeHref(currentPath, browsePath(page - 1, language))}">${t.prev}</a>` : ''}<div class="page-links">${Array.from({ length: pageCount }, (_, i) => `<a href="${relativeHref(currentPath, browsePath(i + 1, language))}"${page === i + 1 ? ' aria-current="page"' : ''}>${i + 1}</a>`).join('')}</div>${page < pageCount ? `<a class="button" rel="next" href="${relativeHref(currentPath, browsePath(page + 1, language))}">${t.next}</a>` : ''}</nav>`;
  return pageTemplate({ currentPath, language, title, description, body });
}
