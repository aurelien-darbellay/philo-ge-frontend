import { defaultText, defineTextMap } from "../../../i18n/textMap";

export const featuredEncounterText = defineTextMap({
  fr: {
    next: "Prochain événement",
    highlighted: "À la une",
    events: "conférences",
    online: "En ligne",
    action: "En savoir plus",
  },
  de: {
    next: "Nächste Veranstaltung",
    highlighted: "Im Fokus",
    events: "Veranstaltungen",
    online: "Online",
    action: "Mehr erfahren",
  },
  it: {
    next: "Prossimo evento",
    highlighted: "In evidenza",
    events: "conferenze",
    online: "Online",
    action: "Scopri di più",
  },
  en: {
    next: "Upcoming event",
    highlighted: "Featured",
    events: "events",
    online: "Online",
    action: "Learn more",
  },
});

export const featuredEncounterDefaultText = defaultText(featuredEncounterText);
