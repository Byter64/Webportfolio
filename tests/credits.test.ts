import test from 'node:test';
import assert from 'node:assert/strict';
import { creditsHtml } from '../src/lib/content';

test('credits: person with roles, written with indented list items', () => {
    const html = creditsHtml('Yannik Stamm:\n    - Programming\n    - Design\n    - Music\nMiklas Neely:\n    - Programming\n    - Design\n    - Art');
    assert.equal(html,
        '<article><p>Yannik Stamm</p><ul><li>Programming</li><li>Design</li><li>Music</li></ul>'
        + '<p>Miklas Neely</p><ul><li>Programming</li><li>Design</li><li>Art</li></ul></article>');
});

test('credits: role with people, and plain lines keep their line breaks', () => {
    assert.equal(creditsHtml('Programming:\n- Yannik Stamm\n- Miklas Neely\n\nMusic:\n* Yannik Stamm'),
        '<article><p>Programming</p><ul><li>Yannik Stamm</li><li>Miklas Neely</li></ul><p>Music</p><ul><li>Yannik Stamm</li></ul></article>');
    assert.match(creditsHtml('Programmierung: Yannik Stamm & Miklas Neely\nMusik: Yannik Stamm'), /Miklas Neely<br\s*\/?>Musik: Yannik Stamm/);
    assert.equal(creditsHtml('Yilin An, Yannik Stamm'), '<article><p>Yilin An, Yannik Stamm</p></article>'); // old one-line credits
    assert.equal(creditsHtml(''), '');
});

test('credits: Markdown inside a line, and no raw HTML', () => {
    assert.match(creditsHtml('**Lead:**\n- [Yannik](https://example.com)'), /<p>Lead<\/p>|<strong>Lead:?<\/strong>/);
    assert.match(creditsHtml('Art:\n- *Ditta* Gémes'), /<li><em>Ditta<\/em> Gémes<\/li>/);
    assert.ok(!creditsHtml('<script>alert(1)</script>').includes('<script>'));
});
