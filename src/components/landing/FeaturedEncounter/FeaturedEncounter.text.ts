import { defaultText, defineTextMap } from "../../../i18n/textMap";

export const featuredEncounterText = defineTextMap({
  fr: {
    sectionLabel: "Actualité",
    cycle: "Cycle",
    event: "Conférence",
    events: "conférences",
    online: "En ligne",
    action: "En savoir plus",
  },
  de: {
    sectionLabel: "Im Fokus",
    cycle: "Zyklus",
    event: "Veranstaltung",
    events: "Veranstaltungen",
    online: "Online",
    action: "Mehr erfahren",
  },
  it: {
    sectionLabel: "In evidenza",
    cycle: "Ciclo",
    event: "Conferenza",
    events: "conferenze",
    online: "Online",
    action: "Scopri di più",
  },
  en: {
    sectionLabel: "Featured",
    cycle: "Cycle",
    event: "Event",
    events: "events",
    online: "Online",
    action: "Learn more",
  },
});

export const featuredEncounterDefaultText = defaultText(featuredEncounterText);
