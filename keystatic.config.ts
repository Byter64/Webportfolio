import { config, collection, singleton, fields } from '@keystatic/core';
import { interfaceSchema } from './src/lib/interface-schema';
const text = (label: string, required = false) => fields.text({ label, multiline: true, validation: { isRequired: required } });
const localized = (label: string, required = false) => fields.object({ en: text('English', required), de: text('Deutsch') }, { label });
const relation = (label: string, target = 'media') => fields.relationship({ label, collection: target });
const list = (label: string) => fields.array(text(label), { label, itemLabel: p => p.value });
const tier = fields.select({ label: 'Cartridge', options: ['n64', 'gba', 'ds'].map(value => ({ label: value, value })), defaultValue: 'gba' });
const link = fields.object({ label: localized('Beschriftung', true), url: fields.url({ label: 'URL', validation: { isRequired: true } }), primary: fields.checkbox({ label: 'Primäre Schaltfläche' }) });
const links = fields.array(link, { label: 'Links', itemLabel: p => p.fields.label.fields.en.value });
const document = () => fields.markdoc({ label: 'Formatierter Text', options: { image: false } });
const source = (label: string, kind = 'image') => fields.conditional(fields.select({ label, options: [{ label: 'Vorhandene Datei', value: 'existing' }, { label: 'Hochladen', value: 'upload' }], defaultValue: 'existing' }), {
    existing: fields.pathReference({ label: 'Datei auswählen', pattern: 'public/assets/**/*' }),
    upload: kind === 'image' ? fields.image({ label: 'Bild hochladen', directory: 'public/assets/media', publicPath: '/assets/media/' }) : fields.file({ label: 'Datei hochladen', directory: 'public/assets/media', publicPath: '/assets/media/' }),
});
const badge = fields.object({ id: text('Kennung'), icon: text('Symbol'), title: localized('Titel'), hint: localized('Beschreibung') });
export default config({
    storage: { kind: 'local' },
    collections: {
        projects: collection({ label: 'Projekte', path: 'content/projects/*/', slugField: 'key', columns: ['name', 'order', 'visible'], schema: {
                key: fields.slug({ name: { label: 'Dauerhafte Projekt-ID (nicht aus Titel neu erzeugen)' } }),
                name: text('Projektname', true), title: localized('Optionaler übersetzter Titel'),
                visible: fields.checkbox({ label: 'Öffentlich auflisten', defaultValue: false }),
                order: fields.integer({ label: 'Position (10, 20, 30 …)', defaultValue: 100 }), cartridgeType: tier,
                year: text('Jahr'), time: localized('Zeitraum'), team: fields.integer({ label: 'Teamgröße', defaultValue: 1, validation: { min: 1 } }),
                kind: localized('Projektart'), tech: list('Technologien'), roles: fields.object({ en: list('English'), de: list('Deutsch') }, { label: 'Rollen' }),
                summary: localized('Zusammenfassung', true), credits: localized('Credits'),
                storyType: fields.select({ label: 'Textart', options: [{ label: 'Fallstudie', value: 'case-study' }, { label: 'Playtest', value: 'review' }], defaultValue: 'review' }),
                sections: fields.array(fields.object({ key: text('Abschnitt-ID', true), heading: localized('Überschrift', true), useForHighlight: fields.checkbox({ label: 'Als Highlight-Text verwenden (höchstens ein Abschnitt)' }), bodyEn: document(), bodyDe: document() }), { label: 'Textabschnitte', slugField: 'key', itemLabel: p => p.fields.heading.fields.en.value }),
                cover: relation('Coverbild'), hero: relation('Hero (Bild oder Video)'), highlightImage: relation('Highlight-Bild'), heroCaption: localized('Hero-Bildunterschrift'),
                gallery: fields.array(fields.object({ media: relation('Bild oder Video'), caption: localized('Bildunterschrift') }), { label: 'Galerie' }),
                specs: fields.array(fields.object({ label: localized('Bezeichnung'), value: localized('Wert') }), { label: 'Specs' }),
                links, badge,
            } }),
        media: collection({ label: 'Medien', path: 'content/media/*/', slugField: 'key', schema: {
                key: fields.slug({ name: { label: 'Dauerhafte Medien-ID' } }),
                kind: fields.select({ label: 'Medientyp', options: ['image', 'video', 'pdf'].map(value => ({ label: value, value })), defaultValue: 'image' }),
                image: source('Bild'), mp4: source('MP4', 'file'), webm: source('WebM (optional)', 'file'), pdf: source('PDF', 'file'),
                poster: relation('Video-Poster'), alt: localized('Alternativtext'), pixel: fields.checkbox({ label: 'Pixel-Art' }),
            } }),
    },
    singletons: {
        site: singleton({ label: 'Website, Profil und Kontakt', path: 'content/settings/site/', schema: {
                name: text('Name', true), initials: text('Initialen', true), role: localized('Berufsbezeichnung', true),
                location: localized('Wohnort'), origin: localized('Herkunft'), level: fields.integer({ label: 'Level / Alter' }), quest: text('Studium / Quest'),
                portrait: relation('Porträt'), portraitNote: localized('Porträt-Hinweis'),
                email: text('E-Mail', true), socials: links, pdf: relation('Portfolio-PDF'),
                featuredProject: relation('Highlight-Projekt', 'projects'), seo: localized('SEO-Beschreibung'), socialImage: relation('Standard-Vorschaubild'),
            } }),
        skills: singleton({ label: 'Skills und Perks', path: 'content/settings/skills/', schema: {
                groups: fields.array(fields.object({ name: localized('Gruppe', true), items: fields.array(fields.object({ name: localized('Skill', true), lv: fields.integer({ label: 'Level', validation: { min: 1, max: 10 }, defaultValue: 1 }), years: fields.integer({ label: 'Jahre', validation: { min: 0 } }), proof: fields.array(relation('Projektbeleg', 'projects'), { label: 'Belege' }) }), { label: 'Skills', itemLabel: p => p.fields.name.fields.en.value }) }), { label: 'Gruppen', itemLabel: p => p.fields.name.fields.en.value }),
                perks: fields.object({ en: list('English'), de: list('Deutsch') }, { label: 'Perks' }),
            } }),
        music: singleton({ label: 'Musik', path: 'content/settings/music/', schema: { visible: fields.checkbox({ label: 'Sichtbar', defaultValue: true }), order: fields.integer({ label: 'Regalposition', defaultValue: 80 }), cartridgeType: tier, summary: localized('Zusammenfassung'), keywords: fields.object({ en: list('English'), de: list('Deutsch') }, { label: 'Stichworte' }), links } }),
        legal: singleton({ label: 'Rechtliches', path: 'content/settings/legal/', schema: { address: localized('Anschrift'), bodyEn: document(), bodyDe: document() } }),
        interface: singleton({ label: 'Startseite und Oberfläche', path: 'content/settings/interface/', schema: interfaceSchema }),
    },
});
