import { Link } from "react-router-dom";
import { type ReactNode } from "react";
import { EventArtwork } from "../../ui/EventArtwork/EventArtwork";
import { useLanguage } from "../../../i18n/LanguageContext";
import { languageLocales } from "../../../i18n/textMap";
import { useText } from "../../../i18n/useText";
import type { PublicEvent } from "../../../types";
import { eventShelfText } from "./EventShelf.text";
import styles from "./EventShelf.module.css";

export function EventShelf({ title, titleTo, dates, events, lead, showTitle = true, notice }: { title: string; titleTo?: string; dates?: string; events: PublicEvent[]; lead?: ReactNode; showTitle?: boolean; notice?: string }) {
  const text = useText(eventShelfText);
  const { language } = useLanguage();

  const dateFormatter = new Intl.DateTimeFormat(languageLocales[language], { day: "numeric", month: "long", year: "numeric" });

  return (
    <section className={styles.shelf}>
      <header className={styles.heading}>
        <div>{showTitle && <h2>{titleTo ? <Link to={titleTo}>{title}</Link> : title}</h2>}{notice && <p className={styles.notice}>{notice}</p>}{dates && <p className={!showTitle ? styles.datesOnly : undefined}>{dates}</p>}</div>
      </header>
      <div className={`${styles.shelfContent} ${lead ? styles.shelfContentWithLead : ""}`}>
        {lead}
        {events.length === 0 ? <p className={styles.empty}>{text.empty}</p> : <div className={`${styles.events} ${lead ? styles.cycleEvents : ""}`}>
        {events.map((event) => {
          const speakerNames = event.speakers.map((speaker) => speaker.name);
          return <Link className={styles.event} to={`/evenements/${event.id}`} key={event.id}>
          <div className={styles.image}><EventArtwork seed={event.id} imagePath={event.image_path} /></div>
          <h3>{event.title}</h3>
          {event.status === "cancelled" && <p className={styles.cancelled}>{text.cancelled}</p>}
          {speakerNames.length > 0 && <p className={styles.speakers}>{speakerNames.join(", ")}</p>}
          <time dateTime={event.starts_at}>{dateFormatter.format(new Date(event.starts_at))}</time>
        </Link>})}
        </div>}
      </div>
    </section>
  );
}
