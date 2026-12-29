import test from 'node:test';
import assert from 'node:assert/strict';
import { loadContent, localized, visibleProjects, projectUrl } from '../src/lib/content';
import { createPages } from '../src/lib/pages';
import { evaluate, readProgress, sanitize } from '../src/scripts/progress.mjs';
import fs from 'node:fs';
import { parse, stringify } from 'yaml';
test('translations, order and language URLs', () => {
    assert.equal(localized({ en: 'Hello', de: '  ' }, 'de'), 'Hello');
    assert.deepEqual(visibleProjects([{ id: 'b', order: 10, hidden: false }, { id: 'a', order: 10, hidden: false }, { id: 'c', order: 1, hidden: true }]).map(p => p.id), ['a', 'b']);
    assert.equal(projectUrl('tony-blob', 'de'), '/de/projects/tony-blob.html');
});

test('project TV media selected in Keystatic replaces only channels 2 and 3, channel 1 stays the hero picture', async () => {
    const file = 'content/projects/tony-blob/index.yaml';
    const original = fs.readFileSync(file, 'utf8');
    const { tvChannel2, tvChannel3, ...entry } = parse(original);
    try {
        fs.writeFileSync(file, stringify(entry)); // no media of its own on channels 2 and 3
        const defaults = await loadContent();
        const base = defaults.projects.find(p => p.id === 'tony-blob');
        assert.ok(base);
        assert.equal(base.tvOverrides[2], null);
        const defaultPage = createPages(defaults, 'de').projectPage(base);
        assert.ok(defaultPage.includes(`<div class="pf-shot"><img src="${base.heroAsset.url}"`));
        assert.ok(defaultPage.includes(`data-ch="2" data-kind="video" data-src="${defaults.tv.channels.find(ch => ch.number === 2)?.asset.url}"`));

        fs.writeFileSync(file, stringify({ ...entry, tvChannel2: 'tv-heute-wetter', tvChannel3: 'tony-orbit' })); // channel 1 is always the hero
        const updated = await loadContent();
        const project = updated.projects.find(p => p.id === 'tony-blob');
        assert.ok(project);
        const page = createPages(updated, 'de').projectPage(project);
        assert.ok(page.includes(`<div class="pf-shot"><img src="${project.heroAsset.url}"`));
        assert.equal(project.tvOverrides[1], undefined);
        assert.ok(page.includes(`data-ch="2" data-own data-kind="video" data-src="${updated.media['tv-heute-wetter'].url}"`)); // own video: plays from the start
        assert.ok(page.includes(`data-ch="3" data-own data-kind="image" data-src="${updated.media['tony-orbit'].url}"`));
        assert.ok(page.includes(`data-ch="4" data-kind="video" data-src="${updated.tv.channels.find(ch => ch.number === 4)?.asset.url}"`));
        assert.deepEqual([...page.matchAll(/class="rc-own" data-rc="ch" data-ch="(\d)"/g)].map(m => m[1]), ['1', '2', '3']); // highlighted keys
        assert.deepEqual([...defaultPage.matchAll(/class="rc-own" data-rc="ch" data-ch="(\d)"/g)].map(m => m[1]), ['1']); // always the project
        const otherProject = updated.projects.find(p => p.id === 'wuehans');
        assert.ok(otherProject);
        const otherPage = createPages(updated, 'de').projectPage(otherProject);
        assert.ok(otherPage.includes(`data-ch="2" data-kind="video" data-src="${updated.tv.channels.find(ch => ch.number === 2)?.asset.url}"`));

        fs.writeFileSync(file, stringify({ ...entry, tvChannel2: 'portfolio-pdf' }));
        await assert.rejects(loadContent(), /Kanal 2: ungültige Medienreferenz portfolio-pdf/);

        fs.writeFileSync(file, stringify({ ...entry, hero: 'tonyblob-showreel' })); // no videos on channel 1
        await assert.rejects(loadContent(), /Kanal 1 .*ungültige Medienreferenz tonyblob-showreel/);
    } finally {
        fs.writeFileSync(file, original);
    }
});
test('gallery photos are buttons that open the large view; an empty caption leaves no caption', async () => {
    const c = await loadContent();
    const project = c.projects.find(p => p.id === 'wuehans');
    assert.ok(project && project.gallery.length);
    project.gallery = [{ ...project.gallery[0], caption: { en: 'Front & back', de: '' } }, { ...project.gallery[0], caption: { en: '', de: '' } }];
    const page = createPages(c, 'en').projectPage(project), gallery = page.slice(page.indexOf('<section class="gallery">'));
    assert.equal((gallery.match(/class="g-open"/g) || []).length, 2);
    assert.ok(gallery.includes('aria-label="Enlarge: Front &amp; back"'));
    assert.equal((gallery.match(/<figcaption>/g) || []).length, 1);
});
test('the role is a sticker on the contribution note, one line per role', async () => {
    const c = await loadContent();
    const project = c.projects.find(p => p.id === 'wuehans');
    assert.ok(project && project.contributions.length);
    project.role = { en: '', de: '' };
    assert.ok(!createPages(c, 'en').projectPage(project).includes('pf-role'));
    project.role = { en: 'Game Designer\nR&D', de: '' };
    assert.ok(createPages(c, 'en').projectPage(project).includes('<small class="px">Role</small><b>Game Designer</b><b>R&amp;D</b>'));
    assert.ok(createPages(c, 'de').projectPage(project).includes('<p class="pf-role" lang="en"><span class="pf-role-in"><small class="px">Rolle</small>'));
    project.contributions = [];
    assert.ok(!createPages(c, 'en').projectPage(project).includes('pf-role'));
});
test('cartridge keywords are localized and independent from technologies', async () => {
    const c = await loadContent();
    const project = c.projects.find(p => p.id === 'wuehans');
    assert.ok(project);
    project.keywords = { en: 'Cartridge tag\nSecond tag', de: 'Modulwort\nZweiter Begriff' };
    assert.ok(createPages(c, 'en').indexPage().includes('class="sp-kw">Cartridge tag · Second tag</span>'));
    assert.ok(createPages(c, 'de').indexPage().includes('class="sp-kw">Modulwort · Zweiter Begriff</span>'));
    const enPage = createPages(c, 'en').projectPage(project);
    assert.ok(enPage.includes('<ul class="pf-kw"><li>Cartridge tag</li><li>Second tag</li></ul>'));
    assert.ok(enPage.includes('<dt class="px">Type</dt><dd><span>FPGA game console · Hobby</span></dd>'));
    assert.ok(enPage.includes('SystemVerilog'));
    const dePage = createPages(c, 'de').projectPage(project);
    assert.ok(dePage.includes('<ul class="pf-kw"><li>Modulwort</li><li>Zweiter Begriff</li></ul>'));
    assert.ok(dePage.includes('<dt class="px">Art</dt><dd><span>FPGA-Spielkonsole · Hobby</span></dd>'));
    project.keywords = { en: 'Cartridge tag', de: '' };
    assert.ok(createPages(c, 'de').indexPage().includes('class="sp-kw">Cartridge tag</span>'));
    assert.ok(createPages(c, 'de').projectPage(project).includes('<ul class="pf-kw" lang="en"><li>Cartridge tag</li></ul>'));
});
test('saved content changes update references and new routes; invalid media fail', async () => {
    const file = 'content/projects/wuehans/index.yaml', before = fs.readFileSync(file, 'utf8'), entry = parse(before);
    const created = 'content/projects/migration-test';
    assert.ok(!fs.existsSync(created), 'Test-ID muss frei sein');
    try {
        fs.writeFileSync(file, stringify({ ...entry, hidden: true }));
        let c = await loadContent();
        assert.ok(!c.active.some(p => p.id === 'wuehans'));
        assert.ok(c.skills.groups.every(g => g.items.every(s => !s.proof.includes('wuehans'))));
        assert.ok(c.projects.some(p => p.id === 'wuehans'));
        fs.mkdirSync(created);
        fs.writeFileSync(created + '/index.yaml', stringify({ ...entry, key: 'migration-test', name: 'New project', order: 5, sections: [], badge: {discriminant:false} }));
        c = await loadContent();
        assert.equal(c.active[0].id, 'migration-test');
        assert.ok(createPages(c, 'de').indexPage().includes('/de/projects/migration-test.html'));
        fs.writeFileSync(file, stringify({ ...entry, hero: 'missing-media' }));
        await assert.rejects(loadContent(), /Medienreferenz/);
    }
    finally {
        fs.writeFileSync(file, before);
        if (fs.existsSync(created + '/index.yaml'))
            fs.unlinkSync(created + '/index.yaml');
        if (fs.existsSync(created))
            fs.rmdirSync(created);
    }
});
test('progress migration and current eligibility', () => {
    const m = { projects: ['a'], achievements: [{ id: 'boot' }, { id: 'all' }, { id: 'hw', project: 'a' }, { id: 'music', project: 'a' }] };
    const state = { explored: ['a', 'a', 'deleted'], ach: ['music', 'music', 'hw', 'all'] };
    assert.deepEqual(sanitize(state).explored, ['a', 'deleted']);
    assert.equal(evaluate(state, m).xp, 300);
    assert.ok(!evaluate({ explored: [], ach: ['music'] }, m).unlocked.includes('music'));
    assert.equal(evaluate(state, { ...m, projects: ['b'] }).count, 0);
    assert.equal(evaluate(state, { ...m, projects: [] }).percent, 0);
    assert.ok(!evaluate(state, { ...m, projects: [] }).unlocked.includes('all'));
    assert.deepEqual(readProgress({ getItem: () => '{broken' }), sanitize(null));
    assert.deepEqual(readProgress({ getItem: () => { throw Error(); } }), sanitize(null));
});
test('all pages, no featured section, one and zero projects', async () => {
    const c = await loadContent();
    assert.ok(c.projects.length >= 8); // new projects may be added in the editor
    const music = c.projects.find(p => p.id === 'music');
    assert.ok(music);
    assert.equal(music.links.length, 6);
    assert.equal(music.cartridgeType, 'ds');
    assert.ok(c.active.some(p => p.id === 'music'));
    for (const lang of ['en', 'de']) {
        const html = createPages(c, lang).indexPage();
        assert.ok(html.includes('tony-blob'));
        assert.ok(html.includes(`href="${projectUrl('music', lang)}"`));
        assert.ok(!html.includes('<section id="music"'));
        assert.ok(!html.includes('undefined'));
        assert.ok(!html.includes('class="sec feat"'));
        assert.ok(!html.includes('Featured cartridge'));
        assert.ok(!html.includes('Highlight-Cartridge'));
        assert.ok(!html.includes('<section id="stats"'));
        assert.ok(!html.includes('<section id="contact"'));
        const nav = html.match(/<nav class="nav"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
        const aboutLabel = lang === 'de' ? 'Über mich &amp; Kontakt' : 'About &amp; Contact';
        assert.ok(!nav.includes('#music'));
        assert.ok(!nav.includes('>Musik</a>') && !nav.includes('>Music</a>'));
        assert.ok(nav.indexOf('>Portfolio World</a>') < nav.indexOf(`>${aboutLabel}</a>`));
        const manifest = JSON.parse(html.match(/<script type="application\/json" id="progress-data">([^<]+)<\/script>/)?.[1] ?? '{}');
        assert.ok(manifest.projects.includes('music'));
        assert.ok(manifest.achievements.some(a => a.id === 'music' && a.project === 'music'));
        const musicPage = createPages(c, lang).projectPage(music);
        assert.ok(musicPage.includes('data-project="music"'));
        assert.ok(musicPage.includes('soundcloud.com/user-569467534'));
        assert.ok(musicPage.includes('music-cover.svg'));
        const world = createPages(c, lang).worldPage();
        assert.ok(world.includes('data-page="world"'));
        assert.ok(world.includes(lang === 'de' ? 'in Arbeit' : 'Work in progress'));
        assert.ok(world.includes(lang === 'de' ? 'Idee: das hier wird eine 3D Welt' : 'Idea: this will become a 3D world'));
        assert.ok(world.includes(lang === 'de' ? 'href="../portfolio-world.html"' : 'href="de/portfolio-world.html"'));
        assert.ok(!world.includes('<section id="contact"'));
        const stats = createPages(c, lang).statsPage();
        assert.ok(stats.includes('<section id="stats"'));
        assert.ok(stats.includes('<section id="contact"'));
        assert.ok(stats.includes('mailto:' + c.site.email));
        assert.ok(stats.includes(lang === 'de' ? 'Über mich &amp; Kontakt' : 'About &amp; Contact'));
        assert.ok(stats.includes('data-stat'));
        assert.ok(stats.includes(lang === 'de' ? 'href="/de/stats.html"' : 'href="/stats.html"'));
        assert.ok(stats.includes(lang === 'de' ? 'href="../stats.html"' : 'href="de/stats.html"'));
        for (const p of c.projects)
            assert.ok(createPages(c, lang).projectPage(p).includes(localized(p.title, lang) || p.name));
    }
    const p = c.projects[0];
    p.visible = false;
    c.active = c.active.filter(x => x.id !== p.id);
    assert.ok(!createPages(c, 'en').projectPage(p).includes('class="pager"'));
    c.active = [];
    assert.ok(createPages(c, 'en').indexPage().includes('0/0'));
    c.active = [c.projects[1]];
    assert.ok(!createPages(c, 'en').projectPage(c.projects[1]).includes('class="pager"'));
});
test('a new project page shows the console and title accent of its cartridge type', async () => {
    const c = await loadContent();
    const base = c.projects.find(p => p.id === 'wuehans');
    for (const type of ['n64', 'gba', 'ds']) {
        const project = { ...base, id: 'new-' + type, key: 'new-' + type, name: 'New ' + type, cartridgeType: type };
        const pages = createPages({ ...c, projects: [...c.projects, project], active: [...c.active, project] }, 'de');
        const page = pages.projectPage(project);
        assert.ok(page.includes(`<main id="main" class="project" data-tier="${type}">`), type + ': Akzentfarbe');
        const consoles = page.match(/class="room-con in power rc-(\w+)"/g) || [];
        assert.deepEqual(consoles, [`class="room-con in power rc-${type}"`], type + ': eingeschaltete Konsole neben dem Fernseher');
        const carts = page.match(/<a class="cart t-(\w+) pf-cart" href="([^"]+)"[^>]*data-eject/g) || [];
        assert.equal(carts.length, 1, type + ': Modul steckt in der Konsole');
        assert.ok(carts[0].includes(`t-${type} `) && carts[0].includes('../index.html#shelf'), type + ': Modul passt zur Konsole und führt zur Übersicht');
        assert.ok(!page.includes('data-room-con'), type + ': keine Einschub-Animation auf der Projektseite');
        assert.ok(page.includes('<span class="pf-page" aria-hidden="true">1</span>') || !page.includes('pf-mine'), type + ': Seitenzahl 1');
    }
});
