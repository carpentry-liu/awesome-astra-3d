import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { REPOSITORY_URL, SITE_URL } from '../src/lib/site.mjs';

const script = readFileSync(
  new URL('../public/atlas-metrics.js', import.meta.url),
  'utf8',
);

function run({
  url = SITE_URL + '?q=private',
  navigator = {},
  hidden = false,
} = {}) {
  const requests = [];
  const handlers = new Map();
  const capture = new Set();
  const pending = [];
  const document = {
    visibilityState: hidden ? 'hidden' : 'visible',
    addEventListener(name, fn, options) {
      if (options === true || options?.capture) capture.add(name);
      assert(!handlers.has(name));
      handlers.set(name, fn);
    },
    removeEventListener(name, fn) {
      if (handlers.get(name) === fn) handlers.delete(name);
    },
  };
  const window = {
    setTimeout: (fn) => pending.push(fn),
    fetch: (endpoint, options) => {
      requests.push({ endpoint, options });
      return Promise.reject(new Error('Service unavailable'));
    },
  };
  const context = { location: new URL(url), document, navigator, window };
  runInNewContext(script, context);
  runInNewContext(script, context);
  const flush = () => pending.splice(0).forEach((fn) => fn());
  return { handlers, requests, document, capture, flush };
}

test('site counters skip previews, forks, other projects and privacy opt-outs', () => {
  for (const config of [
    { url: 'http://localhost:5173/awesome-astra-3d/' },
    { url: 'https://other.github.io/awesome-astra-3d/' },
    { url: SITE_URL.slice(0, -1) + '-test/' },
    { navigator: { doNotTrack: '1' } },
    { navigator: { globalPrivacyControl: true } },
  ]) {
    const { handlers, requests } = run(config);
    assert.equal(handlers.size, 0);
    assert.equal(requests.length, 0);
  }
});

test('count each visible document once, without credentials, paths or search terms', () => {
  const { requests, handlers, document } = run({ hidden: true });
  assert.equal(requests.length, 0);
  document.visibilityState = 'visible';
  handlers.get('visibilitychange')();
  assert(!handlers.has('visibilitychange'));
  assert.equal(requests.length, 1);
  const { endpoint, options } = requests[0];
  assert.match(
    endpoint,
    /^https:\/\/countapi\.mileshilliard\.com\/api\/v1\/hit\/[a-z0-9_]+_views$/,
  );
  assert.equal(options.credentials, 'omit');
  assert.equal(options.referrerPolicy, 'no-referrer');
  assert.equal(options.mode, 'no-cors');
  assert.equal(new Request(endpoint, options).redirect, 'follow');
  assert.equal(options.keepalive, true);
  assert.equal(options.body, undefined);
  assert.equal(options.headers, undefined);
});

test('only real primary and middle clicks on a Star action count, even when offline', () => {
  const { requests, handlers, flush } = run();
  const target = {
    closest: (selector) =>
      selector === 'a[data-atlas-star]' && { href: REPOSITORY_URL },
  };
  const click = (overrides = {}) => {
    const event = {
      type: 'click',
      button: 0,
      isTrusted: true,
      target,
      ...overrides,
    };
    handlers.get(event.type)(event);
    flush();
  };
  click({ isTrusted: false });
  click({ defaultPrevented: true });
  click({ type: 'auxclick', button: 2 });
  click({ target: { closest: () => null } });
  click({ target: { closest: () => ({ href: REPOSITORY_URL + '/issues' }) } });
  assert.equal(requests.length, 1);
  click();
  click({ type: 'auxclick', button: 1 });
  assert.equal(requests.length, 3);
  assert.equal(
    requests[1].endpoint,
    requests[0].endpoint.replace(/views$/, 'star_clicks'),
  );
  assert.equal(requests[2].endpoint, requests[1].endpoint);
});

test('a Star click can stop bubbling but must still respect later cancellation', () => {
  const { requests, handlers, capture, flush } = run();
  for (const [type, button] of [
    ['click', 0],
    ['auxclick', 1],
  ]) {
    assert(capture.has(type));
    const event = {
      type,
      button,
      isTrusted: true,
      defaultPrevented: false,
      target: { closest: () => ({ href: REPOSITORY_URL }) },
    };
    const before = requests.length;
    handlers.get(type)(event);
    assert.equal(requests.length, before);
    event.defaultPrevented = true;
    flush();
    assert.equal(requests.length, before);

    handlers.get(type)({ ...event, defaultPrevented: false });
    flush();
    assert.equal(requests.length, before + 1);
  }
});
