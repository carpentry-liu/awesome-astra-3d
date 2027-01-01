import { topicPath } from '../scripts/static-pages/routes.mjs';
import { isNewYear, newYear } from '../src/lib/seasonal.ts';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {
  SITE_URL,
  PAGE_SIZE,
  TOPICS,
  escapeHtml,
  casePath,
  browsePath,
  relativeHref,
  mediaHref,
  renderCase,
  selectTopicRecords,
  sitemapEntries,
} from '../scripts/generate-case-pages.mjs';
import { renderBrowse, renderEnglishHome, renderTopic } from '../scripts/static-pages/render.mjs';
import { labels } from '../scripts/static-pages/labels.mjs';

const records = JSON.parse(
  fs.readFileSync(new URL('../data/cases.json', import.meta.url), 'utf8'),
);

test('nested static routes keep media inside the GitHub Pages deployment', () => {
  for (const page of [
    casePath('example'),
    casePath('example', 'en'),
    browsePath(2),
    browsePath(2, 'en'),
  ]) {
    for (const playback of [
      './media/example.mp4',
      `${SITE_URL}videos/example.mp4`,
    ]) {
      const href = mediaHref(playback, page);
      const expected = new URL(playback, SITE_URL).href;
      assert.equal(new URL(href, new URL(page, SITE_URL)).href, expected);
    }
  }
  assert.equal(
    mediaHref('https://example.com/original.mp4', casePath('example')),
    'https://example.com/original.mp4',
  );
  assert.equal(
    relativeHref(casePath('example'), '/?lang=en#collection'),
    '../../?lang=en#collection',
  );
  assert.throws(
    () => mediaHref('javascript:alert(1)', casePath('example')),
    /Unsafe media URL/u,
  );
});

test('source text and attributes are escaped, while unknown prompts stay unknown', () => {
  const fixture = {
    ...records[0],
    title: '<img src=x onerror="bad()">',
    summary: 'A & B <script>bad()</script>',
    promptExcerpt: null,
    promptSummary: null,
    promptUrl: null,
  };
  const html = renderCase(fixture, 'en');
  assert(!html.includes('<script>bad()'));
  assert(html.includes('&lt;script&gt;bad()&lt;/script&gt;'));
  assert(html.includes('<p>A &amp; B &lt;script&gt;bad()&lt;/script&gt;</p>'));
  assert(html.includes('No author prompt is invented'));
  assert(html.includes('Source-language note'));
  assert(!html.includes('Short original excerpt'));
  assert.equal(escapeHtml(`'"&<>`), '&#39;&quot;&amp;&lt;&gt;');
  assert.throws(
    () => renderCase({ ...records[0], id: '../../escape' }),
    /Unsafe case ID/u,
  );
  assert.throws(
    () => renderCase({ ...records[0], sourceUrl: 'javascript:alert(1)' }),
    /Unsafe source URL/u,
  );
  const pelican = records.find(
    (record) => record.id === 'simonw-pelican-bicycle',
  );
  const english = renderCase(pelican, 'en');
  const chinese = renderCase(pelican, 'zh');
  assert(
    english.includes('The complete prompt is linked at the original source.'),
  );
  assert(
    english.includes(
      'Work showcase; this collection has not independently reproduced its generation process.',
    ),
  );
  assert(chinese.includes('完整提示词见原始来源'));
  assert(
    !english.includes('<p>full</p>') && !english.includes('<p>showcase</p>'),
  );
  const shrine = renderCase(
    records.find((record) => record.id === 'cwc-komorebi-shrine'),
    'en',
  );
  assert(shrine.includes('The source explicitly mentions Astra.'));
  assert(!shrine.includes('<p>explicit-astra</p>'));
  const unknown = renderCase(
    {
      ...fixture,
      imageCaption: 'Author image',
      promptAvailability: 'unknown-status',
      outcome: 'unknown-status',
      evidenceStatus: 'unknown-status',
    },
    'en',
  );
  assert(
    unknown.includes('<p>Not public / unverified</p>') &&
      !unknown.includes('unknown-status'),
  );
  assert(unknown.includes('<figcaption>Author image'));
});

test('references have independent routes, attribution and correct counts', () => {
  const reference = records.find((record) => record.group === 'reference');
  const html = renderCase(reference, 'en');
  assert(html.includes('excluded from Astra count'));
  assert(html.includes('Rights &amp; attribution'));
  assert(html.includes(`href="${SITE_URL}en/cases/${reference.id}/"`));
  assert(html.includes('property="og:type" content="article"'));
  assert(html.includes('name="twitter:card" content="summary_large_image"'));
});

test('new models have bilingual detail labels and searchable links without duplicate cards', () => {
  const sample = ['openai-critterz-island', 'sonnet-drive', 'underglass-pip']
    .map(id => records.find(r => r.id === id));
  for (const lang of ['zh', 'en']) {
    const directory = renderBrowse(sample, 1, lang);
    assert.equal(directory.match(/data-case-id=/g).length, 3);
    assert(directory.includes('2 Claude Sonnet 5.6'));
    for (const [group, label] of [['ada','GPT-Ada'], ['opus56','Claude Opus 5.6'], ['sonnet56','Claude Sonnet 5.6']]) {
      const search = (lang === 'en' ? '?lang=en&amp;' : '?') + 'group=' + group + '#collection';
      assert(directory.includes(search));
      const page = renderCase(sample.find(r => r.group === group), lang);
      assert(page.includes(label + (lang === 'en' ? ' example' : ' 案例')));
    }
  }
});

test('Fable 5.2 works link to their collection and keep their model in bilingual details', () => {
  const record = records.find((item) => item.group === 'fable');
  for (const [language, label, search] of [
    ['zh', 'Claude Fable 5.2 案例', '?group=fable#collection'],
    ['en', 'Claude Fable 5.2 example', '?lang=en&amp;group=fable#collection'],
  ]) {
    const directory = renderBrowse([record], 1, language);
    assert(directory.includes(search));
    assert(directory.includes('data-group="fable"'));
    const detail = renderCase(record, language);
    assert(detail.includes(label));
    assert(detail.includes(record.sourceUrl));
  }
});

test('Ant Games pages link to the matching demo, contributor statement and external clips', () => {
  for (const [issue, slug] of [[33, 'warship-workshop'], [34, 'bridge-stress-test']]) {
    const work = records.find(c => c.id === 'antgames-' + slug);
    assert.equal(work.sourceUrl, 'https://github.com/carpentry-liu/awesome-astra-3d/issues/' + issue);
    assert.equal(work.repositoryUrl, null);
    assert.equal(work.promptUrl, null);
    assert.equal(work.promptExcerpt, null);
    for (const lang of ['zh', 'en']) {
      const url = lang === 'zh' ? work.demoUrl : work.demoUrlEn;
      const html = renderCase(work, lang);
      assert(html.includes(`href="${url}"`));
      assert(renderBrowse([work], 1, lang).includes(`href="${url}"`));
      assert(html.includes(`href="${work.sourceUrl}"`));
      assert(html.includes(`href="${work.videoUrl}"`));
      assert(!html.includes('<video '));
    }
  }
});

test('Skybound Press credits the original art record and links directly to the game', () => {
  const work = records.find(c => c.id === 'cnedwin-skybound-press');
  assert.equal(work.addedAt, '2026-12-17');
  assert.equal(work.demoUrl, 'https://cnedwin.github.io/PortedGamesEgret/SkyboundPress/');
  assert.match(work.imageUrl, /^https:\/\/cnedwin\.github\.io\/PortedGamesEgret\/showcase\/media\/skybound\//);
  assert.equal(work.promptUrl, null);
  for (const lang of ['zh', 'en']) {
    const page = renderCase(work, lang);
    const issue = 'https://github.com/carpentry-liu/awesome-astra-3d/issues/49';
    for (const url of [work.demoUrl, work.sourceUrl, work.repositoryUrl, issue]) {
      assert(page.includes(`href="${url}"`), url);
    }
    assert(renderBrowse([work], 1, lang).includes('Issue #49'));
  }
});

test('Asia One keeps the panorama, source and both original prompts in bilingual details', () => {
  const work = records.find(c => c.id === 'w1379-asia-one-space-city');
  assert.equal(work.addedAt, '2026-11-25');
  for (const lang of ['zh', 'en']) {
    const html = renderCase(work, lang);
    assert(html.includes('href="https://github.com/w1379/Asia-One"'));
    assert(html.includes('href="https://w1379.com/asia-one/"'));
    const label = lang === 'zh' ? '作者已公开两段原始提示词' : 'The creator has published both original prompts';
    const prompt = html.split('id="prompt"')[1].split('</section>')[0];
    assert(prompt.includes('href="https://github.com/w1379/Asia-One/blob/main/PROMPTS.md"'));
    assert(prompt.includes(label));
  }
});
test('curated topics have distinct works and the advertised materials', () => {
  assert.equal(new Set(TOPICS.map((t) => t.slug)).size, TOPICS.length);
  assert.equal(TOPICS.filter((t) => t.slug !== 'hands-on' && t.slug !== newYear.slug).length, 8);
  assert(TOPICS.some((t) => t.slug === 'hands-on'));
  assert(TOPICS.some((t) => t.slug === newYear.slug));
  for (const topic of TOPICS) {
    const selected = selectTopicRecords(topic, records);
    if (topic.slug === 'hands-on') assert.equal(selected.length, 6);
    else assert(selected.length >= 8 && selected.length <= 12);
    assert.equal(
      new Set(selected.map((record) => record.id)).size,
      selected.length,
    );
    assert(selected.every((record) => record.titleEn && record.imageUrl));
    if (topic.slug === 'model-comparison') {
      assert(selected.some((record) => record.group === 'fable'));
      assert(selected.every((record) => /GPT-6\.[23] Astra/.test(record.modelLabel) && /Fable 5\.2|Opus 5\.6/.test(record.modelLabel)));
    } else if (topic.slug === newYear.slug) {
      assert.deepEqual(new Set(selected.map((item) => item.group)), new Set(['astra', 'opus56']));
      assert(selected.some((item) => item.demoUrl && item.repositoryUrl));
      assert(selected.some((item) => item.archivedVideos?.length));
    } else {
      assert(selected.every((record) => record.group === 'astra'));
    }
    if (topic.slug === 'threejs')
      assert(selected.every((r) => r.repositoryUrl && r.demoUrl && /Three\.js/i.test([r.modelLabel, ...r.outputType].join(' '))));
    if (topic.slug === 'prompts')
      assert(selected.every((r) => r.promptUrl && r.promptAvailability.startsWith('full-prompt-')));
    if (topic.slug === 'astra-projects')
      assert(selected.every((r) => r.repositoryUrl && /GPT-6\.3 Astra/.test(r.modelLabel)));
    if (topic.slug === 'blender')
      assert(
        selected.every(
          (record) =>
            record.repositoryUrl &&
            /blender|\.blend/iu.test(
              [record.modelLabel, ...record.outputType, record.summary].join(
                ' ',
              ),
            ),
        ),
      );
    if (topic.slug === 'browser-games')
      assert(selected.every((record) => record.demoUrl));
  }
});

test('English project guide links directly to every collection and the localized interactive gallery', () => {
  const page = renderEnglishHome(records);
  assert(page.includes(`rel="canonical" href="${SITE_URL}en/"`));
  assert(page.includes(`hreflang="zh-CN" href="${SITE_URL}"`));
  assert(page.includes('href="../?lang=en#collection"'));
  const guide = TOPICS.find((topic) => topic.slug === 'hands-on');
  const [feature] = selectTopicRecords(guide, records);
  assert(page.includes(`src="${feature.imageUrl}"`));
  assert(page.includes('class="guide-preview" href="topics/hands-on/"'));
  assert(page.includes('href="topics/model-comparison/"'));
  for (const topic of TOPICS) assert(page.includes(`href="topics/${topic.slug}/"`));
});

test('comparison pages keep the older Astra generation separate and reject unrelated records', () => {
  const topic = TOPICS.find((item) => item.slug === 'model-comparison');
  for (const lang of ['en', 'zh']) {
    const page = renderTopic(topic, records, lang);
    const [recent, earlier] = page.split('<h2>GPT-6.2 Astra');
    assert(recent.includes('i10x-threejs-lighthouse'));
    assert(earlier.includes('mizugame-kyoto-alleys'));
    assert(!earlier.includes('death-star-comparison'));
    assert(!recent.includes('mizugame-kyoto-alleys'));
  }
  assert.throws(() => selectTopicRecords({ ...topic, ids: ['pig-npr-blender'] }, records));
});

test('sitemap lists every bilingual case and all discoverable directory routes', () => {
  const entries = sitemapEntries(records),
    expected =
      2 +
      records.length * 2 +
      TOPICS.length * 2 +
      Math.ceil(records.length / PAGE_SIZE) * 2;
  assert.equal(entries.length, expected);
  assert.equal(new Set(entries.map((entry) => entry.pathname)).size, expected);
  assert(
    entries.some(
      (entry) =>
        entry.pathname ===
        browsePath(Math.ceil(records.length / PAGE_SIZE), 'en'),
    ),
  );
  for (const record of records)
    assert(
      entries.some(
        (entry) =>
          entry.pathname === casePath(record.id, 'en') &&
          entry.modified === record.observedAt,
      ),
    );
});

test('both comparison demos and each stage are linked even without JavaScript', () => {
  const topic = TOPICS.find((entry) => entry.slug === 'model-comparison');
  const story = records.find((record) => record.comparisonSteps);
  assert.deepEqual(story.comparisonSteps.map((s) => s.id), ['river', 'grass', 'snow', 'trees', 'town']);
  for (const lang of ['zh', 'en']) {
    const page = renderTopic(topic, records, lang);
    const readme = fs.readFileSync(new URL(lang === 'zh' ? '../README.md' : '../docs/en/README.md', import.meta.url), 'utf8');
    const prefix = lang === 'en' ? 'en/' : '';
    const rendered = [...page.matchAll(/data-case-id="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(rendered, topic.ids);
    assert(page.includes(lang === 'en' ? 'extra corrections' : '追加过纠错'));
    for (const record of records.filter((c) => c.demoPair)) {
      const detail = renderCase(record, lang);
      const card = page.split(`data-case-id="${record.id}"`)[1]?.split('</article>')[0];
      assert(card, record.id);
      const urls = [record.demoUrl, record.demoPair.url, record.repositoryUrl];
      if (record.promptUrl) urls.push(record.promptUrl);
      else assert.equal(record.promptAvailability, 'not-found');
      for (const html of [card, detail]) {
        for (const url of urls) assert(html.includes('href="' + escapeHtml(url) + '"'), url);
        if (!record.promptUrl) assert(!html.includes('>' + labels[lang].process + '<'), record.id);
      }
    }
    for (const step of story.comparisonSteps) {
      assert(readme.includes(SITE_URL + prefix + 'topics/model-comparison/#' + step.id));
      assert(page.includes('href="#' + step.id + '"'));
      const section = page.split('class="scene" id="' + step.id + '">')[1].split('</section>')[0];
      for (const url of [step.demoUrl ?? story.demoUrl, step.alternateUrl ?? story.demoPair.url]) {
        assert(section.includes('href="' + escapeHtml(url) + '"'));
      }
    }
    for (const url of [story.demoUrl, story.demoPair.url, story.promptUrl, story.repositoryUrl])
      assert(readme.includes('](' + url + ')'));
  }
});

test('a joint credit alone does not qualify as a comparison', () => {
  const topic = TOPICS.find((entry) => entry.slug === 'model-comparison');
  for (const id of ['under-rings', 'tiny-resort'])
    assert.throws(() => selectTopicRecords({ ...topic, ids: [id] }, records), /Missing comparison evidence/);
});

test('the guide, GitHub covers and case pages link to the same author materials without scripts', () => {
  const guide = TOPICS.find((t) => t.slug === 'hands-on');
  const items = selectTopicRecords(guide, records);
  const lead = items[0];
  for (const language of ['en', 'zh']) {
    const html = renderTopic(guide, records, language);
    const path = language === 'en' ? 'en/' : '';
    const base = SITE_URL + path + 'topics/hands-on/';
    const headline = html.split('<h2><a href="')[1].split('">')[1].split('</a>')[0];
    assert(html.includes(`property="og:title" content="${headline} · `));
    assert(html.includes(`property="og:image" content="${escapeHtml(lead.imageUrl)}"`));
    const md = fs.readFileSync(new URL('../' + (path ? 'docs/en/' : '') + 'README.md', import.meta.url), 'utf8');
    const intro = md.split('<!-- atlas:hands-on:start -->')[1].split('<!-- atlas:hands-on:end -->')[0];
    assert(intro.includes('](' + base + ')'));
    assert(!md.split('<!-- atlas:update-previews:start -->')[1].split('<!-- atlas:update-previews:end -->')[0].includes('/cases/' + lead.id + '/'));
    assert.deepEqual([...html.matchAll(/data-case-id="([^"]+)"/g)].map((m) => m[1]), guide.ids);
    for (const item of items) {
      const card = html.split(`data-case-id="${item.id}"`)[1].split('</article>')[0];
      assert(html.includes(`id="${item.id}"`));
      const demo = language === 'en' ? item.demoUrlEn ?? item.demoUrl : item.demoUrl;
      for (const url of [demo, item.repositoryUrl, item.promptUrl]) {
        assert(card.includes(`href="${escapeHtml(new URL(url).href)}"`), url);
      }
      const detail = renderCase(item, language);
      for (const view of item.demoViews?.alternates ?? []) {
        for (const markup of [card, detail]) assert(markup.includes(`href="${view.url}"`));
        assert(card.includes(`src="${view.imageUrl}"`));
        if (item === lead) assert(intro.includes(`alt="${view.label}">](${view.url})`));
      }
    }
    for (const url of [lead.demoUrl, lead.promptUrl, lead.repositoryUrl, lead.demoViews?.referenceUrl].filter(Boolean))
      assert(intro.includes(`](${url})`));
    const filtered = [...html.matchAll(/href="([^"]+resource=hands-on[^"]*)"/g)];
    assert(filtered.length);
    for (const [, href] of filtered) {
      const target = new URL(href.replaceAll('&amp;', '&'), base);
      assert.equal(target.pathname, new URL(SITE_URL).pathname);
      assert.equal(target.searchParams.get('lang'), path ? 'en' : null);
      assert.equal(target.hash, '#collection');
    }
  }
  assert.throws(() => selectTopicRecords(guide, [{ ...lead, demoUrl: null }, ...records]), /Missing exercise or materials/);
});

test('New Year ends at midnight in Shanghai, with the archive still available', () => {
  assert.equal(topicPath(newYear.slug), 'topics/new-year-2027/');
  for (const invalid of ['../new-year', 'new-year-27', 'new-year--2027', 'new-year/2027'])
    assert.throws(() => topicPath(invalid), /Unsafe topic slug/);
  assert.equal(isNewYear(Date.parse('2026-12-31T15:59:59.999Z')), false);
  assert.equal(isNewYear(Date.parse('2026-12-31T16:00:00Z')), true);
  assert.equal(isNewYear(Date.parse('2027-01-03T15:59:59.999Z')), true);
  assert.equal(isNewYear(Date.parse('2027-01-03T16:00:00Z')), false);
  const topic = TOPICS.find((entry) => entry.slug === newYear.slug);
  for (const lang of ['zh', 'en']) {
    const page = renderTopic(topic, records, lang);
    assert(page.includes(lang === 'zh' ? topic.title : topic.titleEn));
    assert.deepEqual([...page.matchAll(/data-case-id="([^"]+)"/g)].map((m) => m[1]), topic.ids);
  }
});
