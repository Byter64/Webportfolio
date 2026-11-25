// Project page first-screen comparison (temporary): a bar at the bottom switches the layout (?pl=0..3)
// and the theme (?pt=0..2). The choice is kept in the URL and in localStorage, so it stays the same
// while you go from project to project.
export function initProjectExperiments() {
    var main = document.querySelector('main.project[data-pl]');
    if (!main) return;
    var KEY = 'ys-project-variant';
    var layouts = [['0', 'Bisher'], ['1', 'Packung'], ['2', 'Titelbild'], ['3', 'Magazin']];
    var themes = [['0', 'Neutral'], ['1', 'Modulfarben'], ['2', 'Gerät']];
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { }
    var q = new URLSearchParams(location.search);
    var state = {
        pl: /^[0-3]$/.test(q.get('pl') || '') ? q.get('pl') : (/^[0-3]$/.test(saved.pl || '') ? saved.pl : main.dataset.pl),
        pt: /^[0-2]$/.test(q.get('pt') || '') ? q.get('pt') : (/^[0-2]$/.test(saved.pt || '') ? saved.pt : main.dataset.pt),
    };
    var bar = document.createElement('div');
    bar.className = 'pf-switch';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Project page variants (temporary)');
    function group(label, key, items) {
        return '<div><span class="px">' + label + '</span>' + items.map(function (it) {
            return '<button type="button" data-k="' + key + '" data-v="' + it[0] + '">' + it[0] + ' · ' + it[1] + '</button>';
        }).join('') + '</div>';
    }
    bar.innerHTML = group('Layout', 'pl', layouts) + group('Theme', 'pt', themes);
    document.body.appendChild(bar);
    function apply() {
        main.dataset.pl = state.pl;
        main.dataset.pt = state.pt;
        bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(state[b.dataset.k] === b.dataset.v)); });
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { }
        var u = new URL(location.href);
        u.searchParams.set('pl', state.pl);
        u.searchParams.set('pt', state.pt);
        history.replaceState(null, '', u);
    }
    bar.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        state[b.dataset.k] = b.dataset.v;
        apply();
    });
    apply();
}
