import { createReader } from '@keystatic/core/reader';
import Markdoc from '@markdoc/markdoc';
import fs from 'node:fs';
import path from 'node:path';
import config from '../../keystatic.config';
import {mediaFormat,unsupportedMedia} from './media-file';
export const reader = createReader(process.cwd(), config);
export const esc = (s: unknown) => String(s ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const localized = (value: any, lang: string): any => {
    if (!value || typeof value !== 'object' || Array.isArray(value))
        return value ?? '';
    const candidate = value[lang];
    return (typeof candidate === 'string' ? candidate.trim() : Array.isArray(candidate) ? (candidate.length ? candidate : null) : candidate) || value.en || '';
};
export const projectUrl = (id: string, lang: string) => `${lang === 'de' ? '/de' : ''}/projects/${id}.html`;
export const homeUrl = (lang: string) => lang === 'de' ? '/de/index.html' : '/index.html';
export const sortProjects = <T extends {
    id: string;
    order: number;
}>(projects: T[]) => [...projects].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id, 'en'));
export const visibleProjects = (projects: any[]) => sortProjects(projects.filter(p => !p.hidden));
export const safeJson = (value: unknown) => JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029');
// pictures and videos in the body text: the Keystatic block "Bild oder Video" is stored as {% bild media=… /%}
// and becomes a <figure> (class fig-breit / fig-rechts / fig-links, styled in global.css)
export function markdocConfig(media: Record<string, any>, lang: string) {
    return { tags: { bild: {
        selfClosing: true,
        attributes: { media: { type: String, required: true }, caption: { type: String, default: '' }, layout: { type: String, default: 'breit', matches: ['breit', 'rechts', 'links'] } },
        transform(node: any, config: any) {
            const a = node.transformAttributes(config);
            const m = media[a.media];
            if (!m || !['image', 'video'].includes(m.kind))
                throw new Error('Bild im Text: ungültige Medienreferenz ' + a.media);
            const alt = localized(m.alt, lang) || '';
            const inner = m.kind === 'image'
                ? new Markdoc.Tag('img', { src: m.url, alt, loading: 'lazy', decoding: 'async', ...(m.pixel ? { class: 'pixel' } : {}) })
                : new Markdoc.Tag('video', { autoplay: true, muted: true, loop: true, playsinline: true, preload: 'metadata', 'aria-label': alt }, [new Markdoc.Tag('source', { src: m.url, type: m.mime })]);
            const caption = String(a.caption || '').trim();
            return new Markdoc.Tag('figure', { class: 'fig fig-' + a.layout }, caption ? [inner, new Markdoc.Tag('figcaption', {}, [caption])] : [inner]);
        },
    } } };
}
function rich(value: any, fallback?: any, config: any = {}) {
    const html = (v: any) => Markdoc.renderers.html(Markdoc.transform(v.node, config));
    // a section may also hold just a picture
    if (!value?.node || !/<(img|video)/.test(html(value)) && !html(value).replace(/<[^>]*>/g, '').trim())
        value = fallback;
    if (!value?.node)
        return '';
    const errors = Markdoc.validate(value.node, config);
    if (errors.length)
        throw new Error('Ungültiger Markdoc-Text: ' + JSON.stringify(errors));
    return html(value);
}
// Credits: a plain text field read as Markdown. Typical forms are "Name:" or "Role:" followed by a list ("- …"),
// for small or large teams. Made forgiving for typing in a text field: indented list items count as a list, a
// "Label:" line before a list becomes the group's heading (without the colon), and other lines keep their line breaks.
export function creditsHtml(text: string): string {
    const lines = String(text || '').replace(/\r\n?/g, '\n').trim().split('\n');
    if (!lines.join('').trim())
        return '';
    const item = /^\s*[-*+•]\s+/;
    const out: string[] = [];
    lines.forEach((line, i) => {
        const next = lines[i + 1] ?? '';
        if (item.test(line)) {
            out.push(line.replace(item, '- '));
            if (next.trim() && !item.test(next)) out.push(''); // the list ends here
            return;
        }
        const trimmed = line.trim();
        if (!trimmed) { out.push(''); return; }
        if (item.test(next)) { // a label for the list below it
            if (out.length && out[out.length - 1] !== '') out.push('');
            out.push(trimmed.replace(/:\s*$/, ''), '');
            return;
        }
        out.push(next.trim() && !item.test(next) ? trimmed + '  ' : trimmed); // keep the line break
    });
    const node = Markdoc.parse(out.join('\n'));
    return Markdoc.renderers.html(Markdoc.transform(node));
}
export async function loadContent() {
    const [projectEntries, mediaEntries, site, skills, legal, ui, tvSettings] = await Promise.all([
        reader.collections.projects.all({ resolveLinkedFiles: true }), reader.collections.media.all(),
        reader.singletons.site.read(), reader.singletons.skills.read(),
        reader.singletons.legal.read({ resolveLinkedFiles: true }), reader.singletons.interface.read(),
        reader.singletons.tv.read(),
    ]);
    if (!site || !skills || !legal || !ui)
        throw new Error('Eine Einstellungsseite fehlt.');
    const warnings: string[] = [];
    const file = (field: any, where: string, required = true) => {
        const raw = field?.value;
        if (!raw) {
            if (required)
                throw new Error(where + ': Datei fehlt');
            return '';
        }
        const url = field.discriminant === 'existing' ? '/' + raw.replaceAll('\\', '/').replace(/^public\//, '') : raw;
        const absolute = path.resolve('public', '.' + url);
        if (!url.startsWith('/assets/') || !absolute.startsWith(path.resolve('public') + path.sep) || !fs.existsSync(absolute))
            throw new Error(where + ': Datei nicht gefunden: ' + url);
        return url;
    };
    const media = Object.fromEntries(mediaEntries.map(({slug,entry:m}) => {
        const url=file(m.file,slug),format=mediaFormat(url);
        if(!format)throw new Error('content/media/'+slug+': '+unsupportedMedia);
        return [slug,{...m,id:slug,url,kind:format.kind,mime:format.mime}];
    }));
    const mdEn = markdocConfig(media, 'en'), mdDe = markdocConfig(media, 'de');
    const asset = (id: string, types: string[], where: string) => { const m = media[id]; if (!m || !types.includes(m.kind))
        throw new Error(where + ': ungültige Medienreferenz ' + id); return m; };
    const projects = sortProjects(projectEntries.map(({ slug, entry: p }) => {
        const where = 'content/projects/' + slug;
        if (!/^[a-z0-9-]+$/.test(slug))
            throw new Error(where + ': ungültige ID');
        if (!p.summary.en.trim())
            throw new Error(where + ': englische Zusammenfassung fehlt');
        if ((p.contributions || []).length > 4)
            warnings.push(where + ': mehr als 4 Felder bei „Mein Beitrag“, nur die ersten 4 werden gezeigt');
        if (p.links.length > 4)
            warnings.push(where + ': mehr als 4 Links, die ersten 4 erscheinen auf der Fernbedienung, die übrigen unter „Weitere Links“ neben dem Projekttext');
        const keys = new Set();
        const sections = p.sections.map(s => {
            if (keys.has(s.key))
                throw new Error(where + ': doppelte Abschnitt-ID ' + s.key);
            keys.add(s.key);
            const en = rich(s.bodyEn, undefined, mdEn), ownDe = rich(s.bodyDe, undefined, mdDe);
            if (!en)
                throw new Error(where + '/' + s.key + ': englischer Text fehlt');
            if (!ownDe)
                warnings.push(where + '/' + s.key + ': Deutsch verwendet Englisch');
            return { ...s, html: { en, de: ownDe || rich(s.bodyEn, undefined, mdDe) }, fallbackDe: !ownDe };
        });
        // channels 2 and 3 can show the project's own media (channel 1 is always the hero)
        const tvOverrides = Object.fromEntries([2, 3].map(number => {
            const id = p[`tvChannel${number}`];
            return [number, id ? asset(id, ['image', 'video'], where + ': Kanal ' + number) : null];
        }));
        const creditsEn = creditsHtml(p.credits?.en), ownCreditsDe = creditsHtml(p.credits?.de);
        const credits = { en: creditsEn, de: ownCreditsDe || creditsEn, fallbackDe: !ownCreditsDe && !!creditsEn };
        return { ...p, id: slug, visible: !p.hidden, badge:p.badge?.discriminant?p.badge.value:null, title: p.title, sections, creditsHtml: credits, coverAsset: asset(p.cover, ['image'], where), heroAsset: asset(p.hero, ['image', 'video'], where), heroPosterAsset:p.heroPoster?asset(p.heroPoster,['image'],where):null, tvOverrides,
            gallery: p.gallery.map(g => ({ ...g, asset: asset(g.media, ['image', 'video'], where) })) };
    }));
    const active = visibleProjects(projects);
    const activeIds = new Set(active.map(p => p.id));
    const allIds = new Set(projects.map(p => p.id));
    const cleanSkills = { ...skills, groups: skills.groups.map(g => ({ ...g, items: g.items.map(s => ({ ...s, proof: s.proof.filter(id => { if (!allIds.has(id))
                    warnings.push('Skill-Beleg fehlt: ' + id); return activeIds.has(id); }) })) })) };
    const badgeIds = new Set(ui.achievements.map(a => a.id));
    for (const p of projects)
        if (p.badge) {
            if (!p.badge.id?.trim() || !p.badge.icon?.trim() || !p.badge.title?.en?.trim() || !p.badge.hint?.en?.trim())
                throw new Error('content/projects/' + p.id + ': Projekt-Achievement benötigt Kennung, Zeichen, englischen Namen und englischen Hinweis');
            if (badgeIds.has(p.badge.id))
                throw new Error('Doppelte Achievement-ID: ' + p.badge.id);
            badgeIds.add(p.badge.id);
        }
    // Channel 1 is the project. The remaining channels may have gaps, so validate their explicit numbers.
    const channelNumbers = new Set([1]);
    const tv = { channels: (tvSettings?.channels || []).map(ch => {
        if (!Number.isInteger(ch.number) || ch.number < 2 || ch.number > 10 || channelNumbers.has(ch.number))
            throw new Error('Ungültige oder doppelte Fernsehsendernummer: ' + ch.number);
        channelNumbers.add(ch.number);
        return { ...ch, asset: asset(ch.video, ['video'], 'Fernsehsender ' + ch.number) };
    }).sort((a, b) => a.number - b.number) };
    asset(site.portrait, ['image'], 'Porträt');
    asset(site.pdf, ['pdf'], 'Portfolio-PDF');
    asset(site.socialImage, ['image'], 'SEO-Bild');
    return { projects, active, media, site, skills: cleanSkills, legal: { ...legal, html: { en: rich(legal.bodyEn, undefined, mdEn), de: rich(legal.bodyDe, legal.bodyEn, mdDe) } }, ui, tv, warnings };
}
