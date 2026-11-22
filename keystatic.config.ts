import { config, collection, singleton, fields } from '@keystatic/core';
import { interfaceSchema } from './src/lib/interface-schema';
import { mediaLibraryField, mediaRelationship, mediaFileField } from './src/editor/media-fields';
import {projectLibraryField} from './src/editor/project-fields';
import {withHelp} from './src/editor/field-help';
const text = (label: string, required = false) => fields.text({ label, multiline: true, validation: { isRequired: required } });
const localized = (label: string, required = false) => fields.object({ en: text('English', required), de: text('Deutsch') }, { label });
const relation = (label: string, target = 'media') => target === 'media' ? mediaRelationship(label) : fields.relationship({ label, collection: target });
const list = (label: string) => fields.array(text(label), { label, itemLabel: p => p.value });
const tier = fields.select({ label: 'Cartridge', options: ['n64', 'gba', 'ds'].map(value => ({ label: value, value })), defaultValue: 'gba' });
const link = fields.object({ label: localized('Beschriftung', true), url: fields.url({ label: 'URL', validation: { isRequired: true } }), primary: fields.checkbox({ label: 'Primäre Schaltfläche' }) });
const links = fields.array(link, { label: 'Links', itemLabel: p => p.fields.label.fields.en.value });
const document = () => fields.markdoc({ label: 'Formatierter Text', options: { image: false } });
const badge = fields.object({ id: text('Kennung'), icon: text('Symbol'), title: localized('Titel'), hint: localized('Beschreibung') });
export default config({
    storage: { kind: 'local' },
    ui: { navigation: {
        Inhalte: ['projectLibrary', 'mediaLibrary'],
        Einstellungen: ['site', 'skills', 'music', 'legal', 'interface'],
    } },
    collections: {
        projects: collection({ label: 'Projektübersicht', path: 'content/projects/*/', slugField: 'key', columns: ['name', 'order', 'hidden'], schema: {
                key: withHelp(fields.slug({ name: { label: 'Name für die Kennung' }, slug:{label:'Kennung',description:'Eindeutiger Name für die Projektadresse. Vorhandene Kennungen bitte nicht ändern.'} }), 'Kennung', 'Die Kennung bestimmt die Projektadresse und verbindet das Projekt mit anderen Inhalten. Beim Anlegen wird sie aus dem Namen erzeugt. Eine bestehende Kennung bitte nicht ändern.'),
                name: text('Projektname', true), title: localized('Optionaler übersetzter Titel'),
                hidden: withHelp(fields.checkbox({ label: 'Versteckt', defaultValue: true }), 'Versteckt', 'Versteckte Projekte bleiben über ihre direkte Adresse erreichbar, erscheinen aber nicht im Regal, Projekt-Pager, Highlight, Skill-Belegen oder Fortschritt.'),
                order: withHelp(fields.integer({ label: 'Reihenfolge', defaultValue: 100 }), 'Reihenfolge', 'Kleinere Zahlen erscheinen im Regal und im Projekt-Pager zuerst. Bei gleicher Zahl entscheidet die Kennung. Du kannst zwischen zwei Zahlen später eine weitere einfügen.'), cartridgeType: tier,
                year: text('Jahr'), time: localized('Zeitraum'), team: fields.integer({ label: 'Teamgröße', defaultValue: 1, validation: { min: 1 } }),
                kind: localized('Projektart'), tech: list('Technologien'), roles: fields.object({ en: list('English'), de: list('Deutsch') }, { label: 'Rollen' }),
                summary: localized('Zusammenfassung', true), credits: localized('Credits'),
                storyType: fields.select({ label: 'Textart', options: [{ label: 'Fallstudie', value: 'case-study' }, { label: 'Playtest', value: 'review' }], defaultValue: 'review' }),
                sections: fields.array(fields.object({ key: text('Abschnitt-ID', true), heading: localized('Überschrift', true), useForHighlight: fields.checkbox({ label: 'Als Highlight-Text verwenden (höchstens ein Abschnitt)' }), bodyEn: document(), bodyDe: document() }), { label: 'Textabschnitte', slugField: 'key', itemLabel: p => p.fields.heading.fields.en.value }),
                cover: relation('Coverbild'), hero: relation('Hero (Bild oder Video)'), highlightImage: relation('Highlight-Bild'), heroCaption: localized('Hero-Bildunterschrift'),
                heroPoster: withHelp(mediaRelationship('Vorschaubild für das Startvideo'), 'Video-Vorschaubild', 'Optionales Bild, das angezeigt wird, bevor das Startvideo geladen ist. Es ist ein eigenes Bildmedium und gehört zur Darstellung dieses Projekts.'),
                gallery: fields.array(fields.object({ media: relation('Bild oder Video'), caption: localized('Bildunterschrift') }), { label: 'Galerie' }),
                specs: fields.array(fields.object({ label: localized('Bezeichnung'), value: localized('Wert') }), { label: 'Specs' }),
                links, badge,
            } }),
        media: collection({ label: 'Medienübersicht', path: 'content/media/*/', slugField: 'key', schema: {
                key: withHelp(fields.slug({ name: { label: 'Name des Mediums' }, slug:{label:'Kennung',description:'Technischer Name für Verweise, z. B. foto-konsole. Bestehende Kennungen bitte beibehalten.'} }), 'Kennung', 'Der Name hilft dir beim Wiederfinden. Die Kennung ist der eindeutige technische Name, auf den Projekte verweisen. Bei neuen Medien wird sie aus dem Namen erzeugt. „Regenerate“ berechnet sie neu; bei bestehenden Medien bitte nicht verwenden. Eine andere Datei kannst du trotzdem auswählen.'),
                file: mediaFileField(),
                alt: fields.object({
                    en:withHelp(text('Englisch'),'Englische Beschreibung','Beschreibe kurz, was auf dem Bild zu sehen ist bzw. was das Video zeigt. Die Beschreibung hilft Menschen, die Bilder nicht sehen können, und dient als Beschriftung der Vorschau. Nicht nur den Dateinamen wiederholen.'),
                    de:withHelp(text('Deutsch'),'Deutsche Beschreibung','Deutsche Version derselben Beschreibung. Leer lassen verwendet die englische Beschreibung.'),
                },{label:'Beschreibung für Barrierefreiheit'}),
                pixel: withHelp(fields.checkbox({ label:'Pixelgrafik (nur für Bilder)' }), 'Pixelgrafik', 'Nur für bewusst pixelige Spielgrafiken aktivieren. Die Pixel bleiben beim Vergrößern scharf. Für Fotos, normale Illustrationen, Videos und PDFs ausgeschaltet lassen.'),
            } }),
    },
    singletons: {
        projectLibrary: singleton({ label: 'Projektübersicht', path: 'content/settings/project-library/', schema: { preview: projectLibraryField() } }),
        mediaLibrary: singleton({ label: 'Medienübersicht', path: 'content/settings/media-library/', schema: { preview: mediaLibraryField() } }),
        site: singleton({ label: 'Website, Profil und Kontakt', path: 'content/settings/site/', schema: {
                name: text('Name', true), initials: text('Initialen', true), role: localized('Berufsbezeichnung', true),
                location: localized('Wohnort'), origin: localized('Herkunft'), level: fields.integer({ label: 'Level / Alter' }), quest: text('Studium / Quest'),
                portrait: relation('Porträt'), portraitNote: localized('Porträt-Hinweis'),
                email: text('E-Mail', true), socials: links, pdf: relation('Portfolio-PDF'),
                featuredProject: relation('Highlight-Projekt', 'projects'), seo: localized('SEO-Beschreibung'), socialImage: relation('Standard-Vorschaubild'),
            } }),
        skills: singleton({ label: 'Skills und Perks', path: 'content/settings/skills/', schema: {
                groups: fields.array(fields.object({ name: localized('Gruppe', true), items: fields.array(fields.object({ name: localized('Skill', true), lv: fields.integer({ label: 'Level', validation: { min: 1, max: 10 }, defaultValue: 1 }), years: fields.integer({ label: 'Jahre', validation: { min: 0 } }), proof: fields.array(relation('Projektbeleg', 'projects'), { label: 'Belege' }) }), { label: 'Skills', itemLabel: p => p.fields.name.fields.en.value }) }), { label: 'Skills', itemLabel: p => {
                    const group = p.fields.name.fields.de.value.trim() || p.fields.name.fields.en.value;
                    const skills = p.fields.items.elements.map(item => item.fields.name.fields.de.value.trim() || item.fields.name.fields.en.value).filter(Boolean);
                    return skills.length ? `${group} · ${skills.join(' · ')}` : group;
                } }),
                perks: fields.object({ en: list('English'), de: list('Deutsch') }, { label: 'Perks' }),
            } }),
        music: singleton({ label: 'Musik', path: 'content/settings/music/', schema: { visible: fields.checkbox({ label: 'Sichtbar', defaultValue: true }), order: fields.integer({ label: 'Regalposition', defaultValue: 80 }), cartridgeType: tier, summary: localized('Zusammenfassung'), keywords: fields.object({ en: list('English'), de: list('Deutsch') }, { label: 'Stichworte' }), links } }),
        legal: singleton({ label: 'Rechtliches', path: 'content/settings/legal/', schema: { address: localized('Anschrift'), bodyEn: document(), bodyDe: document() } }),
        interface: singleton({ label: 'Startseite und Oberfläche', path: 'content/settings/interface/', schema: interfaceSchema }),
    },
});
