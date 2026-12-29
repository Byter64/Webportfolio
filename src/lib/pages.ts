import { photoBook } from './photo-book';
import { esc, localized as L, projectUrl, homeUrl, safeJson } from './content';
export function createPages(c: any, lang: string) {
    const data = { projects: c.projects.map(p => ({ ...p, title: L(p.title, lang) || p.name })) }, skills = c.skills, EMAIL = esc(c.site.email), ASSET_V = 'astro';
    const tRaw = { ...c.ui.en, ...Object.fromEntries(Object.entries(c.ui[lang]).filter(([, v]) => typeof v === 'string' ? v.trim() : Array.isArray(v) && v.length)) };
    const t = { ...tRaw, lang, other: lang === 'en' ? 'de' : 'en', otherLabel: lang === 'en' ? 'DE' : 'EN', role: esc(L(c.site.role, lang)), portraitNote: esc(L(c.site.portraitNote, lang)) };
    for (const k in t)
        if (typeof t[k] === 'string' && !['role', 'portraitNote'].includes(k))
            t[k] = esc(t[k]);
    t.kicker = t.kicker.map(esc);
    t.tagline = t.tagline.map(esc);
    t.nav = tRaw.nav.filter(n => n.target !== '#shelf' || c.active.length).map(n => [n.target, esc(n.label)]);
    const T = { [lang]: t };
    const badges = [...c.ui.achievements.filter(a => !['boot', 'all'].includes(a.id) || c.active.length), ...c.active.filter(p => p.badge?.id).map(p => ({ ...p.badge, project: p.id }))];
    const manifest = { projects: c.active.map(p => p.id), achievements: badges.map(a => ({ id: a.id, ico: a.icon, t: L(a.title, lang), project: a.project })) };
    const ACH = badges.map(a => [a.id, esc(a.icon), [esc(L(a.title, 'en')), esc(L(a.title, 'de'))], [esc(L(a.hint, 'en').replaceAll('{count}', String(c.active.length))), esc(L(a.hint, 'de').replaceAll('{count}', String(c.active.length)))]]);
    const SHELF = c.active.map(p => p.id);
    const TIER = Object.fromEntries(c.projects.map(p => [p.id, p.cartridgeType]));
    const MEDIA = Object.fromEntries(c.projects.map(p => [p.id, { tile: p.cover, hero: p.hero, pixel: p.coverAsset.pixel }]));
    const image = (m, cls = '', alt: string | undefined = undefined) => `<img src="${esc(m.url)}" alt="${esc(alt === undefined ? L(m.alt, lang) : alt)}" loading="lazy" decoding="async" class="${cls}${m.pixel ? ' pixel' : ''}">`;
    const renderMedia = (m, cls = '') => m.kind === 'image' ? image(m, cls) : `<video class="${cls}" autoplay muted loop playsinline preload="metadata" aria-label="${esc(L(m.alt, lang))}"><source src="${esc(m.url)}" type="${esc(m.mime)}"></video>`;
    const localHTML = v => `<span${lang === 'de' && v && typeof v === 'object' && !v.de?.trim() ? ' lang="en"' : ''}>${esc(L(v, lang))}</span>`;
    const keywordList = p => L(p.keywords, lang).split(/\r?\n/).map(k => k.trim()).filter(Boolean);
    const specs = p => p.specs.map(s => [L(s.label, lang), L(s.value, lang)]);
    // ---------- helpers ----------
    const proj = id => data.projects.find(p => p.id === id);
    const img = (name, rel, alt, cls = '') => { const m = c.media[name]; return m ? image(m, cls, alt) : ''; };
    const projUrl = (id, rel) => projectUrl(id, lang);
    const teamTxt = (p, t) => p.team === 1 ? t.solo : `${t.team} ${p.team}`;
    function head(t, title, desc, rel, altHref) {
        return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(c.media[c.site.socialImage].url)}">
<link rel="alternate" hreflang="${t.other}" href="${altHref}">
<link rel="icon" href="${rel}assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${rel}assets/fonts/chakra-petch-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${rel}assets/style.css?v=${ASSET_V}">
<script defer src="${rel}assets/app.js?v=${ASSET_V}"></script>
</head>`;
    }
    function hud(t, rel, home, altHref) {
        const nav = t.nav.map(([h, l]) => `<a href="${esc(h.startsWith('/') ? h : homeUrl(lang) + h)}">${l}</a>`).join('');
        return `<a class="skip" href="#main">${t.skip}</a>
<header class="hud"><div class="wrap">
  <a class="logo" href="${homeUrl(lang)}"><b>${esc(c.site.initials)}</b><span>${esc(c.site.name)}</span></a>
  <nav class="nav" aria-label="Main">${nav}</nav>
  <div class="xp" title="${t.explored}"><span class="px lbl">${t.explored}</span><div class="xp-bar" aria-hidden="true"><i data-xp-fill></i></div><span class="px"><strong data-xp-count>0/${c.active.length}</strong> · <span data-xp-pts>0</span> ${t.xp}</span></div>
  <a class="lang px" href="${altHref}" hreflang="${t.other}" lang="${t.other}">${t.otherLabel}</a>
</div></header>`;
    }
    function footer(t, rel, lang) {
        const legalHref = lang === 'de' ? '/de/impressum.html' : '/legal.html';
        return `<footer class="foot"><div class="wrap">
  <span>© ${new Date().getFullYear()} ${esc(c.site.name)}</span>
  <a href="${legalHref}">${t.legal} · ${t.privacy}</a>
  <button type="button" class="linkbtn" data-reset>${t.reset}</button>
  <span class="secret muted">${t.secret}</span>
</div></footer>
<div class="toast" data-toast role="status" aria-live="polite"><div class="ico" data-toast-ico>★</div><div><small>${t.toastSmall}</small><b data-toast-title></b></div></div>
<canvas class="egg" data-egg aria-hidden="true"></canvas>
<script type="application/json" id="ach-data">${safeJson(manifest.achievements)}</script>
<script type="application/json" id="progress-data">${safeJson(manifest)}</script></body></html>`;
    }
    // the three consoles of the game room (start page) as front views; the project page reuses them
    const ROOM_CON = {
        n64: `<div class="room-con rc-n64" data-room-con="n64" aria-hidden="true"><svg class="rc-svg" viewBox="0 0 260 73" preserveAspectRatio="none"><rect class="n-dark" x="2" y="63" width="52" height="10" rx="3"/><rect class="n-dark" x="206" y="63" width="52" height="10" rx="3"/><rect class="n-dark" x="7" y="52" width="246" height="14" rx="3"/><path class="n-top" d="M38 26 L50 8 Q52 5 56 5 H204 Q208 5 210 8 L222 26 Z"/><rect class="n-pwr-slot" x="60" y="6.5" width="20" height="5" rx="2.5"/><rect class="n-pwr" x="61" y="7.3" width="9" height="3.4" rx="1.7"/><rect class="n-pwr-slot" x="180" y="6.5" width="20" height="5" rx="2.5"/><path class="n-body" d="M45 64 V31 Q45 26 52 25 C80 21 102 2 130 2 C158 2 180 21 208 25 Q215 26 215 31 V64 Z"/><path class="n-body" d="M47 30 H10 Q0 30 0 40 V47 Q0 57 10 57 H47 Z"/><path class="n-body" d="M213 30 H250 Q260 30 260 40 V47 Q260 57 250 57 H213 Z"/><path class="n-win" d="M108 12 H152 Q157 12 157 17 V33 Q157 39 151 39 H109 Q103 39 103 33 V17 Q103 12 108 12 Z"/><text class="n-logo" x="130" y="23" text-anchor="middle">YS</text><rect class="n-c1" x="122" y="27" width="5" height="5"/><rect class="n-c2" x="127.5" y="27" width="5" height="5"/><rect class="n-c3" x="133" y="27" width="5" height="5"/><circle class="n-port" cx="63" cy="45" r="11"/><rect class="n-plug" x="56" y="41" width="14" height="8" rx="4"/><circle class="n-pin" cx="59.5" cy="45" r="1.2"/><circle class="n-pin" cx="63" cy="45" r="1.2"/><circle class="n-pin" cx="66.5" cy="45" r="1.2"/><circle class="n-port" cx="91" cy="45" r="11"/><rect class="n-plug" x="84" y="41" width="14" height="8" rx="4"/><circle class="n-pin" cx="87.5" cy="45" r="1.2"/><circle class="n-pin" cx="91" cy="45" r="1.2"/><circle class="n-pin" cx="94.5" cy="45" r="1.2"/><circle class="n-port" cx="169" cy="45" r="11"/><rect class="n-plug" x="162" y="41" width="14" height="8" rx="4"/><circle class="n-pin" cx="165.5" cy="45" r="1.2"/><circle class="n-pin" cx="169" cy="45" r="1.2"/><circle class="n-pin" cx="172.5" cy="45" r="1.2"/><circle class="n-port" cx="197" cy="45" r="11"/><rect class="n-plug" x="190" y="41" width="14" height="8" rx="4"/><circle class="n-pin" cx="193.5" cy="45" r="1.2"/><circle class="n-pin" cx="197" cy="45" r="1.2"/><circle class="n-pin" cx="200.5" cy="45" r="1.2"/><ellipse class="n-dark" cx="130" cy="54" rx="6" ry="1.6"/><circle class="n-led" cx="58" cy="30" r="2"/></svg><span class="mouth"></span></div>`,
        gba: `<div class="room-con rc-gba" data-room-con="gba" aria-hidden="true"><span class="mouth"></span><svg class="rc-svg" viewBox="0 0 144.5 82" preserveAspectRatio="none"><path class="g-sh" d="M37 1.5 C36.2 0.98 33.32 1.58 31.2 1.9 C29.08 2.22 26.67 2.98 24.3 3.4 C21.93 3.82 19.02 4.1 17 4.4 C14.98 4.7 13.58 4.78 12.2 5.2 C10.82 5.62 9.7 6.3 8.7 6.9 C7.7 7.5 6.88 8.08 6.2 8.8 C5.52 9.52 4.63 10.17 4.6 11.2 C4.57 12.23 3.1 14.87 6 15 C8.9 15.13 17 13.67 22 12 C27 10.33 33.5 6.75 36 5 C38.5 3.25 37.8 2.02 37 1.5 Z"/><path class="g-sh" d="M108.5 5 C111 6.75 117.5 10.33 122.5 12 C127.5 13.67 135.6 15.13 138.5 15 C141.4 14.87 139.93 12.23 139.9 11.2 C139.87 10.17 138.98 9.52 138.3 8.8 C137.62 8.08 136.8 7.5 135.8 6.9 C134.8 6.3 133.68 5.62 132.3 5.2 C130.92 4.78 129.52 4.7 127.5 4.4 C125.48 4.1 122.57 3.82 120.2 3.4 C117.83 2.98 115.42 2.22 113.3 1.9 C111.18 1.58 108.3 0.98 107.5 1.5 C106.7 2.02 106 3.25 108.5 5 Z"/><path class="g-body" d="M72.25 0.5 C65.5 0.5 57.71 0.48 52 0.5 C46.29 0.52 41.23 0.32 38 0.6 C34.77 0.88 34.08 1.65 32.6 2.2 C31.12 2.75 30.27 3.33 29.1 3.9 C27.93 4.47 26.9 5.02 25.6 5.6 C24.3 6.18 22.97 6.82 21.3 7.4 C19.63 7.98 17.48 8.62 15.6 9.1 C13.72 9.58 11.5 9.88 10 10.3 C8.5 10.72 7.43 10.95 6.6 11.6 C5.77 12.25 5.4 13.05 5 14.2 C4.6 15.35 4.53 15.87 4.2 18.5 C3.87 21.13 3.42 26.65 3 30 C2.58 33.35 2.07 35.77 1.7 38.6 C1.33 41.43 1.02 44.27 0.8 47 C0.58 49.73 0.4 52.67 0.4 55 C0.4 57.33 0.5 59.38 0.8 61 C1.1 62.62 1.47 63.52 2.2 64.7 C2.93 65.88 3.98 67.17 5.2 68.1 C6.42 69.03 7.9 69.72 9.5 70.3 C11.1 70.88 12.92 71.1 14.8 71.6 C16.68 72.1 18.78 72.73 20.8 73.3 C22.82 73.87 25.23 74.42 26.9 75 C28.57 75.58 29.28 76.2 30.8 76.8 C32.32 77.4 33.53 78.02 36 78.6 C38.47 79.18 41.93 79.82 45.6 80.3 C49.27 80.78 53.56 81.22 58 81.5 C62.44 81.78 67.5 82 72.25 82 C77 82 82.06 81.78 86.5 81.5 C90.94 81.22 95.23 80.78 98.9 80.3 C102.57 79.82 106.03 79.18 108.5 78.6 C110.97 78.02 112.18 77.4 113.7 76.8 C115.22 76.2 115.93 75.58 117.6 75 C119.27 74.42 121.68 73.87 123.7 73.3 C125.72 72.73 127.82 72.1 129.7 71.6 C131.58 71.1 133.4 70.88 135 70.3 C136.6 69.72 138.08 69.03 139.3 68.1 C140.52 67.17 141.57 65.88 142.3 64.7 C143.03 63.52 143.4 62.62 143.7 61 C144 59.38 144.1 57.33 144.1 55 C144.1 52.67 143.92 49.73 143.7 47 C143.48 44.27 143.17 41.43 142.8 38.6 C142.43 35.77 141.92 33.35 141.5 30 C141.08 26.65 140.63 21.13 140.3 18.5 C139.97 15.87 139.9 15.35 139.5 14.2 C139.1 13.05 138.73 12.25 137.9 11.6 C137.07 10.95 136 10.72 134.5 10.3 C133 9.88 130.78 9.58 128.9 9.1 C127.02 8.62 124.87 7.98 123.2 7.4 C121.53 6.82 120.2 6.18 118.9 5.6 C117.6 5.02 116.57 4.47 115.4 3.9 C114.23 3.33 113.38 2.75 111.9 2.2 C110.42 1.65 109.73 0.88 106.5 0.6 C103.27 0.32 98.21 0.52 92.5 0.5 C86.79 0.48 79 0.5 72.25 0.5 Z"/><path class="g-bez" d="M72.25 9.1 C64.83 9.1 55.71 9.2 50 9.4 C44.29 9.6 40.5 9.93 38 10.3 C35.5 10.67 35.67 10.9 35 11.6 C34.33 12.3 34.18 9.77 34 14.5 C33.82 19.23 33.9 32.08 33.9 40 C33.9 47.92 33.85 57.83 34 62 C34.15 66.17 34.43 64.23 34.8 65 C35.17 65.77 35.53 66.07 36.2 66.6 C36.87 67.13 37.45 67.65 38.8 68.2 C40.15 68.75 41.87 69.33 44.3 69.9 C46.73 70.47 48.74 71.1 53.4 71.6 C58.06 72.1 65.97 72.9 72.25 72.9 C78.53 72.9 86.44 72.1 91.1 71.6 C95.76 71.1 97.77 70.47 100.2 69.9 C102.63 69.33 104.35 68.75 105.7 68.2 C107.05 67.65 107.63 67.13 108.3 66.6 C108.97 66.07 109.33 65.77 109.7 65 C110.07 64.23 110.35 66.17 110.5 62 C110.65 57.83 110.6 47.92 110.6 40 C110.6 32.08 110.68 19.23 110.5 14.5 C110.32 9.77 110.17 12.3 109.5 11.6 C108.83 10.9 109 10.67 106.5 10.3 C104 9.93 100.21 9.6 94.5 9.4 C88.79 9.2 79.67 9.1 72.25 9.1 Z"/><text class="g-txt" x="72.25" y="67" text-anchor="middle">YS ADVANCE</text><path class="g-pad" d="M16 25.4 H20.4 V31.2 H26.2 V35.6 H20.4 V41.4 H16 V35.6 H10.2 V31.2 H16 Z"/><circle class="g-btn" cx="28.2" cy="53.8" r="2.2"/><circle class="g-btn" cx="28.2" cy="62.1" r="2.2"/><circle class="g-btn" cx="119.3" cy="36" r="4.4"/><circle class="g-btn" cx="132.4" cy="31.7" r="4.4"/><line class="g-spk" x1="114.0" y1="50.0" x2="130.5" y2="47.5"/><line class="g-spk" x1="114.4" y1="52.7" x2="130.9" y2="50.2"/><line class="g-spk" x1="114.8" y1="55.4" x2="131.3" y2="52.9"/><line class="g-spk" x1="115.2" y1="58.1" x2="131.7" y2="55.6"/><line class="g-spk" x1="115.6" y1="60.8" x2="132.1" y2="58.3"/><line class="g-spk" x1="116.0" y1="63.5" x2="132.5" y2="61.0"/><circle class="g-led" cx="118.5" cy="13.5" r="1.4"/></svg><span class="rc-scr"><span class="logo-ys">YS</span></span></div>`,
        ds: `<div class="room-con rc-ds" data-room-con="ds" aria-hidden="true"><span class="mouth"></span><svg class="rc-svg" viewBox="372 39 536 560" preserveAspectRatio="none"><path class="d-shell" d="M375 338 H905 Q908 338 908 341 V586 Q908 598 896 598 H384 Q372 598 372 586 V341 Q372 338 375 338 Z"/><rect class="d-frame" x="494" y="350" width="286" height="216" rx="4"/><path class="d-btn" d="M420 398 H446 V423 H471 V449 H446 V474 H420 V449 H395 V423 H420 Z"/><circle class="d-btn" cx="845" cy="393" r="14"/><circle class="d-btn" cx="815" cy="424" r="14"/><circle class="d-btn" cx="875" cy="424" r="14"/><circle class="d-btn" cx="845" cy="455" r="14"/><circle class="d-dark" cx="805" cy="523" r="7"/><circle class="d-dark" cx="805" cy="554" r="7"/><path class="d-shell" d="M384 40 H896 Q908 40 908 52 V295 Q908 298 905 298 H375 Q372 298 372 295 V52 Q372 40 384 40 Z"/><rect class="d-frame" x="500" y="66" width="280" height="216" rx="4"/><circle class="d-hole" cx="416" cy="168" r="3.2"/><circle class="d-hole" cx="416" cy="188" r="3.2"/><circle class="d-hole" cx="436" cy="168" r="3.2"/><circle class="d-hole" cx="436" cy="188" r="3.2"/><circle class="d-hole" cx="456" cy="168" r="3.2"/><circle class="d-hole" cx="456" cy="188" r="3.2"/><circle class="d-hole" cx="824" cy="168" r="3.2"/><circle class="d-hole" cx="824" cy="188" r="3.2"/><circle class="d-hole" cx="844" cy="168" r="3.2"/><circle class="d-hole" cx="844" cy="188" r="3.2"/><circle class="d-hole" cx="864" cy="168" r="3.2"/><circle class="d-hole" cx="864" cy="188" r="3.2"/><rect class="d-dark" x="372" y="300" width="536" height="40" rx="20"/></svg><span class="rc-scr t"><span class="logo-ys">YS</span></span><span class="rc-scr b"><span class="ds-tap"></span></span></div>`,
    };
    // project page: the project's console, switched on, with the project's module in its slot. The module links back
    // to the overview (project-cart.js lets it come out of the console first). N64: like in the room, a copy of the
    // console's front without the top deck lies over the module, so it sits behind the hump.
    function consoleWithCart(p, t, rel, home) {
        const tier = p.cartridgeType as keyof typeof ROOM_CON;
        if (!ROOM_CON[tier]) return '';
        const g = { ...info(p.id, t, rel, lang), href: home + '#shelf' };
        const back = lang === 'de' ? `Modul auswerfen, zurück zur Übersicht` : `Eject the module, back to the overview`;
        const cart = cartOnly(g, ' pf-cart').replace(` aria-label="${g.title}"`, ` aria-label="${back}" data-eject`);
        let con = ROOM_CON[tier].replace(/ data-room-con="\w+"/, '').replace('class="room-con ', 'class="room-con in power ').replace(' aria-hidden="true"', '');
        con = con.replace('<svg class="rc-svg"', '<svg class="rc-svg" aria-hidden="true"');
        con = con.replace(/<span class="(mouth|rc-scr)/g, '<span aria-hidden="true" class="$1');
        if (tier === 'n64') {
            const svg = con.slice(con.indexOf('<svg'), con.indexOf('</svg>') + 6)
                .replace(/<(path|rect) class="(n-top|n-pwr|n-pwr-slot)"[^>]*\/>/g, '').replace('class="rc-svg"', 'class="rc-svg rc-front"');
            con = con.replace('</svg>', '</svg>' + cart + svg);
        } else {
            con = con.replace('<svg class="rc-svg"', cart + '<svg class="rc-svg"');
        }
        return con;
    }
    // ---------- index ----------
    // A project as a cartridge in the tower shelf. Everything the tower needs to know about one project.
    function info(id, t, rel, lang) {
        const tr = TIER[id];
        const p = proj(id), m = MEDIA[id];
        return { id, tr, href: projUrl(id, rel), title: esc(p.title), year: esc(p.year),
            art: m.pixel ? img(m.tile, rel, '', 'pixel') : img(m.tile, rel, ''),
            kw: keywordList(p).map(esc), // empty values are left out, so no separator is left over
            meta: [esc(L(p.kind, lang).split(' · ')[0]), esc(teamTxt(p, t)), L(p.time, lang) ? localHTML(p.time) : ''].filter(Boolean).join(' · '),
            sum: localHTML(p.summary) };
    }
    // just the drawn module as a link; same markup the insert animation clones
    const cartOnly = (g, cls = '') => `<a class="cart t-${g.tr}${cls}" href="${g.href}" data-cart="${g.id}" data-tier="${g.tr}" aria-label="${g.title}">
<span class="body"><span class="shell" aria-hidden="true"></span><span class="d1" aria-hidden="true"></span><span class="d2" aria-hidden="true"></span>
<span class="label">${g.art}</span><span class="mark" aria-hidden="true"></span></span></a>`;
    const kwHtml = g => `<span class="kw">${g.kw.map(k => `<span>${k}</span>`).join('')}</span>`;
    // info card shown for the hovered / focused module
    const infoCard = (g, cls = '', more = true) => `<div class="pinfo t-${g.tr} ${cls}" aria-hidden="true"><span class="tq px">${g.year ? `<span>${g.year}</span>` : ''}</span>
<b class="tt">${g.title}</b>${kwHtml(g)}${more ? `<span class="meta">${g.meta}</span><span class="sum">${g.sum}</span>` : ''}</div>`;
    // tower: modules lie on their side, top edge with its end label (keywords) facing out.
    // Hover/focus: the module slides out of the tower to the right, then turns over to show its front and the info.
    // .tw-fly carries the slide, .tw-flip the turn; .sp is the top edge, .tw-back the module's front side.
    // .tw-infobox is the info card: it does not fly or turn, it appears at once on the stage under the module.
    function layoutTower(all, t, lang) {
        const items = all.map(g => `<div class="tw-it t-${g.tr}"><span class="tw-slot" aria-hidden="true"></span>
<div class="tw-fly"><div class="tw-flip"><a class="spine" href="${g.href}" data-cart="${g.id}" aria-label="${g.title}"><span class="sp-end" aria-hidden="true"></span>
<span class="sp-label"><span class="sp-art" aria-hidden="true">${g.art}</span><span class="sp-kw">${g.kw.join(' · ')}</span></span><span class="sp-end" aria-hidden="true"><span class="done px">✓</span></span></a>
<div class="tw-back"><div class="tw-face tw-cartface">${cartOnly(g)}</div></div></div></div><div class="tw-infobox">${infoCard(g, 'tw-info')}</div></div>`).join('');
        return `<div class="tower"><span class="tw-lights" aria-hidden="true"><i></i><i></i><i></i></span><div class="tw-head"><span class="px">YS</span><b>${t.collection}</b></div><div class="tw-stack">${items}</div>
<div class="tw-base" aria-hidden="true"><span class="tw-grill"></span><span class="tw-led"></span><span class="tw-grill"></span></div><div class="tw-feet" aria-hidden="true"></div><span class="tw-stage" aria-hidden="true"></span>
<div class="tv ftv" aria-hidden="true"><div class="ftv-screen tv-screen"><span class="tv-idle px">${t.insert}<br><span class="tv-arrow">&#9664;</span></span>
<span class="tv-boot"><span class="tb-logo"><i></i><i></i><i></i><i></i></span><span class="tb-name px">YS&middot;64</span><span class="tb-title px"></span></span></div><span class="ftv-led"></span><span class="ftv-foot"></span></div>
${ROOM_CON.n64}
${ROOM_CON.gba}
${ROOM_CON.ds}</div>`;
    }
    function shelf(t, rel, lang) {
        return `<div class="lay lay-3">${layoutTower(SHELF.map(id => info(id, t, rel, lang)), t, lang)}</div>`;
    }
    function statsHtml(t, rel, lang) {
        return skills.groups.map(g => `<div class="stat-group"><h3>${esc(L(g.name, lang))}<span class="px">LV</span></h3>${g.items.map(s => {
            const nm = L(s.name, lang);
            const proof = s.proof.filter(id => c.active.some(p => p.id === id)).map(id => `<a href="${projUrl(id, rel)}">${esc(proj(id).title)}</a>`).join(', ');
            const yrs = s.years ? `<small>${s.years} ${t.years}</small>` : '';
            return `<div class="stat" tabindex="0" data-stat aria-label="${esc(nm)}: level ${s.lv} of 10">
<div class="row"><span class="name">${esc(nm)}</span><span class="lv px">LV ${String(s.lv).padStart(2, '0')}${yrs}</span></div>
<div class="pips" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i${i < s.lv ? ' class="on"' : ''}></i>`).join('')}</div>
${proof ? `<p class="proof">${t.proven}: ${proof}</p>` : ''}</div>`;
        }).join('')}</div>`).join('');
    }
    function statsSection(t, rel, lang) {
        return `<section id="stats" class="sec"><div class="wrap">
  <div class="sec-head"><span class="px">${t.statsLabel}</span><h1>${t.statsTitle}</h1><p>${t.statsCopy}</p></div>
  <div class="sheet">
    <aside class="pcard">
      <figure>${image(c.media[c.site.portrait])}<figcaption>${t.portraitNote}</figcaption></figure>
      <dl>
        <dt class="px">${t.cls}</dt><dd>${t.role}</dd>
        <dt class="px">${t.base}</dt><dd>${esc(L(c.site.location, lang))}</dd>
        <dt class="px">${t.origin}</dt><dd>${esc(L(c.site.origin, lang))}</dd>
        <dt class="px">Level</dt><dd>${c.site.level}</dd>
        <dt class="px">${t.quest}</dt><dd>${esc(c.site.quest)}</dd>
      </dl>
      <div><p class="px muted">${t.perks}</p><div class="perks">${skills.perks[lang].map(p => `<span>${esc(p)}</span>`).join('')}</div></div>
    </aside>
    <div class="stats">${statsHtml(t, rel, lang)}</div>
  </div>
</div></section>`;
    }
    function contactSection(t) {
        return `<section id="contact" class="sec contact"><div class="wrap">
  <span class="px accent">${t.contactLabel}</span>
  <h2>${t.contactTitle}</h2>
  <p class="lead">${t.contactCopy}</p>
  <div class="mail"><a class="btn primary" href="mailto:${EMAIL}">${EMAIL}</a><button type="button" class="btn" data-copy="${EMAIL}" data-copied="${t.copied}">${t.copy}</button></div>
  <ul class="socials">
${c.site.socials.map(l => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(L(l.label, lang))} ↗</a></li>`).join('')}
<li><a href="${esc(c.media[c.site.pdf].url)}" target="_blank" rel="noopener">${t.ctaPdf} ↗</a></li>
  </ul>
</div></section>`;
    }
    function statsPage() {
        const t = T[lang], rel = lang === 'de' ? '../' : '';
        const altHref = lang === 'de' ? '../stats.html' : 'de/stats.html';
        return `${head(t, `${t.statsTitle} · ${esc(c.site.name)}`, t.statsCopy, rel, altHref)}
<body data-page="stats" data-lang="${lang}">
${hud(t, rel, homeUrl(lang), altHref)}
<main id="main">${statsSection(t, rel, lang)}${contactSection(t)}</main>
${footer(t, rel, lang)}`;
    }
    function worldPage() {
        const t = T[lang], rel = lang === 'de' ? '../' : '';
        const altHref = lang === 'de' ? '../portfolio-world.html' : 'de/portfolio-world.html';
        return `${head(t, `${t.worldTitle} · ${esc(c.site.name)}`, t.worldIdea, rel, altHref)}
<body data-page="world" data-lang="${lang}">
${hud(t, rel, homeUrl(lang), altHref)}
<main id="main" class="world-page"><section class="sec"><div class="wrap">
  <span class="px accent">${t.worldStatus}</span>
  <h1>${t.worldTitle}</h1>
  <p class="lead">${t.worldIdea}</p>
</div></section></main>
${footer(t, rel, lang)}`;
    }
    function indexPage() {
        const t = T[lang], rel = lang === 'de' ? '../' : '', home = './';
        const altHref = lang === 'de' ? '../index.html' : 'de/index.html';
        const desc = L(c.site.seo, lang);
        const nameParts = c.site.name.trim().split(/\s+/);
        const surname = nameParts.pop() ?? '';
        const heroName = nameParts.length ? `${esc(nameParts.join(' '))} <span>${esc(surname)}</span>` : esc(surname);
        return `${head(t, c.site.name + ' · ' + t.role, desc, rel, altHref)}
<body data-page="index" data-lang="${lang}">
${hud(t, rel, home, altHref)}
<main id="main">
<section class="hero"><div class="wrap hero-in">
  <p class="px kicker"><span class="l">${t.kicker[0]}</span><span class="sep"> · </span><span class="r">${t.kicker[1]}</span></p>
  <h1>${heroName}</h1>
  <p class="tagline"><span class="l">${t.tagline[0]}</span> <span class="r">${t.tagline[1]}</span></p>
  <div class="cta-pair">
    <div><a class="btn primary" href="#shelf">${t.ctaStart}</a></div>
  </div>
</div></section>

<section id="shelf" class="sec"><div class="wrap">
  <div class="sec-head"><h2>${t.shelfTitle}</h2></div>
  ${shelf(t, rel, lang)}
</div></section>

<section class="sec"><div class="wrap">
  <div class="sec-head"><span class="px">${t.achLabel}</span><h2>${t.achTitle}</h2><p>${t.achCopy}</p></div>
  <div class="ach" data-ach-list>${ACH.map(a => `<div class="a" data-ach="${a[0]}"><div class="ico">${a[1]}</div><div><b>${a[2][lang === 'de' ? 1 : 0]}</b><span>${a[3][lang === 'de' ? 1 : 0]}</span></div></div>`).join('')}</div>
</div></section>

</main>
${footer(t, rel, lang)}`;
    }
    // ---------- project page ----------
    function projectPage(p) {
        p = proj(p.id);
        const t = T[lang], rel = lang === 'de' ? '../../' : '../';
        const altHref = lang === 'de' ? `../../projects/${p.id}.html` : `../de/projects/${p.id}.html`;
        const homeLang = lang === 'de' ? '../index.html' : '../index.html';
        const order = c.active.map(p => p.id);
        const i = order.indexOf(p.id);
        const prev = proj(order[(i + order.length - 1) % order.length]), next = proj(order[(i + 1) % order.length]);
        const sections = p.sections;
        const hero = image(p.heroAsset, 'hero-media').replace('loading="lazy"', 'fetchpriority="high"') /* on the first screen: load it at once */;
        // the remote always has 4 link keys (so it has the same size on every project): the first 4 links, unused keys stay blank
        const links = p.links.slice(0, 4).map(({ label, url: u, primary }) => { const n = esc(L(label, lang)); return `<a class="btn${primary ? ' primary' : ''}" href="${u}" target="_blank" rel="noopener" title="${n}"><span>${n}</span> ↗</a>`; }).join('')
            + '<span class="btn rc-blank" aria-hidden="true"></span>'.repeat(Math.max(0, 4 - p.links.length));
        // links that do not fit on the remote are listed further down, beside the project text
        const moreLinks = p.links.slice(4).map(({ label, url: u }) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(L(label, lang))} ↗</a></li>`).join('');
        // ---- first screen: everything important without scrolling ----
        // A flat TV (the same .ftv as in the game room of the start page) shows the hero picture with a slim
        // streaming-style info on it: keywords, title, summary and one row of quick facts. Beside it the note
        // "my contribution" (styled as a game manual page) and below it a TV remote; its keys are the project
        // links, its other buttons switch the TV off, hide the info, mute, change the volume and switch channels.
        const kwItems = keywordList(p).map(esc);
        // my contribution: up to 4 fields (short heading + one sentence) like the boxes of a game manual page,
        // exactly the ones filled in in Keystatic; without any the note is left out. Each field gets a controller
        // button as a badge.
        const mineFields = (p.contributions || []).map(f => ({ h: L(f.title, lang), t: L(f.text, lang) })).filter(f => f.h || f.t).slice(0, 4);
        const keys = ['A', 'B', 'X', 'Y'];
        const de = lang === 'de';
        // the gallery as an open photo book; gallery.js turns its pages (more than 8 pictures) and opens the photos
        const photo = g => { const caption = L(g.caption, lang); return `<figure><button type="button" class="g-open" aria-label="${de ? 'Vergrößern' : 'Enlarge'}: ${esc(caption || L(g.asset.alt, lang))}">${renderMedia(g.asset)}</button>${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}</figure>`; };
        const galleryBook = p.gallery.length === 1 ? `<div class="g-single">${photo(p.gallery[0])}</div>`
            : `<div class="book"><div class="book-spreads">${photoBook(p.gallery).map((pages, n) => `<div class="book-spread">${pages.map((photos, side) => `<div class="book-page" data-n="${photos.length}">${photos.map(photo).join('')}<span class="book-no" aria-hidden="true">${n * 2 + side + 1}</span></div>`).join('')}</div>`).join('')}</div></div>`;
        // the role as a sticker on the note, one line per role
        const roles = L(p.role, lang).split(/\r?\n/).map(r => r.trim()).filter(Boolean);
        const roleSticker = roles.length ? `<p class="pf-role"${de && !p.role?.de?.trim() ? ' lang="en"' : ''}><span class="pf-role-in"><small class="px">${de ? 'Rolle' : 'Role'}</small>${roles.map(r => `<b>${esc(r)}</b>`).join('')}</span></p>` : '';
        const myPart = de ? 'Mein Beitrag' : 'My contribution';
        const pawns = `<span class="pf-pawns" aria-hidden="true">${'<i></i>'.repeat(Math.min(p.team, 8))}</span>`;
        const facts = [
            p.year ? ['year', t.year, esc(p.year)] : null,
            L(p.kind, lang) ? ['kind', de ? 'Art' : 'Type', localHTML(p.kind)] : null,
            L(p.time, lang) ? ['time', t.time, localHTML(p.time)] : null,
            ['team', t.team, `${pawns}<span>${esc(p.team === 1 ? t.solo : String(p.team))}</span>`],
            p.tech.length ? ['tech', t.tech, p.tech.map(x => `<span>${esc(x)}</span>`).join('')] : null,
        ].filter(Boolean);
        // Channels 2 and 3 can use this project's media; all others use the shared TV settings.
        // An unassigned number shows snow. Channel media loads only when selected.
        const channels = [2, 3, 4, 5, 6, 7, 8, 9, 10].map(number => {
            const standard = c.tv.channels.find(ch => ch.number === number);
            const override = p.tvOverrides[number];
            return override ? { number, asset: override, caption: override.alt, own: true } : standard;
        }).filter(Boolean);
        const rcLabel = de
            ? { power: 'Fernseher aus/an', mute: 'Stummschalten', up: 'Lauter', down: 'Leiser', chup: 'Nächster Sender', chdown: 'Vorheriger Sender', ch: 'Sender', own: 'Aus diesem Projekt', color: 'Farbtaste', back: 'Sekunden zurück', fwd: 'Sekunden vor', seek: 'Im Video springen' }
            : { power: 'TV off/on', mute: 'Mute', up: 'Volume up', down: 'Volume down', chup: 'Next channel', chdown: 'Previous channel', ch: 'Channel', own: 'From this project', color: 'Colour key', back: 'seconds back', fwd: 'seconds forward', seek: 'Skip in the video' };
        const remote = `<div class="pf-remote">
    <div class="rc-top"><button type="button" class="rc-b rc-power" data-rc="power" aria-label="${rcLabel.power}"></button><button type="button" class="rc-b rc-mute" data-rc="mute" aria-label="${rcLabel.mute}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="spk" d="M3 9h4l5-4v14l-5-4H3z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg></button></div>
    <div class="rc-pad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map(n => n === '1' || p.tvOverrides[n] // channel 1 is always the project
        ? `<button type="button" class="rc-own" data-rc="ch" data-ch="${n}" aria-label="${rcLabel.ch} ${n}: ${rcLabel.own}" title="${rcLabel.own}">${n}</button>`
        : `<button type="button" data-rc="ch" data-ch="${n}" aria-label="${rcLabel.ch} ${n}">${n}</button>`).join('')}</div>
    <div class="rc-rockers">
      <div class="rc-rock"><button type="button" data-rc="up" aria-label="${rcLabel.up}">+</button><span class="px" aria-hidden="true">Vol</span><button type="button" data-rc="down" aria-label="${rcLabel.down}">−</button></div>
      <div class="rc-rock"><button type="button" data-rc="chup" aria-label="${rcLabel.chup}">▲</button><span class="px" aria-hidden="true">CH</span><button type="button" data-rc="chdown" aria-label="${rcLabel.chdown}">▼</button></div>
    </div>
    <div class="rc-colors" role="group" aria-label="${rcLabel.seek}">${[-30, -5, 5, 30].map(s => `<button type="button" data-rc="seek" data-seek="${s}" aria-label="${Math.abs(s)} ${s < 0 ? rcLabel.back : rcLabel.fwd}"><span class="ar" aria-hidden="true">${(s < 0 ? '◀︎' : '▶︎').repeat(Math.abs(s) > 5 ? 2 : 1)}</span><span>${s < 0 ? '−' : '+'}${Math.abs(s)}</span></button>`).join('')}</div>
    <div class="pf-cta">${links}</div>
    <span class="rc-logo px" aria-hidden="true">YS</span>
  </div>`;
        // the note as a page of an old game manual, with the page number 1 at the bottom
        const first = `<section class="pf" aria-labelledby="pf-title">
  <a class="back px pf-back" href="${homeLang}#shelf"><span class="ar">←</span> ${t.back}</a>
  <div class="pf-tv ftv">
    <div class="ftv-screen pf-screen">
      <div class="pf-shot">${hero}</div>
      <div class="pf-osd">
        <header class="pf-head">
          ${kwItems.length ? `<ul class="pf-kw"${de && !p.keywords.de?.trim() ? ' lang="en"' : ''}>${kwItems.map(k => `<li>${k}</li>`).join('')}</ul>` : ''}
          <h1 id="pf-title">${esc(p.title)}</h1>
          <p class="pf-sum">${localHTML(p.summary)}</p>
        </header>
        <dl class="pf-facts">${facts.map(([key, label, v]) => `<div class="pf-f-${key}"><dt class="px">${label}</dt><dd>${v}</dd></div>`).join('')}</dl>
      </div>
      ${channels.map(ch => `<div class="pf-chan" data-ch="${ch.number}"${ch.own ? ' data-own' : ''} data-kind="${ch.asset.kind}" data-src="${esc(ch.asset.url)}" data-alt="${esc(L(ch.asset.alt, lang))}" role="group" aria-label="${esc(L(ch.caption, lang) || (de ? 'Kanal ' : 'Channel ') + ch.number)}" hidden></div>`).join('')}
      <div class="pf-nosig" hidden><span class="px">${de ? 'Kein Signal' : 'No signal'}</span></div>
      <div class="pf-static" aria-hidden="true"></div>
      <div class="pf-msg" aria-live="polite"></div>
    </div>
    <span class="ftv-led" aria-hidden="true"></span><span class="ftv-foot" aria-hidden="true"></span>
    ${consoleWithCart(p, t, rel, homeLang)}
  </div>
  <div class="pf-side">
    ${mineFields.length ? `<div class="pf-mine"><h2 class="pf-mine-h">${myPart}</h2>${roleSticker}
      <ul class="pf-mf" data-n="${mineFields.length}">${mineFields.map((f, i) => `<li><span class="pf-mf-h"><b class="pf-key k-${keys[i]}" aria-hidden="true">${keys[i]}</b>${esc(f.h)}</span>${f.t ? `<span class="pf-mf-box">${esc(f.t)}</span>` : ''}</li>`).join('')}</ul>
      <span class="pf-page" aria-hidden="true">1</span></div>` : ''}
    ${remote}
  </div>
</section>`;
        return `${head(t, `${p.title} · ${esc(c.site.name)}`, L(p.summary, lang), rel, altHref)}
<body data-page="project" data-project="${p.id}" data-lang="${lang}">
${hud(t, rel, homeLang, altHref)}
<main id="main" class="project" data-tier="${esc(p.cartridgeType)}">
<div class="wrap">
  ${first}
  <div class="p-body">
    <article class="story">
      ${sections.map(s => `<section${lang === 'de' && s.fallbackDe ? ' lang="en"' : ''}><h2>${esc(L(s.heading, lang))}</h2>${s.html[lang]}</section>`).join('')}
    </article>
    <aside class="side">
      ${p.specs.length ? `<div class="box"><p class="px accent">${t.specs}</p><dl class="specs">${specs(p).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div>` : ''}
      ${p.creditsHtml?.[lang] ? `<div class="box"><p class="px accent">${t.credits}</p><div class="credits"${lang === 'de' && p.creditsHtml.fallbackDe ? ' lang="en"' : ''}>${p.creditsHtml[lang]}</div></div>` : ''}
      ${moreLinks ? `<div class="box"><p class="px accent">${lang === 'de' ? 'Weitere Links' : 'More links'}</p><ul class="more-links">${moreLinks}</ul></div>` : ''}
    </aside>
  </div>
  ${p.gallery.length ? `<section class="gallery"><p class="px muted">${t.gallery}</p>${galleryBook}</section>` : ''}
  ${p.visible && order.length > 1 ? `<nav class="pager" aria-label="Projects">
    <a href="${prev.id}.html"><span class="px"><span class="ar">←</span> ${t.prev}</span><b>${esc(prev.title)}</b></a>
    <a href="${next.id}.html" class="r"><span class="px">${t.next} <span class="ar">→</span></span><b>${esc(next.title)}</b></a>
  </nav>` : ''}
</div>
</main>
${footer(t, rel, lang)}`;
    }
    // ---------- legal (placeholder, to be checked) ----------
    function legalPage() {
        const t = T[lang], rel = lang === 'de' ? '../' : '';
        const altHref = lang === 'de' ? '../legal.html' : 'de/impressum.html';
        const body = `<h1>${t.legal}</h1><p>${esc(c.site.name)}<br>${esc(L(c.legal.address, lang))}</p><p>${esc(c.site.email)}</p>${c.legal.html[lang]}`;
        return `${head(t, `${t.legal} · ${esc(c.site.name)}`, t.legal, rel, altHref)}
<body data-page="legal" data-lang="${lang}">
${hud(t, rel, './index.html', altHref)}
<main id="main" class="wrap legal">${body}</main>
${footer(t, rel, lang)}`;
    }
    function notFoundPage() { return indexPage().replace(/<main[\s\S]*?<\/main>/, '<main id="main" class="wrap legal"><h1>404</h1><p>'+t.notFound+'</p></main>'); }
    return { indexPage, statsPage, worldPage, projectPage, legalPage, notFoundPage, head, hud, footer };
}
