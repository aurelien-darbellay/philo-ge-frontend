import { defineTextMap } from "../../../i18n/textMap";

export const programmeEventListText = defineTextMap({
  fr: { outOfCycle: "Hors cycle", cancelled: "Annulé", online: "En ligne", empty: "Aucune conférence ne correspond à votre recherche." },
  de: { outOfCycle: "Außerhalb eines Zyklus", cancelled: "Abgesagt", online: "Online", empty: "Keine Veranstaltung entspricht Ihrer Suche." },
  it: { outOfCycle: "Fuori ciclo", cancelled: "Annullato", online: "Online", empty: "Nessuna conferenza corrisponde alla ricerca." },
  en: { outOfCycle: "Outside a cycle", cancelled: "Cancelled", online: "Online", empty: "No events match your search." },
});
