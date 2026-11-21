import fs from 'node:fs';
import path from 'node:path';
function walk(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]); }
const files = walk('site');
if (files.some(p => /keystatic|[\\/]server[\\/]/i.test(p)))
    throw new Error('Editor oder Server im Build');
for (const file of files.filter(p => p.endsWith('.html'))) {
    const html = fs.readFileSync(file, 'utf8');
    if (/undefined|NaN/.test(html))
        throw new Error(file + ': ungültiger Inhalt');
    for (const [, ref] of html.matchAll(/(?:href|src|poster)="([^"#]+)"/g)) {
        if (/^(https?:|mailto:|data:)/.test(ref))
            continue;
        let target = ref.split(/[?#]/)[0];
        target = target.startsWith('/') ? path.join('site', target) : path.resolve(path.dirname(file), target);
        if (!fs.existsSync(target))
            throw new Error(file + ': Link fehlt ' + ref);
    }
}
console.log(`${files.filter(p => p.endsWith('.html')).length} statische HTML-Seiten; Links und Editor-Ausschluss geprüft.`);
