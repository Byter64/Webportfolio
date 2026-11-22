import { mediaOverviewRedirect, projectOverviewRedirect, MEDIA_OVERVIEW, PROJECT_OVERVIEW } from './routes';
const overviewRedirect=(value:string|null|undefined,base:string)=>mediaOverviewRedirect(value,base)||projectOverviewRedirect(value,base);

// Keystatic also navigates to a collection list after delete/cancel actions.
// Normalize that retired destination using browser APIs, without private imports.
const originals = {pushState: history.pushState, replaceState: history.replaceState};
const retiredLinks = new WeakSet<HTMLAnchorElement>();
function updateLinks() {
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    const redirect=overviewRedirect(link.href, location.href);
    if (redirect) {
      retiredLinks.add(link);
      link.href = redirect;
    }
  }
}
const observer = new MutationObserver(updateLinks);
observer.observe(document.documentElement, {childList:true, subtree:true, attributes:true, attributeFilter:['href']});
updateLinks();
for (const method of ['pushState', 'replaceState'] as const) {
  history[method] = function(data, unused, url) {
    const redirect = overviewRedirect(url?.toString(), location.href);
    originals[method].call(this, data, unused, redirect ?? url);
    if (redirect) queueMicrotask(() => dispatchEvent(new PopStateEvent('popstate')));
  };
}

function onClick(event: MouseEvent) {
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
  if (!(link instanceof HTMLAnchorElement)) return;
  const redirect = overviewRedirect(link.href, location.href) || (retiredLinks.has(link) && (link.pathname === MEDIA_OVERVIEW || link.pathname === PROJECT_OVERVIEW) ? link.pathname : null);
  if (!redirect) return;
  link.href = redirect;
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
  event.preventDefault();
  event.stopPropagation();
  history.pushState(null, '', redirect);
  dispatchEvent(new PopStateEvent('popstate'));
}

function onPopState() {
  const redirect = overviewRedirect(location.href, location.href);
  if (redirect) originals.replaceState.call(history, history.state, '', redirect);
}
document.addEventListener('click', onClick, true);
window.addEventListener('popstate', onPopState, true);
if (import.meta.hot) import.meta.hot.dispose(() => {
  history.pushState = originals.pushState;
  history.replaceState = originals.replaceState;
  observer.disconnect();
  document.removeEventListener('click', onClick, true);
  window.removeEventListener('popstate', onPopState, true);
});
