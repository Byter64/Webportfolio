import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHistory } from '../src/editor/history';

function setup() {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'editor-history-'));
    const write = (rel: string, text: string) => {
        fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
        fs.writeFileSync(path.join(root, rel), text);
    };
    const read = (rel: string) => fs.existsSync(path.join(root, rel)) ? fs.readFileSync(path.join(root, rel), 'utf8') : null;
    write('content/projects/a/index.yaml', 'title: A\n');
    write('public/assets/img/a.png', 'png');
    const open = () => createHistory({ root, dirs: ['content', 'public/assets'], store: path.join(root, '.store') });
    return { root, write, read, open };
}

test('editor history: undo and redo saved changes, also deletions', () => {
    const { root, write, read, open } = setup();
    const h = open();
    assert.equal(h.state().canUndo, false);

    write('content/projects/a/index.yaml', 'title: A2\n');
    assert.equal(h.capture(), true);
    assert.equal(h.capture(), false); // nothing new
    assert.equal(h.state().undo, 'Projekt a geändert');

    fs.rmSync(path.join(root, 'content/projects/a'), { recursive: true });
    fs.rmSync(path.join(root, 'public/assets/img/a.png'));
    h.capture();
    assert.match(h.state().undo!, /Projekt a gelöscht/);

    assert.match(h.undo()!, /gelöscht/);
    assert.equal(read('content/projects/a/index.yaml'), 'title: A2\n');
    assert.equal(read('public/assets/img/a.png'), 'png');
    assert.equal(h.undo(), 'Projekt a geändert');
    assert.equal(read('content/projects/a/index.yaml'), 'title: A\n');
    assert.equal(h.undo(), null); // start reached

    assert.equal(h.redo(), 'Projekt a geändert');
    assert.equal(read('content/projects/a/index.yaml'), 'title: A2\n');
    h.redo();
    assert.equal(read('content/projects/a/index.yaml'), null);
    assert.equal(fs.existsSync(path.join(root, 'content/projects/a')), false); // empty folder removed
    assert.equal(h.redo(), null);
});

test('editor history: a new change after undo drops the redo steps; history survives a restart', () => {
    const { write, read, open } = setup();
    let h = open();
    write('content/projects/a/index.yaml', 'title: B\n');
    h.capture();
    h.undo();
    write('content/settings/tv/index.yaml', 'channels: []\n');
    assert.equal(h.redo(), null); // the new save is recorded instead
    assert.equal(h.state().canRedo, false);
    assert.equal(h.state().undo, 'Fernsehsender angelegt');

    // a change made while the editor was not running becomes its own step
    write('content/projects/a/index.yaml', 'title: C\n');
    h = open();
    assert.equal(h.state().steps, 2); // step B was dropped by the new save
    h.undo();
    assert.equal(read('content/projects/a/index.yaml'), 'title: A\n');
    h.undo();
    assert.equal(read('content/settings/tv/index.yaml'), null);
});
