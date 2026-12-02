"use client";

import "./gracias.css";
import { useEffect, useMemo, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { Icon, Photo } from "../primitives.tsx";
import { pickMoments } from "./moments.ts";
import { useScene } from "../scene-context.tsx";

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
  const { slide, recipient, partnerLogo, pdfHref, active, staticMode, reducedMotion } = useScene();
  const [shot, setShot] = useState(0);
  const [sparks, setSparks] = useState<{ id: number; x: number; y: number; a: number; c: number }[]>([]);
  const memories = useMemo(() => (recipient ? pickMoments(recipient, 3) : []), [recipient]);
  const photoUrl = recipient?.thanksPhoto ? pdfHref.replace(/\/pdf$/, "/media") + "/" + encodeURIComponent(recipient.thanksPhoto.file) : null;
  const reel = !photoUrl && memories.length > 1;

  // ambient: the memory reel turns by itself while the slide is on screen
  useEffect(() => {
    if (!reel || !active || staticMode || reducedMotion) return;
    const t = window.setInterval(() => setShot((n) => n + 1), 4200);
    return () => window.clearInterval(t);
  }, [reel, active, staticMode, reducedMotion]);

  if (recipient) {
    const { commercialName: name, thanksPhoto, welcomeMessage } = recipient;
    const mit = recipient.id === "mit";
    const greeting = mit ? "Hello," : "Gracias,";
    const word = (m: (typeof memories)[number]) => (mit ? m.en : m.es);

    const move = (e: PointerEvent<HTMLDivElement>) => {
      const r = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      e.currentTarget.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    };
    const leave = (e: PointerEvent<HTMLDivElement>) => { e.currentTarget.style.setProperty("--px", "0"); e.currentTarget.style.setProperty("--py", "0"); };
    const burst = (e: MouseEvent<HTMLDivElement>) => {
      const r = e.currentTarget.getBoundingClientRect();
      const base = Date.now();
      const x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
      const fresh = Array.from({ length: 9 }, (_, i) => ({ id: base + i, x, y, a: i * 40 + (base % 40), c: i % 4 }));
      setSparks((s) => [...s.slice(-18), ...fresh]);
      window.setTimeout(() => setSparks((s) => s.filter((p) => p.id < base || p.id >= base + 9)), 1300);
      if (reel) setShot((n) => n + 1);
    };

    return (
      <article className="story-scene sc-gracias is-company" data-slide-id={slide.id} aria-labelledby="recipient-thanks-title">
        <div className="gr-recipient-copy">
          <h1 id="recipient-thanks-title" className="gr-recipient-title">
            <span className="sr-only">{greeting} </span><Letters text={greeting} />
            <strong className="rv" style={{ "--d": ".45s" } as CSSProperties}>{name}.</strong>
          </h1>
          {welcomeMessage && <p className="gr-recipient-message rv" style={{ "--d": ".8s" } as CSSProperties}>{welcomeMessage}</p>}
          <div className="gr-sign rv" style={{ "--d": "1.3s" } as CSSProperties}>
            <Icon name="heart" />
            <span>{mit ? "With gratitude, the C3 team" : "Con cariño, el equipo C3"}</span>
            {partnerLogo && <img className="gr-recipient-logo" src={partnerLogo} alt={name} />}
          </div>
        </div>

        <div className="gr-stage" onPointerMove={move} onPointerLeave={leave} onClick={burst} role="group" aria-label={mit ? "A thank-you from C3" : "Un agradecimiento de C3"}>
          <span className="gr-dots" aria-hidden="true" />
          <span className="gr-ring gr-ring--a" aria-hidden="true" />
          <span className="gr-ring gr-ring--b" aria-hidden="true" />
          <span className="gr-orbit gr-orbit--1" aria-hidden="true"><i /></span>
          <span className="gr-orbit gr-orbit--2" aria-hidden="true"><i /></span>
          <span className="gr-orbit gr-orbit--3" aria-hidden="true"><i /></span>

          <figure className="gr-frame">
            <span className="gr-frame__plate" aria-hidden="true" />
            <div className="gr-frame__in gr-photo-reveal">
              {photoUrl && thanksPhoto ? <img src={photoUrl} alt={thanksPhoto.alt} /> : memories.map((m, i) => (
                <img key={m.src} src={m.src} alt={i === shot % memories.length ? word(m) : ""} aria-hidden={i !== shot % memories.length} className={i === shot % memories.length ? "is-on" : undefined} loading={i ? "lazy" : undefined} />
              ))}
            </div>
          </figure>

          <div className="gr-node gr-node--c3 rv-s" style={{ "--d": "1.1s" } as CSSProperties}><img src="/brand/iso.png" alt="C3" width={128} height={128} /></div>
          <div className="gr-node gr-node--co rv-s" style={{ "--d": "1.35s" } as CSSProperties}>
            {partnerLogo ? <img src={partnerLogo} alt={name} /> : <b className={name.split(/s+—s+/)[0].length > 12 ? "is-long" : undefined}>{name.split(/s+—s+/)[0]}</b>}
          </div>

          {sparks.map((p) => <i key={p.id} className={`gr-spark gr-spark--${p.c}`} style={{ left: `${p.x}%`, top: `${p.y}%`, "--a": `${p.a}deg` } as CSSProperties} aria-hidden="true" />)}
        </div>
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
