import test from 'node:test';
import assert from 'node:assert/strict';
import { projectFirst, toggled } from '../src/editor/gallery-field';

test('gallery: a click adds at the end, a second click takes out and the rest moves up', () => {
    const add = (id: string) => ({ id });
    let items: { id: string }[] = [];
    for (const id of ['c', 'a', 'b']) items = toggled(items, id, add);
    assert.deepEqual(items.map(i => i.id), ['c', 'a', 'b']);
    items = toggled(items, 'a', add);
    assert.deepEqual(items.map(i => i.id), ['c', 'b']);
    items = toggled(items, 'a', add);
    assert.deepEqual(items.map(i => i.id), ['c', 'b', 'a']);
    assert.deepEqual(toggled([{ id: 'x' }, { id: 'y' }, { id: 'x' }], 'x', add), [{ id: 'y' }]);
});
test('gallery: media of the project come first', () => {
    const media = ['ant-cover', 'Cartastrophe_MainPic', 'tony-title', 'tonyblob-showreel'].map(id => ({ id }));
    assert.deepEqual(projectFirst(media, 'cartastrophe').map(m => m.id)[0], 'Cartastrophe_MainPic');
    assert.deepEqual(projectFirst(media, 'tony-blob').map(m => m.id).slice(0, 2), ['tony-title', 'tonyblob-showreel']);
    assert.deepEqual(projectFirst(media, '').map(m => m.id), media.map(m => m.id));
});
