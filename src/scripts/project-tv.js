// The remote control on the project page. Its link keys are plain links; the other buttons play with the TV:
// power switches it off and on, i hides / shows the on-screen info, M mutes, + / − changes the volume,
// CH ▲ / ▼ and the number keys switch channels. Channel 1 is the project, the next ones are the TV clips set on
// the Keystatic page "Fernsehsender" (.pf-chan, loaded only when chosen); every other number shows snow and "no signal".
// Videos start muted (needed for autoplay); M and the volume buttons control the sound of the current one.
export function initProjectTV() {
    var tv = document.querySelector('.pf-tv');
    if (!tv) return;
    var de = document.body.getAttribute('data-lang') === 'de';
    var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var screen = tv.querySelector('.pf-screen');
    var msg = tv.querySelector('.pf-msg');
    var nosig = tv.querySelector('.pf-nosig');
    var chans = {};
    tv.querySelectorAll('.pf-chan').forEach(function (c) { chans[c.getAttribute('data-ch')] = c; });
    var total = 1 + Object.keys(chans).length;
    var state = { off: false, noinfo: false, muted: true, vol: 6, ch: 1 };
    var timer, zapTimer;
    function show(html) {
        if (!msg) return;
        msg.innerHTML = html;
        msg.classList.add('show');
        clearTimeout(timer);
        timer = setTimeout(function () { msg.classList.remove('show'); }, 1800);
    }
    function bars() {
        var b = '';
        for (var i = 1; i <= 10; i++) b += '<i' + (i > state.vol ? ' class="off"' : '') + '></i>';
        return '<span class="vol" aria-hidden="true">' + b + '</span>';
    }
    // the video that is on the screen right now (the project's hero video or a channel clip), if any
    function current() {
        var holder = state.ch === 1 ? tv.querySelector('.pf-shot') : chans[state.ch];
        return holder ? holder.querySelector('video') : null;
    }
    function sound() {
        var v = current();
        if (!v) return;
        v.muted = state.muted || state.vol === 0;
        v.volume = state.vol / 10;
    }
    function play(v) { if (v) v.play().catch(function () { }); }
    function tune(n) {
        var hero = tv.querySelector('.pf-shot video');
        Object.keys(chans).forEach(function (k) {
            var c = chans[k], v = c.querySelector('video');
            c.hidden = String(n) !== k;
            if (v && c.hidden) v.pause();
        });
        nosig.hidden = n === 1 || !!chans[n];
        tv.classList.toggle('chan', n !== 1);
        if (hero) { if (n === 1) play(hero); else hero.pause(); }
        var c = chans[n];
        if (c) {
            var v = c.querySelector('video');
            if (!v) {
                v = document.createElement('video');
                v.src = c.getAttribute('data-src');
                v.loop = true; v.playsInline = true; v.preload = 'auto';
                c.insertBefore(v, c.firstChild);
            }
            v.currentTime = 0;
            play(v);
        }
        sound();
    }
    function zap(n) {
        if (n === state.ch) { show('CH ' + n); return; }
        state.ch = n;
        show('CH ' + n);
        // a short, soft snow between two channels
        if (!reduced) {
            screen.classList.add('zap');
            clearTimeout(zapTimer);
            zapTimer = setTimeout(function () { screen.classList.remove('zap'); }, 380);
        }
        tune(n);
    }
    var actions = {
        power: function () {
            state.off = !state.off;
            tv.classList.toggle('off', state.off);
            var v = current();
            if (v) { if (state.off) v.pause(); else play(v); }
        },
        info: function () {
            state.noinfo = !state.noinfo;
            tv.classList.toggle('noinfo', state.noinfo);
        },
        mute: function () {
            state.muted = !state.muted;
            sound();
            show(state.muted ? (de ? 'Ton aus' : 'Muted') : (de ? 'Ton an' : 'Sound on'));
        },
        up: function () { state.vol = Math.min(10, state.vol + 1); state.muted = false; sound(); show((de ? 'Lautstärke' : 'Volume') + bars()); },
        down: function () { state.vol = Math.max(0, state.vol - 1); sound(); show((de ? 'Lautstärke' : 'Volume') + bars()); },
        // CH ▲ / ▼ go round the real channels: the project and the clips set in Keystatic
        chup: function () { zap(state.ch >= total ? 1 : state.ch + 1); },
        chdown: function () { zap(state.ch <= 1 || state.ch > total ? total : state.ch - 1); },
        ch: function (b) { zap(+b.getAttribute('data-ch') || 10); },
    };
    document.querySelectorAll('.pf-remote [data-rc]').forEach(function (b) {
        b.addEventListener('click', function () {
            var k = b.getAttribute('data-rc');
            // a switched-off TV only reacts to the power button
            if (state.off && k !== 'power') return;
            actions[k](b);
        });
    });
}
