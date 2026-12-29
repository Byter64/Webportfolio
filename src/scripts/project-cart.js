import { rect } from './page-zoom.js';
// Project page: the project's module stands in its console. Clicking it ejects the module (the console switches off,
// the module comes up out of the slot and flies off), then the overview opens. The whole console counts as well, not
// only the module. Without animations the link just works.
export function initProjectCart() {
    const cart = document.querySelector('.pf-cart[data-eject]');
    if (!cart || !cart.animate) return;
    const con = cart.closest('.room-con');
    let anim = null;
    con.addEventListener('click', e => {
        const onLink = !!e.target.closest('.pf-cart');
        if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) { // new tab / window
            if (!onLink) open(cart.href, '_blank');
            return;
        }
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
            if (!onLink) location.href = cart.href;
            return;
        }
        e.preventDefault();
        if (anim) return;
        document.body.classList.add('fx-busy');
        con.classList.remove('power');
        // far enough up to clear the console's top edge (the DS card starts fully hidden behind the upper screen)
        const cr = rect(cart), h = Math.max(cr.height, cr.bottom - rect(con).top + 6) / 1.1, x = 'translateX(-50%) ';
        // pressed down a little, then pushed up out of the slot, then it lifts off and fades
        anim = cart.animate([
            { transform: x + 'translateY(0)', opacity: 1 },
            { transform: x + 'translateY(4%)', opacity: 1, offset: 0.12, easing: 'cubic-bezier(.2,.7,.2,1)' },
            { transform: x + `translateY(${-h * 1.1}px)`, opacity: 1, offset: 0.7, easing: 'ease-in' },
            { transform: x + `translateY(${-h * 1.1 - 24}px)`, opacity: 0 }
        ], { duration: 950, fill: 'forwards' });
        setTimeout(() => con.classList.remove('in'), 200);
        let gone = false;
        const go = () => { if (!gone) { gone = true; location.href = cart.href; } };
        anim.onfinish = go;
        setTimeout(go, 1600); // safety net
    });
    // back to this page from the browser's history: the module is in its console again
    addEventListener('pageshow', e => {
        if (!e.persisted || !anim) return;
        anim.cancel();
        anim = null;
        con.classList.add('in', 'power');
        document.body.classList.remove('fx-busy');
    });
}
