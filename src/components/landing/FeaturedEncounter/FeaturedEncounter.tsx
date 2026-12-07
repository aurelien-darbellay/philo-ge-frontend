import { Link } from "react-router-dom";
import { featuredFromHighlight, useFeaturedContent } from "../../../hooks/useFeaturedContent";
import { useLanguage } from "../../../i18n/LanguageContext";
import { languageLocales } from "../../../i18n/textMap";
import { useText } from "../../../i18n/useText";
import { featuredEncounterText } from "./FeaturedEncounter.text";
import { CycleBadge } from "../../ui/CycleBadge/CycleBadge";
import { EventArtwork } from "../../ui/EventArtwork/EventArtwork";
import styles from "./FeaturedEncounter.module.css";

function formatDate(value: string, locale: string, includeTime = false): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(value));
}

export function FeaturedEncounter() {
  const text = useText(featuredEncounterText);
  const { language } = useLanguage();
  const featured = useFeaturedContent();

  if (!featured) return null;

  const locale = languageLocales[language];
  const content = featured.value;
  const imagePath = content.image_path;
  const detailPath = featured.kind === "cycle"
    ? `/cycles/${featured.value.id}`
    : `/evenements/${featured.value.id}`;
  let description: string | null;
  let date: string;
  let details: { label: string; speaker: boolean }[];

  if (featured.kind === "cycle") {
    const cycle = featured.value;
    description = cycle.description;
    date = [cycle.starts_on, cycle.ends_on]
      .filter((value): value is string => value !== null)
      .map((value) => formatDate(value, locale))
      .join(" – ");
    const speakers = [...new Set(cycle.events.flatMap((event) => event.speakers.map((speaker) => speaker.name)))];
    details = speakers.length > 0
      ? [{ label: speakers.join(", "), speaker: true }]
      : [{ label: `${cycle.events.length} ${text.events}`, speaker: false }];
  } else {
    const event = featured.value;
    description = event.summary || event.description;
    date = formatDate(event.starts_at, locale, true);
    details = [
      { label: event.speakers.map((speaker) => speaker.name).join(", "), speaker: true },
      { label: event.venue.name || (event.venue.online_url ? text.online : ""), speaker: false },
    ].filter((detail) => detail.label !== "");
  }
  const kindLabel = featuredFromHighlight(featured) ? text.highlighted : text.next;
  const featuredCycle = featured.kind === "event" ? featured.value.cycle : null;

  return (
    <section className={styles.section} id="programme" aria-labelledby="featured-title">
      <div className={styles.inner}>
        <div className={styles.posterColumn}>
          <p className={styles.typeLabel}>{kindLabel}</p>
          <EventArtwork seed={featured.value.id} imagePath={imagePath} className={styles.posterArt} />
        </div>
        <article className={styles.content}>
          <div className={styles.meta}><time>{date}</time></div>
          <h2 id="featured-title">{content.title}</h2>
          {featuredCycle && <div className={styles.cyclerow}><CycleBadge cycle={featuredCycle} /></div>}
          {description && <p className={styles.description}>{description}</p>}
          {details.length > 0 && <dl className={styles.details}>{details.map((detail) => <div key={detail.label}><dt className={detail.speaker ? styles.speaker : undefined}>{detail.label}</dt></div>)}</dl>}
          <Link className={styles.action} to={detailPath}>{text.action}<span aria-hidden="true">→</span></Link>
        </article>
      </div>
    </section>
  );
}
