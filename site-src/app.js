// Light gamification: explored cartridges, XP, achievements, konami easter egg.
// State lives only in localStorage (never sent anywhere). Page works fully without it.
(function () {
  'use strict';
  var KEY = 'ys-progress-v1';
  var PROJECTS = ['wuehans', 'tony-blob', 'crocodile-invasion', 'mitzi', 'hungry-ant', 'phoebus', 'cityplan'];
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var achData = [];
  try { achData = JSON.parse(document.getElementById('ach-data').textContent); } catch (e) {}

  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.explored && s.ach) return s; } catch (e) {}
    return { explored: [], ach: [] };
  }
  var state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }

  function render() {
    var n = state.explored.length;
    $$('[data-xp-count]').forEach(function (e) { e.textContent = n + '/' + PROJECTS.length; });
    $$('[data-xp-pts]').forEach(function (e) { e.textContent = n * 100 + state.ach.length * 50; });
    $$('[data-xp-fill]').forEach(function (e) { e.style.width = (n / PROJECTS.length * 100) + '%'; });
    $$('[data-cart]').forEach(function (e) { e.classList.toggle('explored', state.explored.indexOf(e.getAttribute('data-cart')) >= 0); });
    $$('[data-ach]').forEach(function (e) { e.classList.toggle('unlocked', state.ach.indexOf(e.getAttribute('data-ach')) >= 0); });
  }

  var toastTimer, queue = [], showing = false;
  function toast(a) { queue.push(a); if (!showing) next(); }
  function next() {
    var a = queue.shift(), el = $('[data-toast]');
    if (!a || !el) { showing = false; return; }
    showing = true;
    $('[data-toast-ico]').textContent = a.ico;
    $('[data-toast-title]').textContent = a.t;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); setTimeout(next, 400); }, 2600);
  }
  function unlock(id) {
    if (state.ach.indexOf(id) >= 0) return;
    state.ach.push(id); save(); render();
    for (var i = 0; i < achData.length; i++) if (achData[i].id === id) toast(achData[i]);
  }
  function explore(id) {
    if (PROJECTS.indexOf(id) < 0) return;
    if (state.explored.indexOf(id) < 0) { state.explored.push(id); save(); }
    unlock('boot');
    if (id === 'wuehans') unlock('hw');
    if (id === 'tony-blob') unlock('bounce');
    if (state.explored.length === PROJECTS.length) unlock('all');
    render();
  }

  // project page visit
  var page = document.body.getAttribute('data-project');
  if (page) setTimeout(function () { explore(page); }, 600);

  // stats inspected
  $$('[data-stat]').forEach(function (s) {
    s.addEventListener('mouseenter', function () { unlock('stats'); });
    s.addEventListener('focus', function () { unlock('stats'); });
  });

  // music section seen
  var music = $('[data-music]');
  if (music && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { unlock('music'); io.disconnect(); } }); }, { threshold: 0.5 });
    io.observe(music);
  }
  $$('[data-cart="music"]').forEach(function (e) { e.addEventListener('click', function () { unlock('music'); }); });

  // insert a cartridge into a console slot before opening its project page
  var fx = null;
  function clearFx() { if (fx) { fx.overlay.remove(); fx.clone.remove(); fx = null; } }
  $$('.cart[href*="projects/"]').forEach(function (c) {
    c.addEventListener('click', function (e) {
      if (reduced || fx || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !c.animate) return;
      e.preventDefault();
      var href = c.href, r = c.getBoundingClientRect();
      var overlay = document.createElement('div');
      overlay.className = 'slot-fx';
      overlay.innerHTML = '<div class="port"></div>';
      document.body.appendChild(overlay);
      var clone = c.cloneNode(true);
      clone.removeAttribute('href');
      clone.setAttribute('aria-hidden', 'true');
      clone.style.cssText += ';position:fixed;margin:0;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height +
        'px;z-index:61;transform-origin:0 0;transition:none;pointer-events:none';
      document.body.appendChild(clone);
      c.style.visibility = 'hidden';
      fx = { overlay: overlay, clone: clone, src: c };
      overlay.getBoundingClientRect();
      overlay.classList.add('on');
      // target: centred above the port opening, scaled to the opening width
      var vw = innerWidth, vh = innerHeight;
      var portW = Math.min(380, vw * 0.74), portTop = vh - vh * 0.14 - 70;
      var openY = portTop + 20, s = Math.min(1, (portW * 0.78) / r.width), h = r.height * s;
      var tx = vw / 2 - (r.width * s) / 2 - r.left, ty = openY - h - r.top, d = h * 0.85;
      var anim = clone.animate([
        { transform: 'translate(0,0) scale(1)', clipPath: 'inset(0 0 0 0)' },
        { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')', clipPath: 'inset(0 0 0 0)', offset: 0.55 },
        { transform: 'translate(' + tx + 'px,' + (ty + d) + 'px) scale(' + s + ')', clipPath: 'inset(0 0 85% 0)' }
      ], { duration: 700, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
      var mine = fx, go = function () { if (fx === mine && !mine.gone) { mine.gone = true; location.href = href; } };
      anim.onfinish = function () {
        overlay.classList.add('in', 'boot');
        setTimeout(go, 220);
      };
      setTimeout(go, 2000); // safety net if the animation never finishes
    });
  });
  addEventListener('pageshow', function () { if (fx) { fx.src.style.visibility = ''; clearFx(); } });

  // copy e-mail
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var txt = b.getAttribute('data-copy'), label = b.textContent;
      function done() { b.textContent = b.getAttribute('data-copied'); setTimeout(function () { b.textContent = label; }, 1600); }
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () {}); else done();
    });
  });

  // reset
  $$('[data-reset]').forEach(function (b) {
    b.addEventListener('click', function () { state = { explored: [], ach: [] }; save(); render(); });
  });

  // easter egg: a rubber blob bounces across the screen (Tony Blob's bounce mode)
  function egg() {
    unlock('egg');
    var cv = $('[data-egg]');
    if (!cv || reduced || cv.running) return;
    cv.running = true;
    var ctx = cv.getContext('2d'), dpr = window.devicePixelRatio || 1, W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var x = -40, y = H * 0.3, vx = Math.max(4, W / 220), vy = -4, r = 28, sq = 0, start = performance.now(), floor = H - 30;
    var gold = getComputedStyle(document.documentElement).getPropertyValue('--gold').trim() || '#FFB627';
    (function f(now) {
      ctx.clearRect(0, 0, W, H);
      vy += 0.55; x += vx; y += vy;
      if (y + r > floor) { y = floor - r; vy = -Math.max(9, Math.abs(vy) * 0.88); sq = 1; }
      sq *= 0.85;
      var sx = 1 + sq * 0.35, sy = 1 - sq * 0.3;
      ctx.save(); ctx.translate(x, y + r * (1 - sy)); ctx.scale(sx, sy);
      ctx.fillStyle = '#5BBF2A'; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.88, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = gold; ctx.beginPath(); ctx.ellipse(-6, -8, 9, 6, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#10180a'; ctx.beginPath(); ctx.ellipse(-8, -2, 3.5, 5, 0, 0, 7); ctx.ellipse(8, -2, 3.5, 5, 0, 0, 7); ctx.fill();
      ctx.restore();
      if (x < W + 60 && now - start < 9000) requestAnimationFrame(f); else { ctx.clearRect(0, 0, W, H); cv.running = false; }
    })(start);
  }
  var code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'], pos = 0;
  addEventListener('keydown', function (e) {
    var k = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = k === code[pos] ? pos + 1 : (k === code[0] ? 1 : 0);
    if (pos === code.length) { pos = 0; egg(); }
  });

  render();
})();
