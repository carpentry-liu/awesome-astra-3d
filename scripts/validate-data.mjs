import fs from 'node:fs';
import assert from 'node:assert/strict';
import { resolveArchivedVideo } from './video-contract.mjs';
import { validateAnimatedGif } from './gif-contract.mjs';
import { assertCaseId, CASE_GROUPS, RECENT_MODELS } from '../src/lib/site.mjs';
const cases = JSON.parse(
  fs.readFileSync(new URL('../data/cases.json', import.meta.url), 'utf8'),
);
const ids = new Set();
const validUrl = (url) => {
  const u = new URL(url);
  assert.equal(u.protocol, 'https:');
  assert(!u.username && !u.password);
  assert(!/[?&](?:token|access_token|xsec_token)=/i.test(url));
};
for (const c of cases) {
  assertCaseId(c.id);
  assert(!ids.has(c.id), `Duplicate id ${c.id}`);
  ids.add(c.id);
  for (const k of [
    'title',
    'sourceUrl',
    'modelLabel',
    'evidenceLevel',
    'evidenceNote',
    'summary',
    'category',
    'observedAt',
    'licenseNotes',
  ])
    assert(typeof c[k] === 'string' && c[k].trim(), `${c.id}: missing ${k}`);
  assert(CASE_GROUPS.includes(c.group), `${c.id}: invalid case group`);
  if (c.claudeCode !== undefined) {
    assert(['creation', 'comparison'].includes(c.claudeCode), `${c.id}: invalid Claude Code role`);
    assert(['author', 'official'].includes(c.evidenceLevel), `${c.id}: tool needs primary evidence`);
    const evidence = [c.summary, c.evidenceNote, c.modelLabel, ...c.outputType].join(' ');
    assert(/\bClaude Code\b/i.test(evidence), `${c.id}: missing Claude Code workflow`);
  }
  if (c.promptLinkLabel !== undefined) {
    assert(c.promptUrl, `${c.id}: missing prompt link`);
    for (const lang of ['zh', 'en']) {
      const label = c.promptLinkLabel?.[lang];
      assert(typeof label === 'string' && label.trim(), `${c.id}: missing ${lang} link label`);
    }
  }
  validateAnimatedGif(c);
  assert(
    ['official', 'author', 'secondary', 'reference'].includes(c.evidenceLevel),
  );
  assert(
    (c.group === 'reference') === (c.evidenceLevel === 'reference'),
    `${c.id}: group mismatch`,
  );
  if (c.group === 'astra')
    assert(/astra/i.test(c.modelLabel), `${c.id}: no Astra statement`);
  const model = RECENT_MODELS.find(({ key }) => key === c.group);
  if (model) {
    assert(model.pattern.test(c.modelLabel), `${c.id}: missing ${model.label} credit`);
    assert(['official', 'author'].includes(c.evidenceLevel), `${c.id}: model needs a primary source`);
  }
  if (c.group === 'fable') {
    assert(/\bfable\s+5\.2(?![.\d])/i.test(c.modelLabel), `${c.id}: no Fable 5.2 statement`);
    assert(['official', 'author'].includes(c.evidenceLevel), `${c.id}: Fable attribution needs a primary source`);
  }
  for (const k of ['sourceDate', 'secondaryPublishedAt'])
    assert(
      c[k] === null || /^\d{4}-\d{2}-\d{2}$/.test(c[k]),
      `${c.id}: invalid ${k}`,
    );
  assert(/^\d{4}-\d{2}-\d{2}$/.test(c.addedAt), `${c.id}: invalid addedAt`);
  assert(c.addedAt <= c.observedAt, `${c.id}: added after observation`);
  for (const key of [
    'sourceUrl',
    'imageUrl',
    'demoUrl',
    'demoUrlEn',
    'videoUrl',
    'repositoryUrl',
    'promptUrl',
  ])
    if (c[key]) validUrl(c[key]);
  for (const u of c.evidenceUrls) validUrl(u);
  if (c.demoUrlEn !== undefined)
    assert(c.demoUrl && c.demoUrlEn, `${c.id}: English demo needs both URLs`);
  const demos = [c.demoUrl, c.demoUrlEn].filter(Boolean);
  const pair = c.demoPair;
  if (pair) {
    assert(c.demoUrl && pair.url !== c.demoUrl, c.id + ': two distinct demos required');
    assert(pair.primary && pair.secondary && pair.primary !== pair.secondary);
    for (const model of [pair.primary, pair.secondary]) assert(c.modelLabel.includes(model));
    assert(c.evidenceUrls.includes(pair.url), c.id + ': missing second demo evidence');
    validUrl(pair.url);
    demos.push(pair.url);
    if (pair.imageUrl) {
      validUrl(pair.imageUrl);
      assert(c.imageUrl && pair.imageCaption);
    }
  }
  if (c.demoViews) {
    const { primary, referenceUrl, alternates } = c.demoViews;
    assert(!pair && c.demoUrl && c.imageUrl && c.modelLabel.includes(primary));
    assert(c.evidenceUrls.includes(referenceUrl) && alternates.length >= 2);
    const models = new Set([primary]);
    for (const { label, url, imageUrl } of alternates) {
      assert(label && c.modelLabel.includes(label) && !models.has(label));
      assert(c.evidenceUrls.includes(url) && !demos.includes(url));
      validUrl(url);
      validUrl(imageUrl);
      models.add(label);
      demos.push(url);
    }
  }
  if (c.comparisonSteps) {
    assert(pair?.imageUrl && c.promptUrl && c.repositoryUrl);
    const steps = c.comparisonSteps;
    assert(steps.length > 1 && steps.at(-1).id);
    assert.equal(new Set(steps.map((s) => s.id)).size, steps.length);
    for (const step of steps) {
      assert(/^[a-z-]+$/.test(step.id) && step.title && step.titleEn && step.instruction && step.instructionEn);
      if (step === steps.at(-1)) continue; // Final scene uses the two main demos.
      for (const url of [step.imageUrl, step.alternateImageUrl, step.demoUrl, step.alternateUrl]) validUrl(url);
      assert(step.demoUrl !== step.alternateUrl && step.imageUrl !== step.alternateImageUrl);
      demos.push(step.demoUrl, step.alternateUrl);
    }
  }
  for (const demo of demos)
    assert(
      !/youtube\.com|youtu\.be|\.(mp4|webm)(\?|$)/i.test(demo),
      `${c.id}: video is not a live demo`,
    );
  assert(c.outputType.length > 0);
  if (c.promptExcerpt)
    assert(
      c.promptExcerpt.trim().split(/\s+/).length <= 25,
      `${c.id}: excerpt exceeds 25 words`,
    );
  if (c.imageUrl) assert(c.imageCaption && c.imageKind);
  assert(
    c.imageUrl || c.archivedVideos?.length,
    `${c.id}: a visible image or archived video is required; source/demo links alone are not a preview`,
  );
  if (!c.archivedVideos?.length)
    assert(
      !c.outputType.includes('完整运行录像'),
      `${c.id}: no archive for the complete recording label`,
    );
  for (const video of c.archivedVideos ?? []) {
    for (const key of ['playbackUrl', 'downloadUrl', 'sourceUrl'])
      validUrl(video[key]);
    if (video.posterUrl) validUrl(video.posterUrl);
    if (video.label !== undefined)
      assert(typeof video.label === 'string' && video.label.trim());
    assert(video.durationSeconds > 0 && video.bytes > 0);
    assert.match(video.sha256, /^[a-f0-9]{64}$/);
  }
}
const media = JSON.parse(
  fs.readFileSync(new URL('../data/videos.json', import.meta.url), 'utf8'),
);
for (const video of media.videos) {
  assert(ids.has(video.caseId));
  assert(
    video.delivery === undefined ||
      (video.kind === 'web' && video.delivery === 'release'),
    `${video.filename}: invalid playback delivery`,
  );
  validUrl(video.downloadUrl);
  validUrl(video.releaseUrl);
  validUrl(video.metadataSource);
  assert(
    !new URL(video.releaseUrl).pathname.includes('/untagged-'),
    `${video.filename}: draft release URL must be refreshed after publication`,
  );
  assert(video.complete === true && video.transcoded === false);
  assert(video.bytes > 0);
  assert.match(video.sha256, /^[a-f0-9]{64}$/);
  assert(
    Math.abs(video.durationSeconds - video.expectedDurationSeconds) <= 0.2,
    `${video.filename}: incomplete duration`,
  );
}
for (const c of cases)
  for (const video of c.archivedVideos ?? []) {
    resolveArchivedVideo(c.id, video, media);
  }
const counts = CASE_GROUPS.map((group) => `${cases.filter((c) => c.group === group).length} ${group}`);
console.log(`Validated ${cases.length} records: ${counts.join(', ')}; URLs, provenance, dates and media types checked.`);
