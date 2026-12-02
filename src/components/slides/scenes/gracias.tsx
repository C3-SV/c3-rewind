"use client";

import "./gracias.css";
import type { CSSProperties } from "react";
import { Photo } from "../primitives.tsx";
import { useScene } from "../scene-context.tsx";
import { resolveMediaSource } from "../../../lib/media.ts";

const EVENT_PHOTOS = ["copa1", "copaU3", "htc1"];

/** A word split into masked letters that rise one after another. */
function Letters({ text, delay = 0.2, step = 0.055, className = "" }: { text: string; delay?: number; step?: number; className?: string }) {
  return (
    <span className={`gr-word ${className}`} aria-hidden="true">
      {[...text].map((ch, i) => (
        <span className="gr-l" key={i}><i style={{ "--d": `${(delay + i * step).toFixed(2)}s` } as CSSProperties}>{ch === " " ? "\u00a0" : ch}</i></span>
      ))}
    </span>
  );
}

export function GraciasScene() {
  const { slide, recipient, partnerLogo, pdfHref, photos, imageKitEndpoint } = useScene();

  if (recipient) {
    const { commercialName: name, thanksPhoto, welcomeMessage } = recipient;
    const greeting = recipient.id === "mit" ? "Hello," : "Gracias,";
    const photoUrl = thanksPhoto ? pdfHref.replace(/\/pdf$/, "/media") + "/" + encodeURIComponent(thanksPhoto.file) : null;
    const eventPhotos = photoUrl ? [] : EVENT_PHOTOS.flatMap((slot) => {
      const photo = photos[slot];
      return photo?.status === "approved" && !photo.private ? [photo] : [];
    });

    return (
      <article className="story-scene sc-gracias is-company" data-slide-id={slide.id} aria-labelledby="recipient-thanks-title">
        <div className="gr-recipient-copy">
          <h1 id="recipient-thanks-title" className="gr-recipient-title">
            <span className="sr-only">{greeting} </span><Letters text={greeting} />
            <strong className="rv" style={{ "--d": ".45s" } as CSSProperties}>{name}.</strong>
          </h1>
          {welcomeMessage && <p className="gr-recipient-message rv" style={{ "--d": ".8s" } as CSSProperties}>{welcomeMessage}</p>}
          {partnerLogo && <img className="gr-recipient-logo" src={partnerLogo} alt={name} />}
        </div>
        {photoUrl && thanksPhoto && (
          <figure className="gr-recipient-portrait">
            <div className="gr-photo-reveal"><img src={photoUrl} alt={thanksPhoto.alt} /></div>
          </figure>
        )}
        {eventPhotos.length > 0 && (
          <div className="gr-event-orbit" role="group" aria-label={recipient.id === "mit" ? "Highlights from C3 events" : "Fotos de eventos de C3"}>
            <div className="gr-event-track">
              {eventPhotos.map((photo, index) => (
                <div className="gr-event-position" key={photo.alt} style={{ "--angle": `${index * 360 / eventPhotos.length - 90}deg` } as CSSProperties}>
                  <img src={resolveMediaSource(photo, imageKitEndpoint)} alt={photo.alt} />
                </div>
              ))}
            </div>
          </div>
        )}
      </article>
    );
  }

  const tail = slide.title.replace(/^Gracias\s*/i, "").replace(/\.$/, "");
  const year = tail.match(/2026/)?.[0];
  const tailParts = year ? tail.split(year) : [tail];

  return (
    <article className="story-scene sc-gracias" data-slide-id={slide.id} aria-label={slide.title}>
      <div className="gr-copy">
        <h1 className="gr-h1" aria-label={slide.title}>
          <span className="gr-big"><Letters text="Gracias" delay={0.2} step={0.065} /></span>
          <span className="gr-tail ln" aria-hidden="true">
            <span style={{ "--d": "1s" } as CSSProperties}>
              {tailParts[0]}{year && <><em className="gr-year">{year}</em>{tailParts[1]}</>}.
            </span>
          </span>
        </h1>
        <p className="gr-para rv" style={{ "--d": "1.7s" } as CSSProperties}>{slide.body}</p>
      </div>

      <div className="gr-photo">
        <div className="gr-photo__in wipe-c" style={{ "--d": "1s" } as CSSProperties}>
          <Photo slot="comunidad" label="comunidad C3" tone="conecta" circle clean className="gr-ph" />
        </div>
      </div>
    </article>
  );
}
