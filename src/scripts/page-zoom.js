// Large windows show the whole page enlarged (--z in global.css, CSS zoom on header, content, footer and toast).
// Measured boxes are in window pixels, but lengths set on enlarged elements are multiplied by the zoom again.
// So animations measure with rect(), which gives the box in the page's own pixels.
export function pageZoom() {
    return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z')) || 1;
}
export function rect(el) {
    var z = pageZoom(), r = el.getBoundingClientRect();
    return { left: r.left / z, top: r.top / z, width: r.width / z, height: r.height / z, bottom: r.bottom / z };
}
