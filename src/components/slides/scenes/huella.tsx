"use client";

import { useId, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { BrandMark, Icon, Lines, LineChip, Pending } from "../primitives.tsx";
import { pickMoments } from "./moments.ts";
import { useScene } from "../scene-context.tsx";
import "./huella.css";

/* ------------------------------------------------------------------ *
 * HUELLA — "Tu huella en 2026." (private / recipient only)
 * The C3 isotipo geometry, re-cast: the recipient photo is the centre,
 * the two nodes of the aperture become the pair C3 x <empresa>, joined by
 * the drawn orbit arc. A thread leaves the arc and hangs one narrative
 * block per supported event. Only what has support is affirmed.
 * Landscape units: system box S = 44em, 400-unit symbol box.
 * ------------------------------------------------------------------ */

const rad = (deg: number) => (deg * Math.PI) / 180;
const pt = (r: number, deg: number) => ({ x: +(200 + r * Math.cos(rad(deg))).toFixed(2), y: +(200 + r * Math.sin(rad(deg))).toFixed(2) });
const arc = (r: number, a: number, b: number) => { const p = pt(r, a), q = pt(r, b); return `M${p.x} ${p.y}A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 1 : 0} ${q.x} ${q.y}`; };

const NODE_DEG = 27;
const ORB = 150;
const A = pt(ORB, -NODE_DEG);   // C3 isotipo node
const B = pt(ORB, NODE_DEG);    // company node
const M = pt(ORB, 0);           // the link's midpoint
const HALO = 52;

type Kind = "copa" | "copa-col" | "copa-uni" | "htc" | "other";
const kindOf = (id: string): Kind => (/copa.*col/i.test(id) ? "copa-col" : /copa.*uni/i.test(id) ? "copa-uni" : /copa/i.test(id) ? "copa" : /htc|hackathon|turismo/i.test(id) ? "htc" : "other");
const EVENT: Record<Kind, { name: string; a: string }> = {
  copa: { name: "Copa Salvadoreña de Programación", a: "copa" },
  "copa-col": { name: "Copa II · Colegios", a: "copa" },
  "copa-uni": { name: "Copa II · Universidades", a: "copa" },
  htc: { name: "Hackathon de Turismo Creativo Vol. 1", a: "htc" },
  other: { name: "Evento de C3", a: "other" },
};
const CONTRIB: Record<string, string> = {
  financial: "aporte económico", venue: "el espacio del evento", prizes: "los premios", mentors: "mentoría",
  judges: "su participación como jurado", other: "su apoyo",
};
type EvBlock = { key: string; kind: Kind; contribution: string | null; description: string | null };

export function HuellaScene() {
  const { slide, recipient, partnerLogo, pdfHref, showDraft } = useScene();
  const [shift, setShift] = useState(0);
  const mit = recipient?.id === "mit";
  const team = recipient?.id === "equipo-c3";
  const introduction = recipient?.id === "qudox";
  const coorganizer = recipient?.id === "poliedrica";
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const name = recipient?.commercialName?.trim() || "Tu empresa";

  /* events: only those the recipient supports. enabledByEvent carries the contribution. */
  const ids = mit || team || introduction ? [] : Array.from(new Set([...(recipient?.supportedEvents ?? []), ...(recipient?.enabledByEvent ?? []).map((e) => e.eventId)]));
  const blocks: EvBlock[] = ids.map((id) => {
    const e = recipient?.enabledByEvent.find((x) => x.eventId === id);
    return { key: id, kind: kindOf(id), contribution: e && e.contribution !== "other" ? CONTRIB[e.contribution] ?? null : null, description: e?.description?.trim() || null };
  });
  const draftEmpty = blocks.length === 0 && showDraft && !mit && !team;

  /* approved-only sources */
  const mediaBase = pdfHref.replace(/\/pdf$/, "/media");
  const approvedMedia = (recipient?.media ?? []).filter((m) => m.status === "approved");
  const mediaUrl = (file: string) => (/^https:\/\//i.test(file) ? file : `${mediaBase}/${encodeURIComponent(file)}`);
  const impact = (recipient?.impact ?? []).filter((i) => i.status === "approved").slice(0, 3);
  const quotes = (recipient?.testimonials ?? []).filter((t) => t.permission && t.text.trim());
  const people = (recipient?.people ?? []).filter((p) => p.name.trim());
  const thanks = people.slice(0, 4).map((p) => p.name).join(", ");
  // collage: the recipient's own approved photos first, then moments from the events they supported (never the team photo)
  const moments = useMemo(() => {
    const own = approvedMedia.map((m) => ({ src: mediaUrl(m.file), es: m.alt, en: m.alt }));
    return [...own, ...pickMoments(recipient, 3)].slice(0, 3);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipient, pdfHref]);
  const lead = moments[(moments.length - (shift % moments.length)) % moments.length];

  const dense = blocks.length > 1 || (blocks.length === 1 && impact.length > 0 && quotes.length > 0);
  const nBlocks = Math.max(1, blocks.length);
  const D = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

  return (
    <article className={`story-scene sc-huella hu hu--n${nBlocks}${dense ? " hu--dense" : ""}`} data-slide-id={slide.id} aria-label={slide.title}>
      <div className="hu-sys" aria-hidden={false}>
        {/* soft backdrop rings, behind the photo */}
        <svg className="hu-svg hu-svg--back" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
          <defs>
            <mask id={`${uid}m`}>
              <rect width="400" height="400" fill="#fff" />
              <circle cx={A.x} cy={A.y} r={HALO + 4} fill="#000" />
              <circle cx={B.x} cy={B.y} r={HALO + 4} fill="#000" />
            </mask>
          </defs>
          <g mask={`url(#${uid}m)`}>
            <path className="hu-r hu-r--out draw" pathLength={1} style={D(0.5)} d={arc(175, 38, 322)} />
            <g className="hu-turn"><circle className="hu-dots" cx="200" cy="200" r="163" /></g>
          </g>
        </svg>

        <div className="hu-coll">
          {moments.map((m, i) => (
            <button type="button" key={m.src} className="hu-cp" data-s={(i + shift) % 3} style={D(0.45 + i * 0.25)} onClick={() => setShift((n) => n + 1)} aria-label={mit ? `Show ${m.en} up front` : `Ver al frente: ${m.es}`}>
              <img src={m.src} alt="" loading={i ? "lazy" : undefined} />
            </button>
          ))}
        </div>

        <svg className="hu-svg hu-svg--front" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
          <path className="hu-link draw" pathLength={1} style={D(1.5)} d={arc(ORB, -NODE_DEG, NODE_DEG)} />
          <circle className="hu-spark" cx={M.x} cy={M.y} r="7" />
          <circle className="hu-spark-p" cx={M.x} cy={M.y} r="7" />
          <path className="hu-thread draw" pathLength={1} style={D(2.0)} d={`M${M.x} ${M.y}H${M.x + 104}`} />
        </svg>

        {/* the pair: C3 isotipo + empresa, seated on the aperture nodes */}
        <div className="hu-pair hu-pair--c3 rv-s" style={{ left: `${(A.x / 400) * 100}%`, top: `${(A.y / 400) * 100}%`, ...D(1.0) }}>
          <img src="/brand/iso.png" alt="C3" width={128} height={128} />
        </div>
        <div className="hu-pair hu-pair--co rv-s" style={{ left: `${(B.x / 400) * 100}%`, top: `${(B.y / 400) * 100}%`, ...D(1.25) }}>
          {partnerLogo ? <img src={partnerLogo} alt={name} /> : <BrandMark name={name} />}
        </div>
        {lead && (
          <button type="button" className="hu-cap rv" style={D(1.8)} onClick={() => setShift((n) => n + 1)}>
            <span key={lead.src}>{mit ? lead.en : lead.es}</span><Icon name="restart" />
          </button>
        )}
      </div>

      <header className="hu-head">
        <div className="rv" style={D(0.2)}><LineChip line="conecta">{mit ? "What we do, and why" : team ? "Nuestro equipo" : "Tu huella"}</LineChip></div>
        <h1 className="hu-h"><Lines lines={mit ? ["What we do,", "and why."] : team ? ["Nuestra huella", "en 2026."] : ["Tu huella", "en 2026."]} delay={0.35} step={0.16} /></h1>
      </header>

      <div className="hu-evs">
        {(blocks.length > 0 || impact.length > 0 || draftEmpty) && <span className="hu-trunk" aria-hidden="true" />}
        {impact.length > 0 && (
          <section className="hu-ev hu-ev--impact" style={D(2.2)} aria-label="Cifras de los eventos que apoyaste">
            <i className="hu-mk" aria-hidden="true" />
            <ul className="hu-impact">
              {impact.map((i) => <li key={i.label}><b>{i.value}</b><span>{i.label}</span></li>)}
            </ul>
          </section>
        )}
        {blocks.map((b, i) => {
          const ev = EVENT[b.kind];
          const last = i === blocks.length - 1;
          const quote = last ? quotes[0] : undefined;
          const d0 = 2.5 + i * 0.9;
          return (
            <section key={b.key} className={`hu-ev hu-ev--${ev.a}`} style={D(d0)} aria-label={ev.name}>
              <i className="hu-mk" aria-hidden="true" />
              <h2 className="hu-s"><em>{ev.name}</em></h2>
              <p className="hu-description">{b.description ?? (coorganizer ? `Coorganizamos esta edición con ${name}.` : `${name} apoyó el evento${b.contribution ? ` con ${b.contribution}` : ""}.`)}</p>
              {last && thanks && <dl className="hu-dl"><Row k="Gracias a" icon="heart">{thanks}</Row></dl>}
              {quote && (
                <blockquote className="hu-q">
                  <Icon name="quote" />
                  <p>{quote.text}</p>
                  <footer>{quote.person}</footer>
                </blockquote>
              )}
            </section>
          );
        })}

        {draftEmpty && (
          <section className="hu-ev hu-ev--other hu-ev--draft" style={D(2.3)}>
            <i className="hu-mk" aria-hidden="true" />
            <h2 className="hu-s">
              {name} apoyó <em><Pending>evento</Pending></em> con <b><Pending>tipo de aporte</Pending></b>.
            </h2>
            <dl className="hu-dl">
              <Row k="Eso hizo posible" icon="spark"><Pending>qué habilitó</Pending></Row>
              <Row k="Gracias a" icon="heart"><Pending>nombres</Pending></Row>
            </dl>
          </section>
        )}

        {!dense && blocks.length > 0 && (
          <p className="hu-ev hu-warm" style={D(2.5 + nBlocks * 0.9 + 0.4)}><Icon name="heart" />{`Gracias, ${name}. Esto no se construye solo.`}</p>
        )}

        {!draftEmpty && blocks.length === 0 && (
          <p className="hu-thanks">{mit ? "We believe in talent. We want to drive it and help shape Latin America's new technical generation." : introduction ? "Imaginemos lo que C3 y Qudox podemos construir juntos." : team ? "Gracias, equipo, por construir este año juntos." : `Gracias, ${name}, por ser parte de este año.`}</p>
        )}
      </div>
    </article>
  );
}

function Row({ k, icon, children }: { k: string; icon: "spark" | "heart"; children: ReactNode }) {
  return (
    <div className="hu-row">
      <dt><Icon name={icon} />{k}</dt>
      <dd>{children}</dd>
    </div>
  );
}
