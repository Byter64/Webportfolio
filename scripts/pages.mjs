import fs from 'node:fs';
import path from 'node:path';

// Make root URLs relative to each generated file, including CSS font URLs.
for (const file of fs.readdirSync('site', { recursive: true })) {
    if (!/\.(html|css)$/.test(file)) continue;
    const target = path.join('site', file);
    const prefix = '../'.repeat(file.split(path.sep).length - 1) || './';
    const source = fs.readFileSync(target, 'utf8');
    const result = source.replace(/(\b(?:href|src|poster|content|data-[\w-]+)=["']|url\(["']?)\/(?!\/)/gi, '$1' + prefix);
    if (source !== result) fs.writeFileSync(target, result);
}
