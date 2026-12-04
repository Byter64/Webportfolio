import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const command = process.argv[2];
// the editor: small fixes in Keystatic's UI (scripts/patch-keystatic.mjs), before Vite bundles it
if (command === 'dev')
    spawnSync(process.execPath, ['scripts/patch-keystatic.mjs', '--clear-cache'], { stdio: 'inherit' });
const child = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', ...process.argv.slice(2)], {
    stdio: 'inherit',
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', PORTFOLIO_EDITOR: command === 'dev' ? '1' : '0' },
});
const processDir = path.resolve('.astro/processes');
let marker;
if (child.pid) {
    fs.mkdirSync(processDir, { recursive: true });
    marker = path.join(processDir, `${child.pid}.json`);
    fs.writeFileSync(marker, JSON.stringify({ pid: child.pid, command }));
}
const cleanup = () => { if (marker) fs.rmSync(marker, { force: true }); };
for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => { if (child.exitCode === null) child.kill(signal); });
}
child.on('error', error => { cleanup(); console.error(error.message); process.exitCode = 1; });
child.on('exit', code => { cleanup(); process.exitCode = code ?? 1; });
