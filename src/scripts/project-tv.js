// The remote control on the project page. Its link keys are plain links; the other buttons play with the TV:
// power switches it off and on, i hides / shows the on-screen info, M mutes, + / − changes the volume,
// The colour keys (−30 / −5 / +5 / +30) skip in the current video. CH ▲ / ▼ and the number keys switch channels. Channel 1 is the hero, channels 2 and 3 can use project media; numbered
// default clips are set on the Keystatic page "Fernsehsender" (.pf-chan, loaded only when chosen).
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
    var channelNumbers = [1].concat(Object.keys(chans).map(Number).sort(function (a, b) { return a - b; }));
    var channelEpoch = performance.now() / 1000;
    var channelOffsets = {};
    Object.keys(chans).forEach(function (k) { channelOffsets[k] = Math.random(); });
    var state = { off: false, noinfo: false, muted: true, vol: 8, ch: 1 };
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
    function syncChannel(v, n) {
        // the project's own video on a channel (data-own) always plays from the start
        if (chans[n] && chans[n].hasAttribute('data-own')) {
            try { v.currentTime = 0; } catch (e) { /* not seekable yet: it starts at 0 anyway */ }
            return;
        }
        if (!Number.isFinite(v.duration) || v.duration <= 0) return;
        // A channel keeps broadcasting while nobody watches it. Returning to it picks up at its current point.
        var elapsed = performance.now() / 1000 - channelEpoch;
        var position = (channelOffsets[n] * v.duration + elapsed) % v.duration;
        try { v.currentTime = position; } catch (e) { /* The browser may not have a seekable range yet. */ }
    }
    function nextChannel(direction) {
        var i = channelNumbers.indexOf(state.ch);
        if (i !== -1) return channelNumbers[(i + direction + channelNumbers.length) % channelNumbers.length];
        var available = channelNumbers.filter(function (n) { return direction > 0 ? n > state.ch : n < state.ch; });
        return available.length ? available[direction > 0 ? 0 : available.length - 1] : channelNumbers[direction > 0 ? 0 : channelNumbers.length - 1];
    }
    // Browsers put a "pop out" (picture-in-picture) button on a video when the pointer is over it. On the TV the
    // video element itself stays invisible: its frames are drawn onto a canvas in its place (the video keeps
    // playing and gives the sound), so no browser shows the button. The attribute is set as well.
    function onScreen(v) {
        v.disablePictureInPicture = true;
        v.setAttribute('disablepictureinpicture', '');
        var cv = document.createElement('canvas');
        cv.className = v.className + ' pf-canvas';
        cv.setAttribute('aria-hidden', 'true');
        v.after(cv);
        v.classList.add('pf-src');
        var ctx = cv.getContext('2d'), running = false;
        function draw() {
            if (v.videoWidth) {
                if (cv.width !== v.videoWidth) { cv.width = v.videoWidth; cv.height = v.videoHeight; }
                ctx.drawImage(v, 0, 0, cv.width, cv.height);
            }
        }
        function loop() {
            draw();
            if (!v.paused && !v.ended) requestAnimationFrame(loop); else running = false;
        }
        v.addEventListener('play', function () { if (!running) { running = true; requestAnimationFrame(loop); } });
        ['loadeddata', 'seeked'].forEach(function (e) { v.addEventListener(e, draw); });
        if (!v.paused) { running = true; requestAnimationFrame(loop); }
        draw();
    }
    tv.querySelectorAll('.pf-shot video').forEach(onScreen);
    // Do not rely on the autoplay attribute alone: start the hero explicitly, and again once it can play, when the
    // tab becomes visible again or the page comes back from the back/forward cache (browsers pause it then).
    function resumeHero() {
        var hero = tv.querySelector('.pf-shot video');
        if (hero && state.ch === 1 && !state.off && document.visibilityState !== 'hidden' && hero.paused) play(hero);
    }
    var heroVideo = tv.querySelector('.pf-shot video');
    if (heroVideo) {
        heroVideo.muted = true;
        ['loadedmetadata', 'canplay'].forEach(function (e) { heroVideo.addEventListener(e, resumeHero); });
        document.addEventListener('visibilitychange', resumeHero);
        addEventListener('pageshow', resumeHero);
        resumeHero();
    }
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
            if (c.getAttribute('data-kind') === 'image') {
                if (!c.querySelector('img')) {
                    var img = document.createElement('img');
                    img.alt = c.getAttribute('data-alt') || '';
                    img.src = c.getAttribute('data-src');
                    c.insertBefore(img, c.firstChild);
                }
                sound();
                return;
            }
            var v = c.querySelector('video');
            if (!v) {
                v = document.createElement('video');
                v.loop = true; v.playsInline = true; v.preload = 'metadata'; v.muted = true;
                v.src = c.getAttribute('data-src');
                c.insertBefore(v, c.firstChild);
                onScreen(v);
                v.addEventListener('loadedmetadata', function () {
                    if (state.ch !== n || state.off) return;
                    syncChannel(v, n);
                    play(v);
                });
            }
            if (v.readyState >= 1) { syncChannel(v, n); play(v); }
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
            if (state.off) { if (v) v.pause(); }
            else tune(state.ch);
        },
        info: function () {
            state.noinfo = !state.noinfo;
            tv.classList.toggle('noinfo', state.noinfo);
        },
        mute: function () {
            state.muted = !state.muted;
            sound();
            show(state.muted ? (de ? 'Ton aus' : 'Sound off') : (de ? 'Ton an' : 'Sound on'));
        },
        up: function () { state.vol = Math.min(10, state.vol + 1); state.muted = false; sound(); show((de ? 'Lautstärke' : 'Volume') + bars()); },
        down: function () { state.vol = Math.max(0, state.vol - 1); sound(); show((de ? 'Lautstärke' : 'Volume') + bars()); },
        // CH ▲ / ▼ go round the assigned channels, including gaps between their numbers.
        chup: function () { zap(nextChannel(1)); },
        chdown: function () { zap(nextChannel(-1)); },
        ch: function (b) { zap(+b.getAttribute('data-ch') || 10); },
        // the colour keys −30 / −5 / +5 / +30: jump in the video on the screen (the hero or a channel's video)
        seek: function (b) {
            var s = +b.getAttribute('data-seek'), v = current();
            if (!v || !Number.isFinite(v.duration)) { show(de ? 'Kein Video' : 'No video'); return; }
            v.currentTime = Math.max(0, Math.min(v.duration - 0.05, v.currentTime + s));
            show((s < 0 ? '−' : '+') + Math.abs(s) + ' s');
        },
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
