import { fields } from '@keystatic/core';

const text = (label: string) => fields.text({label});
const lines = (label: string) => fields.array(text('Text'), {
    label, itemLabel: item => item.value.trim() || 'Neuer Text',
});

function languageFields(label: string) {
    return fields.object({
        explored: text('Fortschrittsanzeige: Beschriftung'),
        nav: fields.array(fields.object({
            target: text('Sprungziel (z. B. #shelf)'),
            label: text('Text in der Navigation'),
        }), {label:'Navigation oben',itemLabel:item=>item.fields.label.value.trim() || item.fields.target.value.trim() || 'Neuer Navigationspunkt'}),
        kicker: lines('Startseite: Kurzzeilen über dem Namen'),
        tagline: lines('Startseite: Zeilen unter dem Namen'),
        ctaStart: text('Startseite: Projektknopf'),
        ctaPdf: text('Kontakt: Portfolio-PDF-Link'),
        shelfTitle: text('Projektregal: Überschrift'),
        team: text('Projektangaben: Team'),
        solo: text('Projektangaben: Einzelarbeit'),
        music: text('Musik-Cartridge: Titel'),
        musicKind: text('Musik-Cartridge: Untertitel'),
        featLabel: text('Highlight: kleine Überschrift'),
        featCta: text('Highlight: Schaltfläche'),
        statsLabel: text('Profil: kleine Überschrift'),
        statsTitle: text('Profil: Überschrift'),
        statsCopy: text('Profil: Beschreibung'),
        proven: text('Skill-Belege: Einleitung'),
        cls: text('Profilangabe: Beruf'),
        base: text('Profilangabe: Wohnort'),
        origin: text('Profilangabe: Herkunft'),
        quest: text('Profilangabe: Studium'),
        perks: text('Profilangabe: Stärken'),
        years: text('Skillangabe: Jahre (Kurzform)'),
        achLabel: text('Achievements: kleine Überschrift'),
        achTitle: text('Achievements: Überschrift'),
        achCopy: text('Achievements: Beschreibung'),
        musicLabel: text('Musikbereich: kleine Überschrift'),
        musicTitle: text('Musikbereich: Überschrift'),
        musicCopy: text('Musikbereich: Beschreibung'),
        contactLabel: text('Kontakt: kleine Überschrift'),
        contactTitle: text('Kontakt: Überschrift'),
        contactCopy: text('Kontakt: Beschreibung'),
        copy: text('Kontakt: Kopieren-Knopf'),
        copied: text('Kontakt: Meldung nach dem Kopieren'),
        back: text('Projektseite: Zurück-Link'),
        year: text('Projektseite: Jahr'),
        time: text('Projektseite: Zeitraum'),
        roles: text('Projektseite: Rolle'),
        tech: text('Projektseite: Technik'),
        credits: text('Projektseite: Credits'),
        next: text('Projektseite: Nächstes Projekt'),
        prev: text('Projektseite: Vorheriges Projekt'),
        specs: text('Projektseite: Technische Daten'),
        gallery: text('Projektseite: Galerie'),
        reviewNote: text('Projektseite: Playtest-Hinweis'),
        caseNote: text('Projektseite: Fallstudie-Hinweis'),
        reset: text('Fußzeile: Fortschritt zurücksetzen'),
        legal: text('Fußzeile: Impressum'),
        privacy: text('Fußzeile: Datenschutz'),
        secret: text('Fußzeile: Geheimcode-Hinweis'),
        toastSmall: text('Achievement-Meldung: Überschrift'),
        xp: text('Fortschrittsanzeige: XP'),
        skip: text('Barrierefreiheit: Zum Inhalt springen'),
        collection: text('Projektregal: Beschriftung am Turm'),
        insert: text('Projektregal: Hinweis auf dem Bildschirm'),
        notFound: text('404-Seite: Fehlermeldung'),
    }, {label});
}

export const interfaceSchema = {
    en: languageFields('Englische Texte'),
    de: languageFields('Deutsche Texte'),
    achievements: fields.array(fields.object({
        id: text('Kennung'),
        icon: text('Symbol'),
        title: fields.object({en:text('Englischer Name'),de:text('Deutscher Name')},{label:'Name'}),
        hint: fields.object({en:text('Englischer Hinweis'),de:text('Deutscher Hinweis')},{label:'Hinweis zum Freischalten'}),
    }), {label:'Achievements',itemLabel:item=>{
        const name=item.fields.title.fields.de.value.trim()||item.fields.title.fields.en.value.trim();
        const id=item.fields.id.value.trim();
        return name&&id?`${name} (${id})`:name||id||'Neues Achievement';
    }}),
};
