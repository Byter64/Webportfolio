import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

test('setup stops before installation when a project process is active', () => {
    const parent = path.resolve('.astro');
    fs.mkdirSync(parent, { recursive: true });
    const root = fs.mkdtempSync(path.join(parent, 'setup-test-'));
    assert.ok(path.resolve(root).startsWith(parent + path.sep));
    try {
        const markers = path.join(root, '.astro/processes');
        fs.mkdirSync(markers, { recursive: true });
        const script = path.resolve('scripts/setup.mjs');
        let result = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
        assert.equal(result.status, 0);
        fs.writeFileSync(path.join(markers, 'active.json'), JSON.stringify({ pid: process.pid, command: 'dev' }));
        result = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
        assert.equal(result.status, 1);
        assert.match(result.stderr, /Strg\+C/);
        assert.match(result.stderr, /noch nicht gestartet/);
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
    }
});
