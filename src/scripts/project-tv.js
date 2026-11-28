// The remote control on the project page. Its keys are plain links (project links, and CH ▲/▼ to the
// next / previous project) and work without JavaScript; the other buttons play with the TV:
// power switches it off and on, i hides / shows the on-screen info, M mutes, + / − changes the volume.
// A hero video starts muted (needed for autoplay); M and the volume buttons control its sound.
export function initProjectTV() {
    var tv = document.querySelector('.pf-tv');
    if (!tv) return;
    var de = document.body.getAttribute('data-lang') === 'de';
    var msg = tv.querySelector('.pf-msg');
    var video = tv.querySelector('video');
    var state = { off: false, noinfo: false, muted: true, vol: 6 };
    var timer;
    function show(html) {
        if (!msg) return;
        msg.innerHTML = html;
        msg.classList.add('show');
        clearTimeout(timer);
        timer = setTimeout(function () { msg.classList.remove('show'); }, 1600);
    }
    function bars() {
        var b = '';
        for (var i = 1; i <= 10; i++) b += '<i' + (i > state.vol ? ' class="off"' : '') + '></i>';
        return '<span class="vol" aria-hidden="true">' + b + '</span>';
    }
    function sound() {
        if (!video) return;
        video.muted = state.muted || state.vol === 0;
        video.volume = state.vol / 10;
    }
    var actions = {
        power: function () {
            state.off = !state.off;
            tv.classList.toggle('off', state.off);
            if (video) { if (state.off) video.pause(); else video.play().catch(function () { }); }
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
        up: function () {
            state.vol = Math.min(10, state.vol + 1);
            sound();
            show((de ? 'Lautstärke' : 'Volume') + bars());
        },
        down: function () {
            state.vol = Math.max(0, state.vol - 1);
            sound();
            show((de ? 'Lautstärke' : 'Volume') + bars());
        },
    };
    document.querySelectorAll('.pf-remote [data-rc]').forEach(function (b) {
        b.addEventListener('click', function () {
            var k = b.getAttribute('data-rc');
            // a switched-off TV only reacts to the power button
            if (state.off && k !== 'power') return;
            actions[k]();
        });
    });
}
