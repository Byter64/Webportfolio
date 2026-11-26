// Project page first-screen comparison (temporary): a bar at the bottom switches the layout (?pl=0|2|4|5|6).
// The choice is kept in the URL and in localStorage, so it stays the same while you go from project to project.
export function initProjectExperiments() {
    var main = document.querySelector('main.project[data-pl]');
    if (!main) return;
    var KEY = 'ys-project-variant';
    var layouts = [['0', 'Bisher'], ['2', 'Titelbild'], ['4', 'Röhre'], ['5', 'Flachbild'], ['6', 'Röhre in der Mitte']];
    var valid = function (v) { return layouts.some(function (l) { return l[0] === v; }); };
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { }
    var q = new URLSearchParams(location.search);
    var pl = valid(q.get('pl')) ? q.get('pl') : (valid(saved.pl) ? saved.pl : main.dataset.pl);
    var bar = document.createElement('div');
    bar.className = 'pf-switch';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Project page variants (temporary)');
    bar.innerHTML = '<div><span class="px">Layout</span>' + layouts.map(function (l) {
        return '<button type="button" data-v="' + l[0] + '">' + l[0] + ' · ' + l[1] + '</button>';
    }).join('') + '</div>';
    document.body.appendChild(bar);
    function apply() {
        main.dataset.pl = pl;
        bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === pl)); });
        try { localStorage.setItem(KEY, JSON.stringify({ pl: pl })); } catch (e) { }
        var u = new URL(location.href);
        u.searchParams.delete('pt');
        u.searchParams.set('pl', pl);
        history.replaceState(null, '', u);
    }
    bar.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        pl = b.dataset.v;
        apply();
    });
    apply();
}
