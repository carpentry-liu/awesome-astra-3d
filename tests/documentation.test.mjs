import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { CONTRIBUTING_URL, GUIDE_URLS, REPOSITORY_URL } from '../src/lib/site.mjs';

const root = new URL('../', import.meta.url);

test('popular legacy GitHub document URLs retain links to their maintained copies', () => {
  for (const [stub, target] of Object.entries({
    'UPDATES.md': 'docs/catalog/updates.md',
    'CATALOG.md': 'docs/catalog/README.md',
    'README.en.md': 'docs/en/README.md',
    'START_HERE.md': 'docs/guide.md',
  })) {
    const body = readFileSync(new URL(stub, root), 'utf8');
    assert(body.includes(`](${target}`), stub);
    assert(body.length < 700, `${stub} should contain only navigation`);
  }
});

test('project documentation links and section anchors resolve locally', () => {
  const files = globSync(['*.md', 'docs/**/*.md', '.github/**/*.md'], {
    cwd: root,
  });
  const missing = [];
  for (const file of files) {
    const url = new URL(file.replaceAll('\\', '/'), root);
    const body = readFileSync(url, 'utf8');
    for (const [, link] of body.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:/i.test(link)) continue;
      const target = new URL(link, url);
      if (!existsSync(target)) {
        missing.push({ file, link });
        continue;
      }
      if (!target.hash) continue;
      // Guides use explicit HTML ids; date links use GitHub's heading slugs.
      const anchor = decodeURIComponent(target.hash.slice(1));
      const text = readFileSync(target, 'utf8');
      const headings = Array.from(text.matchAll(/^#+ (.+)$/gm), ([, title]) =>
        title
          .toLowerCase()
          .replace(/[^\p{L}\p{N} _-]/gu, '')
          .replaceAll(' ', '-'),
      );
      if (!text.includes('id="' + anchor + '"') && !headings.includes(anchor))
        missing.push({ file, link });
    }
  }
  assert.deepEqual(missing, []);
});

test('website links lead to the GitHub contribution guide and three paths in each language', () => {
  const blob = REPOSITORY_URL + '/blob/main/';
  assert.equal(CONTRIBUTING_URL, blob + '.github/CONTRIBUTING.md');
  assert(existsSync(new URL('.github/CONTRIBUTING.md', root)));
  for (const [language, link] of Object.entries(GUIDE_URLS)) {
    const folder = language === 'en' ? 'docs/en/' : 'docs/';
    assert.equal(link, blob + folder + 'guide.md');
    const guide = readFileSync(new URL(folder + 'guide.md', root), 'utf8');
    for (const id of ['blender', 'web', 'game'])
      assert(guide.includes('id="' + id + '"'), link + '#' + id);
  }
});
