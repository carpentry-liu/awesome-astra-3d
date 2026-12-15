import type { MouseEvent } from 'react';
export function plainActivation(event: MouseEvent<HTMLAnchorElement>): boolean {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

// Static exports have no route-data endpoint; these links only move within this page.
export function navigateToSection(
  event: MouseEvent<HTMLAnchorElement>,
  section: 'top' | 'collection',
): boolean {
  if (!plainActivation(event)) return false;
  event.preventDefault();
  const previousURL = location.href;
  history.replaceState(
    null,
    '',
    `${location.pathname}${location.search}#${section}`,
  );
  // replaceState does not emit hashchange. Keep language/deep-link controls in
  // sync with programmatic section navigation just as with native anchors.
  if (previousURL !== location.href)
    window.dispatchEvent(
      new HashChangeEvent('hashchange', {
        oldURL: previousURL,
        newURL: location.href,
      }),
    );
  const target = document.getElementById(section);
  if (event.detail === 0) target?.focus({ preventScroll: true });
  target?.scrollIntoView();
  return true;
}
