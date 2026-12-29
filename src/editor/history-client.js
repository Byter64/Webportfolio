// Undo/redo for the local editor (Keystatic) – browser side. Injected into the editor pages only.
// Ctrl+Z steps back to the previous saved state, Ctrl+Y (or Ctrl+Shift+Z) forward again; the server keeps the
// history of every saved change (src/editor/history.ts). Inside a text field the keys keep their usual meaning
// (undo typing). While the open form has unsaved changes the history is not touched, so nothing gets mixed up.
// A small bar at the bottom right shows what would be undone / redone and offers the same as buttons.
if (location.pathname.startsWith('/keystatic')) {
    const API = '/api/editor-history';
    const NOTE = 'editor-history-note';
    let busy = false, state = null;

    const bar = document.createElement('div');
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Änderungsverlauf');
    bar.style.cssText = 'display:flex;align-items:center;gap:6px;max-width:100%;box-sizing:border-box;padding:6px 8px;'
        + 'background:#0B1120;color:#F4F7FB;border:1px solid #174857;border-radius:8px;font:13px/1.3 system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.35)';
    const button = (text, title) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.title = title;
        b.style.cssText = 'padding:5px 9px;border:1px solid #174857;border-radius:6px;background:#174857;color:#F4F7FB;font:inherit;cursor:pointer';
        return b;
    };
    const undoBtn = button('↶ Rückgängig', 'Strg+Z');
    const redoBtn = button('↷ Wiederholen', 'Strg+Y');
    const info = document.createElement('span');
    info.style.cssText = 'padding:0 4px;color:#76D5EB;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    bar.append(undoBtn, redoBtn, info);
    const toast = document.createElement('div');
    toast.setAttribute('role', 'status');
    toast.style.cssText = 'max-width:min(520px,100%);box-sizing:border-box;padding:8px 12px;background:#FFD500;color:#0B1120;'
        + 'border-radius:8px;font:600 13px/1.35 system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.35);display:none';
    // the note stands above the bar, both at the bottom right. Keystatic shows its own messages in the same corner:
    // they move up by the height of this box, so nothing covers anything
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:2147483000;display:flex;flex-direction:column;align-items:flex-end;gap:6px;max-width:calc(100vw - 24px)';
    box.append(toast, bar);
    const lift = document.createElement('style');
    lift.textContent = '[data-direction][data-placement][data-position="bottom"]{bottom:var(--pf-history,54px)!important;transition:bottom .15s}';
    new ResizeObserver(() => document.documentElement.style.setProperty('--pf-history', box.offsetHeight + 12 + 'px')).observe(box);
    let toastTimer;
    function say(text) {
        toast.textContent = text;
        toast.style.display = 'block';
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { toast.style.display = 'none'; }, 4500);
    }
    function render() {
        if (!state) return;
        undoBtn.disabled = !state.canUndo || busy;
        redoBtn.disabled = !state.canRedo || busy;
        [undoBtn, redoBtn].forEach(b => { b.style.opacity = b.disabled ? '.45' : '1'; b.style.cursor = b.disabled ? 'default' : 'pointer'; });
        undoBtn.title = state.undo ? `Strg+Z: ${state.undo} rückgängig machen` : 'Strg+Z: nichts rückgängig zu machen';
        redoBtn.title = state.redo ? `Strg+Y: ${state.redo} wiederholen` : 'Strg+Y: nichts zu wiederholen';
        info.textContent = state.undo ? `Zuletzt: ${state.undo}` : 'Noch keine gespeicherten Änderungen';
    }
    async function refresh() {
        try { state = await (await fetch(API, { cache: 'no-store' })).json(); render(); } catch { /* editor server restarting */ }
    }
    // Keystatic marks a form with unsaved changes with an "Unsaved" badge in its header
    const unsaved = () => [...document.querySelectorAll('span,div')].some(e => e.childElementCount === 0 && e.textContent.trim() === 'Unsaved');
    async function step(kind) {
        if (busy) return;
        if (unsaved()) {
            say('Dieses Formular hat ungespeicherte Änderungen. Bitte erst speichern oder über „Reset changes“ verwerfen, dann geht Rückgängig/Wiederholen.');
            return;
        }
        busy = true; render();
        try {
            const res = await fetch(API + '/' + kind, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
            const out = await res.json();
            if (out.done) {
                sessionStorage.setItem(NOTE, (kind === 'undo' ? 'Rückgängig gemacht: ' : 'Wiederholt: ') + out.done);
                location.reload(); // show the restored files
                return;
            }
            state = out.state || state;
            say(kind === 'undo' ? 'Es gibt nichts mehr rückgängig zu machen.' : 'Es gibt nichts zu wiederholen.');
        } catch {
            say('Der Verlauf ist gerade nicht erreichbar. Läuft der Editor noch?');
        }
        busy = false; render();
    }
    undoBtn.addEventListener('click', () => step('undo'));
    redoBtn.addEventListener('click', () => step('redo'));
    const editable = el => !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || !!el.closest?.('[contenteditable="true"],.ProseMirror'));
    addEventListener('keydown', e => {
        if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
        const key = e.key.toLowerCase();
        const kind = key === 'z' && !e.shiftKey ? 'undo' : (key === 'y' || (key === 'z' && e.shiftKey)) ? 'redo' : null;
        if (!kind || editable(e.target)) return; // in a text field: the browser's own undo for the typing
        e.preventDefault();
        step(kind);
    }, true);

    const start = () => {
        document.head.append(lift);
        document.body.append(box);
        const note = sessionStorage.getItem(NOTE);
        if (note) { sessionStorage.removeItem(NOTE); say(note); }
        refresh();
        setInterval(refresh, 2500); // picks up new saves
    };
    if (document.body) start(); else addEventListener('DOMContentLoaded', start);
}
