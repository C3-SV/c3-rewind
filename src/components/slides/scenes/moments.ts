/* Event photos (public/photos) used as warm "memories" in the recipient-only Gracias and Huella scenes. */
export type Moment = { src: string; es: string; en: string };
type Pool = "copa-uni" | "copa-col" | "htc";

const m = (src: string, es: string, en: string): Moment => ({ src: `/photos/${src}.webp`, es, en });
const POOLS: Record<Pool, Moment[]> = {
  "copa-uni": [
    m("copa/universidades-competidores", "Competidores en la Copa de Universidades", "Competitors at the University Cup"),
    m("copa/universidades-competidores-3", "Equipos resolviendo en la Copa", "Teams solving at the Cup"),
    m("copa/universidades-ceremonia", "La ceremonia de la Copa de Universidades", "The University Cup ceremony"),
    m("copa/universidades-mesa-de-honor-temprano", "La mesa de honor de la Copa", "The Cup's table of honor"),
    m("copa/universidades-competidores-2", "Programando contra el reloj", "Coding against the clock"),
    m("copa/universidades-primer-lugar", "El primer lugar de la Copa", "The Cup's first place"),
  ],
  "copa-col": [
    m("copa/colegios-ambiente", "El ambiente de la Copa de Colegios", "The School Cup atmosphere"),
    m("copa/colegios-auditorio", "El auditorio de la Copa de Colegios", "The School Cup auditorium"),
    m("copa/colegios-primer-lugar", "Primer lugar de la Copa de Colegios", "School Cup first place"),
    m("copa/colegios-segundo-lugar", "Segundo lugar de la Copa de Colegios", "School Cup second place"),
  ],
  htc: [
    m("hackathon/trabajando", "Equipos creando en el Hackathon", "Teams building at the Hackathon"),
    m("hackathon/pitch-equipos-1", "Un pitch en el Hackathon", "A pitch at the Hackathon"),
    m("hackathon/imagen-auditorio-1", "El auditorio del Hackathon", "The Hackathon auditorium"),
    m("hackathon/jurados-1", "Los jurados del Hackathon", "The Hackathon judges"),
    m("hackathon/trabajando-2", "Ideas tomando forma", "Ideas taking shape"),
    m("hackathon/ganadores", "Los ganadores del Hackathon", "The Hackathon winners"),
  ],
};

const kindOf = (id: string): Pool | "copa" | null =>
  /copa.*col/i.test(id) ? "copa-col" : /copa.*uni/i.test(id) ? "copa-uni" : /copa/i.test(id) ? "copa" : /htc|hackathon|turismo/i.test(id) ? "htc" : null;

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** n distinct photos from the events the recipient supported (any event when none), stable per recipient. */
export function pickMoments(recipient: { id: string; supportedEvents?: string[]; enabledByEvent?: { eventId: string }[] } | undefined, n = 3): Moment[] {
  const id = recipient?.id ?? "c3";
  const ids = [...(recipient?.supportedEvents ?? []), ...(recipient?.enabledByEvent ?? []).map((e) => e.eventId)];
  const pools = new Set<Pool>();
  for (const k of ids.map(kindOf)) {
    if (k === "copa") { pools.add("copa-uni"); pools.add("copa-col"); } else if (k) pools.add(k);
  }
  const chosen = pools.size ? [...pools] : (["copa-uni", "htc", "copa-col"] as Pool[]);
  const h = hash(id);
  const lists = chosen.map((p, i) => { const l = POOLS[p]; const o = (h + i * 3) % l.length; return [...l.slice(o), ...l.slice(0, o)]; });
  const out: Moment[] = [];
  for (let r = 0; out.length < n && r < 6; r++) for (const l of lists) if (l[r] && out.length < n && !out.includes(l[r])) out.push(l[r]);
  return out;
}
