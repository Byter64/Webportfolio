// Project page (desktop): the TV remote fills the free space between the "my contribution" note and the desk.
// The note and the room have a fixed size, so the remote gets the same size on every project; it only depends
// on the window. The scale is set as --rc-zoom (used by the CSS zoom of .pf-remote).
const GAP = 22;          // space between the note and the remote
const MIN = 0.6, MAX = 1.85;

export function initRemoteFit() {
    const remote = document.querySelector('.pf-remote');
    const side = document.querySelector('.pf-side');
    if (!remote || !side) return;
    const desktop = matchMedia('(min-width:761px)');
    function fit() {
        if (!desktop.matches) { remote.style.removeProperty('--rc-zoom'); return; }
        remote.style.setProperty('--rc-zoom', '1');
        const note = side.querySelector('.pf-mine');
        for (let i = 0; i < 4; i++) { // the bottom margin scales with the remote too, so settle in a few steps
            const z = parseFloat(remote.style.getPropertyValue('--rc-zoom'));
            const r = remote.getBoundingClientRect(), s = side.getBoundingClientRect();
            // where the note ends when it hangs at the top of the column (it may be pushed up while the remote is too big)
            const top = s.top + parseFloat(getComputedStyle(side).paddingTop) + (note ? note.getBoundingClientRect().height : 0);
            const free = r.top - top - GAP;
            const natural = r.height / z;
            const widest = s.width / (r.width / z);
            const next = Math.min(MAX, widest, Math.max(MIN, (r.height + free) / natural));
            if (Math.abs(next - z) < 0.002) break;
            remote.style.setProperty('--rc-zoom', next.toFixed(3));
        }
    }
    fit();
    addEventListener('resize', fit);
    document.fonts?.ready.then(fit);
}
