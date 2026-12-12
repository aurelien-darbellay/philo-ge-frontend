import { defineTextMap } from "../../i18n/textMap";

export const programmePageText = defineTextMap({
  fr: { title: "Programme", introduction: "Tous les événements du groupe genevois de philosophie", loading: "Chargement du programme", errorTitle: "Programme indisponible", errorBody: "Le programme ne peut pas être chargé pour le moment.", empty: "Aucun cycle ou conférence publié." },
  de: { title: "Programm", introduction: "Alle Veranstaltungen der Genfer Philosophischen Gesellschaft", loading: "Programm wird geladen", errorTitle: "Programm nicht verfügbar", errorBody: "Das Programm kann derzeit nicht geladen werden.", empty: "Keine veröffentlichten Zyklen oder Veranstaltungen." },
  it: { title: "Programma", introduction: "Tutti gli eventi del Gruppo Ginevrino di Filosofia", loading: "Caricamento del programma", errorTitle: "Programma non disponibile", errorBody: "Il programma non può essere caricato al momento.", empty: "Nessun ciclo o conferenza pubblicato." },
  en: { title: "Programme", introduction: "All events from the Geneva Philosophy Group", loading: "Loading programme", errorTitle: "Programme unavailable", errorBody: "The programme cannot be loaded right now.", empty: "No published cycles or events." },
});
