import test from 'node:test';
import assert from 'node:assert/strict';
import Markdoc from '@markdoc/markdoc';
import { markdocConfig } from '../src/lib/content';

const media = {
    foto: { kind: 'image', url: '/assets/img/foto.webp', alt: { en: 'A photo', de: 'Ein Foto' }, pixel: false },
    pix: { kind: 'image', url: '/assets/img/pix.png', alt: { en: 'Pixel art', de: '' }, pixel: true },
    clip: { kind: 'video', url: '/assets/video/clip.webm', mime: 'video/webm', alt: { en: 'A clip', de: 'Ein Clip' } },
    doc: { kind: 'pdf', url: '/assets/doc.pdf', alt: { en: 'PDF', de: 'PDF' } },
};
const render = (src: string, lang = 'de') => {
    const config = markdocConfig(media, lang), node = Markdoc.parse(src);
    assert.deepEqual(Markdoc.validate(node, config), []);
    return Markdoc.renderers.html(Markdoc.transform(node, config));
};

test('a picture in the body text becomes a figure in the chosen place, with alt text in the page language', () => {
    const html = render('Text davor.\n\n{% bild media="foto" caption="Die Konsole" layout="rechts" /%}\n\nText danach.');
    assert.match(html, /<figure class="fig fig-rechts"><img src="\/assets\/img\/foto\.webp" alt="Ein Foto"[^>]*loading="lazy"[^>]*><figcaption>Die Konsole<\/figcaption><\/figure>/);
    assert.match(render('{% bild media="foto" /%}', 'en'), /<figure class="fig fig-breit"><img [^>]*alt="A photo"[^>]*><\/figure>/); // default: wide, no caption
    assert.match(render('{% bild media="pix" layout="links" /%}'), /fig-links"><img [^>]*alt="Pixel art"[^>]*class="pixel"/); // German alt missing: English
    assert.match(render('{% bild media="clip" /%}'), /<video [^>]*autoplay[^>]*muted[^>]*loop[^>]*aria-label="Ein Clip"[^>]*><source src="\/assets\/video\/clip\.webm" type="video\/webm"/);
});

test('a missing or unsuitable medium in the body text is reported', () => {
    assert.throws(() => render('{% bild media="weg" /%}'), /ungültige Medienreferenz weg/);
    assert.throws(() => render('{% bild media="doc" /%}'), /ungültige Medienreferenz doc/);
    const node = Markdoc.parse('{% bild media="foto" layout="oben" /%}');
    assert.ok(Markdoc.validate(node, markdocConfig(media, 'de')).length > 0); // unknown place
});
