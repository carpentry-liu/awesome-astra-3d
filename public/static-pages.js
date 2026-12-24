for (const image of document.querySelectorAll('.image-container img')) {
 const fail = () => { image.hidden = true; const fallback=image.parentElement.querySelector('.image-fallback'); if(fallback) fallback.hidden=false; };
 image.addEventListener('error',fail);
 if(image.complete && image.naturalWidth===0) fail();
}
for (const video of document.querySelectorAll('.clip video')) {
 const fail = () => { video.hidden=true; const fallback=video.parentElement.querySelector('.video-fallback'); if(fallback) fallback.hidden=false; };
 video.addEventListener('error',fail);
 if(video.error) fail();
}

// Start original GIFs automatically, with a still first frame for reduced motion.
for (const player of document.querySelectorAll('.gif-player[data-gif]')) {
 const image = player.querySelector('img'), button = player.querySelector('button'), status = player.querySelector('[role="status"]');
 const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
 const setPlaying = (playing) => { image.src=playing ? player.dataset.gif : image.dataset.poster; button.setAttribute('aria-pressed',String(playing)); button.textContent=playing ? button.dataset.stop : button.dataset.play; };
 const sync = () => setPlaying(player.dataset.autoplay === 'true' && !preference.matches);
 button.hidden=false;
 button.addEventListener('click', () => {
  status.hidden=true;
  setPlaying(button.getAttribute('aria-pressed')!=='true');
 });
 image.addEventListener('error', () => { if(button.getAttribute('aria-pressed')==='true') setPlaying(false); status.hidden=false; });
 preference.addEventListener('change', sync);
 sync();
}

// Without scripts all five steps are visible and the anchors work normally.
for (const study of document.querySelectorAll('.play-study')) {
  const scenes = [...study.querySelectorAll('.scene')];
  const tabs = study.querySelectorAll('nav a');
  const language = document.querySelector('.site-header a[lang]');
  const copy = study.querySelector('.share-step');
  const caption = copy.textContent;
  const selectStep = () => {
    const current = scenes.find((scene) => '#' + scene.id === location.hash) ?? scenes.at(-1);
    for (const scene of scenes) scene.hidden = scene !== current;
    for (const tab of tabs) {
      if (tab.hash === '#' + current.id) tab.setAttribute('aria-current', 'step');
      else tab.removeAttribute('aria-current');
    }
    if (language) language.hash = current.id;
    copy.textContent = caption;
  };
  selectStep();
  window.addEventListener('hashchange', selectStep);
  if (navigator.clipboard) {
    copy.hidden = false;
    let timer;
    copy.addEventListener('click', async () => {
      const url = new URL(location.href);
      url.search = '';
      url.hash = study.querySelector('nav a[aria-current]').hash;
      try {
        await navigator.clipboard.writeText(url.href);
        copy.textContent = copy.dataset.copied;
      } catch {
        copy.textContent = copy.dataset.failed;
      }
      clearTimeout(timer);
      timer = setTimeout(() => { copy.textContent = caption; }, 2400);
    });
  }
}
