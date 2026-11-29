import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Undo/redo history for the local editor (Keystatic), on the level of files.
 *
 * Every saved change in the watched folders (all content and the media files) becomes a restore point. A restore
 * point is a list of every file with the hash of its content; the contents themselves are kept once per hash in
 * `<store>/blobs`, so unchanged files cost nothing. Undo and redo write the files of the earlier or later restore
 * point back to disk (and delete files that did not exist then). A new change after an undo drops the redo steps,
 * as in other programs. The history is kept on disk and survives restarting the editor; changes made while the
 * editor was not running are recorded as their own step on the next start.
 */
export interface HistoryEntry { time: number; label: string; files: Record<string, string> }
export interface HistoryState { canUndo: boolean; canRedo: boolean; undo: string | null; redo: string | null; steps: number }

export function createHistory({ root, dirs, store, limit = 300 }: { root: string; dirs: string[]; store: string; limit?: number }) {
    const blobs = path.join(store, 'blobs');
    const indexFile = path.join(store, 'index.json');
    fs.mkdirSync(blobs, { recursive: true });
    const cache = new Map<string, { mtime: number; size: number; hash: string }>();
    let entries: HistoryEntry[] = [];
    let pointer = 0;

    const abs = (rel: string) => path.join(root, ...rel.split('/'));
    function list(): string[] {
        const out: string[] = [];
        const walk = (rel: string) => {
            let items: fs.Dirent[];
            try { items = fs.readdirSync(abs(rel), { withFileTypes: true }); } catch { return; }
            for (const item of items) {
                const child = rel + '/' + item.name;
                if (item.isDirectory()) walk(child);
                else if (item.isFile()) out.push(child);
            }
        };
        dirs.forEach(walk);
        return out.sort();
    }
    // hash a file (only re-read when its size or time changed) and keep its content once in the blob store
    function hashOf(rel: string): string {
        const stat = fs.statSync(abs(rel));
        const cached = cache.get(rel);
        if (cached && cached.mtime === stat.mtimeMs && cached.size === stat.size) return cached.hash;
        const data = fs.readFileSync(abs(rel));
        const hash = crypto.createHash('sha1').update(data).digest('hex');
        const blob = path.join(blobs, hash);
        if (!fs.existsSync(blob)) fs.writeFileSync(blob, data);
        cache.set(rel, { mtime: stat.mtimeMs, size: stat.size, hash });
        return hash;
    }
    function scan(): Record<string, string> {
        const files: Record<string, string> = {};
        for (const rel of list()) {
            try { files[rel] = hashOf(rel); } catch { /* deleted while scanning */ }
        }
        return files;
    }
    const same = (a: Record<string, string>, b: Record<string, string>) => {
        const ka = Object.keys(a), kb = Object.keys(b);
        return ka.length === kb.length && ka.every(k => a[k] === b[k]);
    };
    // a short German description of what changed between two restore points, e.g. "Projekt tony-blob geändert"
    const settingNames: Record<string, string> = { tv: 'Fernsehsender', interface: 'Seitentexte und Oberfläche', site: 'Profil und Kontakt', skills: 'Skills und Stärken', legal: 'Rechtliches' };
    function describe(before: Record<string, string>, after: Record<string, string>): string {
        const groups = new Map<string, Set<string>>();
        for (const rel of new Set([...Object.keys(before), ...Object.keys(after)])) {
            if (before[rel] === after[rel]) continue;
            const parts = rel.split('/');
            const name = parts[0] === 'content' && parts[1] === 'projects' ? 'Projekt ' + parts[2]
                : parts[0] === 'content' && parts[1] === 'media' ? 'Medium ' + parts[2]
                : parts[0] === 'content' && parts[1] === 'settings' ? (settingNames[parts[2]] || 'Einstellung ' + parts[2])
                : parts[0] === 'public' ? 'Datei ' + parts[parts.length - 1]
                : rel;
            const kind = !before[rel] ? 'angelegt' : !after[rel] ? 'gelöscht' : 'geändert';
            if (!groups.has(name)) groups.set(name, new Set());
            groups.get(name)!.add(kind);
        }
        const parts = [...groups].map(([name, kinds]) => name + ' ' + (kinds.size === 1 ? [...kinds][0] : 'geändert'));
        return parts.length <= 2 ? parts.join(', ') : `${parts.length} Bereiche geändert (${parts.slice(0, 2).join(', ')} …)`;
    }
    function save() {
        fs.writeFileSync(indexFile + '.tmp', JSON.stringify({ pointer, entries }));
        fs.renameSync(indexFile + '.tmp', indexFile);
    }
    function removeEmptyDirs(rel: string) {
        let dir = path.posix.dirname(rel);
        while (dir.includes('/') && !dirs.includes(dir)) {
            try {
                if (fs.readdirSync(abs(dir)).length) break;
                fs.rmdirSync(abs(dir));
            } catch { break; }
            dir = path.posix.dirname(dir);
        }
    }
    // bring the files on disk to an earlier or later restore point
    function restore(target: Record<string, string>) {
        const current = scan();
        for (const rel of Object.keys(current)) {
            if (!(rel in target)) { fs.rmSync(abs(rel), { force: true }); cache.delete(rel); removeEmptyDirs(rel); }
        }
        for (const [rel, hash] of Object.entries(target)) {
            if (current[rel] === hash) continue;
            fs.mkdirSync(path.dirname(abs(rel)), { recursive: true });
            fs.copyFileSync(path.join(blobs, hash), abs(rel));
            cache.delete(rel);
        }
    }

    /** Record the files on disk as a new restore point if they changed. Returns true if a step was added. */
    function capture(): boolean {
        const files = scan();
        if (entries.length && same(files, entries[pointer].files)) return false;
        const label = entries.length ? describe(entries[pointer].files, files) : 'Ausgangszustand';
        entries = entries.slice(0, pointer + 1);
        entries.push({ time: Date.now(), label, files });
        if (entries.length > limit) entries = entries.slice(entries.length - limit);
        pointer = entries.length - 1;
        save();
        return true;
    }
    function state(): HistoryState {
        return {
            canUndo: pointer > 0, canRedo: pointer < entries.length - 1,
            undo: pointer > 0 ? entries[pointer].label : null,
            redo: pointer < entries.length - 1 ? entries[pointer + 1].label : null,
            steps: entries.length - 1,
        };
    }
    /** Go one step back. Returns the description of the undone step, or null if there is nothing to undo. */
    function undo(): string | null {
        capture(); // a save that has not been recorded yet comes first
        if (pointer === 0) return null;
        const label = entries[pointer].label;
        restore(entries[pointer - 1].files);
        pointer--;
        save();
        return label;
    }
    /** Go one step forward again. Returns the description of the redone step, or null. */
    function redo(): string | null {
        if (capture()) return null; // something new was saved: there is nothing to redo any more
        if (pointer >= entries.length - 1) return null;
        restore(entries[pointer + 1].files);
        pointer++;
        save();
        return entries[pointer].label;
    }

    try {
        const saved = JSON.parse(fs.readFileSync(indexFile, 'utf8'));
        if (Array.isArray(saved.entries) && saved.entries.length) {
            entries = saved.entries;
            pointer = Math.min(Math.max(0, saved.pointer | 0), entries.length - 1);
        }
    } catch { /* no history yet */ }
    capture(); // first start, or changes made while the editor was not running

    return { capture, undo, redo, state };
}
