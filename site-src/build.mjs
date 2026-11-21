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
<div class="room-con rc-gba" data-room-con="gba" aria-hidden="true"><span class="mouth"></span><svg class="rc-svg" viewBox="0 0 144.5 82" preserveAspectRatio="none"><path class="g-sh" d="M37 1.5 C36.2 0.98 33.32 1.58 31.2 1.9 C29.08 2.22 26.67 2.98 24.3 3.4 C21.93 3.82 19.02 4.1 17 4.4 C14.98 4.7 13.58 4.78 12.2 5.2 C10.82 5.62 9.7 6.3 8.7 6.9 C7.7 7.5 6.88 8.08 6.2 8.8 C5.52 9.52 4.63 10.17 4.6 11.2 C4.57 12.23 3.1 14.87 6 15 C8.9 15.13 17 13.67 22 12 C27 10.33 33.5 6.75 36 5 C38.5 3.25 37.8 2.02 37 1.5 Z"/><path class="g-sh" d="M108.5 5 C111 6.75 117.5 10.33 122.5 12 C127.5 13.67 135.6 15.13 138.5 15 C141.4 14.87 139.93 12.23 139.9 11.2 C139.87 10.17 138.98 9.52 138.3 8.8 C137.62 8.08 136.8 7.5 135.8 6.9 C134.8 6.3 133.68 5.62 132.3 5.2 C130.92 4.78 129.52 4.7 127.5 4.4 C125.48 4.1 122.57 3.82 120.2 3.4 C117.83 2.98 115.42 2.22 113.3 1.9 C111.18 1.58 108.3 0.98 107.5 1.5 C106.7 2.02 106 3.25 108.5 5 Z"/><path class="g-body" d="M72.25 0.5 C65.5 0.5 57.71 0.48 52 0.5 C46.29 0.52 41.23 0.32 38 0.6 C34.77 0.88 34.08 1.65 32.6 2.2 C31.12 2.75 30.27 3.33 29.1 3.9 C27.93 4.47 26.9 5.02 25.6 5.6 C24.3 6.18 22.97 6.82 21.3 7.4 C19.63 7.98 17.48 8.62 15.6 9.1 C13.72 9.58 11.5 9.88 10 10.3 C8.5 10.72 7.43 10.95 6.6 11.6 C5.77 12.25 5.4 13.05 5 14.2 C4.6 15.35 4.53 15.87 4.2 18.5 C3.87 21.13 3.42 26.65 3 30 C2.58 33.35 2.07 35.77 1.7 38.6 C1.33 41.43 1.02 44.27 0.8 47 C0.58 49.73 0.4 52.67 0.4 55 C0.4 57.33 0.5 59.38 0.8 61 C1.1 62.62 1.47 63.52 2.2 64.7 C2.93 65.88 3.98 67.17 5.2 68.1 C6.42 69.03 7.9 69.72 9.5 70.3 C11.1 70.88 12.92 71.1 14.8 71.6 C16.68 72.1 18.78 72.73 20.8 73.3 C22.82 73.87 25.23 74.42 26.9 75 C28.57 75.58 29.28 76.2 30.8 76.8 C32.32 77.4 33.53 78.02 36 78.6 C38.47 79.18 41.93 79.82 45.6 80.3 C49.27 80.78 53.56 81.22 58 81.5 C62.44 81.78 67.5 82 72.25 82 C77 82 82.06 81.78 86.5 81.5 C90.94 81.22 95.23 80.78 98.9 80.3 C102.57 79.82 106.03 79.18 108.5 78.6 C110.97 78.02 112.18 77.4 113.7 76.8 C115.22 76.2 115.93 75.58 117.6 75 C119.27 74.42 121.68 73.87 123.7 73.3 C125.72 72.73 127.82 72.1 129.7 71.6 C131.58 71.1 133.4 70.88 135 70.3 C136.6 69.72 138.08 69.03 139.3 68.1 C140.52 67.17 141.57 65.88 142.3 64.7 C143.03 63.52 143.4 62.62 143.7 61 C144 59.38 144.1 57.33 144.1 55 C144.1 52.67 143.92 49.73 143.7 47 C143.48 44.27 143.17 41.43 142.8 38.6 C142.43 35.77 141.92 33.35 141.5 30 C141.08 26.65 140.63 21.13 140.3 18.5 C139.97 15.87 139.9 15.35 139.5 14.2 C139.1 13.05 138.73 12.25 137.9 11.6 C137.07 10.95 136 10.72 134.5 10.3 C133 9.88 130.78 9.58 128.9 9.1 C127.02 8.62 124.87 7.98 123.2 7.4 C121.53 6.82 120.2 6.18 118.9 5.6 C117.6 5.02 116.57 4.47 115.4 3.9 C114.23 3.33 113.38 2.75 111.9 2.2 C110.42 1.65 109.73 0.88 106.5 0.6 C103.27 0.32 98.21 0.52 92.5 0.5 C86.79 0.48 79 0.5 72.25 0.5 Z"/><path class="g-bez" d="M72.25 9.1 C64.83 9.1 55.71 9.2 50 9.4 C44.29 9.6 40.5 9.93 38 10.3 C35.5 10.67 35.67 10.9 35 11.6 C34.33 12.3 34.18 9.77 34 14.5 C33.82 19.23 33.9 32.08 33.9 40 C33.9 47.92 33.85 57.83 34 62 C34.15 66.17 34.43 64.23 34.8 65 C35.17 65.77 35.53 66.07 36.2 66.6 C36.87 67.13 37.45 67.65 38.8 68.2 C40.15 68.75 41.87 69.33 44.3 69.9 C46.73 70.47 48.74 71.1 53.4 71.6 C58.06 72.1 65.97 72.9 72.25 72.9 C78.53 72.9 86.44 72.1 91.1 71.6 C95.76 71.1 97.77 70.47 100.2 69.9 C102.63 69.33 104.35 68.75 105.7 68.2 C107.05 67.65 107.63 67.13 108.3 66.6 C108.97 66.07 109.33 65.77 109.7 65 C110.07 64.23 110.35 66.17 110.5 62 C110.65 57.83 110.6 47.92 110.6 40 C110.6 32.08 110.68 19.23 110.5 14.5 C110.32 9.77 110.17 12.3 109.5 11.6 C108.83 10.9 109 10.67 106.5 10.3 C104 9.93 100.21 9.6 94.5 9.4 C88.79 9.2 79.67 9.1 72.25 9.1 Z"/><text class="g-txt" x="72.25" y="67" text-anchor="middle">YS ADVANCE</text><path class="g-pad" d="M16 25.4 H20.4 V31.2 H26.2 V35.6 H20.4 V41.4 H16 V35.6 H10.2 V31.2 H16 Z"/><circle class="g-btn" cx="28.2" cy="53.8" r="2.2"/><circle class="g-btn" cx="28.2" cy="62.1" r="2.2"/><circle class="g-btn" cx="119.3" cy="36" r="4.4"/><circle class="g-btn" cx="132.4" cy="31.7" r="4.4"/><line class="g-spk" x1="114.0" y1="50.0" x2="130.5" y2="47.5"/><line class="g-spk" x1="114.4" y1="52.7" x2="130.9" y2="50.2"/><line class="g-spk" x1="114.8" y1="55.4" x2="131.3" y2="52.9"/><line class="g-spk" x1="115.2" y1="58.1" x2="131.7" y2="55.6"/><line class="g-spk" x1="115.6" y1="60.8" x2="132.1" y2="58.3"/><line class="g-spk" x1="116.0" y1="63.5" x2="132.5" y2="61.0"/><circle class="g-led" cx="118.5" cy="13.5" r="1.4"/></svg><span class="rc-scr"><span class="logo-ys">YS</span></span></div>
<div class="room-con rc-ds" data-room-con="ds" aria-hidden="true"><span class="mouth"></span><svg class="rc-svg" viewBox="0 0 148.7 172.5" preserveAspectRatio="none"><rect class="d-dark" x="3" y="82.5" width="24" height="8" rx="2.5"/><rect class="d-dark" x="121.7" y="82.5" width="24" height="8" rx="2.5"/><path class="d-shell" d="M4.5 86 H144.2 Q148.2 86 148.2 90 V159 Q148.2 172 135.2 172 H13.5 Q0.5 172 0.5 159 V90 Q0.5 86 4.5 86 Z"/><rect class="d-panel" x="33" y="92.5" width="82.7" height="73.5" rx="4"/><rect class="d-frame" x="40.35" y="97" width="68" height="52" rx="2"/><text class="d-txt" x="104" y="160" text-anchor="end">YS DS</text><rect class="d-dark" x="9" y="92" width="15" height="4.6" rx="2.3"/><rect class="d-btn" x="10" y="92.8" width="6" height="3" rx="1.5"/><path class="d-btn" d="M14.6 109.5 H19.4 V115.6 H25.5 V120.4 H19.4 V126.5 H14.6 V120.4 H8.5 V115.6 H14.6 Z"/><rect class="d-dark" x="119" y="95" width="9" height="3.4" rx="1.7"/><rect class="d-dark" x="130.5" y="95" width="9" height="3.4" rx="1.7"/><circle class="d-btn" cx="131.5" cy="114" r="3.3"/><circle class="d-btn" cx="124.5" cy="121" r="3.3"/><circle class="d-btn" cx="138.5" cy="121" r="3.3"/><circle class="d-btn" cx="131.5" cy="128" r="3.3"/><circle class="d-hole" cx="26" cy="164" r="0.9"/><circle class="d-led p" cx="70.5" cy="168.6" r="1.3"/><circle class="d-led" cx="78.2" cy="168.6" r="1.3"/><path class="d-shell" d="M10.5 0.5 H138.2 Q148.2 0.5 148.2 10.5 V78 Q148.2 82 144.2 82 H4.5 Q0.5 82 0.5 78 V10.5 Q0.5 0.5 10.5 0.5 Z"/><rect class="d-frame" x="39.35" y="10" width="70" height="54" rx="2.5"/><circle class="d-hole" cx="12.3" cy="46.6" r="0.95"/><circle class="d-hole" cx="15.9" cy="46.6" r="0.95"/><circle class="d-hole" cx="19.5" cy="46.6" r="0.95"/><circle class="d-hole" cx="23.1" cy="46.6" r="0.95"/><circle class="d-hole" cx="26.7" cy="46.6" r="0.95"/><circle class="d-hole" cx="12.3" cy="50.2" r="0.95"/><circle class="d-hole" cx="15.9" cy="50.2" r="0.95"/><circle class="d-hole" cx="19.5" cy="50.2" r="0.95"/><circle class="d-hole" cx="23.1" cy="50.2" r="0.95"/><circle class="d-hole" cx="26.7" cy="50.2" r="0.95"/><circle class="d-hole" cx="12.3" cy="53.8" r="0.95"/><circle class="d-hole" cx="15.9" cy="53.8" r="0.95"/><circle class="d-hole" cx="19.5" cy="53.8" r="0.95"/><circle class="d-hole" cx="23.1" cy="53.8" r="0.95"/><circle class="d-hole" cx="26.7" cy="53.8" r="0.95"/><circle class="d-hole" cx="12.3" cy="57.4" r="0.95"/><circle class="d-hole" cx="15.9" cy="57.4" r="0.95"/><circle class="d-hole" cx="19.5" cy="57.4" r="0.95"/><circle class="d-hole" cx="23.1" cy="57.4" r="0.95"/><circle class="d-hole" cx="26.7" cy="57.4" r="0.95"/><circle class="d-hole" cx="122.0" cy="46.6" r="0.95"/><circle class="d-hole" cx="125.6" cy="46.6" r="0.95"/><circle class="d-hole" cx="129.2" cy="46.6" r="0.95"/><circle class="d-hole" cx="132.8" cy="46.6" r="0.95"/><circle class="d-hole" cx="136.4" cy="46.6" r="0.95"/><circle class="d-hole" cx="122.0" cy="50.2" r="0.95"/><circle class="d-hole" cx="125.6" cy="50.2" r="0.95"/><circle class="d-hole" cx="129.2" cy="50.2" r="0.95"/><circle class="d-hole" cx="132.8" cy="50.2" r="0.95"/><circle class="d-hole" cx="136.4" cy="50.2" r="0.95"/><circle class="d-hole" cx="122.0" cy="53.8" r="0.95"/><circle class="d-hole" cx="125.6" cy="53.8" r="0.95"/><circle class="d-hole" cx="129.2" cy="53.8" r="0.95"/><circle class="d-hole" cx="132.8" cy="53.8" r="0.95"/><circle class="d-hole" cx="136.4" cy="53.8" r="0.95"/><circle class="d-hole" cx="122.0" cy="57.4" r="0.95"/><circle class="d-hole" cx="125.6" cy="57.4" r="0.95"/><circle class="d-hole" cx="129.2" cy="57.4" r="0.95"/><circle class="d-hole" cx="132.8" cy="57.4" r="0.95"/><circle class="d-hole" cx="136.4" cy="57.4" r="0.95"/><rect class="d-dark" x="22.5" y="4" width="3.4" height="3.4" rx="0.8"/><rect class="d-dark" x="122.8" y="4" width="3.4" height="3.4" rx="0.8"/><rect class="d-dark" x="26" y="79" width="96.7" height="11" rx="3"/><rect class="d-panel" x="30" y="77.5" width="20" height="14" rx="3"/><rect class="d-panel" x="62" y="77.5" width="24.7" height="14" rx="3"/><rect class="d-panel" x="98.7" y="77.5" width="20" height="14" rx="3"/></svg><span class="rc-scr t"><span class="logo-ys">YS</span></span><span class="rc-scr b"></span></div></div>`;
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
