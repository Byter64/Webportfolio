import { pageZoom } from './page-zoom.js';
// Pictures beside the body text grow a little under the pointer. They only use free space: outwards into the margin
// next to the text column, and into the gaps above and below. So no line of text gets covered. How far that is gets
// measured here and handed to the stylesheet (--grow, --grow-y); without this script the pictures just do not grow.
const MAX = 1.35, GAP = 5;
export function initBodyImages() {
    const figures = [...document.querySelectorAll('.story .fig-rechts, .story .fig-links')];
    if (!figures.length) return;
    const lines = () => [...document.querySelectorAll('.story h2, .story p, .story li')].flatMap(el => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return [...range.getClientRects()];
    });
    // the figure with what sticks out of it: the strip of tape above and the shadow below
    function box(f, z) {
        const r = f.getBoundingClientRect();
        const top = r.top - 15 * z, bottom = r.bottom + 9 * z;
        return { left: r.left, right: r.right, width: r.width, top, bottom, height: bottom - top };
    }
    function measure() {
        if (figures.some(f => f.matches(':hover'))) return;
        figures.forEach(f => f.style.removeProperty('--grow'));
        const text = lines(), blocks = [...document.querySelectorAll('.p-body .side > *')].map(el => el.getBoundingClientRect());
        const z = pageZoom(), gap = GAP * z, page = document.documentElement.clientWidth;
        figures.forEach(f => {
            if (getComputedStyle(f).float === 'none') return; // phone: full width already
            const r = box(f, z), right = f.classList.contains('fig-rechts');
            const beside = blocks.filter(b => b.bottom > r.top - 60 * z && b.top < r.bottom + 60 * z);
            const room = right ? Math.min(page - 12 * z, ...beside.map(b => b.left)) - gap - 8 * z - r.right : r.left - 12 * z;
            const near = text.filter(t => t.right > (right ? r.left : r.left - room) && t.left < (right ? r.right + room : r.right));
            const up = Math.min(40 * z, r.top - Math.max(-1e6, ...near.filter(t => t.bottom <= r.top + gap).map(t => t.bottom)) - gap);
            const down = Math.min(60 * z, Math.min(1e6, ...near.filter(t => t.top >= r.bottom - gap).map(t => t.top)) - r.bottom - gap);
            const u = Math.max(0, up), d = Math.max(0, down);
            const grow = Math.min(MAX, 1 + Math.max(0, room) / r.width, 1 + (u + d) / r.height);
            f.style.setProperty('--grow-y', (u + d ? u / (u + d) * 100 : 50).toFixed(1) + '%');
            if (grow > 1.02) f.style.setProperty('--grow', grow.toFixed(3));
        });
    }
    let timer;
    const later = () => { clearTimeout(timer); timer = setTimeout(measure, 120); };
    new ResizeObserver(later).observe(document.querySelector('.story'));
    addEventListener('resize', later);
    document.fonts?.ready.then(later);
    figures.forEach(f => f.querySelectorAll('img,video').forEach(m => ['load', 'loadedmetadata'].forEach(e => m.addEventListener(e, later))));
    measure();
}
