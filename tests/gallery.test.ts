import test from 'node:test';
import assert from 'node:assert/strict';
import { photoBook } from '../src/lib/photo-book';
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
test('photo book: at most four pictures per page, evenly spread, order kept', () => {
    const shape = (n: number) => photoBook(Array.from({ length: n }, (_, i) => i)).map(s => s.map(p => p.length).join('+')).join(' | ');
    const expected: Record<number, string> = { 0: '', 2: '1+1', 3: '2+1', 4: '2+2', 5: '3+2', 6: '3+3', 7: '4+3', 8: '4+4', 9: '3+2 | 2+2', 12: '3+3 | 3+3', 16: '4+4 | 4+4', 17: '3+3 | 3+3 | 3+2' };
    for (const [n, layout] of Object.entries(expected)) assert.equal(shape(+n), layout, n);
    assert.deepEqual(photoBook([...'abcdefghi']).flat(2), [...'abcdefghi']);
});
