// Static site generator for Yannik Stamm's portfolio. No dependencies.
// Usage (repo root): node site-src/build.mjs   ->  writes ./site
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'site');
const SRC = path.join(ROOT, 'site-src');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/projects.json'), 'utf8'));
const skills = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/skills.json'), 'utf8'));
const EMAIL = 'yannik.stamm@gmx.net';
// changes whenever style.css or app.js change, so browsers never keep a stale copy
const ASSET_V = crypto.createHash('sha1').update(fs.readFileSync(path.join(SRC, 'style.css'))).update(fs.readFileSync(path.join(SRC, 'app.js'))).digest('hex').slice(0, 8);
const LANGS = ['en', 'de'];

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const L = (v, lang) => (v && typeof v === 'object' && !Array.isArray(v)) ? (v[lang] ?? v.en) : v;

// ---------- Tony Blob review from markdown ----------
function parseReview(md, lang) {
  md = md.replace(/\r\n?/g, '\n');
  const part = md.split(lang === 'en' ? '## EN' : '## DE')[1].split('\n---')[0];
  return part.split(/\n\s*\n/).map(s => s.replace(/\n/g, ' ').trim())
    .filter(s => s.startsWith('**') && !s.startsWith('**Credits'))
    .map(s => { const m = s.match(/^\*\*(.+?)\*\*\s*(.*)$/); return { h: m[1], p: m[2] }; });
}
const tonyMd = fs.readFileSync(path.join(ROOT, 'content/tonyblob-review.md'), 'utf8');
const tony = data.projects.find(p => p.id === 'tony-blob');
tony.review = { en: parseReview(tonyMd, 'en'), de: parseReview(tonyMd, 'de') };

// ---------- media per project ----------
const MEDIA = {
  'wuehans': { tile: 'wuehans-desk', hero: 'wuehans-desk', gallery: [
    ['wuehans-console', 'The wueHans console: 3D-printed case, screen and speakers.', 'Die wueHans-Konsole: 3D-gedrucktes Gehäuse, Bildschirm und Lautsprecher.'],
    ['wuehans-photo-2', 'wueHans running a game.', 'wueHans mit laufendem Spiel.'],
    ['wuehans-htd', 'Hans Tower Defence, made by jam participants.', 'Hans Tower Defence, von Jam-Teilnehmern.', true],
    ['wuehans-cowshooter', 'Cow Shooter, Yannik’s own game for the console.', 'Cow Shooter, Yanniks eigenes Spiel für die Konsole.'],
    ['wuehans-jam-poster', 'Poster for the wueHans game jam.', 'Plakat zum wueHans-Gamejam.'],
    ['wuehans-talk', 'Talk: “Zur eigenen Spielekonsole” (German).', 'Vortrag: „Zur eigenen Spielekonsole“.']] },
  'crocodile-invasion': { tile: 'croc-gameplay', hero: 'croc-gameplay', gallery: [] },
  'tony-blob': { tile: 'tony-title', hero: 'tony-orbit', video: 'tonyblob-showreel', gallery: [
    ['tony-orbit', 'The sandbox: a chain-link pen in an oversized living room.', 'Der Sandkasten: ein Drahtgehege in einem riesigen Wohnzimmer.'],
    ['tony-slowmo', 'Squash and stretch in slow motion.', 'Squash & Stretch in Zeitlupe.'],
    ['tony-cannon', 'Two cannons in a row send Tony across the room.', 'Zwei Kanonen schicken Tony quer durch den Raum.'],
    ['tony-plan', 'Level layout from above.', 'Das Level von oben.']] },
  'mitzi': { tile: 'mitzi-title', hero: 'mitzi-title', gallery: [
    ['mitzi-cover', 'Key art.', 'Key Art.'],
    ['mitzi-character', 'One of the barn’s residents.', 'Eine Bewohnerin der Scheune.']] },
  'hungry-ant': { tile: 'ant-cover', hero: 'ant-gameplay', gallery: [['ant-cover', 'Title screen.', 'Titelbild.']] },
  'phoebus': { tile: 'phoebus-gameplay', hero: 'phoebus-gameplay', pixel: true, gallery: [] },
  'cityplan': { tile: 'cityplan-cover', hero: 'cityplan-cover', gallery: [] }
};
// cartridge type by importance, one shelf row per type (also the order of the project pager):
// n64 = main projects, gba = regular projects, ds = small but fun projects
const TIER = { 'wuehans': 'n64', 'tony-blob': 'n64', 'crocodile-invasion': 'gba', 'mitzi': 'gba', 'phoebus': 'gba',
  'hungry-ant': 'ds', 'cityplan': 'ds', 'music': 'ds' };
const SHELF = ['wuehans', 'tony-blob', 'crocodile-invasion', 'mitzi', 'phoebus', 'hungry-ant', 'cityplan', 'music'];

// ---------- strings ----------
const T = {
  en: { lang: 'en', other: 'de', otherLabel: 'DE', role: 'Technical Game Designer', explored: 'Explored',
    nav: [['#shelf', 'Projects'], ['#stats', 'Stats'], ['#music', 'Music'], ['#contact', 'Contact']],
    kicker: ['Technical Game Designer', 'Systems · Gameplay · Game Feel'],
    tagline: ['B.Sc. Games Engineering, M.Sc. in Copenhagen.', 'I build systems that feel good to play.'],
    ctaStartCap: 'Open cartridges to earn XP', ctaStart: 'Press start', ctaPdfCap: 'In a rush? Everything on one PDF', ctaPdf: 'Portfolio PDF',
    shelfTitle: 'Cartridge shelf', shelfCopy: 'Every project at a glance. Hover for roles, open a cartridge for the full story.',
    team: 'Team', solo: 'Solo', featured: 'Featured', music: 'Music', musicKind: 'Reaper · OSTs & arrangements',
    featLabel: 'Featured cartridge', featCta: 'Read the case study',
    statsLabel: 'Character sheet', statsTitle: 'Stats', statsCopy: 'Every stat is backed by a project. Hover or focus a stat to see where it was used.',
    proven: 'Proven in', cls: 'Class', base: 'Base', origin: 'Origin', quest: 'Quest', perks: 'Perks', years: 'yrs',
    portraitNote: 'Portrait: AI-generated placeholder',
    achLabel: 'Achievements', achTitle: 'Small rewards', achCopy: 'Explore the site to unlock them. They never get in the way, and you can reset them at the bottom of the page.',
    musicLabel: 'Side quest', musicTitle: 'Music', musicCopy: 'I also write music, mostly in the style of video games and mostly for video games, plus orchestral and piano arrangements of game music I love.',
    contactLabel: 'Press start', contactTitle: 'Let’s make games', contactCopy: 'Looking for a technical game designer or gameplay programmer? Write me.',
    copy: 'Copy', copied: 'Copied', back: 'Cartridge shelf', year: 'Year', time: 'Time', roles: 'Role', tech: 'Tech', credits: 'Credits',
    links: 'Links', next: 'Next cartridge', prev: 'Previous cartridge', specs: 'Specs', gallery: 'Gallery',
    showcaseNote: 'Showcase capture: camera and route in most shots are scripted with a custom mod; the cannon shot uses the game’s real physics.',
    reviewNote: 'Playtest notes', caseNote: 'Case study', reset: 'Reset progress', legal: 'Legal notice', privacy: 'Privacy',
    secret: 'Press ↑↑↓↓←→←→BA', toastSmall: 'Achievement unlocked', xp: 'XP' },
  de: { lang: 'de', other: 'en', otherLabel: 'EN', role: 'Technischer Game Designer', explored: 'Erkundet',
    nav: [['#shelf', 'Projekte'], ['#stats', 'Werte'], ['#music', 'Musik'], ['#contact', 'Kontakt']],
    kicker: ['Technischer Game Designer', 'Systeme · Gameplay · Game Feel'],
    tagline: ['B.Sc. Games Engineering, M.Sc. in Kopenhagen.', 'Ich baue Systeme, die sich gut spielen.'],
    ctaStartCap: 'Cartridges öffnen, XP sammeln', ctaStart: 'Press start', ctaPdfCap: 'Wenig Zeit? Alles als PDF', ctaPdf: 'Portfolio-PDF',
    shelfTitle: 'Cartridge-Regal', shelfCopy: 'Alle Projekte auf einen Blick. Darüberfahren zeigt die Rollen, eine Cartridge öffnet die ganze Geschichte.',
    team: 'Team', solo: 'Allein', featured: 'Highlight', music: 'Musik', musicKind: 'Reaper · OSTs & Arrangements',
    featLabel: 'Highlight-Cartridge', featCta: 'Zur Fallstudie',
    statsLabel: 'Charakterbogen', statsTitle: 'Werte', statsCopy: 'Jeder Wert ist mit einem Projekt belegt. Darüberfahren oder antippen zeigt, wo er eingesetzt wurde.',
    proven: 'Belegt in', cls: 'Klasse', base: 'Basis', origin: 'Herkunft', quest: 'Quest', perks: 'Perks', years: 'J.',
    portraitNote: 'Porträt: KI-generierter Platzhalter',
    achLabel: 'Achievements', achTitle: 'Kleine Belohnungen', achCopy: 'Beim Erkunden der Seite schaltest du sie frei. Sie stören nie und lassen sich unten auf der Seite zurücksetzen.',
    musicLabel: 'Nebenquest', musicTitle: 'Musik', musicCopy: 'Ich schreibe auch Musik, meist im Stil von Videospielen und meist für Videospiele, dazu Orchester- und Klavier-Arrangements von Spielemusik, die ich mag.',
    contactLabel: 'Press Start', contactTitle: 'Lass uns Spiele machen', contactCopy: 'Du suchst einen Technical Game Designer oder Gameplay-Programmierer? Schreib mir.',
    copy: 'Kopieren', copied: 'Kopiert', back: 'Cartridge-Regal', year: 'Jahr', time: 'Dauer', roles: 'Rolle', tech: 'Technik', credits: 'Credits',
    links: 'Links', next: 'Nächste Cartridge', prev: 'Vorherige Cartridge', specs: 'Specs', gallery: 'Galerie',
    showcaseNote: 'Showcase-Aufnahmen: Kamera und Route sind in den meisten Szenen per eigenem Mod gescriptet, die Kanonen-Szene nutzt die echte Spielphysik.',
    reviewNote: 'Playtest-Notizen', caseNote: 'Fallstudie', reset: 'Fortschritt zurücksetzen', legal: 'Impressum', privacy: 'Datenschutz',
    secret: 'Drück ↑↑↓↓←→←→BA', toastSmall: 'Achievement freigeschaltet', xp: 'XP' }
};
const ACH = [
  ['boot', '▶', ['First Boot', 'Erster Start'], ['Open your first cartridge', 'Erste Cartridge öffnen']],
  ['hw', '⚙', ['Hardware Hacker', 'Hardware-Hacker'], ['Open wueHans', 'wueHans öffnen']],
  ['bounce', '●', ['Bounce Master', 'Bounce-Meister'], ['Open Tony Blob’s Pro Bouncer', 'Tony Blob’s Pro Bouncer öffnen']],
  ['music', '♪', ['Composer', 'Komponist'], ['Visit the music section', 'Den Musikbereich besuchen']],
  ['stats', '↑', ['Stat Check', 'Werte geprüft'], ['Inspect a stat', 'Einen Wert ansehen']],
  ['all', '★', ['Completionist', 'Komplettist'], ['Open all 7 cartridges', 'Alle 7 Cartridges öffnen']],
  ['egg', '?', ['Secret Bounce', 'Geheimer Sprung'], ['Find the secret code', 'Den Geheimcode finden']]
];

// ---------- helpers ----------
const proj = id => data.projects.find(p => p.id === id);
const img = (name, rel, alt, cls = '', sizes = '') => `<img src="${rel}assets/img/${name}.webp" alt="${esc(alt)}" loading="lazy" decoding="async"${cls ? ` class="${cls}"` : ''}>`;
const projUrl = (id, rel) => `${rel}projects/${id}.html`;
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
<meta property="og:image" content="${rel}assets/img/wuehans-desk.webp">
<link rel="alternate" hreflang="${t.other}" href="${altHref}">
<link rel="icon" href="${rel}assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${rel}assets/fonts/chakra-petch-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${rel}assets/style.css?v=${ASSET_V}">
<script defer src="${rel}assets/app.js?v=${ASSET_V}"></script>
</head>`;
}

function hud(t, rel, home, altHref) {
  const nav = t.nav.map(([h, l]) => `<a href="${home}${h}">${l}</a>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="hud"><div class="wrap">
  <a class="logo" href="${home}"><b>YS</b><span>Yannik Stamm</span></a>
  <nav class="nav" aria-label="Main">${nav}</nav>
  <div class="xp" title="${t.explored}"><span class="px lbl">${t.explored}</span><div class="xp-bar" aria-hidden="true"><i data-xp-fill></i></div><span class="px"><strong data-xp-count>0/7</strong> · <span data-xp-pts>0</span> ${t.xp}</span></div>
  <a class="lang px" href="${altHref}" hreflang="${t.other}" lang="${t.other}">${t.otherLabel}</a>
</div></header>`;
}

function footer(t, rel, lang) {
  const legalHref = `${rel}${lang === 'de' ? 'de/impressum' : 'legal'}.html`;
  return `<footer class="foot"><div class="wrap">
  <span>© ${new Date().getFullYear()} Yannik Stamm</span>
  <a href="${legalHref}">${t.legal} · ${t.privacy}</a>
  <button type="button" class="linkbtn" data-reset>${t.reset}</button>
  <span class="secret muted">${t.secret}</span>
</div></footer>
<div class="toast" data-toast role="status" aria-live="polite"><div class="ico" data-toast-ico>★</div><div><small>${t.toastSmall}</small><b data-toast-title></b></div></div>
<canvas class="egg" data-egg aria-hidden="true"></canvas>
<script type="application/json" id="ach-data">${JSON.stringify(ACH.map(a => ({ id: a[0], ico: a[1], t: a[2][lang === 'de' ? 1 : 0] })))}</script>
</body></html>`;
}

// ---------- index ----------
// A project as a cartridge seen from the front, plus a shelf tag hanging from the plank below it.
// The type (TIER) sets shape, size and colour. The module itself only carries the game's picture:
// .body is the drawn cartridge (.shell plastic, .d1/.d2 moulded details, .label the picture, .mark insert arrow);
// .tag holds quest type, year, title, kind/team and (on hover/focus) the roles.
function cartShell(id, href, art, title, year, meta, roles, extra, lang) {
  const tr = TIER[id];
  return `<div class="slot n-${tr}"><a class="cart t-${tr}" href="${href}" data-cart="${id}" data-tier="${tr}">
<span class="body"><span class="shell" aria-hidden="true"></span><span class="d1" aria-hidden="true"></span><span class="d2" aria-hidden="true"></span>
<span class="label">${art}</span><span class="mark" aria-hidden="true"></span>${extra}</span>
<span class="tag">${year ? `<span class="tq px"><span>${year}</span></span>` : '<span class="tq px"></span>'}
<h3>${title}</h3><span class="meta">${meta}</span><span class="roles">${roles}</span></span></a></div>`;
}
function tile(id, t, rel, lang) {
  if (id === 'music') {
    const roles = `<span>${lang === 'de' ? 'Komponist' : 'Composer'}</span><span>${lang === 'de' ? 'Arrangeur' : 'Arranger'}</span>`;
    return cartShell('music', '#music', '<span class="music-art" aria-hidden="true"><span>♪</span><span>♫</span><span>♪</span></span>', t.music, '', t.musicKind, roles, '', lang);
  }
  const p = proj(id), m = MEDIA[id];
  const roles = L(p.roles, lang).slice(0, 3).map(r => `<span>${esc(r)}</span>`).join('');
  const art = m.pixel ? img(m.tile, rel, '', 'pixel') : img(m.tile, rel, '');
  const meta = `${esc(L(p.kind, lang).split(' · ')[0])} · ${esc(teamTxt(p, t))}`;
  const extra = `${p.featured ? `<span class="badge">${t.featured}</span>` : ''}<span class="done px" aria-hidden="true">✓</span>`;
  return cartShell(id, projUrl(id, rel), art, esc(p.title), esc(p.year), meta, roles, extra, lang);
}

// ---------- layout experiments (temporary; switched with the "Layout" buttons, ?layout=0..4) ----------
// Everything a layout needs to know about one project.
function info(id, t, rel, lang) {
  const tr = TIER[id], de = lang === 'de';
  if (id === 'music') return { id, tr, href: '#music', title: t.music, year: '',
    art: '<span class="music-art" aria-hidden="true"><span>♪</span><span>♫</span><span>♪</span></span>',
    kw: ['Reaper', de ? 'Komposition' : 'Composition', 'Arrangements'], meta: t.musicKind,
    sum: de ? 'Musik im Stil von Videospielen, meist für Videospiele, dazu Orchester- und Klavier-Arrangements.' : 'Music in the style of video games, mostly for video games, plus orchestral and piano arrangements.' };
  const p = proj(id), m = MEDIA[id];
  return { id, tr, href: projUrl(id, rel), title: esc(p.title), year: esc(p.year),
    art: m.pixel ? img(m.tile, rel, '', 'pixel') : img(m.tile, rel, ''),
    kw: p.tech.map(esc), meta: `${esc(L(p.kind, lang).split(' · ')[0])} · ${esc(teamTxt(p, t))} · ${esc(L(p.time, lang))}`,
    sum: esc(L(p.summary, lang)) };
}
// just the drawn module as a link (no shelf tag); same markup the insert animation clones
const cartOnly = (g, cls = '') => `<a class="cart t-${g.tr}${cls}" href="${g.href}" data-cart="${g.id}" data-tier="${g.tr}" aria-label="${g.title}">
<span class="body"><span class="shell" aria-hidden="true"></span><span class="d1" aria-hidden="true"></span><span class="d2" aria-hidden="true"></span>
<span class="label">${g.art}</span><span class="mark" aria-hidden="true"></span><span class="done px" aria-hidden="true">✓</span></span></a>`;
const kwHtml = g => `<span class="kw">${g.kw.map(k => `<span>${k}</span>`).join('')}</span>`;
// info card shown for the hovered / focused module
const infoCard = (g, cls = '', more = true) => `<div class="pinfo t-${g.tr} ${cls}" aria-hidden="true"><span class="tq px">${g.year ? `<span>${g.year}</span>` : ''}</span>
<b class="tt">${g.title}</b>${kwHtml(g)}${more ? `<span class="meta">${g.meta}</span><span class="sum">${g.sum}</span>` : ''}</div>`;
const byTier = (all, tr) => all.filter(g => g.tr === tr);

// 1 · stepped stand per type: each module stands one step higher and further back than the one before
function layoutSteps(all, t, lang) {
  return ['n64', 'gba', 'ds'].map(tr => {
    const gs = byTier(all, tr), n = gs.length;
    // back to front in the DOM so the front module paints on top
    const items = gs.map((g, i) => ({ g, k: i })).reverse()
      .map(({ g, k }) => `<div class="st-it${k === 0 ? ' front' : ''}" data-k="${k}" style="--k:${k}">${cartOnly(g)}<span class="st-tread" aria-hidden="true"></span>${infoCard(g, 'st-info', false)}</div>`).join('');
    // fixed hit areas in the resting positions, above all modules: a lifted, enlarged module never covers the others
    const hits = gs.map((g, k) => k).reverse().map(k => `<span class="st-hit" data-k="${k}" style="--k:${k}" aria-hidden="true"></span>`).join('');
    return `<div class="stand st-${tr}" style="--n:${n}"><div class="st-body"><div class="st-steps">${items}${hits}</div>
<div class="st-plate" aria-hidden="true"></div></div></div>`;
  }).join('');
}

// 3 · tower: modules lie on their side, top edge with its end label (keywords) facing out.
// Hover/focus: the module slides out of the tower to the right, then turns over to show its front and the info.
// .tw-fly carries the slide, .tw-flip the turn; .sp is the top edge, .tw-back the module's front side.
// .tw-infobox is the info card: it does not fly or turn, it appears at once on the stage under the module.
function layoutTower(all, t, lang) {
  const items = all.map(g => `<div class="tw-it t-${g.tr}"><span class="tw-slot" aria-hidden="true"></span>
<div class="tw-fly"><div class="tw-flip"><a class="spine" href="${g.href}" data-cart="${g.id}" aria-label="${g.title}"><span class="sp-end" aria-hidden="true"></span>
<span class="sp-label"><span class="sp-art" aria-hidden="true">${g.art}</span><span class="sp-kw">${g.kw.join(' · ')}</span></span><span class="sp-end" aria-hidden="true"><span class="done px">✓</span></span></a>
<div class="tw-back"><div class="tw-face tw-cartface">${cartOnly(g)}</div></div></div></div><div class="tw-infobox">${infoCard(g, 'tw-info')}</div></div>`).join('');
  return `<div class="tower"><span class="tw-lights" aria-hidden="true"><i></i><i></i><i></i></span><div class="tw-head"><span class="px">YS</span><b>${lang === 'de' ? 'Projektsammlung' : 'Project collection'}</b></div><div class="tw-stack">${items}</div>
<div class="tw-base" aria-hidden="true"><span class="tw-grill"></span><span class="tw-count px">${String(all.length).padStart(2, '0')} ${lang === 'de' ? 'Module' : 'carts'}</span><span class="tw-led"></span><span class="tw-grill"></span></div><div class="tw-feet" aria-hidden="true"></div><span class="tw-stage" aria-hidden="true"></span>
<div class="tv" aria-hidden="true"><span class="tv-ant"><i></i><i></i></span><div class="tv-bezel"><div class="tv-screen"><span class="tv-idle px">Insert cartridge<br><span class="tv-arrow">&#9664;</span></span></div></div>
<div class="tv-panel"><span class="tv-badge px">YS</span><span class="tv-grill"></span><span class="tv-gap"></span><b class="tv-led"></b><span class="tv-pwr"></span><i class="tv-knob"></i><i class="tv-knob"></i></div></div>
<div class="room-con rc-n64" data-room-con="n64" aria-hidden="true"><svg class="rc-svg" viewBox="0 0 260 73" preserveAspectRatio="none"><rect class="n-dark" x="2" y="63" width="52" height="10" rx="3"/><rect class="n-dark" x="206" y="63" width="52" height="10" rx="3"/><rect class="n-dark" x="7" y="52" width="246" height="14" rx="3"/><path class="n-top" d="M38 26 L50 8 Q52 5 56 5 H204 Q208 5 210 8 L222 26 Z"/><rect class="n-pwr-slot" x="60" y="6.5" width="20" height="5" rx="2.5"/><rect class="n-pwr" x="61" y="7.3" width="9" height="3.4" rx="1.7"/><rect class="n-pwr-slot" x="180" y="6.5" width="20" height="5" rx="2.5"/><path class="n-body" d="M45 64 V31 Q45 26 52 25 C80 21 102 2 130 2 C158 2 180 21 208 25 Q215 26 215 31 V64 Z"/><path class="n-body" d="M47 30 H10 Q0 30 0 40 V47 Q0 57 10 57 H47 Z"/><path class="n-body" d="M213 30 H250 Q260 30 260 40 V47 Q260 57 250 57 H213 Z"/><path class="n-win" d="M108 12 H152 Q157 12 157 17 V33 Q157 39 151 39 H109 Q103 39 103 33 V17 Q103 12 108 12 Z"/><text class="n-logo" x="130" y="23" text-anchor="middle">YS</text><rect class="n-c1" x="122" y="27" width="5" height="5"/><rect class="n-c2" x="127.5" y="27" width="5" height="5"/><rect class="n-c3" x="133" y="27" width="5" height="5"/><circle class="n-port" cx="63" cy="45" r="11"/><rect class="n-plug" x="56" y="41" width="14" height="8" rx="4"/><circle class="n-pin" cx="59.5" cy="45" r="1.2"/><circle class="n-pin" cx="63" cy="45" r="1.2"/><circle class="n-pin" cx="66.5" cy="45" r="1.2"/><circle class="n-port" cx="91" cy="45" r="11"/><rect class="n-plug" x="84" y="41" width="14" height="8" rx="4"/><circle class="n-pin" cx="87.5" cy="45" r="1.2"/><circle class="n-pin" cx="91" cy="45" r="1.2"/><circle class="n-pin" cx="94.5" cy="45" r="1.2"/><circle class="n-port" cx="169" cy="45" r="11"/><rect class="n-plug" x="162" y="41" width="14" height="8" rx="4"/><circle class="n-pin" cx="165.5" cy="45" r="1.2"/><circle class="n-pin" cx="169" cy="45" r="1.2"/><circle class="n-pin" cx="172.5" cy="45" r="1.2"/><circle class="n-port" cx="197" cy="45" r="11"/><rect class="n-plug" x="190" y="41" width="14" height="8" rx="4"/><circle class="n-pin" cx="193.5" cy="45" r="1.2"/><circle class="n-pin" cx="197" cy="45" r="1.2"/><circle class="n-pin" cx="200.5" cy="45" r="1.2"/><ellipse class="n-dark" cx="130" cy="54" rx="6" ry="1.6"/><circle class="n-led" cx="58" cy="30" r="2"/></svg><span class="mouth"></span></div>
<div class="room-con rc-gba" data-room-con="gba" aria-hidden="true"><span class="mouth"></span><svg class="rc-svg" viewBox="0 0 144.5 82" preserveAspectRatio="none"><path class="g-sh" d="M8 12 Q8 1 20 1 H40 Q44 1 44 5 V12 Z"/><path class="g-sh" d="M136.5 12 Q136.5 1 124.5 1 H104.5 Q100.5 1 100.5 5 V12 Z"/><path class="g-body" d="M24 4 H120.5 C134 4 143.5 13 143.5 31 V52 C143.5 70 134 80 118 80.5 Q72.25 82 26.5 80.5 C10.5 80 1 70 1 52 V31 C1 13 10.5 4 24 4 Z"/><path class="g-bez" d="M37 8 H107.5 Q111.5 8 111.5 12 V66 Q111.5 75 102.5 75 H42 Q33 75 33 66 V12 Q33 8 37 8 Z"/><text class="g-txt" x="72.25" y="70.5" text-anchor="middle">YS ADVANCE</text><path class="g-pad" d="M15 28 H21 V33.5 H26.5 V39.5 H21 V45 H15 V39.5 H9.5 V33.5 H15 Z"/><circle class="g-btn" cx="27" cy="59" r="2.4"/><circle class="g-btn" cx="27" cy="67" r="2.4"/><circle class="g-btn" cx="119" cy="39" r="5.6"/><circle class="g-btn" cx="132" cy="33" r="5.6"/><line class="g-spk" x1="121.0" y1="66.0" x2="129.0" y2="52.0"/><line class="g-spk" x1="123.6" y1="65.8" x2="131.6" y2="51.8"/><line class="g-spk" x1="126.2" y1="65.6" x2="134.2" y2="51.6"/><line class="g-spk" x1="128.8" y1="65.4" x2="136.8" y2="51.4"/><line class="g-spk" x1="131.4" y1="65.2" x2="139.4" y2="51.2"/><circle class="g-led" cx="119" cy="15" r="1.6"/></svg><span class="rc-scr"><span class="logo-ys">YS</span></span></div>
<div class="room-con rc-ds" data-room-con="ds" aria-hidden="true"><span class="rc-lid"><span class="rc-spk l"></span><span class="rc-scr"><span class="logo-ys">YS</span></span><span class="rc-spk r"></span></span>
<span class="rc-base"><span class="rc-scr"></span><span class="rc-pad"></span><span class="rc-abxy"></span><span class="rc-ss"></span></span><span class="rc-hinge"><i></i></span><span class="mouth"></span></div></div>`;
}

function shelfLayouts(t, rel, lang) {
  const all = SHELF.map(id => info(id, t, rel, lang));
  const names = lang === 'de'
    ? [[0, 'Aktuell · Regalbretter'], [1, '1 · Treppe'], [3, '3 · Turm']]
    : [[0, 'Current · shelf planks'], [1, '1 · Steps'], [3, '3 · Tower']];
  const bar = `<div class="layout-switch" role="group" aria-label="Shelf layout (comparison, temporary)"><span class="px">Layout</span>${names.map(([i, n]) => `<button type="button" data-layout-set="${i}" aria-pressed="${i === 0}">${n}</button>`).join('')}</div>`;
  return `${bar}
<div class="shelf" data-layout="0">${SHELF.map(id => tile(id, t, rel, lang)).join('')}</div>
<div class="lay lay-1" data-layout="1" hidden>${layoutSteps(all, t, lang)}</div>
<div class="lay lay-3" data-layout="3" hidden>${layoutTower(all, t, lang)}</div>`;
}

function statsHtml(t, rel, lang) {
  return skills.groups.map(g => `<div class="stat-group"><h3>${esc(L(g.name, lang))}<span class="px">LV</span></h3>${g.items.map(s => {
    const nm = L(s.name, lang);
    const proof = s.proof.map(id => `<a href="${projUrl(id, rel)}">${esc(proj(id).title)}</a>`).join(', ');
    const yrs = s.years ? `<small>${s.years} ${t.years}</small>` : '';
    return `<div class="stat" tabindex="0" data-stat aria-label="${esc(nm)}: level ${s.lv} of 10">
<div class="row"><span class="name">${esc(nm)}</span><span class="lv px">LV ${String(s.lv).padStart(2, '0')}${yrs}</span></div>
<div class="pips" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i${i < s.lv ? ' class="on"' : ''}></i>`).join('')}</div>
${proof ? `<p class="proof">${t.proven}: ${proof}</p>` : ''}</div>`;
  }).join('')}</div>`).join('');
}

function indexPage(lang) {
  const t = T[lang], rel = lang === 'de' ? '../' : '', home = './';
  const altHref = lang === 'de' ? '../index.html' : 'de/index.html';
  const w = proj('wuehans');
  const music = data.more.find(m => m.id === 'music');
  const desc = lang === 'de' ? 'Portfolio von Yannik Stamm, Technischer Game Designer: Systeme, Gameplay, Game Feel. Projekte von Unity-Spielen bis zur eigenen FPGA-Spielkonsole.' : 'Portfolio of Yannik Stamm, technical game designer: systems, gameplay, game feel. Projects from Unity games to a custom FPGA game console.';
  return `${head(t, 'Yannik Stamm · ' + t.role, desc, rel, altHref)}
<body data-page="index" data-lang="${lang}">
${hud(t, rel, home, altHref)}
<main id="main">
<section class="hero"><div class="wrap hero-in">
  <p class="px kicker"><span class="l">${t.kicker[0]}</span><span class="sep"> · </span><span class="r">${t.kicker[1]}</span></p>
  <h1>Yannik <span>Stamm</span></h1>
  <p class="tagline"><span class="l">${t.tagline[0]}</span> <span class="r">${t.tagline[1]}</span></p>
  <div class="cta-pair">
    <div><a class="btn primary" href="#shelf"><kbd>A</kbd>${t.ctaStart}</a></div>
  </div>
</div></section>

<section id="shelf" class="sec"><div class="wrap">
  <div class="sec-head"><h2>${t.shelfTitle}</h2><p>${t.shelfCopy}</p></div>
  ${shelfLayouts(t, rel, lang)}
</div></section>

<section class="sec feat"><div class="wrap feat-grid">
  <div>
    <span class="px accent">${t.featLabel}</span>
    <h2>wueHans</h2>
    <p class="lead">${esc(L(w.summary, lang))}</p>
    <p>${esc(L(w.case_study, lang)[1].p)}</p>
    <a class="btn primary" href="${projUrl('wuehans', rel)}"><kbd>A</kbd>${t.featCta}</a>
  </div>
  <div>
    ${img('wuehans-photo-2', rel, 'wueHans running a game', 'feat-img')}
    <dl class="specs">${w.specs.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
  </div>
</div></section>

<section id="stats" class="sec"><div class="wrap">
  <div class="sec-head"><span class="px">${t.statsLabel}</span><h2>${t.statsTitle}</h2><p>${t.statsCopy}</p></div>
  <div class="sheet">
    <aside class="pcard">
      <figure>${img('portrait', rel, 'Yannik Stamm')}<figcaption>${t.portraitNote}</figcaption></figure>
      <dl>
        <dt class="px">${t.cls}</dt><dd>${t.role}</dd>
        <dt class="px">${t.base}</dt><dd>${lang === 'de' ? 'Kopenhagen, Dänemark' : 'Copenhagen, Denmark'}</dd>
        <dt class="px">${t.origin}</dt><dd>Hausen, ${lang === 'de' ? 'Deutschland' : 'Germany'}</dd>
        <dt class="px">Level</dt><dd>23</dd>
        <dt class="px">${t.quest}</dt><dd>M.Sc. Visual Game &amp; Media Design</dd>
      </dl>
      <div><p class="px muted">${t.perks}</p><div class="perks">${skills.perks[lang].map(p => `<span>${esc(p)}</span>`).join('')}</div></div>
    </aside>
    <div class="stats">${statsHtml(t, rel, lang)}</div>
  </div>
</div></section>

<section id="music" class="sec" data-music><div class="wrap music-grid">
  <div class="sec-head"><span class="px">${t.musicLabel}</span><h2>${t.musicTitle}</h2><p>${t.musicCopy}</p></div>
  <ul class="tracks">${music.links.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener"><span class="px" aria-hidden="true">▶</span>${esc(n)}<span class="ext" aria-hidden="true">↗</span></a></li>`).join('')}</ul>
</div></section>

<section class="sec"><div class="wrap">
  <div class="sec-head"><span class="px">${t.achLabel}</span><h2>${t.achTitle}</h2><p>${t.achCopy}</p></div>
  <div class="ach" data-ach-list>${ACH.map(a => `<div class="a" data-ach="${a[0]}"><div class="ico">${a[1]}</div><div><b>${a[2][lang === 'de' ? 1 : 0]}</b><span>${a[3][lang === 'de' ? 1 : 0]}</span></div></div>`).join('')}</div>
</div></section>

<section id="contact" class="sec contact"><div class="wrap">
  <span class="px accent">${t.contactLabel}</span>
  <h2>${t.contactTitle}</h2>
  <p class="lead">${t.contactCopy}</p>
  <div class="mail"><a class="btn primary" href="mailto:${EMAIL}"><kbd>A</kbd>${EMAIL}</a><button type="button" class="btn" data-copy="${EMAIL}" data-copied="${t.copied}">${t.copy}</button></div>
  <ul class="socials">
    <li><a href="https://byter64.itch.io" target="_blank" rel="noopener">itch.io ↗</a></li>
    <li><a href="https://github.com/Byter64" target="_blank" rel="noopener">GitHub ↗</a></li>
    <li><a href="https://soundcloud.com/user-569467534" target="_blank" rel="noopener">SoundCloud ↗</a></li>
    <li><a href="${rel}assets/Yannik-Stamm-Portfolio.pdf" target="_blank" rel="noopener">${t.ctaPdf} ↗</a></li>
  </ul>
</div></section>
</main>
${footer(t, rel, lang)}`;
}

// ---------- project page ----------
function projectPage(p, lang) {
  const t = T[lang], rel = lang === 'de' ? '../../' : '../', home = rel + (lang === 'de' ? 'de/' : '') + 'index.html';
  const altHref = lang === 'de' ? `../../projects/${p.id}.html` : `../de/projects/${p.id}.html`;
  const homeLang = lang === 'de' ? '../index.html' : '../index.html';
  const m = MEDIA[p.id];
  const order = SHELF.filter(id => id !== 'music');
  const i = order.indexOf(p.id);
  const prev = proj(order[(i + order.length - 1) % order.length]), next = proj(order[(i + 1) % order.length]);
  const sections = L(p.case_study || p.review, lang) || [];
  const note = p.case_study ? t.caseNote : t.reviewNote;
  const hero = m.video
    ? `<video class="hero-media" autoplay muted loop playsinline preload="metadata" poster="${rel}assets/img/${m.hero}.webp" aria-label="${esc(p.title)} showreel"><source src="${rel}assets/video/${m.video}.webm" type="video/webm"><source src="${rel}assets/video/${m.video}.mp4" type="video/mp4"></video>`
    : img(m.hero, rel, p.title, 'hero-media' + (m.pixel ? ' pixel' : '')).replace('loading="lazy"', 'loading="eager"');
  const links = p.links.map(([n, u]) => `<a class="btn${/^Play/.test(n) ? ' primary' : ''}" href="${u}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join('');
  return `${head(t, `${p.title} · Yannik Stamm`, L(p.summary, lang), rel, altHref)}
<body data-page="project" data-project="${p.id}" data-lang="${lang}">
${hud(t, rel, homeLang, altHref)}
<main id="main" class="project">
<div class="wrap">
  <a class="back px" href="${homeLang}#shelf"><span class="ar">←</span> ${t.back}</a>
  <header class="p-head">
    <span class="px accent">${esc(L(p.kind, lang))}</span>
    <h1>${esc(p.title)}</h1>
    <p class="lead">${esc(L(p.summary, lang))}</p>
    <dl class="meta">
      <div><dt class="px">${t.year}</dt><dd>${esc(p.year)}</dd></div>
      <div><dt class="px">${t.time}</dt><dd>${esc(L(p.time, lang))}</dd></div>
      <div><dt class="px">${t.team}</dt><dd>${esc(teamTxt(p, t).replace(t.team + ' ', ''))}</dd></div>
      <div><dt class="px">${t.roles}</dt><dd>${L(p.roles, lang).map(esc).join(', ')}</dd></div>
      <div><dt class="px">${t.tech}</dt><dd>${p.tech.map(esc).join(', ')}</dd></div>
    </dl>
    <div class="cta">${links}</div>
  </header>
  <figure class="hero-fig">${hero}${m.video ? `<figcaption>${t.showcaseNote}</figcaption>` : ''}</figure>
  <div class="p-body">
    <article class="story">
      <p class="px muted">${note}</p>
      ${sections.map(s => `<h2>${esc(s.h)}</h2><p>${esc(s.p)}</p>`).join('')}
    </article>
    <aside class="side">
      ${p.specs ? `<div class="box"><p class="px accent">${t.specs}</p><dl class="specs">${p.specs.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div>` : ''}
      <div class="box"><p class="px accent">${t.credits}</p><p>${esc(L(p.credits, lang))}</p></div>
    </aside>
  </div>
  ${m.gallery.length ? `<section class="gallery"><p class="px muted">${t.gallery}</p><div class="g-grid">${m.gallery.map(([f, en, de, px]) => `<figure>${img(f, rel, lang === 'de' ? de : en, px ? 'pixel' : '')}<figcaption>${esc(lang === 'de' ? de : en)}</figcaption></figure>`).join('')}</div></section>` : ''}
  <nav class="pager" aria-label="Projects">
    <a href="${prev.id}.html"><span class="px"><span class="ar">←</span> ${t.prev}</span><b>${esc(prev.title)}</b></a>
    <a href="${next.id}.html" class="r"><span class="px">${t.next} <span class="ar">→</span></span><b>${esc(next.title)}</b></a>
  </nav>
</div>
</main>
${footer(t, rel, lang)}`;
}

// ---------- legal (placeholder, to be checked) ----------
function legalPage(lang) {
  const t = T[lang], rel = lang === 'de' ? '../' : '';
  const altHref = lang === 'de' ? '../legal.html' : 'de/impressum.html';
  const body = lang === 'de'
    ? `<h1>Impressum</h1><p>Yannik Stamm<br>[Anschrift folgt]</p><p>E-Mail: ${EMAIL}</p>
<h2>Datenschutz</h2><p>Diese Seite setzt keine Cookies und lädt keine Inhalte von fremden Servern. Schriften und Medien liegen auf diesem Server.</p>
<p>Der Fortschritt im Achievement-System (erkundete Projekte, freigeschaltete Achievements) wird nur im lokalen Speicher deines Browsers abgelegt und nie übertragen. Du kannst ihn unten auf jeder Seite zurücksetzen.</p>
<p>Links zu itch.io, YouTube, GitHub und SoundCloud führen auf fremde Seiten, für die deren Datenschutzbestimmungen gelten.</p>
<p>[Angaben zum Hosting folgen]</p>`
    : `<h1>Legal notice</h1><p>Yannik Stamm<br>[Address to follow]</p><p>Email: ${EMAIL}</p>
<h2>Privacy</h2><p>This site sets no cookies and loads nothing from third-party servers. Fonts and media are served from this server.</p>
<p>Your achievement progress (explored projects, unlocked achievements) is stored only in your browser's local storage and is never sent anywhere. You can reset it at the bottom of every page.</p>
<p>Links to itch.io, YouTube, GitHub and SoundCloud lead to third-party sites, where their privacy policies apply.</p>
<p>[Hosting details to follow]</p>`;
  return `${head(t, `${t.legal} · Yannik Stamm`, t.legal, rel, altHref)}
<body data-page="legal" data-lang="${lang}">
${hud(t, rel, './index.html', altHref)}
<main id="main" class="wrap legal">${body}</main>
${footer(t, rel, lang)}`;
}

// ---------- write ----------
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) fs.rmSync(path.join(OUT, f), { recursive: true, force: true });
const write = (rel, html) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); };
const copyDir = (a, b) => fs.cpSync(a, b, { recursive: true });
copyDir(path.join(SRC, 'public'), path.join(OUT, 'assets'));
fs.copyFileSync(path.join(SRC, 'style.css'), path.join(OUT, 'assets/style.css'));
fs.copyFileSync(path.join(SRC, 'app.js'), path.join(OUT, 'assets/app.js'));
fs.copyFileSync(path.join(SRC, 'favicon.svg'), path.join(OUT, 'assets/favicon.svg'));
fs.copyFileSync(path.join(ROOT, 'Portfolio.pdf'), path.join(OUT, 'assets/Yannik-Stamm-Portfolio.pdf'));
fs.mkdirSync(path.join(OUT, 'assets/video'), { recursive: true });
for (const ext of ['mp4', 'webm']) fs.copyFileSync(path.join(ROOT, `media/tonyblob/tonyblob_showreel_720.${ext}`), path.join(OUT, `assets/video/tonyblob-showreel.${ext}`));
for (const lang of LANGS) {
  const base = lang === 'de' ? 'de/' : '';
  write(base + 'index.html', indexPage(lang));
  for (const p of data.projects) write(`${base}projects/${p.id}.html`, projectPage(p, lang));
  write(lang === 'de' ? 'de/impressum.html' : 'legal.html', legalPage(lang));
}
console.log('built', fs.readdirSync(OUT, { recursive: true }).filter(f => f.endsWith('.html')).length, 'pages ->', OUT);
