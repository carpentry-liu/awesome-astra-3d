// Only two site-wide counters. No identifiers, page paths or third-party scripts.
(() => {
  if (
    location.origin !== 'https://carpentry-liu.github.io' ||
    !location.pathname.startsWith('/awesome-astra-3d/') ||
    navigator.globalPrivacyControl ||
    navigator.doNotTrack === '1' ||
    window.doNotTrack === '1' ||
    !window.fetch ||
    window.atlasMetricsStarted
  )
    return;
  window.atlasMetricsStarted = true;

  function count(event) {
    const url =
      'https://countapi.mileshilliard.com/api/v1/hit/astra3d_cl_b98fdc_v1_' +
      event;
    // Never block navigation, retry a hit or include a referrer in the request.
    window
      .fetch(url, {
        mode: 'no-cors',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        cache: 'no-store',
        keepalive: true,
      })
      .catch(() => {});
  }

  function opened() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', opened);
    count('views');
  }

  function clicked(event) {
    if (!event.isTrusted || event.defaultPrevented) return;
    if (event.button !== (event.type === 'auxclick' ? 1 : 0)) return;
    const anchor = event.target.closest?.('a[data-atlas-star]');
    if (anchor?.href !== 'https://github.com/carpentry-liu/awesome-astra-3d')
      return;
    // Hydration can stop bubbling. Let later handlers cancel navigation first.
    window.setTimeout(() => {
      if (!event.defaultPrevented) count('star_clicks');
    }, 0);
  }

  document.addEventListener('visibilitychange', opened);
  document.addEventListener('click', clicked, true);
  document.addEventListener('auxclick', clicked, true);
  opened();
})();
