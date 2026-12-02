import type { Edition, Slide } from "../schema.ts";

const photoAlt: Record<string, string> = {
  "Equipos en el Hackathon de Turismo Creativo Vol. 1": "Teams at the Creative Tourism Hackathon Vol. 1",
  "Equipo ganador de universidades con el trofeo": "Winning university team with the trophy",
  "Equipo ganador universitario con el trofeo": "Winning university team with the trophy",
  "Equipo trabajando en su proyecto durante el hackathon": "A team works on its project at the hackathon",
  "Equipo C3 en la Copa Salvadoreña de Programación 2026": "C3 team at the 2026 Salvadoran Programming Cup",
  "Participantes de colegios trabajando en equipos": "School participants working in teams",
  "Equipos de colegios durante la competencia": "School teams during the competition",
  "Público en el auditorio durante la Copa de colegios": "Audience in the auditorium at the schools cup",
  "Primer lugar de la Copa de colegios": "First place in the schools cup",
  "Segundo lugar de la Copa de colegios": "Second place in the schools cup",
  "Comunidad reunida en la Copa de colegios": "Community gathered at the schools cup",
  "Tercer lugar de la Copa de colegios": "Third place in the schools cup",
  "Equipo ganador del segundo lugar universitario": "Second-place university team",
  "Participantes universitarios trabajando en equipo": "University participants working as a team",
  "Competidores universitarios resolviendo problemas": "University competitors solving problems",
  "Ganador de la categoría AdE": "Winner of the AdE category",
  "Participantes trabajan en un reto del Hackathon de Turismo Creativo": "Participants work on a Creative Tourism Hackathon challenge",
  "Equipo presenta su propuesta en el hackathon": "A team presents its proposal at the hackathon",
  "Participantes reunidos en el auditorio del hackathon": "Participants gathered in the hackathon auditorium",
  "Participantes reconocidos con menciones de honor": "Participants receiving honorable mentions",
  "Equipo reconocido con el primer lugar en un reto del hackathon": "Team recognized as first place in a hackathon challenge",
  "Equipos de colegios en la Copa": "School teams at the cup",
  "Equipo trabajando en el hackathon": "Team working at the hackathon",
  "Equipo universitario en la Copa": "University team at the cup",
  "Participantes en el taller del Instituto RETOS": "Participants at the Instituto RETOS workshop",
  "Participantes y mentores del hackathon": "Hackathon participants and mentors",
  "Participantes colaboran en el hackathon": "Participants collaborating at the hackathon",
  "Comunidad del hackathon": "Hackathon community",
  "Equipo C3 en la Copa Salvadoreña de Programación": "C3 team at the Salvadoran Programming Cup",
  "Equipo presenta su propuesta": "A team presents its proposal",
  "Equipos premiados en el hackathon": "Teams recognized at the hackathon",
  "Jurado del hackathon": "Hackathon judges",
  "Participantes premiados": "Participants receiving awards",
  "Participantes de universidades": "University participants",
  "Equipo universitario durante la competencia": "University team during the competition",
  "Equipo ganador universitario": "Winning university team",
  "Celeste Aparicio, líder de Operaciones de C3": "Celeste Aparicio, C3 Operations Lead",
  "Participantes de Software Week": "Software Week participants",
  "Taller virtual de emprendimientos digitales": "Online digital entrepreneurship workshop",
  "Participantes de Hacklatam trabajando en una sala": "Hacklatam participants working in a room",
  "Participantes en el taller de Instituto RETOS": "Participants at the Instituto RETOS workshop",
  "Comunidad reunida en PyloCTF": "Community gathered at PyloCTF",
  "Premiación en PyloCTF": "PyloCTF awards",
  "Ceremonia de la Copa universitaria": "University cup ceremony",
  "Mesa de honor de la Copa universitaria": "Head table at the university cup",
  "Mención de honor del hackathon": "Hackathon honorable mention",
  "Presentación de equipo en el hackathon": "Team presentation at the hackathon",
};

export function mitPhotos(photos: Edition["photos"]): Edition["photos"] {
  return Object.fromEntries(Object.entries(photos).map(([slot, media]) => {
    const numbered = media.alt.match(/^Equipos reconocidos en el hackathon, foto (\d+)$/);
    return [slot, { ...media, alt: photoAlt[media.alt] ?? (numbered ? `Teams recognized at the hackathon, photo ${numbered[1]}` : media.alt) }];
  }));
}

const copy: Partial<Record<Slide["id"], { title: string; body?: string; stats?: string[] }>> = {
  portada: { title: "C3 2026", body: "A year of competition, creation and connection." },
  gracias: { title: "Meet C3" },
  etapa: { title: "C3 entered a new chapter." },
  cifras: { title: "What we built in 2026.", body: "Salvadoran Programming Cup (Schools and Universities), Creative Tourism Hackathon, Instituto RETOS workshop, PyloCTF, From the Classroom to the ICC and Hack@Latam.", stats: ["young people", "registered teams", "educational institutions", "featured activities"] },
  "copa-col": { title: "It all starts with a problem.", body: "The Salvadoran Programming Cup is an algorithms and problem-solving competition. In the schools division, 21 teams qualified for the final from the online round.", stats: ["registered teams", "registered participants", "schools and educational programs"] },
  "copa-uni": { title: "The challenge makes us better.", body: "We brought university teams together to test their problem-solving, decision-making and teamwork.", stats: ["registered teams", "registered participants", "higher education institutions"] },
  "htc-1": { title: "From an idea to a solution.", body: "Together with Poliédrica, we brought multidisciplinary teams together for a collaborative hackathon to create solutions to real challenges at the intersection of tourism, technology and culture.", stats: ["teams", "participants", "challenges"] },
  "htc-2": { title: "What they built.", body: "17 proposals were presented, with support from 26 mentors and 12 senior judges from industry and other sectors." },
  conecta: { title: "We brought C3 to more spaces.", body: "We shared knowledge and joined the ecosystem. Talent grows when communities meet." },
  huella: { title: "This is what we do, and why." },
  somos36: { title: "Behind every activity is a team.", body: "We are 36 people who shared their time, knowledge and drive to build." },
  voces: { title: "What we are building" },
  dos7: { title: "2027 is taking shape." },
  cierre: { title: "Let's build the next chapter together." },
};

const descriptions = [
  "An animated Cipitío guides visitors around El Salvador with recommendations and an interactive map.",
  "An adviser helps small tourism businesses create a digital identity and prepare social posts.",
  "A guide recognizes places through a camera and a virtual museum shares memories of each site.",
  "A map of natural spaces to restore connects communities, students and companies.",
  "An API brings together data about places and tourism events for other applications to reuse.",
  "A collaborative digital twin helps users discover destinations and local businesses on an interactive map.",
];

export function mitSlides(slides: Slide[]): Slide[] {
  return slides.map((slide) => {
    const translation = copy[slide.id];
    let stat = 0, award = 0;
    return {
      ...slide,
      title: translation?.title ?? slide.title,
      body: translation?.body ?? slide.body,
      chapterLabel: ({ apertura: "Introduction", compite: "Compite", crea: "Crea", conecta: "Conecta", equipo: "Team", futuro: "Next", cierre: "Closing" } as const)[slide.chapter],
      blocks: slide.blocks.map((block) => {
        if (block.type === "stat") return { ...block, label: translation?.stats?.[stat++] ?? block.label };
        if (block.type === "award" && slide.id === "htc-2") return { ...block, description: descriptions[award++] };
        if (block.type === "award") return { ...block, label: ({ "1.º": "1st", "2.º": "2nd", "3.º": "3rd" } as Record<string, string>)[block.label] ?? block.label, detail: block.detail === "Ganador" ? "Winner" : block.detail };
        return block;
      }),
      facts: slide.facts.map((fact) => ({ ...fact, text: fact.text.replace("15 ago", "Aug 15").replace("5 sep", "Sep 5").replace("11–12 jul", "Jul 11–12").replace("horas", "hours") })),
    };
  });
}
