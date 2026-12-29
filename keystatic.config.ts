import { config, collection, singleton, fields } from '@keystatic/core';
import { interfaceSchema } from './src/lib/interface-schema';
import { block } from '@keystatic/core/content-components';
import { mediaLibraryField, mediaRelationship, mediaFileField, MediaBlockView } from './src/editor/media-fields';
import {projectLibraryField} from './src/editor/project-fields';
import {projectKeyField} from './src/editor/project-key';
import {withHelp} from './src/editor/field-help';
import {projectSectionField, projectTabsField} from './src/editor/project-tabs';
const text = (label: string, required = false) => fields.text({ label, multiline: true, validation: { isRequired: required } });
const localized = (label: string, required = false) => fields.object({ en: text('English', required), de: text('Deutsch') }, { label });
const relation = (label: string, target = 'media') => target === 'media' ? mediaRelationship(label) : fields.relationship({ label, collection: target });
const list = (label: string) => fields.array(text(label), { label, itemLabel: p => p.value });
const tier = fields.select({ label: 'Cartridge', options: ['n64', 'gba', 'ds'].map(value => ({ label: value, value })), defaultValue: 'gba' });
const link = fields.object({ label: localized('Beschriftung', true), url: fields.url({ label: 'URL', validation: { isRequired: true } }), primary: fields.checkbox({ label: 'Primäre Schaltfläche' }) });
const links = fields.array(link, { label: 'Links', itemLabel: p => p.fields.label.fields.en.value });
// body text: formatted text plus pictures and videos from the media library ("Bild oder Video" in the + menu),
// wide across the text or beside it on the right or left with the text flowing around
const figure = block({
    label: 'Bild oder Video',
    description: 'Ein Medium aus der Medienübersicht im Text, breit oder neben dem Text',
    schema: {
        media: mediaRelationship('Bild oder Video', ['image', 'video']),
        caption: fields.text({ label: 'Bildunterschrift (optional)' }),
        layout: fields.select({ label: 'Anordnung', defaultValue: 'breit', options: [
            { label: 'Breit über den Text', value: 'breit' },
            { label: 'Rechts neben dem Text (Text fließt links daran vorbei)', value: 'rechts' },
            { label: 'Links neben dem Text (Text fließt rechts daran vorbei)', value: 'links' },
        ] }),
    },
    ContentView: MediaBlockView,
});
const document = () => fields.markdoc({ label: 'Formatierter Text', options: { image: false }, components: { bild: figure } });
export default config({
    storage: { kind: 'local' },
    ui: { navigation: {
        Inhalte: ['projectLibrary', 'mediaLibrary'],
        'About & Contact': ['site', 'skills'],
        Einstellungen: ['legal', 'interface', 'tv'],
    } },
    collections: {
        projects: collection({ label: 'Projektübersicht', path: 'content/projects/*/', slugField: 'key', columns: ['name', 'order', 'hidden'], schema: {
                key: projectKeyField(),
                projectTabs: projectTabsField(),
                // Project card on the home page.
                cardSection: projectSectionField('card'),
                name: text('Projektname', true),
                title: localized('Optionaler übersetzter Titel'),
                year: text('Jahr'),
                cartridgeType: tier,
                cover: mediaRelationship('Coverbild', ['image'], true, { shareAs: 'cover' }),
                keywords: fields.object({
                    en: fields.text({ label: 'English (ein Stichwort pro Zeile)', multiline: true }),
                    de: fields.text({ label: 'Deutsch (ein Stichwort pro Zeile)', multiline: true }),
                }, { label: 'Stichwörter' }),
                kind: localized('Kurzinfos'),
                team: fields.integer({ label: 'Teamgröße', defaultValue: 1, validation: { min: 1 } }),
                time: localized('Zeitraum'),
                summary: localized('Zusammenfassung', true),
                hidden: withHelp(fields.checkbox({ label: 'Versteckt', defaultValue: true }), 'Versteckt', 'Versteckte Projekte bleiben über ihre direkte Adresse erreichbar, erscheinen aber nicht im Regal, Projekt-Pager, Skill-Belegen oder Fortschritt.'),
                order: withHelp(fields.integer({ label: 'Reihenfolge', defaultValue: 100 }), 'Reihenfolge', 'Kleinere Zahlen erscheinen im Regal und im Projekt-Pager zuerst. Bei gleicher Zahl entscheidet die Kennung. Du kannst zwischen zwei Zahlen später eine weitere einfügen.'),
                badge: fields.conditional(fields.checkbox({label:'Projekt-Achievement aktivieren',defaultValue:false}),{
                    true: fields.object({id:withHelp(text('Erfolgskennung'),'Erfolgskennung','Dauerhafte Kennung für den gespeicherten Fortschritt. Nach der Veröffentlichung nicht mehr ändern.'),icon:withHelp(text('Zeichen oder Emoji'),'Zeichen oder Emoji','Ein einzelnes Zeichen wie ⚙ oder ★. Es erscheint neben dem Achievement-Namen.'),title:localized('Name des Erfolgs'),hint:localized('Hinweis zum Freischalten')}),
                    false: fields.empty(),
                }),
                // The first screen of the project page, from TV picture to remote.
                screenSection: projectSectionField('screen'),
                // channel 1 of the TV is the hero, always a picture; the project's videos go on channels 2 and 3. A new project takes its first cover as hero too, until a hero of its own is chosen.
                hero: withHelp(mediaRelationship('Kanal 1 (Hero, immer ein Bild)', ['image'], true, { shareAs: 'hero', takeFirstOf: 'cover' }), 'Kanal 1', 'Das Bild, das der Fernseher beim Öffnen der Projektseite zeigt. Videos zu diesem Projekt gehören auf Kanal 2 oder 3.'),
                tvChannel2: withHelp(mediaRelationship('Kanal 2: eigenes Bild oder Video', ['image', 'video']), 'Kanal 2', 'Optional. Ersetzt nur auf dieser Projektseite den Standardsender 2. Ohne Auswahl läuft dort das Standardvideo.'),
                tvChannel3: withHelp(mediaRelationship('Kanal 3: eigenes Bild oder Video', ['image', 'video']), 'Kanal 3', 'Optional. Ersetzt nur auf dieser Projektseite den Standardsender 3. Ohne Auswahl läuft dort das Standardvideo.'),
                tech: list('Technologien'),
                role: fields.object({ en: text('English'), de: text('Deutsch') }, { label: 'Deine Rolle', description: 'Optional, z. B. „Game Designer“. Klebt als Aufkleber oben rechts auf dem Zettel „Mein Beitrag“ (ohne Beitrag kein Zettel und kein Aufkleber). Am besten ein bis drei Wörter; zwei Rollen in zwei Zeilen schreiben.' }),
                contributions: fields.array(fields.object({ title: localized('Überschrift (ein, zwei Wörter)'), text: localized('Ein Satz') }), {
                    label: 'Mein Beitrag (bis zu 4 Felder, je eine kurze Überschrift und ein Satz; nur eingetragene Felder werden gezeigt)',
                    validation: { length: { max: 4 } },
                    itemLabel: p => p.fields.title.fields.de.value.trim() || p.fields.title.fields.en.value.trim() || 'Neues Feld' }),
                links: fields.array(link, { label: 'Links (die ersten 4 sind die Tasten auf der Fernbedienung, weitere stehen unter „Weitere Links“ neben dem Projekttext)', itemLabel: p => p.fields.label.fields.en.value }),
                // The body text, side boxes, and gallery follow below the TV.
                storySection: projectSectionField('story'),
                sections: fields.array(fields.object({ key: text('Abschnitt-ID', true), heading: localized('Überschrift', true), bodyEn: document(), bodyDe: document() }), { label: 'Textabschnitte', slugField: 'key', itemLabel: p => p.fields.heading.fields.en.value }),
                specs: fields.array(fields.object({ label: localized('Bezeichnung'), value: localized('Wert') }), { label: 'Specs' }),
                credits: localized('Credits (Markdown: eine Zeile „Name:“ oder „Rolle:“, darunter eine Liste mit „- “)'),
                gallery: fields.array(fields.object({ media: relation('Bild oder Video'), caption: localized('Bildunterschrift') }), { label: 'Galerie' }),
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
        site: singleton({ label: 'Profil und Kontakt', path: 'content/settings/site/', schema: {
                name: text('Name', true), initials: text('Initialen', true), role: localized('Berufsbezeichnung', true),
                location: localized('Wohnort'), origin: localized('Herkunft'), level: fields.integer({ label: 'Level / Alter' }), quest: text('Studium / Quest'),
                portrait: relation('Porträt'), portraitNote: localized('Porträt-Hinweis'),
                email: text('E-Mail', true), socials: links, pdf: relation('Portfolio-PDF'),
                seo: localized('SEO-Beschreibung'), socialImage: relation('Standard-Vorschaubild'),
            } }),
        skills: singleton({ label: 'Skills und Stärken', path: 'content/settings/skills/', schema: {
                groups: fields.array(fields.object({ name: localized('Gruppe', true), items: fields.array(fields.object({ name: localized('Skill', true), lv: fields.integer({ label: 'Level', validation: { min: 1, max: 10 }, defaultValue: 1 }), years: fields.integer({ label: 'Jahre', validation: { min: 0 } }), proof: fields.array(relation('Projektbeleg', 'projects'), { label: 'Belege' }) }), { label: 'Skills', itemLabel: p => p.fields.name.fields.en.value }) }), { label: 'Skills', itemLabel: p => {
                    const group = p.fields.name.fields.de.value.trim() || p.fields.name.fields.en.value;
                    const skills = p.fields.items.elements.map(item => item.fields.name.fields.de.value.trim() || item.fields.name.fields.en.value).filter(Boolean);
                    return skills.length ? `${group} · ${skills.join(' · ')}` : group;
                } }),
                perks: fields.object({ en: list('English'), de: list('Deutsch') }, { label: 'Perks' }),
            } }),
        legal: singleton({ label: 'Rechtliches', path: 'content/settings/legal/', schema: { address: localized('Anschrift'), bodyEn: document(), bodyDe: document() } }),
        interface: singleton({ label: 'Seitentexte und Oberfläche', path: 'content/settings/interface/', schema: interfaceSchema }),
        // the TV on the project pages: channel 1 is always the project; other channels have explicit numbers
        tv: singleton({ label: 'Fernsehsender', path: 'content/settings/tv/', schema: {
                channels: fields.array(fields.object({
                    number: fields.integer({ label: 'Sendernummer (2–10)', validation: { min: 2, max: 10 }, defaultValue: 2 }),
                    video: withHelp(mediaRelationship('Video'), 'Video', 'Ein Video aus der Medienübersicht (MP4 oder WebM). Es wird erst geladen, wenn jemand den Sender auf der Fernbedienung wählt.'),
                    caption: localized('Sendername (für Vorlesefunktion)'),
                    source: localized('Quelle und Lizenz (intern)'),
                }), { label: 'Sender (Sender 1 ist immer das Projekt)', itemLabel: p => `${p.fields.number.value}: ${p.fields.caption.fields.de.value.trim() || p.fields.caption.fields.en.value.trim() || 'Neuer Sender'}` }),
            } }),
    },
});
