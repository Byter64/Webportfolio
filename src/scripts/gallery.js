// Gallery on the project page: a click on a photo opens it large in a dialog, with all the others beside it in one row
// to leaf through: arrow keys, mouse wheel, the buttons, or swiping (the row is a normal scroll container that snaps
// to one picture at a time). Escape, the cross or a click beside the picture closes it.
export function initGallery() {
    const openers = [...document.querySelectorAll('.g-open')];
    if (!openers.length || !window.HTMLDialogElement) return;
    const showPhoto = initBook();
    const de = document.body.dataset.lang === 'de';
    const make = (tag, cls, parent) => { const el = document.createElement(tag); el.className = cls; parent?.append(el); return el; };
    const button = (cls, label, text) => { const b = make('button', 'lb-btn ' + cls, box); b.type = 'button'; b.setAttribute('aria-label', label); b.textContent = text; return b; };
    const box = make('dialog', 'lb');
    box.dataset.tier = document.querySelector('.project')?.dataset.tier || '';
    box.setAttribute('aria-label', de ? 'Galerie' : 'Gallery');
    const row = make('div', 'lb-row', box);
    const slides = openers.map(opener => {
        const slide = make('div', 'lb-slide', row), print = make('figure', 'lb-print', slide), small = opener.querySelector('img,video');
        const big = small.cloneNode(true);
        if (big.tagName === 'IMG') { big.loading = 'eager'; big.dataset.src = small.getAttribute('src'); big.removeAttribute('src'); }
        else { big.autoplay = false; big.controls = true; big.preload = 'none'; }
        print.append(big);
        const caption = opener.closest('figure').querySelector('figcaption');
        if (caption) print.append(caption.cloneNode(true));
        return { slide, big };
    });
    const close = button('lb-close', de ? 'Schließen' : 'Close', '✕');
    const prev = button('lb-prev', de ? 'Vorheriges Bild' : 'Previous picture', '←');
    const next = button('lb-next', de ? 'Nächstes Bild' : 'Next picture', '→');
    const count = make('p', 'lb-count', box);
    count.setAttribute('aria-live', 'polite');
    document.body.append(box);
    let at = -1;
    const load = i => { const big = slides[i]?.big; if (big?.dataset.src) { big.src = big.dataset.src; delete big.dataset.src; } };
    function show(i) { // what belongs to the picture that is on the screen now
        if (i === at) return;
        at = i;
        [i, i + 1, i - 1].forEach(load);
        slides.forEach(({ slide, big }, n) => {
            slide.inert = n !== i;
            if (big.tagName === 'VIDEO') { if (n === i) big.play().catch(() => { }); else big.pause(); }
        });
        prev.disabled = i === 0;
        next.disabled = i === slides.length - 1;
        count.textContent = `${i + 1} / ${slides.length}`;
    }
    let target = 0;
    function go(i) { // the next picture is simply there, without sliding (only a swipe follows the finger)
        target = Math.max(0, Math.min(slides.length - 1, i));
        load(target);
        row.scrollTo({ left: target * row.clientWidth, behavior: 'instant' });
        show(target);
    }
    // closing hides the row, which can still fire a scroll event with a width of 0
    row.addEventListener('scroll', () => { if (box.open && row.clientWidth) show(Math.max(0, Math.min(slides.length - 1, Math.round(row.scrollLeft / row.clientWidth)))); });
    row.addEventListener('scrollend', () => { if (box.open) target = at; });
    openers.forEach((opener, i) => opener.addEventListener('click', () => { at = -1; box.showModal(); go(i); close.focus(); }));
    prev.addEventListener('click', () => go(target - 1));
    next.addEventListener('click', () => go(target + 1));
    close.addEventListener('click', () => box.close());
    box.addEventListener('click', e => { if (e.target.closest('.lb-print,.lb-btn')) return; box.close(); });
    box.addEventListener('keydown', e => {
        const steps = { ArrowRight: target + 1, ArrowDown: target + 1, PageDown: target + 1, ArrowLeft: target - 1, ArrowUp: target - 1, PageUp: target - 1, Home: 0, End: slides.length - 1 };
        e.stopPropagation(); // the arrow keys are also part of the site's secret code
        if (!(e.key in steps) || e.target.tagName === 'VIDEO') return;
        e.preventDefault();
        go(steps[e.key]);
    });
    // the wheel turns one picture per notch; a touchpad sends many small steps and keeps rolling, so it gets a pause
    let sum = 0, pause = 0, last = 0;
    box.addEventListener('wheel', e => {
        if (e.ctrlKey) return;
        e.preventDefault();
        const now = performance.now(), d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (now - last > 200) sum = 0;
        last = now;
        if (now < pause) return;
        sum += e.deltaMode === 1 ? d * 30 : d;
        if (Math.abs(sum) < 40) return;
        go(target + Math.sign(sum));
        sum = 0;
        pause = now + 380;
    }, { passive: false });
    addEventListener('resize', () => { if (box.open) go(at); });
    box.addEventListener('close', () => {
        slides.forEach(({ big }) => { if (big.tagName === 'VIDEO') big.pause(); });
        showPhoto(openers[Math.max(0, at)]);
        openers[Math.max(0, at)].focus(); // back at the photo that was looked at last
    });
}
// The photo book: with more than one double page, buttons below turn the pages. Returns a function that opens the
// double page a photo is on.
function initBook() {
    const book = document.querySelector('.book'), spreads = book ? [...book.querySelectorAll('.book-spread')] : [];
    if (spreads.length < 2) return () => { };
    const de = document.body.dataset.lang === 'de', nav = document.createElement('div');
    nav.className = 'book-nav';
    nav.innerHTML = `<button type="button" aria-label="${de ? 'Zurückblättern' : 'Turn back'}">←</button><span aria-live="polite"></span><button type="button" aria-label="${de ? 'Weiterblättern' : 'Turn the page'}">→</button>`;
    const [back, on] = nav.querySelectorAll('button'), text = nav.querySelector('span');
    let at = 0;
    function turn(i) {
        at = i;
        spreads.forEach((s, n) => s.classList.toggle('open', n === i));
        back.disabled = i === 0;
        on.disabled = i === spreads.length - 1;
        text.textContent = `${de ? 'Seiten' : 'Pages'} ${i * 2 + 1}–${i * 2 + 2} / ${spreads.length * 2}`;
    }
    back.addEventListener('click', () => turn(at - 1));
    on.addEventListener('click', () => turn(at + 1));
    book.classList.add('turns');
    book.after(nav);
    turn(0);
    return photo => { const i = spreads.findIndex(s => s.contains(photo)); if (i >= 0 && i !== at) turn(i); };
}
