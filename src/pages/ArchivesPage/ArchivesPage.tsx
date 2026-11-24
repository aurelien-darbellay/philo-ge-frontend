import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArchiveResultList } from "../../components/archives/ArchiveResultList/ArchiveResultList";
import { PublicHeader } from "../../components/public/PublicHeader/PublicHeader";
import { Button } from "../../components/ui/Button/Button";
import { useArchives } from "../../hooks/useArchives";
import { useText } from "../../i18n/useText";
import { normalizeSearchValue } from "../../utils/normalizeSearchValue";
import type { ArchiveResult } from "../../types";
import { archivesPageText } from "./ArchivesPage.text";
import styles from "./ArchivesPage.module.css";

type ArchiveView = "cycles" | "events";

export function ArchivesPage() {
  const text = useText(archivesPageText);
  const [searchParams, setSearchParams] = useSearchParams();
  const [term, setTerm] = useState("");
  const view: ArchiveView = searchParams.get("view") === "events" ? "events" : "cycles";
  const { cycles, events, loading, failed } = useArchives();

  const normalized = normalizeSearchValue(term.trim());

  const results = useMemo((): ArchiveResult[] => {
    if (view === "events") {
      const matchesEvent = (values: (string | null | undefined)[]): boolean =>
        !normalized || values.some((value) => value != null && normalizeSearchValue(value).includes(normalized));
      return events
        .filter((event) => matchesEvent([event.title, event.venue.name, event.venue.address, event.cycle?.title, ...event.speakers.map((speaker) => speaker.name)]))
        .map((event) => ({ type: "event" as const, date: event.starts_at, event }));
    }
    const matchesCycle = (cycle: (typeof cycles)[number]): boolean =>
      !normalized
      || normalizeSearchValue(cycle.title).includes(normalized)
      || cycle.events.some((event) => [event.title, event.venue.name, event.venue.address, ...event.speakers.map((speaker) => speaker.name)]
        .some((value) => value != null && normalizeSearchValue(value).includes(normalized)));
    return cycles
      .filter(matchesCycle)
      .map((cycle) => ({ type: "cycle" as const, date: cycle.starts_on ?? cycle.ends_on ?? "", cycle }));
  }, [cycles, events, normalized, view]);

  const hasQuery = normalized.length > 0;

  const switchView = (next: ArchiveView) => {
    if (next === view) return;
    const params = new URLSearchParams(searchParams);
    if (next === "events") params.set("view", "events");
    else params.delete("view");
    setSearchParams(params);
  };

  return <div className={styles.page}>
    <PublicHeader />
    <main className={styles.main}>
      <div className={styles.heading}>
        <div><h1>{text.title}</h1><p>{text.introduction}</p></div>
        <label className={styles.search}>
          <span>{text.searchLabel}</span>
          <input type="search" value={term} onChange={(event) => setTerm(event.target.value)} placeholder={text.searchPlaceholder} />
        </label>
      </div>
      <div className={styles.viewButtons}>
        <Button className={view === "cycles" ? styles.viewToggleActive : styles.viewToggle} type="button" variant="secondary" aria-pressed={view === "cycles"} onClick={() => switchView("cycles")}>{text.allCycles}</Button>
        <Button className={view === "events" ? styles.viewToggleActive : styles.viewToggle} type="button" variant="secondary" aria-pressed={view === "events"} onClick={() => switchView("events")}>{text.allEvents}</Button>
      </div>
      {loading && <p className={styles.state} aria-live="polite">{text.loading}</p>}
      {failed && <div className={styles.state}><h2>{text.errorTitle}</h2><p>{text.errorBody}</p></div>}
      {!loading && !failed && results.length === 0 && <p className={styles.state}>{hasQuery ? text.noResults : view === "cycles" ? text.emptyCycles : text.emptyEvents}</p>}
      {!loading && !failed && results.length > 0 && <>
        <div className={styles.resultsHeading}><p>{text.resultCount.replace("{count}", String(results.length))}</p></div>
        <ArchiveResultList results={results} />
      </>}
    </main>
  </div>;
}
