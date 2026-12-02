"use client";

import type { CSSProperties } from "react";
import "./htc-1-kit.css";
import "./htc-2.css";
import { Icon, Lines, LineChip, Photo } from "../primitives.tsx";
import { useScene, visibleStatus } from "../scene-context.tsx";
import { CarouselLine, useCarousel } from "./carousel.tsx";
import { Brackets, HtcRibbon, Route } from "./htc-1-kit.tsx";

/* Same route language as htc-1, reversed: the orange node leaves htc-1's last station (P03 corner) along the lane and lands on the mosaic, becoming the winner's medal. */
const D_LAND = "M 95 43.2 H 66 C 59 43.2, 55 41.4, 55 38";
const D_PORT = "M 34.8 25.6 H 12 C 8 25.6, 5.4 24.2, 5.4 21";
/* scatter origins for the six tiles (em, em, deg) */
const SCATTER: Array<[number, number, number]> = [[-13, -7, -14], [1, -13, 7], [14, -8, 13], [-14, 9, 11], [0, 13, -7], [13, 9, -12]];
const delay = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;
const hasPending = (text: string) => /\[[^\]]+\]/.test(text);

export function Htc2Scene() {
  const { slide, showDraft, photos, recipient } = useScene();
  const english = recipient?.id === "mit";
  const options = ["htcWin", "htcWin2", "htcWin3", "htcWin4", "htcWin5", "htcWin6", "htcWin7"].filter((slot) => photos[slot] && (showDraft || photos[slot].status === "approved"));
  const car = useCarousel(options, "htcWin");
  const { current, prev } = car;
  const projects = slide.blocks.flatMap((block) => block.type === "award" && visibleStatus(block.status, showDraft) ? [block] : []);
  const quote = slide.blocks.find((block) => block.type === "quote");
  const quoteVisible = quote?.type === "quote" && visibleStatus(quote.status, showDraft);
  const bodyShown = !!slide.body && (showDraft || !hasPending(slide.body));
  const realWin = Boolean(photos[current]) && (showDraft || photos[current].status === "approved");
  const [t1, t2 = ""] = slide.title.split(/\s(?=construyeron)/);

  return (
    <article className="story-scene sc-htc-2" data-slide-id={slide.id} aria-label={slide.title}>
      <div className="h2-ghost" aria-hidden="true">HTC</div>

      <div className="h2-col">
        <div className="h2-eyebrow">
          <span className="rv" style={delay(0.2)}><LineChip line="crea">{slide.chapterLabel}</LineChip></span>
          <p className="ev-k k-htc rv" style={delay(0.35)}>HTC · Vol. 1</p>
        </div>
        <h1 className="h2-title">
          {t2 ? <Lines delay={0.45} step={0.16} lines={[t1, t2]} /> : <Lines delay={0.45} lines={[slide.title]} />}
        </h1>
        {bodyShown && <p className="h2-body rv" style={delay(1.2)}><Brackets text={slide.body!} /></p>}

        {quoteVisible && (
          <figure className="h2-quote rv" style={delay(4.4)}>
            <Photo slot="retrato2" label="retrato" tone="htc" circle small clean className="h2-portrait" />
            <blockquote>
              <Icon name="quote" className="h2-qi" />
              <p><Brackets text={quote.text} /></p>
              <figcaption><Brackets text={quote.person} />{quote.role ? <> · <Brackets text={quote.role} /></> : null}</figcaption>
            </blockquote>
          </figure>
        )}
        <HtcRibbon delay={4.4} />
      </div>

      <div className="h2-cluster">
        <div className="h2-mosaic" role="img" aria-label={english ? "Photo of the winners" : "Foto de los ganadores"}>
          {SCATTER.map(([ax, ay, ar], i) => (
            <div className={`h2-tl h2-tl--${i + 1} bite`} key={i} style={{ "--i": i, "--ax": `${ax}em`, "--ay": `${ay}em`, "--ar": `${ar}deg` } as CSSProperties}>
              {prev && <Photo key={`o-${prev}`} slot={prev} tone="htc" clean className="h2-tp" style={{ "--br": "0" } as CSSProperties} />}
              <Photo key={`i-${current}`} slot={current} tone="htc" clean className={`h2-tp${prev ? " cs-in" : ""}`} style={{ "--br": "0" } as CSSProperties} />
            </div>
          ))}
          {showDraft && !realWin && <span className="h2-mlabel"><Icon name="cam" />Foto · ganadores en gran formato</span>}
        </div>

        <CarouselLine className="h2-thumbs" slots={options} car={car} alt={(slot) => photos[slot].alt} label={english ? "Choose winners photo" : "Elegir foto de ganadores"} style={{ "--cs-c": "var(--htc-o)" } as CSSProperties} />

        <Route className="h2-route h2-route--l" vb="0 0 100 56.25" d={D_LAND} start={[95, 43.2]} style={{ "--r0": "0.7s", "--rd": "2.6s", "--g0": "0.6s" } as CSSProperties} />
        <Route className="h2-route h2-route--p" vb="0 0 36.36 26.5" d={D_PORT} start={[34.8, 25.6]} style={{ "--r0": "0.7s", "--rd": "2.6s", "--g0": "0.6s" } as CSSProperties} />

        <div className="h2-medal" aria-hidden="true">
          <svg className="h2-medal__g" viewBox="-50 -50 100 100" focusable="false">
            <circle className="h2-medal__veil" r="46" />
            <circle className="h2-medal__rim" r="45" />
            <circle className="h2-medal__echo h2-medal__echo--1" r="46" />
            <circle className="h2-medal__echo h2-medal__echo--2" r="46" />
            <circle className="h2-medal__dash" r="38" />
            <circle className="h2-medal__disc" r="29" />
          </svg>
          <Icon name="trophy" className="h2-medal__ic" />
        </div>

      </div>
      {projects.length > 0 && (
        <div className="h2-chips rv" style={delay(3.8)}>
          <h2>{english ? "Winning proposals" : "Propuestas ganadoras"}</h2>
          <ul aria-label={english ? "Winning proposals" : "Propuestas ganadoras"} role="list">
            {projects.map(({ label, title, detail, description }) => (
              <li key={label} tabIndex={description ? 0 : undefined}>
                <strong>{title}</strong>
                <span>{label} · {detail}</span>
                {description && <span className="h2-description">{description}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
