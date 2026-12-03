// Local editor only (npm run dev): when content is saved in Keystatic, an open page of the site reloads itself and
// comes back to the same scroll position, so a second screen shows the change right away. The editor server sends
// the signal (astro.config.mjs); in the built site import.meta.hot does not exist and this does nothing.
const KEY = 'portfolio-live-scroll';

export function initLiveReload() {
    if (!import.meta.hot) return;
    // back after a reload: return to where the page was
    try {
        const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
        sessionStorage.removeItem(KEY);
        if (saved && saved.path === location.pathname) {
            const go = () => scrollTo({ left: 0, top: saved.y, behavior: 'instant' });
            go();
            addEventListener('load', go, { once: true }); // again once images have their size
        }
    } catch { /* storage blocked: just reload at the top */ }
    import.meta.hot.on('portfolio:content-saved', () => {
        try { sessionStorage.setItem(KEY, JSON.stringify({ path: location.pathname, y: scrollY })); } catch { }
        location.reload();
    });
}
