import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  CurrentCycle,
  selectCurrentCycle,
  type CurrentCycleKind,
} from "../../components/programme/CurrentCycle/CurrentCycle";
import { currentCycleText } from "../../components/programme/CurrentCycle/CurrentCycle.text";
import { ProgrammeEventList } from "../../components/programme/ProgrammeEventList/ProgrammeEventList";
import { PublicHeader } from "../../components/public/PublicHeader/PublicHeader";
import { useProgramme } from "../../hooks/useProgramme";
import { useText } from "../../i18n/useText";
import { programmePageText } from "./ProgrammePage.text";
import styles from "./ProgrammePage.module.css";

const kindLabelKeys = { current: "currentCycle", upcoming: "upcomingCycle", past: "pastCycle" } as const;

export function ProgrammePage() {
  const text = useText(programmePageText);
  const cycleText = useText(currentCycleText);
  const { cycles, events, today, loading, failed } = useProgramme();
  const selected = useMemo(() => selectCurrentCycle(cycles, today), [cycles, today]);
  const hasProgramme = cycles.length > 0 || events.length > 0;

  return <div className={styles.page}>
    <PublicHeader />
    <main className={styles.main}>
      <div className={styles.headingText}>
        <h1 className={styles.pageTitle}>{text.title}</h1>
        <p className={styles.introduction}>{text.introduction}</p>
      </div>
      {loading && <p className={styles.state} aria-live="polite">{text.loading}</p>}
      {failed && <div className={styles.state}><h2>{text.errorTitle}</h2><p>{text.errorBody}</p></div>}
      {!loading && !failed && !hasProgramme && <p className={styles.state}>{text.empty}</p>}
      {!loading && !failed && hasProgramme && <div className={styles.programmeGrid}>
        <div className={styles.cycleColumn}><CurrentCycle selected={selected} /></div>
        <div className={styles.mobileCycles}>{selected && <Link
          className={styles.mobileLink}
          to={`/cycles/${selected.cycle.id}`}
        >{cycleText[kindLabelKeys[selected.kind]]}: {selected.cycle.title}</Link>}</div>
        <div className={styles.eventsColumn}><ProgrammeEventList events={events} /></div>
      </div>}
    </main>
  </div>;
}
