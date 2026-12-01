// Project page: a short TV "zipp" when the remote changes the channel – the picture snaps open from a bright line,
// with a short electric sound. project-tv.js does the switching and
// shows a little snow (.pf-screen.zap) only when the channel really changes; this module joins in right after it.
// The sound is made in the browser (Web Audio), stays quiet after the TV was muted with the mute key, and is
// skipped together with the animation for reduced motion.
let audio = null;

function zipSound() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio = audio || new AC();
    if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime, out = audio.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.16, t + 0.008);
    out.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    out.connect(audio.destination);
    // a quick falling tone ...
    const osc = audio.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(2400, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.11);
    const tone = audio.createGain();
    tone.gain.value = 0.5;
    osc.connect(tone).connect(out);
    osc.start(t);
    osc.stop(t + 0.14);
    // ... over a short burst of static
    const len = Math.floor(audio.sampleRate * 0.12), buf = audio.createBuffer(1, len, audio.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const noise = audio.createBufferSource(), band = audio.createBiquadFilter();
    noise.buffer = buf;
    band.type = 'bandpass';
    band.frequency.value = 3200;
    band.Q.value = 0.8;
    noise.connect(band).connect(out);
    noise.start(t);
}

export function initTvZip() {
    const screen = document.querySelector('.pf-screen');
    if (!screen) return;
    const zip = document.createElement('div');
    zip.className = 'pf-zip';
    zip.setAttribute('aria-hidden', 'true');
    screen.appendChild(zip);
    // the TV's sound, followed like project-tv.js does it (videos start muted, the mute key toggles, + switches the
    // sound on). The zipp only stays quiet once the mute key was used: the videos start muted just so they may play
    // by themselves.
    let touched = false, muted = true;
    const tvOff = () => !!document.querySelector('.pf-tv.off'); // a switched-off TV ignores these keys
    document.querySelectorAll('.pf-remote [data-rc="mute"]').forEach(b => b.addEventListener('click', () => { if (tvOff()) return; touched = true; muted = !muted; }));
    document.querySelectorAll('.pf-remote [data-rc="up"]').forEach(b => b.addEventListener('click', () => { if (tvOff()) return; touched = true; muted = false; }));
    document.querySelectorAll('.pf-remote [data-rc="chup"],.pf-remote [data-rc="chdown"],.pf-remote [data-rc="ch"]').forEach(b => {
        b.addEventListener('click', () => {
            if (!screen.classList.contains('zap')) return; // same channel, TV off or reduced motion: no switch to show
            zip.classList.remove('go');
            void zip.offsetWidth; // restart the animation
            zip.classList.add('go');
            if (!touched || !muted) zipSound();
        });
    });
}
