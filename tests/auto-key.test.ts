import test from 'node:test';
import assert from 'node:assert/strict';
import { keyFrom, newKey } from '../src/editor/auto-key';

test('an ID is made from the title: lower-case letters, digits and single hyphens', () => {
    const ids: Record<string, string> = {
        "Don't Candy Crush!": 'dont-candy-crush', 'Tony Blob’s Pro Bouncer': 'tony-blobs-pro-bouncer', 'Größter Käfer': 'groesster-kaefer',
        'Rødgrød på Ærø': 'roedgroed-paa-aeroe', '  Café 2026  ': 'cafe-2026', 'Cartastrophe_MainPic': 'cartastrophe-mainpic',
        'a -- b': 'a-b', 'C++ / OpenGL': 'c-opengl', 'Zeile 1\nZeile 2': 'zeile-1-zeile-2', 'ゲーム': '', '!!!': '',
    };
    for (const [title, id] of Object.entries(ids)) assert.equal(keyFrom(title), id, title);
    const long = keyFrom('Ein sehr langer Titel, '.repeat(10));
    assert.ok(long.length <= 60 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(long), long);
});

test('a new ID is free, usable as a folder, and only there once there is a title', () => {
    assert.equal(newKey('Mitzi', [], 'projekt'), 'mitzi');
    assert.equal(newKey('Mitzi', ['mitzi'], 'projekt'), 'mitzi-2');
    assert.equal(newKey('Mitzi', ['mitzi', 'mitzi-2'], 'projekt'), 'mitzi-3');
    assert.equal(newKey('Ideation', ['IDEATION'], 'abschnitt'), 'ideation-2'); // the same folder on Windows
    assert.equal(newKey('ゲーム', [], 'projekt'), 'projekt');
    assert.equal(newKey('🎮', ['projekt'], 'projekt'), 'projekt-2');
    assert.equal(newKey('Con', [], 'medium'), 'con-2'); // not allowed as a folder on Windows
    assert.equal(newKey('   ', [], 'projekt'), '');
});
