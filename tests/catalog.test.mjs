import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  MODEL_GROUPS,
  BROWSE_GROUPS,
  catalogFacets,
  communityIssue,
  filterCases,
  hasHandsOnMaterials,
  latestModelWorks,
  validateSearch,
  readCatalogSearch,
  writeCatalogSearch,
  collectionHref,
  caseHref,
  demoHref,
  readLocale,
  writeLocale,
} from '../src/lib/catalog.ts';
import {makeCatalogIndex} from '../scripts/catalog-index.mjs';
const cases = JSON.parse(
  fs.readFileSync(new URL('../data/cases.json', import.meta.url), 'utf8'),
);
test('default search never mixes reference images into Astra results', () => {
  const result = filterCases(cases);
  assert(result.length > 0);
  assert(result.every((c) => c.group === 'astra'));
});
test('reference selection has separate counts', () => {
  assert.equal(
    filterCases(cases, { group: 'reference' }).length,
    cases.filter((c) => c.group === 'reference').length,
  );
});
test('model links are separate from tools, reference material and curation notes', () => {
  assert.deepEqual([...MODEL_GROUPS], ['astra', 'ada', 'opus56', 'sonnet56', 'astra63', 'astra62', 'astra6', 'fable', 'gif']);
  assert.deepEqual(BROWSE_GROUPS.filter(g => !MODEL_GROUPS.includes(g)), ['claude-code', 'reference']);
  for (const group of [...BROWSE_GROUPS, 'about']) {
    const target = collectionHref('all', 'curated', '?lang=en&q=old&category=old&platform=X&resource=video&utm_source=readme', group);
    const url = new URL(target, 'https://example.org/atlas/');
    assert.equal(url.hash, '#collection');
    assert.equal(url.searchParams.get('utm_source'), 'readme');
    assert.equal(readLocale(url.search), 'en');
    const filters = readCatalogSearch(url.search);
    assert.deepEqual(filters, {...readCatalogSearch(''), group});
    if (group === 'about') assert.throws(() => validateSearch(filters));
    else assert.equal(validateSearch(filters).group, group);
  }
});
test('new models need explicit credits, including assistants on shared projects', () => {
  const base = { ...cases[0], group: 'astra', author: 'GPT-Ada', summary: 'Claude Sonnet 5.6' };
  const samples = [
    { ...base, id: 'cross', modelLabel: 'GPT-6.3 Astra · Claude Opus 5.6 · Sonnet 5.6' },
    { ...base, id: 'ada', group: 'ada', modelLabel: 'GPT-Ada · Codex' },
    { ...base, id: 'near', modelLabel: 'GPT-Adapter · Opus 5.60 · Sonnet 5.6.1' },
    { ...base, id: 'tool', modelLabel: 'Claude Code · GPT-5.6' },
    { ...base, id: 'ref', group: 'reference', modelLabel: 'GPT-Ada · Claude Opus 5.6' },
  ];
  for (const [group, id] of [['opus56','cross'], ['sonnet56','cross'], ['ada','ada']]) {
    assert.deepEqual(filterCases(samples, { group }).map(c => c.id), [id]);
    assert(filterCases(cases, { group }).length > 0);
  }
  const url = collectionHref('source', 'newest', '?lang=en', 'sonnet56');
  const links = filterCases(cases, readCatalogSearch(url.slice(2).split('#')[0]));
  assert(links.some(c => c.id === 'sonnet-drive'));
  assert(links.every(c => c.repositoryUrl));
});

test('latest projects feature different models in the same batch, keeping one card per work', () => {
  const items = ['ada', 'ada', 'opus56', 'sonnet56'].map((group, index) => ({
    ...cases[0], id: String(index), group, sourceUrl: 'https://example.org/', evidenceUrls: [],
  }));
  assert.deepEqual(latestModelWorks(items).map(c => c.id), ['0', '2', '3']);
  assert.deepEqual(latestModelWorks(items, 4).map(c => c.id), ['0', '2', '3', '1']);
});

test('Astra versions rely on explicit labels, including comparisons and legacy spelling', () => {
  const work = { ...cases[0], group: 'astra', title: 'GPT-6.2 Astra' };
  const rows = [
    'GPT-6.2 Astra · GPT-6.3 Astra', 'GPT-6 Astra Max', 'GPT-6 / Astra',
    'OpenAI Astra 6', 'GPT Astra-6', 'ChatGPT-6 Astra Max', 'GPT-6-Astra',
    'Astra', 'GPT-6.1 Sol · Astra', 'Unity 6000.6.2f1 · Astra', 'OpenAI Astra 6.2',
  ].map((modelLabel, id) => ({ ...work, id, modelLabel }));
  rows.push({ ...rows[0], group: 'fable', id: 'comparison' });
  rows.push({ ...rows[0], group: 'reference', id: 'tutorial' });
  rows.push({ ...rows[0], group: 'gif', id: 'animation' });
  const ids = group => filterCases(rows, { group }).map(item => item.id);
  assert.deepEqual(ids('astra63'), [0, 'comparison']);
  assert.deepEqual(ids('astra62'), [0, 'comparison']);
  assert.deepEqual(ids('astra6'), [1, 2, 3, 4, 5, 6]);
  assert(ids('astra').includes(7));
});
test('category counts and card positions follow the selected collection before filtering', () => {
  const index = makeCatalogIndex(cases);
  for (const group of BROWSE_GROUPS) {
    const scope = filterCases(index, { group });
    const {categories, platforms, positions} = catalogFacets(scope);
    assert.deepEqual(categories[0], ['全部', scope.length]);
    for (const [category, count] of categories.slice(1)) {
      assert.equal(count, scope.filter(item => item.category === category).length);
    }
    assert.deepEqual(platforms, ['全部', ...new Set(scope.map(item => item.platform))]);
    const filters = {group, order: 'newest', resource: 'source'};
    assert.deepEqual(filterCases(scope, filters), filterCases(index, filters));
    scope.forEach((item, i) => assert.equal(positions.get(item.id), i + 1));
  }
});
test('model discovery uses the version on the record, and the homepage only promotes Astra works', () => {
  const work = { ...cases[0], modelLabel: 'GPT-6.3 Astra', group: 'astra', imageUrl: '/poster.jpg', outcome: 'showcase' };
  const rows = [
    { ...work, id: 'older', addedAt: '2026-10-20' },
    { ...work, id: 'other', modelLabel: 'GPT-6.30 Astra', summary: 'GPT-6.3 Astra' },
    { ...work, id: 'dual', group: 'fable', modelLabel: 'Claude Fable 5.2 · GPT-6.3 Astra' },
    { ...work, id: 'missing', imageUrl: null },
    { ...work, id: 'failed', outcome: 'failure' },
    { ...work, id: 'latest', addedAt: '2026-11-21' },
  ];
  const index = makeCatalogIndex(rows);
  assert.deepEqual(filterCases(index, {group: 'astra63'}).map(c => c.id),
    ['older', 'dual', 'missing', 'failed', 'latest']);
  assert.deepEqual(latestModelWorks(index).map(c => c.id), ['latest', 'older']);
  assert.deepEqual(latestModelWorks([]), []);
});
test('Claude Code discovery separates production and comparison from display names and standalone models', () => {
  const all = filterCases(cases, {group: 'claude-code'});
  assert(all.some(c => c.id === 'stefan-metahuman-sailor' && c.claudeCode === 'creation'));
  assert(all.some(c => c.id === 'fornhere-three-d-comparison' && c.claudeCode === 'comparison'));
  assert(!all.some(c => c.id === 'lummox-vintage-tram' || c.id.startsWith('havis-')));
  const rows = [
    { ...cases[0], id:'nick', author:'Creator | Claude Code', group:'fable', claudeCode:undefined },
    { ...cases[0], id:'made', author:'Creator', group:'fable', claudeCode:'creation' },
  ];
  for (const filters of [{group:'claude-code'}, {group:'fable', query:'CLAUDE code Creator'}]) {
    assert.deepEqual(filterCases(makeCatalogIndex(rows), filters).map(c=>c.id), ['made']);
  }
});
test('discovery links retain attribution, language and materials across model and tool views', () => {
  for (const group of ['astra63', 'astra62', 'astra6', 'claude-code']) {
    const url = new URL(collectionHref('video','newest','?q=old&utm_source=test&lang=en',group), 'https://example.org/');
    assert.equal(url.searchParams.get('utm_source'), 'test');
    assert.equal(readLocale(url.search), 'en');
    const filters = validateSearch(readCatalogSearch(url.search));
    assert.equal(filters.group, group);
    assert.equal(filters.query, '');
    const full = filterCases(cases, filters);
    assert(full.length && full.every(c => c.archivedVideos?.length));
    assert.deepEqual(filterCases(makeCatalogIndex(cases), filters).map(c=>c.id), full.map(c=>c.id));
  }
});
test('Fable 5.2 links preserve locale and scope keyword and material filters', () => {
  const target = collectionHref('source', 'newest', '?lang=en&group=gif&q=kitten', 'fable');
  assert.equal(target, './?lang=en&group=fable&resource=source&order=newest#collection');
  const filters = readCatalogSearch(target.split('#')[0].slice(2));
  assert.equal(filters.group, 'fable');
  assert.equal(filters.query, '');
  assert.deepEqual(validateSearch({ group: 'fable' }), { group: 'fable' });
  const matches = filterCases(makeCatalogIndex(cases), { ...filters, query: 'realcodebear blender' });
  assert(matches.length > 0);
  assert(matches.every((record) => record.group === 'fable' && record.repositoryUrl));
});
test('Ant Games submissions are playable Fable and Claude Code works with localized demos', () => {
  const index = makeCatalogIndex(cases);
  const ids = ['antgames-bridge-stress-test', 'antgames-warship-workshop'];
  for (const group of ['fable', 'claude-code']) {
    const filters = { group, query: 'Ant Games Three.js', category: '3D 游戏' };
    const demos = filterCases(index, { ...filters, resource: 'demo' });
    for (const id of ids) {
      const item = demos.find(c => c.id === id);
      assert.equal(item?.claudeCode, 'creation');
      assert.match(demoHref(item, 'zh'), /^https:\/\/antgames\.ai\/zh\/play\//);
      assert.equal(demoHref(item, 'en'), item.demoUrl.replace('/zh/', '/'));
    }
    for (const resource of ['source', 'video']) {
      assert(!filterCases(index, { ...filters, resource }).some(c => ids.includes(c.id)));
    }
  }
  const single = { demoUrl: 'https://example.org/play/' };
  assert.equal(demoHref(single, 'en'), single.demoUrl);
  assert.equal(demoHref({ demoUrl: null }, 'en'), null);
});

test('search combines words across author and output fields', () => {
  assert(
    filterCases(cases, { query: 'SIMON blender' }).some(
      (c) => c.id === 'simonw-pelican-bicycle',
    ),
  );
});
test('category and platform filters intersect, not union', () => {
  const result = filterCases(cases, {
    category: '3D 游戏',
    platform: 'OpenAI',
  });
  assert(result.length > 0);
  assert(
    result.every((c) => c.category === '3D 游戏' && c.platform === 'OpenAI'),
  );
});
test('unknown query returns an honest empty state', () => {
  assert.equal(filterCases(cases, { query: 'does-not-exist-9f13' }).length, 0);
});
test('read-only WebMCP input rejects invalid values', () => {
  assert.throws(() => validateSearch({ group: 'everything' }));
  assert.throws(() => validateSearch({ query: 3 }));
  assert.throws(() => validateSearch({ token: 'x' }));
  assert.throws(() => validateSearch(null));
  assert.deepEqual(validateSearch({ query: 'Blender' }), { query: 'Blender' });
});
test('quoted repost dates and video destinations remain distinct', () => {
  for (const id of ['anshu-concept-to-game', 'aibattle-sonic-godot']) {
    const c = cases.find((c) => c.id === id);
    assert.equal(c.sourceDate, null);
    assert(c.secondaryPublishedAt);
  }
  for (const id of ['claire-fashion-game', 'claire-family-journey']) {
    const c = cases.find((c) => c.id === id);
    assert.equal(c.demoUrl, null);
    assert(c.videoUrl);
  }
});
test('source filter includes implementations but not a media-only comparison report', () => {
  const result = filterCases(cases, { resource: 'source' });
  assert(result.some((c) => c.id === 'amsminn-smash-karts'));
  assert(!result.some((c) => c.id === 'cagri-civilization-lab'));
  assert(result.every((c) => c.repositoryUrl));
});
test('full video filter requires an archive rather than an external video link', () => {
  const result = filterCases(cases, { resource: 'video' });
  assert(result.some((c) => c.id === 'peter-van-gogh-town'));
  assert(!result.some((c) => c.id === 'claire-fashion-game'));
});
test('only issues on this repository count, on the source or supporting evidence', () => {
  const root = 'https://github.com/carpentry-liu/awesome-astra-3d';
  const entry = { ...cases[0], sourceUrl: 'https://example.org/', evidenceUrls: [] };
  for (const url of [
    'https://github.com/someone/another-repo/issues/90',
    root + '/pull/91',
    root + '/issues/92/files',
    root + '/issues/new',
    root + '/issues/0',
    'https://example.org/?ref=' + root + '/issues/93',
  ]) {
    assert.equal(communityIssue({ ...entry, sourceUrl: url }), 0);
  }
  const input = [
    { ...entry, sourceUrl: root + '/issues/33' },
    { ...entry, evidenceUrls: [root + '/issues/29', root + '/issues/49#issuecomment-1'] },
    entry,
  ];
  for (const records of [input, makeCatalogIndex(input)]) {
    assert.deepEqual(records.map(communityIssue), [33, 49, 0]);
  }
  assert(!('evidenceUrls' in makeCatalogIndex(input)[1]));
});

test('prioritize contributions without changing explicit date order, filters or source data', () => {
  const issue = 'https://github.com/carpentry-liu/awesome-astra-3d/issues/';
  const base = { ...cases[0], modelLabel: 'GPT-6.3 Astra', group: 'astra', addedAt: '2026-12-17',
    demoUrl: null, sourceUrl: 'https://example.org/', evidenceUrls: [], outcome: 'showcase' };
  const input = [
    { ...base, id: 'a' },
    { ...base, id: 'b' },
    { ...base, id: 'older', addedAt: '2026-11-01', evidenceUrls: [issue + 29] },
    { ...base, id: 'today', sourceUrl: issue + 49, demoUrl: 'https://example.org/play' },
    { ...base, id: 'elsewhere', group: 'fable', sourceUrl: issue + 50, modelLabel: 'Claude Fable 5.2' },
  ];
  for (const records of [input, makeCatalogIndex(input)]) {
    const ids = (filters) => filterCases(records, filters).map(c => c.id);
    assert.deepEqual(ids({}), ['today', 'older', 'a', 'b']);
    assert.deepEqual(ids({group: 'astra63', order: 'newest'}), ['today', 'a', 'b', 'older']);
    assert.deepEqual(ids({resource: 'demo'}), ['today']);
    assert.deepEqual(ids({group: 'fable'}), ['elsewhere']);
    assert.deepEqual(latestModelWorks(records).map(c => c.id), ['today', 'a', 'b']);
    const later = [0, 1, 2].map(id => ({ ...base, id, addedAt: '2026-12-18' }));
    const nextDay = latestModelWorks([...later, ...records]);
    assert.deepEqual(nextDay.map(c => c.id), [0, 'today', 1]);
    assert.deepEqual(records.map(c => c.id), ['a', 'b', 'older', 'today', 'elsewhere']);
  }
});

test('newest means collection date, without mutating curated order', () => {
  const before = cases.map((c) => c.id);
  const result = filterCases(cases, { order: 'newest' });
  assert.equal(
    result[0].addedAt,
    [...cases]
      .filter((c) => c.group === 'astra')
      .map((c) => c.addedAt)
      .sort((a, b) => a.localeCompare(b))
      .at(-1),
  );
  assert.deepEqual(
    cases.map((c) => c.id),
    before,
  );
});
test('share URL restores filters while preserving campaign parameters', () => {
  const filters = {
    query: 'Blender 模型',
    group: 'astra',
    category: 'Blender 建模',
    platform: 'GitHub',
    resource: 'source',
    order: 'newest',
  };
  const search = writeCatalogSearch(
    '?utm_source=juejin&resource=demo',
    filters,
  );
  assert.deepEqual(readCatalogSearch(search), filters);
  assert.equal(new URLSearchParams(search).get('utm_source'), 'juejin');
  assert.equal(new URLSearchParams(search).get('resource'), 'source');
  assert.equal(writeCatalogSearch('?utm_source=x&q=old', {}), '?utm_source=x');
  assert.equal(
    readCatalogSearch('?resource=private&order=random&group=bad').resource,
    'all',
  );
});
test('entry URLs reset stale filters for native navigation while retaining language and campaign', () => {
  const current = '?q=old&category=3D+游戏&platform=X&group=reference&resource=source&order=curated&lang=en&utm_source=juejin';
  for (const resource of ['all','source','demo','video']) {
    const target = new URL(collectionHref(resource,'curated',current),`https://example.org/atlas/${current}#case=old`);
    assert.equal(target.hash,'#collection');
    assert.deepEqual(readCatalogSearch(target.search),{query:'',group:'astra',category:'全部',platform:'全部',resource,order:'curated'});
    assert.equal(readLocale(target.search),'en');
    assert.equal(target.searchParams.get('utm_source'),'juejin');
  }
  assert.equal(readCatalogSearch(new URL(collectionHref('all','newest',current),'https://example.org/').search).order,'newest');
  const reset = new URL(collectionHref('all','curated','?q=old&group=reference'), 'https://example.org/atlas/?q=old&group=reference#collection');
  assert.equal(reset.search,'');
  assert.equal(readCatalogSearch(reset.search).group,'astra');
});
test('language switches preserve gallery filters and shared case URLs stay under the Pages path', () => {
  const search = '?resource=source&order=newest&utm_source=x';
  assert.equal(readLocale(writeLocale(search,'en')),'en');
  assert.deepEqual(readCatalogSearch(writeLocale(search,'en')),readCatalogSearch(search));
  assert.equal(writeLocale(writeLocale(search,'en'),'zh'),search);
  const chineseURL = new URL(`./${writeLocale('?lang=en','zh')}#collection`,'https://example.org/awesome-astra-3d/?lang=en#collection');
  assert.equal(chineseURL.search,'');
  assert.equal(readLocale(chineseURL.search),'zh');
  for (const locale of ['zh','en']) {
    const url = new URL(caseHref('simonw-pelican-bicycle',locale),'https://example.org/awesome-astra-3d/');
    assert(url.pathname.startsWith('/awesome-astra-3d/'));
    assert(url.pathname.endsWith('/cases/simonw-pelican-bicycle/'));
  }
});
test('lightweight index preserves every existing query and resource result without full evidence manifests', () => {
  const index = makeCatalogIndex(cases);
  for (const filters of [{},{query:'SIMON blender'},{query:'three.js'},{resource:'source'},{resource:'demo'},{resource:'prompt'},{resource:'video'},{group:'reference'},{category:'3D 游戏',platform:'OpenAI'},{order:'newest'}]) {
    assert.deepEqual(filterCases(index,filters).map(c=>c.id),filterCases(cases,filters).map(c=>c.id));
  }
  assert(!JSON.stringify(index).includes('playbackUrl'));
  assert(!JSON.stringify(index).includes('evidenceNote'));
  const recorded = JSON.parse(fs.readFileSync(new URL('../data/catalog-index.json',import.meta.url),'utf8'));
  assert.deepEqual(recorded,index,'Run npm run catalog to synchronize the card index');
});

test('original tasks have a shareable filter and no summary-only links', () => {
  const demo = cases.find((item) => item.id === 'winter-shader-pair');
  const inputs = [demo, ...['author-description', 'partial', 'linked', 'linked-unreadable', 'unavailable'].map(
    (status) => ({ ...demo, id: status, promptAvailability: status }),
  ), { ...demo, id: 'no-link', promptUrl: null }];
  const index = makeCatalogIndex(inputs);
  assert.equal(index[0].fullPromptUrl, demo.promptUrl);
  assert(!('comparisonSteps' in index[0]));
  for (const records of [inputs, index]) {
    for (const group of ['opus56', 'astra63']) {
      const url = new URL(collectionHref('prompt', 'newest', '?lang=en', group), 'https://example.org/');
      const filters = readCatalogSearch(url.search);
      assert.equal(filters.resource, 'prompt');
      assert.equal(readLocale(url.search), 'en');
      assert.deepEqual(filterCases(records, filters).map((c) => c.id), [demo.id]);
    }
  }
  const all = filterCases(makeCatalogIndex(cases), { resource: 'prompt' });
  const asia = all.findIndex((item) => item.id === 'w1379-asia-one-space-city');
  assert(asia >= 0 && asia < all.findIndex((item) => !item.issueNumber));
  assert(all.every((c) => c.fullPromptUrl?.startsWith('https://')));
});

test('hands-on requires all three resources, with identical index and full record results', () => {
  const example = cases.find((c) => c.id === 'plan-three-flats');
  const incomplete = [
    { ...example, demoUrl: null },
    { ...example, repositoryUrl: null },
    { ...example, promptUrl: null },
    { ...example, promptAvailability: 'summary-only' },
  ];
  for (const records of [incomplete, makeCatalogIndex(incomplete)]) {
    assert(!records.some(hasHandsOnMaterials));
    assert.deepEqual(filterCases(records, { resource: 'hands-on' }), []);
  }
  const index = makeCatalogIndex(cases);
  for (const group of BROWSE_GROUPS) {
    const url = new URL(collectionHref('hands-on', 'curated', '?lang=en&utm_source=guide', group), 'https://example.org/');
    const filters = validateSearch(readCatalogSearch(url.search));
    assert.equal(filters.group, group);
    assert.equal(filters.resource, 'hands-on');
    assert.equal(url.searchParams.get('utm_source'), 'guide');
    const cards = filterCases(index, filters);
    const ids = (list) => list.map((c) => c.id);
    const expected = filterCases(index, {group}).filter((r) => r.demoUrl && r.repositoryUrl && r.fullPromptUrl);
    assert.deepEqual(ids(cards), ids(expected));
    assert.deepEqual(ids(filterCases(cases, filters)), ids(expected));
  }
  const works = filterCases(index, { resource: 'hands-on' });
  assert(works.some((c) => c.id === example.id));
  assert(communityIssue(works[0]) > 0);
});
