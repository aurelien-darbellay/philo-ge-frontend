import { Link, useNavigate, useParams } from "react-router-dom";
import { PublicHeader } from "../../components/public/PublicHeader/PublicHeader";
import { EventArtwork } from "../../components/ui/EventArtwork/EventArtwork";
import { EventGallery } from "../../components/ui/EventGallery/EventGallery";
import { MarkdownContent } from "../../components/ui/MarkdownContent/MarkdownContent";
import { usePublicEvent } from "../../hooks/usePublicEvent";
import { useLanguage } from "../../i18n/LanguageContext";
import { languageLocales } from "../../i18n/textMap";
import { useText } from "../../i18n/useText";
import { eventPageText } from "./EventPage.text";
import styles from "./EventPage.module.css";

function eventId(value: string | undefined): number | null {
  return value && /^[1-9][0-9]*$/.test(value) ? Number(value) : null;
}

function speakerBioMeta(speaker: { role_label: string | null; affiliation: string | null }): string | null {
  const meta = [speaker.role_label, speaker.affiliation].filter(Boolean).join(" · ");
  return meta || null;
}

export function EventPage() {
  const text = useText(eventPageText);
  const { language } = useLanguage();
  const navigate = useNavigate();
  const params = useParams();
  const { event, loading, failed } = usePublicEvent(eventId(params.eventId));

  if (loading) return <main className={styles.state} aria-live="polite">{text.loading}</main>;

  if (failed || !event) {
    return <main className={styles.state}><h1>{text.notFoundTitle}</h1><p>{text.notFoundBody}</p><Link to="/">{text.home}</Link></main>;
  }

  const locale = languageLocales[language];
  const startsAt = new Date(event.starts_at);
  const formattedDate = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: event.timezone,
  }).format(startsAt);
  const participants = event.speakers
    .map((speaker) => speaker.role_label ? `${speaker.name} (${speaker.role_label})` : speaker.name)
    .join(", ");
  const featuredSpeakers = event.speakers.filter((speaker) => speaker.biography && speaker.biography.trim());

  return (
    <div className={styles.page}>
      <PublicHeader />
      <main>
        <button className={styles.back} type="button" onClick={() => navigate(-1)}>← {text.back}</button>
        <section className={styles.hero}>
          <div className={styles.heading}>
            <p className={styles.eyebrow}>{event.cycle ? `${text.cycle} · ${event.cycle.title}` : text.event}</p>
            <h1>{event.title}</h1>
            {event.status === "cancelled" && <p className={styles.cancelled}>{text.cancelled}</p>}
            {event.summary && <p className={styles.summary}>{event.summary}</p>}
            {participants && <p className={styles.heroParticipants}><span>{text.participants}:</span> {participants}</p>}
          </div>
          <EventArtwork className={styles.heroArt} seed={event.id} imagePath={event.image_path} />
        </section>
        <section className={styles.body}>
          <article className={styles.description}>
            <MarkdownContent value={event.description ?? ""} />
            {featuredSpeakers.map((speaker) => (
              <div className={styles.speakerBio} key={speaker.id}>
                <p className={styles.speakerBioHeading}>
                  <strong>{speaker.name}</strong>{speakerBioMeta(speaker) ? ` (${speakerBioMeta(speaker)})` : null}
                </p>
                <MarkdownContent value={speaker.biography ?? ""} />
              </div>
            ))}
          </article>
          <aside className={styles.practical}>
            <dl>
              <div><dt>{text.date}</dt><dd><time dateTime={event.starts_at}>{formattedDate}</time></dd></div>
              {event.venue.name && <div><dt>{text.location}</dt><dd>{event.venue.name}</dd></div>}
              {event.venue.address && <div><dt>{text.address}</dt><dd>{event.venue.address}</dd></div>}
              {event.venue.online_url && <div><dt>{text.online}</dt><dd><a href={event.venue.online_url}>{event.venue.online_url}</a></dd></div>}
            </dl>
          </aside>
        </section>
        {event.images.length > 0 && (
          <section className={styles.gallery} aria-labelledby="event-gallery">
            <h2 id="event-gallery">{text.gallery}</h2>
            <EventGallery images={event.images} />
          </section>
        )}
      </main>
    </div>
  );
}
