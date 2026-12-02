/* The shareable image (1080×1350, 4:5). Same world as the deck: navy diagonal ground, the isotipo's orbit field
   (one dot per ring, navy halos), the dotted ring + "Competencia · Creación · Conexión" text, glow and sparkles. */
const W = 1080, H = 1350;
const NAVY_D = "#0c1830", CREA = "#33beac", CONECTA = "#4f5ba9", CONECTA_L = "#9aa4e0", COMPITE_L = "#6fa0dd";
const RING = { compite: 105, crea: 145, conecta: 185 } as const;

type Ctx = CanvasRenderingContext2D;

async function loadImage(src: string): Promise<CanvasImageSource | null> {
  if (typeof Image === "undefined") return null;
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
  } catch { return null; }
}

const rad = (deg: number) => (deg * Math.PI) / 180;
const glow = (ctx: Ctx, x: number, y: number, r: number, color: string) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
};

/** Text with manual tracking (ctx.letterSpacing is not available everywhere). */
function tracked(ctx: Ctx, value: string, x: number, y: number, size: number, weight: number, color: string, tracking: number, family = "Montserrat") {
  ctx.font = `${weight} ${size}px ${family}`; ctx.fillStyle = color;
  let cx = x;
  for (const ch of value) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + tracking; }
  return cx - tracking;
}

/** Text laid along a circle, scaled so the phrase closes the loop with no seam. */
function ringText(ctx: Ctx, phrase: string, cx: number, cy: number, r: number, size: number, color: string, rotation: number) {
  ctx.font = `700 ${size}px Montserrat`; ctx.fillStyle = color;
  const chars = [...phrase];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const unit = widths.reduce((a, b) => a + b, 0);
  const circ = 2 * Math.PI * r;
  const reps = Math.max(1, Math.round(circ / (unit + chars.length * size * 0.28)));
  const gap = (circ - reps * unit) / (reps * chars.length);
  let a = rotation;
  for (let n = 0; n < reps; n++) {
    chars.forEach((c, i) => {
      const w = widths[i] + gap;
      const mid = a + (w / r) / 2;
      ctx.save(); ctx.translate(cx + r * Math.cos(mid), cy + r * Math.sin(mid)); ctx.rotate(mid + Math.PI / 2);
      ctx.textAlign = "center"; ctx.fillText(c, 0, 0); ctx.restore();
      a += w / r;
    });
  }
  ctx.textAlign = "left";
}

function background(ctx: Ctx) {
  const g = ctx.createLinearGradient(0, H, W, 0);
  g.addColorStop(0, NAVY_D); g.addColorStop(0.55, "#0f203e"); g.addColorStop(1, "#1a3763");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  glow(ctx, W, H, 980, "rgba(79,91,169,.5)");
  glow(ctx, 0, 0, 760, "rgba(51,190,172,.2)");
}

function field(ctx: Ctx, cx: number, cy: number, k: number, logo: CanvasImageSource | null) {
  glow(ctx, cx, cy, 560, "rgba(79,91,169,.42)");
  glow(ctx, cx - 40 * k, cy + 30 * k, 300, "rgba(51,190,172,.16)");

  // hairlines + the three tracks
  ctx.lineWidth = 2;
  for (const [r, a] of [[262, 0.1], [225, 0.13]] as const) { ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(cx, cy, r * k, 0, Math.PI * 2); ctx.stroke(); }
  for (const r of Object.values(RING)) { ctx.strokeStyle = "rgba(255,255,255,.26)"; ctx.beginPath(); ctx.arc(cx, cy, r * k, 0, Math.PI * 2); ctx.stroke(); }

  // dotted ring
  ctx.fillStyle = "rgba(255,255,255,.4)";
  for (let i = 0; i < 150; i++) { const a = (i / 150) * Math.PI * 2; ctx.beginPath(); ctx.arc(cx + 205 * k * Math.cos(a), cy + 205 * k * Math.sin(a), 2.6, 0, Math.PI * 2); ctx.fill(); }

  ringText(ctx, "COMPETENCIA · CREACIÓN · CONEXIÓN · ", cx, cy, 243 * k, 22, "rgba(154,164,224,.6)", rad(-100));

  // the bright arc that links, with its spark
  ctx.save();
  ctx.shadowColor = "rgba(79,214,196,.9)"; ctx.shadowBlur = 24;
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(cx, cy, RING.crea * k, rad(112), rad(196)); ctx.stroke();
  ctx.restore();

  // one dot per ring, each seated by a navy halo
  for (const [r, deg, color] of [[RING.compite, -110, COMPITE_L], [RING.crea, 160, CREA], [RING.conecta, 55, CONECTA_L]] as const) {
    const x = cx + r * k * Math.cos(rad(deg)), y = cy + r * k * Math.sin(rad(deg));
    ctx.fillStyle = NAVY_D; ctx.beginPath(); ctx.arc(x, y, 15 * k, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 26; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 10 * k, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  // the centre: the isotipo as a disc (or the teal core)
  const rc = 60 * k;
  if (logo) {
    ctx.save(); ctx.shadowColor = "rgba(127,176,234,.55)"; ctx.shadowBlur = 60; ctx.fillStyle = NAVY_D; ctx.beginPath(); ctx.arc(cx, cy, rc, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rc, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(logo, cx - rc, cy - rc, rc * 2, rc * 2); ctx.restore();
  } else {
    ctx.fillStyle = CREA; ctx.beginPath(); ctx.arc(cx, cy, 8 * k, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, rc + 10, 0, Math.PI * 2); ctx.stroke();
}

function sparkles(ctx: Ctx) {
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, y = rnd() * H * 0.78, r = 1 + rnd() * 2.4;
    ctx.fillStyle = `rgba(255,255,255,${(0.18 + rnd() * 0.55).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  for (const [x, y, c] of [[140, 540, "rgba(51,190,172,.9)"], [960, 790, "rgba(154,164,224,.9)"], [610, 80, "rgba(111,160,221,.9)"]] as const) {
    glow(ctx, x, y, 46, c.replace(".9)", ".35)"));
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
  }
}

function header(ctx: Ctx, lockup: CanvasImageSource | null) {
  if (lockup) ctx.drawImage(lockup, 80, 66, 190, 80);
  else tracked(ctx, "C3", 80, 122, 56, 800, "#fff", 0);
  const label = "REWIND 2026";
  ctx.font = "800 24px Montserrat";
  const w = [...label].reduce((a, c) => a + ctx.measureText(c).width + 4, 0) - 4;
  const px = 300, py = 82, ph = 52, pw = w + 84;
  ctx.beginPath(); ctx.roundRect(px, py, pw, ph, ph / 2);
  ctx.fillStyle = "rgba(12,24,48,.92)"; ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.strokeStyle = "rgba(255,255,255,.26)"; ctx.lineWidth = 2; ctx.fill(); ctx.stroke();
  ctx.fillStyle = CONECTA_L; ctx.beginPath(); ctx.arc(px + 30, py + ph / 2, 7, 0, Math.PI * 2); ctx.fill();
  tracked(ctx, label, px + 52, py + 34, 24, 800, CONECTA_L, 4);
}

function footer(ctx: Ctx, tag: string) {
  ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(80, 1262, 920, 2);
  ctx.font = "500 28px Poppins"; ctx.fillStyle = "#fff"; ctx.fillText("c3.com.sv", 80, 1313);
  ctx.font = "700 28px Montserrat"; ctx.fillStyle = CREA; ctx.textAlign = "right"; ctx.fillText(tag, 1000, 1313); ctx.textAlign = "left";
}

/** Largest size (≤ max) at which `name` fits in at most two lines of 920px. */
function fitName(ctx: Ctx, name: string, max: number) {
  let size = max, lines: string[] = [];
  do {
    ctx.font = `800 ${size}px Montserrat`; lines = [];
    for (const word of name.trim().split(/\s+/)) {
      const line = lines.at(-1);
      if (line && ctx.measureText(`${line} ${word}`).width <= 920) lines[lines.length - 1] += ` ${word}`;
      else lines.push(word);
    }
    if (lines.length <= 2 && lines.every((line) => ctx.measureText(line).width <= 920)) break;
    size -= 2;
  } while (size > 40);
  return { size, lines };
}

export async function createShareImage(name?: string, mit = false): Promise<Blob> {
  await Promise.all([document.fonts.load("800 100px Montserrat"), document.fonts.load("900 100px Montserrat"), document.fonts.load("500 40px Poppins"), document.fonts.load("700 28px Montserrat")]);
  const [iso, lockup] = await Promise.all([loadImage("/brand/iso.png"), loadImage("/brand/lockup.png")]);
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const text = (value: string, x: number, y: number, size: number, weight: number, color = "#fff", family = "Montserrat") => {
    ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${family}`; ctx.fillText(value, x, y);
  };

  background(ctx);
  field(ctx, 800, 335, 2.25, iso);
  sparkles(ctx);
  // keeps the copy legible where the rings pass behind it
  const veil = ctx.createLinearGradient(0, 640, 0, 1000);
  veil.addColorStop(0, "rgba(12,24,48,0)"); veil.addColorStop(1, "rgba(12,24,48,.82)");
  ctx.fillStyle = veil; ctx.fillRect(0, 640, W, H - 640);
  header(ctx, lockup);

  if (name) {
    if (mit) {
      text("Imagine what", 80, 1040, 70, 800); text("we could build", 80, 1116, 70, 800); text("together.", 80, 1192, 70, 800, CREA);
      text("C3 in El Salvador.", 80, 1232, 28, 500, "#fff", "Poppins");
      const { size, lines } = fitName(ctx, name, 130);
      const last = 940;
      lines.forEach((line, i) => text(line, 80, last - (lines.length - 1 - i) * size * 1.05, size, 800));
      text("FOR", 80, last - (lines.length - 1) * size * 1.05 - size - 14, 36, 800, CREA);
      footer(ctx, "#C3Rewind2026");
    } else {
      text("Apostamos por el talento", 80, 1062, 62, 800); text("salvadoreño.", 80, 1138, 62, 800, CREA);
      text("Este 2026 construimos oportunidades junto a C3.", 80, 1208, 30, 500, "#fff", "Poppins");
      const { size, lines } = fitName(ctx, name, 140);
      const last = 960;
      lines.forEach((line, i) => text(line, 80, last - (lines.length - 1 - i) * size * 1.05, size, 800));
      footer(ctx, "#C3Rewind2026");
    }
  } else {
    text("2026.", 70, 905, 230, 900, CREA);
    text("Un año más", 80, 965, 44, 500, "#fff", "Poppins");
    ([["compitiendo.", COMPITE_L], ["creando.", CREA], ["conectando.", CONECTA_L]] as const).forEach(([line, color], i) => {
      const y = 1048 + i * 70;
      ctx.fillStyle = NAVY_D; ctx.beginPath(); ctx.arc(100, y - 22, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(100, y - 22, 12, 0, Math.PI * 2); ctx.fill();
      text(line, 134, y, 68, 800);
    });
    text("Vamos por más.", 80, 1236, 38, 800, CREA);
    footer(ctx, "#C3Rewind2026");
  }

  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("PNG unavailable")), "image/png"));
}
