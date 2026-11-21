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

  // shelf layout comparison (temporary): buttons plus ?layout=0|1|3 in the URL
  function setLayout(v) {
    $$('[data-layout]').forEach(function (e) { e.hidden = e.getAttribute('data-layout') !== v; });
    $$('[data-layout-set]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-layout-set') === v)); });
  }
  var layoutParam = new URLSearchParams(location.search).get('layout');
  if (/^[013]$/.test(layoutParam || '')) setLayout(layoutParam);
  $$('[data-layout-set]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-layout-set');
      setLayout(v);
      var u = new URL(location.href); u.searchParams.set('layout', v);
      history.replaceState(null, '', u);
    });
  });

  // steps (layout 1): hovering a fixed hit area highlights its module, clicking it opens the module
  $$('.st-hit').forEach(function (h) {
    var it = h.closest('.st-steps').querySelector('.st-it[data-k="' + h.getAttribute('data-k') + '"]');
    var cart = it && $('.cart', it);
    if (!cart) return;
    h.addEventListener('mouseenter', function () { if (!fx) it.classList.add('hl'); });
    h.addEventListener('mouseleave', function () { it.classList.remove('hl'); });
    h.addEventListener('click', function (e) {
      cart.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: e.button,
        ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey, altKey: e.altKey }));
    });
  });

  // tower (layout 3): .out slides a module out, .turned turns it to its front once it is out.
  // On leave a turned module turns back before it slides in; one that is still sliding goes back at once.
  // pauses between the steps; the steps overlap a little (slide .28s, turn .36s in style.css):
  // turn starts once the module is mostly out, sliding back starts once it has turned past halfway
  var SLIDE_MS = 140, TURN_MS = 190;
  // a module on the stage (and the info card) waits this long after the pointer leaves,
  // so the pointer can travel from the slot to the stage
  var GRACE_MS = 220;
  // only one module may be on the stage: entering one sends any other straight back (no grace, no turn-back pause)
  var towerItems = [];
  $$('.tw-it').forEach(function (it) {
    var timer = null, inside = false, goneTimer = null, infoTimer = null;
    function dismiss() {
      if (fx) return;
      clearTimeout(infoTimer);
      it.classList.remove('info'); // another module was picked: its card replaces this one at once
      if (!it.classList.contains('out')) return;
      inside = false;
      clearTimeout(timer);
      it.classList.add('gone'); // front side vanishes at once, the top edge shows again while it flies back
      it.classList.remove('turned', 'out');
      clearTimeout(goneTimer);
      goneTimer = setTimeout(function () { it.classList.remove('gone'); }, 400);
    }
    towerItems.push({ el: it, dismiss: dismiss });
    function enter() {
      if (fx) return;
      if (inside) return;
      inside = true;
      clearTimeout(timer);
      clearTimeout(goneTimer);
      clearTimeout(infoTimer);
      it.classList.remove('gone');
      towerItems.forEach(function (o) { if (o.el !== it) o.dismiss(); });
      if (it.classList.contains('turned')) return; // came back within the grace time
      // every module flies to the same stage beside the tower
      var stage = it.closest('.tower') && $('.tw-stage', it.closest('.tower'));
      if (stage) {
        var s = $('.tw-slot', it).getBoundingClientRect(), st = stage.getBoundingClientRect();
        it.style.setProperty('--fy', Math.round(st.top - (s.top + s.height / 2)) + 'px');
      }
      it.classList.add('out', 'info'); // the info card shows right away, the module follows with its animation
      if (!it.classList.contains('turned')) timer = setTimeout(function () { it.classList.add('turned'); }, SLIDE_MS);
    }
    function leave() {
      if (fx) return;
      if (!inside) return;
      inside = false;
      clearTimeout(timer);
      clearTimeout(infoTimer);
      infoTimer = setTimeout(function () { it.classList.remove('info'); }, GRACE_MS);
      if (it.classList.contains('turned')) {
        timer = setTimeout(function () {
          it.classList.remove('turned');
          timer = setTimeout(function () { it.classList.remove('out'); }, TURN_MS);
        }, GRACE_MS);
      } else {
        it.classList.remove('out'); // not turned yet: straight back, no waiting
      }
    }
    it.addEventListener('mouseenter', enter);
    it.addEventListener('mouseleave', function () { if (!it.contains(document.activeElement)) leave(); });
    it.addEventListener('focusin', enter);
    it.addEventListener('focusout', function (e) { if (!it.contains(e.relatedTarget) && !it.matches(':hover')) leave(); });
    // clicking anywhere on this module's place (top edge, empty slot, the module while it is still flying,
    // or its info card) opens it like clicking the module itself, with the insert animation;
    // no need to move the pointer over to the stage. Clicks on the module itself are handled by the module.
    var front = $('.tw-back .cart', it);
    function openFront(e) {
      if (fx) { e.preventDefault(); return; }
      if (!front || e.target.closest('.cart')) return;
      e.preventDefault();
      if (e.ctrlKey || e.metaKey || e.shiftKey) { window.open(front.href, '_blank', 'noopener'); return; } // new tab, no animation
      front.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
    }
    it.addEventListener('click', openFront);
  });

  // insert a cartridge into its console before opening its project page
  var fx = null;
  // clip for the module sliding into a slot. The black outline and the hard shadow of a module lie outside
  // its box, so the clip reaches 10px past it; only the bottom edge is cut, and only once the module
  // touches the slot (from then on the part below the slot line disappears inside the console).
  var OUT = 'inset(-10px -10px -10px -10px)', TOUCH = 'inset(-10px -10px 0px -10px)';
  function sunk(depth) { return 'inset(-10px -10px ' + (depth * 100) + '% -10px)'; }
  // the hard shadow under a module slides in under it and fades out as the module lifts off, so it does
  // not go into the console with the module. Only the last drop-shadow (the cast) changes; the outline stays.
  // the console bumps down when the module is in (CSS "thunk": down by `push` px and squashed to 97 % around
  // its centre, peak at 35 %). The module rides along by the same amount its slot line moves, so it does not
  // hang in the air. Added on top of the module's own end position; `k` is the module's scale.
  function rideAlong(clone, con, mouth, push, k) {
    var cr = con.getBoundingClientRect(), mt = mouth.getBoundingClientRect().top;
    var dy = (push + (cr.top + cr.height / 2 - mt) * 0.03) / k, E = 'cubic-bezier(.3,1.6,.5,1)';
    clone.animate([{ transform: 'translateY(0)', easing: E }, { transform: 'translateY(' + dy + 'px)', offset: 0.35, easing: E },
      { transform: 'translateY(0)' }], { duration: 280, composite: 'add' });
  }
  function dropCast(clone) {
    var sh = clone.querySelector('.shell');
    if (!sh || !sh.animate) return;
    var f = getComputedStyle(sh).filter, i = f.lastIndexOf('drop-shadow(');
    if (i < 0) return;
    sh.animate([{ filter: f }, { filter: f.slice(0, i) + 'drop-shadow(rgba(0, 0, 0, 0) 0px 0px 0px)' }],
      { duration: 380, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' });
  }
  // while a module is being inserted the page is locked: no other link opens. A second click
  // anywhere in the window (or Enter / space) skips the rest of the animation and opens the project.
  ['click', 'auxclick', 'keydown'].forEach(function (t) {
    document.addEventListener(t, function (e) {
      if (!fx || (t === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault(); e.stopPropagation();
      if (t !== 'auxclick' && fx.go) fx.go();
    }, true);
  });
  function clearFx() { if (fx) { fx.layers.forEach(function (l) { l.remove(); }); fx.clone.remove(); fx = null; } }

  // each cartridge type (data-tier) goes into its own console; every cart slides down into its slot.
  // fit: cart width / slot width; depth: how much of the cart disappears inside;
  // boot: ms the console shows its boot screen;
  // front: console parts drawn in front of the cart (a second layer above it), so the cart passes behind them;
  // above: the cart waits above the whole console instead of just above the slot
  var CONSOLES = {
    n64: { fit: 0.9, depth: 0.55, boot: 380,
      html: '<div class="con con-n64"><div class="deck"></div><div class="body"></div><div class="mouth"></div>' +
        '<div class="pwr"><i></i></div><div class="led"></div><div class="rst"></div>' +
        '<div class="ports"><span></span><span></span><span></span><span></span></div></div>' },
    gba: { fit: 0.96, depth: 0.6, boot: 700,
      html: '<div class="con con-gba"><div class="sh l"></div><div class="sh r"></div><div class="body"></div><div class="mouth"></div>' +
        '<div class="pled"></div><div class="bez"><div class="scr"><span class="logo-ys">YS</span></div></div>' +
        '<div class="pad"></div><div class="ab"></div></div>' },
    // the card slot sits in the top edge of the lower half, behind the hinge:
    // the card comes down behind the open lid and disappears into it
    ds: { fit: 0.96, depth: 1, boot: 750, above: true,
      html: '<div class="con con-ds"><div class="base"><div class="scr"><span class="tap">&#9654; TAP</span></div><div class="pad"></div><div class="ab"></div></div>' +
        '<div class="mouth"></div></div>',
      front: '<div class="con con-ds"><div class="lid"><div class="scr"><span class="logo-ys">YS</span></div></div><div class="hinge"></div></div>' }
  };

  // tower layout: the consoles stand in the room; slide the module into the one on the desk instead
  // of opening the overlay. Returns false when that console is not shown (other layouts, phones).
  // boot: how long the start-up screen runs before the page changes
  var ROOM = { n64: { fit: 0.98, depth: 0.27, boot: 1350, front: true }, gba: { fit: 0.97, depth: 0.6, boot: 1050 }, ds: { fit: 0.92, depth: 1, boot: 1100 } };
  function insertRoom(c, tier) {
    var con = $('.lay-3:not([hidden]) [data-room-con="' + tier + '"]');
    if (!con || !con.offsetParent || !c.closest('.lay-3')) return false;
    // start from the module's real size, centred where it is seen. Its on-screen box can be squashed while it is
    // still turning on the stage, so only its centre and its width (for the start scale) are taken from it.
    var cfg = ROOM[tier], href = c.href, vis = c.getBoundingClientRect(), m = $('.mouth', con).getBoundingClientRect();
    var W = c.offsetWidth, H = c.offsetHeight, k0 = Math.min(1, Math.max(0.3, vis.width / W));
    var r = { left: vis.left + vis.width / 2 - W / 2, top: vis.top + vis.height / 2 - H / 2, width: W, height: H };
    var clone = c.cloneNode(true);
    // the flying module does not carry the "already opened" tick
    clone.querySelectorAll(".done").forEach(function (e) { e.remove(); });
    clone.removeAttribute('href');
    clone.setAttribute('aria-hidden', 'true');
    var cs = getComputedStyle(c);
    ['--shell', '--cart-cast'].forEach(function (v) { clone.style.setProperty(v, cs.getPropertyValue(v)); });
    // placed in page coordinates (not fixed to the window), so it scrolls together with the console
    clone.style.cssText += ';position:absolute;margin:0;left:' + (r.left + scrollX) + 'px;top:' + (r.top + scrollY) + 'px;width:' + r.width + 'px;height:' + r.height +
      'px;z-index:61;transform-origin:0 0;transition:none;pointer-events:none';
    document.body.appendChild(clone);
    dropCast(clone);
    c.style.visibility = 'hidden';
    var flash = document.createElement('div');
    flash.className = 'slot-fx';
    document.body.appendChild(flash);
    // N64: the module goes in behind the curved hump. A copy of the console's front (without the top deck
    // the module stands in) lies over the module, so its visible lower edge follows the hump's curve.
    var front = null;
    if (cfg.front) {
      var cr = con.getBoundingClientRect();
      front = con.cloneNode(true);
      front.removeAttribute('data-room-con');
      $$('.mouth, .n-top, .n-pwr, .n-pwr-slot', front).forEach(function (e) { e.remove(); });
      front.style.cssText = 'position:absolute;margin:0;left:' + (cr.left + scrollX) + 'px;top:' + (cr.top + scrollY) + 'px;width:' + cr.width + 'px;height:' + cr.height +
        'px;bottom:auto;z-index:62;pointer-events:none';
      $('.rc-svg', front).style.filter = 'none';
      document.body.appendChild(front);
    }
    fx = { layers: front ? [flash, front] : [flash], clone: clone, src: c };
    document.body.classList.add('fx-' + tier); // fx-n64: the TV stops showing the info card, it is about to boot
    document.body.classList.add('fx-busy');
    // same flight as the overlay: hover above the slot, touch it, slide in while the part inside is clipped away
    var s = (m.width * cfg.fit) / r.width, w = r.width * s, h = r.height * s;
    var x = m.left + m.width / 2 - w / 2 - r.left, depth = h * cfg.depth, touchY = m.top - h;
    var t = function (y) { return 'translate(' + x + 'px,' + (y - r.top) + 'px) scale(' + s + ')'; };
    var start = 'translate(' + (W * (1 - k0) / 2) + 'px,' + (H * (1 - k0) / 2) + 'px) scale(' + k0 + ')';
    var anim = clone.animate([
      { transform: start, clipPath: OUT, easing: 'cubic-bezier(.5,0,.3,1)' },
      { transform: t(touchY - 30), clipPath: OUT, offset: 0.55, easing: 'ease-in' },
      { transform: t(touchY), clipPath: TOUCH, offset: 0.72, easing: 'cubic-bezier(.2,.8,.3,1)' },
      { transform: t(touchY + depth), clipPath: sunk(cfg.depth) }
    ], { duration: 1050, fill: 'forwards' });
    var mine = fx, go = function () { if (fx === mine && !mine.gone) { mine.gone = true; location.href = href; } };
    mine.go = go;
    anim.onfinish = function () {
      rideAlong(clone, con, $('.mouth', con), 3, s);
      con.classList.add('in', 'thunk');
      if (front) front.classList.add('in', 'thunk');
      setTimeout(function () {
        con.classList.add('power');
        // the N64 starts up on the TV: its boot screen shows the project's name
        var tv = tier === 'n64' && $('.lay-3:not([hidden]) .tv');
        if (tv) { $('.tb-title', tv).textContent = c.getAttribute('aria-label') || ''; tv.classList.add('boot'); }
      }, 200);
      setTimeout(function () { flash.classList.add('flash'); }, 200 + cfg.boot);
      setTimeout(go, 200 + cfg.boot + 200);
    };
    setTimeout(go, 1050 + 200 + cfg.boot + 200 + 1500); // safety net if the animation never finishes (leaves room for the boot screen)
    return true;
  }

  function insert(c, cfg) {
    var href = c.href, r = c.getBoundingClientRect();
    var overlay = document.createElement('div');
    overlay.className = 'slot-fx';
    overlay.innerHTML = cfg.html;
    document.body.appendChild(overlay);
    var layers = [overlay];
    var con = $('.con', overlay), m = $('.mouth', overlay).getBoundingClientRect(); // measured before the console moves
    var conTop = con.getBoundingClientRect().top;
    var clone = c.cloneNode(true);
    // the flying module does not carry the "already opened" tick
    clone.querySelectorAll(".done").forEach(function (e) { e.remove(); });
    clone.removeAttribute('href');
    clone.setAttribute('aria-hidden', 'true');
    var tag = $('.tag', clone);
    if (tag) tag.remove(); // the shelf tag stays on the shelf, only the module flies
    // the clone leaves the shelf, so carry over the colours the shelf gave it
    var cs = getComputedStyle(c);
    ['--shell', '--cart-cast'].forEach(function (v) { clone.style.setProperty(v, cs.getPropertyValue(v)); });
    clone.style.cssText += ';position:fixed;margin:0;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height +
      'px;z-index:61;transform-origin:0 0;transition:none;pointer-events:none';
    document.body.appendChild(clone);
    dropCast(clone);
    if (cfg.front) {
      var top = document.createElement('div');
      top.className = 'slot-fx front';
      top.innerHTML = cfg.front;
      document.body.appendChild(top);
      layers.push(top);
    }
    c.style.visibility = 'hidden';
    fx = { layers: layers, clone: clone, src: c };
    document.body.classList.add('fx-busy');
    var each = function (cls) { layers.forEach(function (l) { l.classList.add.apply(l.classList, cls); }); };
    overlay.getBoundingClientRect();
    each(['on']);
    layers.forEach(function (l) {
      $('.con', l).animate([{ transform: 'translate(-50%,60px)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1 }],
        { duration: 320, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' });
    });

    // cart scaled to the slot width, centred on it; it hovers, touches the slot edge, then slides down into it.
    // Everything below the slot's top edge is clipped away, so the cart vanishes into the slot.
    var s = (m.width * cfg.fit) / r.width, w = r.width * s, h = r.height * s;
    var x = m.left + m.width / 2 - w / 2 - r.left, depth = h * cfg.depth;
    var touchY = m.top - h;                                       // cart top when its bottom reaches the slot
    var hover = cfg.above ? m.top - conTop + 24 : 34;             // 'above': bottom edge waits 24px over the console
    // behind a front layer the last part of the way is hidden anyway, so reach the slot later and enter quickly
    var touchAt = cfg.front ? 0.86 : 0.72;
    var t = function (y) { return 'translate(' + x + 'px,' + (y - r.top) + 'px) scale(' + s + ')'; };
    var anim = clone.animate([
      { transform: 'translate(0,0) scale(1)', clipPath: OUT, easing: 'cubic-bezier(.5,0,.3,1)' },
      { transform: t(touchY - hover), clipPath: OUT, offset: 0.55, easing: 'ease-in' },
      { transform: t(touchY), clipPath: TOUCH, offset: touchAt, easing: 'cubic-bezier(.2,.8,.3,1)' },
      { transform: t(touchY + depth), clipPath: sunk(cfg.depth) }
    ], { duration: 1050, fill: 'forwards' });
    var mine = fx, go = function () { if (fx === mine && !mine.gone) { mine.gone = true; location.href = href; } };
    mine.go = go;
    anim.onfinish = function () {
      rideAlong(clone, con, $('.mouth', overlay), 5, s);
      each(['in', 'thunk']);
      setTimeout(function () { each(['power']); }, 200);
      setTimeout(function () { each(['flash']); }, 200 + cfg.boot);
      setTimeout(go, 200 + cfg.boot + 200);
    };
    setTimeout(go, 4000); // safety net if the animation never finishes
  }

  $$('.cart[href*="projects/"]').forEach(function (c) {
    c.addEventListener('click', function (e) {
      if (fx) { e.preventDefault(); return; } // a module is already being inserted: the shelf is locked
      if (reduced || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !c.animate) return;
      e.preventDefault();
      var cfg = CONSOLES[c.getAttribute('data-tier')];
      if (cfg && insertRoom(c, c.getAttribute('data-tier'))) return;
      if (cfg) insert(c, cfg); else location.href = c.href;
    });
  });
  addEventListener('pageshow', function () {
    if (fx) { fx.src.style.visibility = ''; clearFx(); }
    document.body.classList.remove('fx-busy', 'fx-n64', 'fx-gba', 'fx-ds');
    $$('.room-con').forEach(function (r) { r.classList.remove('in', 'thunk', 'power'); });
    $$('.tv').forEach(function (t) { t.classList.remove('boot'); });
  });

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
    var gold = getComputedStyle(document.documentElement).getPropertyValue('--gold').trim() || '#FFD500';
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
