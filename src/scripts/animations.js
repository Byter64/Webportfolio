import { pageZoom, rect } from './page-zoom.js';
// Cartridge motion and console geometry. Content comes from DOM attributes.
export function initAnimations() {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = (s, el = document) => el.querySelector(s);
    const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
    // tower: .out slides a module out, .turned turns it to its front once it is out.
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
            if (fx)
                return;
            clearTimeout(infoTimer);
            it.classList.remove('info'); // another module was picked: its card replaces this one at once
            if (!it.classList.contains('out'))
                return;
            inside = false;
            clearTimeout(timer);
            it.classList.add('gone'); // front side vanishes at once, the top edge shows again while it flies back
            it.classList.remove('turned', 'out');
            clearTimeout(goneTimer);
            goneTimer = setTimeout(function () { it.classList.remove('gone'); }, 400);
        }
        towerItems.push({ el: it, dismiss: dismiss });
        function enter() {
            if (fx)
                return;
            if (inside)
                return;
            inside = true;
            clearTimeout(timer);
            clearTimeout(goneTimer);
            clearTimeout(infoTimer);
            it.classList.remove('gone');
            towerItems.forEach(function (o) { if (o.el !== it)
                o.dismiss(); });
            if (it.classList.contains('turned'))
                return; // came back within the grace time
            // every module flies to the same stage beside the tower
            var stage = it.closest('.tower') && $('.tw-stage', it.closest('.tower'));
            if (stage) {
                var s = rect($('.tw-slot', it)), st = rect(stage);
                it.style.setProperty('--fy', Math.round(st.top - (s.top + s.height / 2)) + 'px');
            }
            it.classList.add('out', 'info'); // the info card shows right away, the module follows with its animation
            if (!it.classList.contains('turned'))
                timer = setTimeout(function () { it.classList.add('turned'); }, SLIDE_MS);
        }
        function leave() {
            if (fx)
                return;
            if (!inside)
                return;
            inside = false;
            clearTimeout(timer);
            clearTimeout(infoTimer);
            infoTimer = setTimeout(function () { it.classList.remove('info'); }, GRACE_MS);
            if (it.classList.contains('turned')) {
                timer = setTimeout(function () {
                    it.classList.remove('turned');
                    timer = setTimeout(function () { it.classList.remove('out'); }, TURN_MS);
                }, GRACE_MS);
            }
            else {
                it.classList.remove('out'); // not turned yet: straight back, no waiting
            }
        }
        it.addEventListener('mouseenter', enter);
        it.addEventListener('mouseleave', function () { if (!it.contains(document.activeElement))
            leave(); });
        it.addEventListener('focusin', enter);
        it.addEventListener('focusout', function (e) { if (!it.contains(e.relatedTarget) && !it.matches(':hover'))
            leave(); });
        // clicking anywhere on this module's place (top edge, empty slot, the module while it is still flying,
        // or its info card) opens it like clicking the module itself, with the insert animation;
        // no need to move the pointer over to the stage. Clicks on the module itself are handled by the module.
        var front = $('.tw-back .cart', it);
        function openFront(e) {
            if (fx) {
                e.preventDefault();
                return;
            }
            if (!front || e.target.closest('.cart'))
                return;
            e.preventDefault();
            if (e.ctrlKey || e.metaKey || e.shiftKey) {
                window.open(front.href, '_blank', 'noopener');
                return;
            } // new tab, no animation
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
        var cr = rect(con), mt = rect(mouth).top;
        var dy = (push + (cr.top + cr.height / 2 - mt) * 0.03) / k, E = 'cubic-bezier(.3,1.6,.5,1)';
        clone.animate([{ transform: 'translateY(0)', easing: E }, { transform: 'translateY(' + dy + 'px)', offset: 0.35, easing: E },
            { transform: 'translateY(0)' }], { duration: 280, composite: 'add' });
    }
    function dropCast(clone) {
        var sh = clone.querySelector('.shell');
        if (!sh || !sh.animate)
            return;
        var f = getComputedStyle(sh).filter, i = f.lastIndexOf('drop-shadow(');
        if (i < 0)
            return;
        sh.animate([{ filter: f }, { filter: f.slice(0, i) + 'drop-shadow(rgba(0, 0, 0, 0) 0px 0px 0px)' }], { duration: 380, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' });
    }
    // while a module is being inserted the page is locked: no other link opens. A second click
    // anywhere in the window (or Enter / space) skips the rest of the animation and opens the project.
    ['click', 'auxclick', 'keydown'].forEach(function (t) {
        document.addEventListener(t, function (e) {
            if (!fx || (t === 'keydown' && e.key !== 'Enter' && e.key !== ' '))
                return;
            e.preventDefault();
            e.stopPropagation();
            if (t !== 'auxclick' && fx.go)
                fx.go();
        }, true);
    });
    // an insert's delayed steps only run while that insert is still on: not after the page was left (a skip) and
    // not after coming back with the back button, where the page returns with its waiting timers still pending
    function alive(run) { return fx === run && !run.gone; }
    function clearFx() { if (fx) {
        fx.layers.forEach(function (l) { l.remove(); });
        fx.clone.remove();
        fx = null;
    } }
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
    // of opening the overlay. Returns false when that console is not shown (phones).
    // boot: how long the start-up screen runs before the page changes
    var ROOM = { n64: { fit: 0.98, depth: 0.27, boot: 1350, front: true }, gba: { fit: 0.97, depth: 0.6, boot: 1050 }, ds: { fit: 0.92, depth: 1, boot: 1100 } };
    function insertRoom(c, tier) {
        var con = $('.lay-3 [data-room-con="' + tier + '"]');
        if (!con || !con.offsetParent || !c.closest('.lay-3'))
            return false;
        // start from the module's real size, centred where it is seen. Its on-screen box can be squashed while it is
        // still turning on the stage, so only its centre and its width (for the start scale) are taken from it.
        var cfg = ROOM[tier], href = c.href, vis = rect(c), m = rect($('.mouth', con)), z = pageZoom();
        var W = c.offsetWidth, H = c.offsetHeight, k0 = Math.min(1, Math.max(0.3, vis.width / W));
        var r = { left: vis.left + vis.width / 2 - W / 2, top: vis.top + vis.height / 2 - H / 2, width: W, height: H };
        var clone = c.cloneNode(true);
        clone.removeAttribute('href');
        clone.setAttribute('aria-hidden', 'true');
        var cs = getComputedStyle(c);
        ['--shell', '--cart-cast'].forEach(function (v) { clone.style.setProperty(v, cs.getPropertyValue(v)); });
        // placed in page coordinates (not fixed to the window), so it scrolls together with the console;
        // it lies outside the enlarged content, so it gets the same zoom itself
        clone.style.cssText += ';zoom:' + z + ';position:absolute;margin:0;left:' + (r.left + scrollX / z) + 'px;top:' + (r.top + scrollY / z) + 'px;width:' + r.width + 'px;height:' + r.height +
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
            var cr = rect(con);
            front = con.cloneNode(true);
            front.removeAttribute('data-room-con');
            $$('.mouth, .n-top, .n-pwr, .n-pwr-slot', front).forEach(function (e) { e.remove(); });
            front.style.cssText = 'zoom:' + z + ';position:absolute;margin:0;left:' + (cr.left + scrollX / z) + 'px;top:' + (cr.top + scrollY / z) + 'px;width:' + cr.width + 'px;height:' + cr.height +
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
        var mine = fx, go = function () { if (fx === mine && !mine.gone) {
            mine.gone = true;
            location.href = href;
        } };
        mine.go = go;
        anim.onfinish = function () {
            if (!alive(mine))
                return;
            rideAlong(clone, con, $('.mouth', con), 3, s);
            con.classList.add('in', 'thunk');
            if (front)
                front.classList.add('in', 'thunk');
            setTimeout(function () {
                if (!alive(mine))
                    return;
                con.classList.add('power');
                // the N64 starts up on the TV: its boot screen shows the project's name
                var tv = tier === 'n64' && $('.lay-3 .tv');
                if (tv) {
                    $('.tb-title', tv).textContent = c.getAttribute('aria-label') || '';
                    tv.classList.add('boot');
                }
            }, 200);
            setTimeout(function () { if (alive(mine))
                flash.classList.add('flash'); }, 200 + cfg.boot);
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
        clone.removeAttribute('href');
        clone.setAttribute('aria-hidden', 'true');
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
            $('.con', l).animate([{ transform: 'translate(-50%,60px)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' });
        });
        // cart scaled to the slot width, centred on it; it hovers, touches the slot edge, then slides down into it.
        // Everything below the slot's top edge is clipped away, so the cart vanishes into the slot.
        var s = (m.width * cfg.fit) / r.width, w = r.width * s, h = r.height * s;
        var x = m.left + m.width / 2 - w / 2 - r.left, depth = h * cfg.depth;
        var touchY = m.top - h; // cart top when its bottom reaches the slot
        var hover = cfg.above ? m.top - conTop + 24 : 34; // 'above': bottom edge waits 24px over the console
        // behind a front layer the last part of the way is hidden anyway, so reach the slot later and enter quickly
        var touchAt = cfg.front ? 0.86 : 0.72;
        var t = function (y) { return 'translate(' + x + 'px,' + (y - r.top) + 'px) scale(' + s + ')'; };
        var anim = clone.animate([
            { transform: 'translate(0,0) scale(1)', clipPath: OUT, easing: 'cubic-bezier(.5,0,.3,1)' },
            { transform: t(touchY - hover), clipPath: OUT, offset: 0.55, easing: 'ease-in' },
            { transform: t(touchY), clipPath: TOUCH, offset: touchAt, easing: 'cubic-bezier(.2,.8,.3,1)' },
            { transform: t(touchY + depth), clipPath: sunk(cfg.depth) }
        ], { duration: 1050, fill: 'forwards' });
        var mine = fx, go = function () { if (fx === mine && !mine.gone) {
            mine.gone = true;
            location.href = href;
        } };
        mine.go = go;
        anim.onfinish = function () {
            if (!alive(mine))
                return;
            rideAlong(clone, con, $('.mouth', overlay), 5, s);
            each(['in', 'thunk']);
            setTimeout(function () { if (alive(mine))
                each(['power']); }, 200);
            setTimeout(function () { if (alive(mine))
                each(['flash']); }, 200 + cfg.boot);
            setTimeout(go, 200 + cfg.boot + 200);
        };
        setTimeout(go, 4000); // safety net if the animation never finishes
    }
    $$('.cart[href*="projects/"]').forEach(function (c) {
        c.addEventListener('click', function (e) {
            if (fx) {
                e.preventDefault();
                return;
            } // a module is already being inserted: the shelf is locked
            if (reduced || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !c.animate)
                return;
            e.preventDefault();
            var cfg = CONSOLES[c.getAttribute('data-tier')];
            if (cfg && insertRoom(c, c.getAttribute('data-tier')))
                return;
            if (cfg)
                insert(c, cfg);
            else
                location.href = c.href;
        });
    });
    addEventListener('pageshow', function () {
        if (fx) {
            fx.src.style.visibility = '';
            clearFx();
        }
        document.body.classList.remove('fx-busy', 'fx-n64', 'fx-gba', 'fx-ds');
        $$('.lay-3 .room-con').forEach(function (r) { r.classList.remove('in', 'thunk', 'power'); }); // the room on the start page
        $$('.tv').forEach(function (t) { t.classList.remove('boot'); });
    });
}
