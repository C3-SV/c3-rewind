/* The shareable image (1080×1350, 4:5). Same world as the deck, kept light: navy diagonal ground, a simple orbit system
   (3 tracks + a dotted ring, one lit trajectory, one node per ring) and glow. The partner leads; C3 stays small in the corner. */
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

function background(ctx: Ctx) {
  const g = ctx.createLinearGradient(0, H, W, 0);
  g.addColorStop(0, NAVY_D); g.addColorStop(0.55, "#0f203e"); g.addColorStop(1, "#1a3763");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  glow(ctx, W, H, 980, "rgba(79,91,169,.5)");
  glow(ctx, 0, 0, 760, "rgba(51,190,172,.2)");
}

function field(ctx: Ctx, cx: number, cy: number, k: number) {
  glow(ctx, cx, cy, 540, "rgba(79,91,169,.4)");

  // three tracks + one dotted ring: the whole orbital system
  ctx.lineWidth = 2;
  for (const r of Object.values(RING)) { ctx.strokeStyle = "rgba(255,255,255,.24)"; ctx.beginPath(); ctx.arc(cx, cy, r * k, 0, Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = "rgba(255,255,255,.34)";
  for (let i = 0; i < 120; i++) { const a = (i / 120) * Math.PI * 2; ctx.beginPath(); ctx.arc(cx + 215 * k * Math.cos(a), cy + 215 * k * Math.sin(a), 2.4, 0, Math.PI * 2); ctx.fill(); }

  // the lit trajectory
  ctx.save();
  ctx.shadowColor = "rgba(79,214,196,.9)"; ctx.shadowBlur = 24;
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(cx, cy, RING.crea * k, rad(112), rad(196)); ctx.stroke();
  ctx.restore();

  // one node per ring, each seated by a navy halo
  for (const [r, deg, color] of [[RING.compite, -110, COMPITE_L], [RING.crea, 160, CREA], [RING.conecta, 55, CONECTA_L]] as const) {
    const x = cx + r * k * Math.cos(rad(deg)), y = cy + r * k * Math.sin(rad(deg));
    ctx.fillStyle = NAVY_D; ctx.beginPath(); ctx.arc(x, y, 15 * k, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 26; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 10 * k, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  // quiet teal core: no big logo, the partner leads
  ctx.save(); ctx.shadowColor = CREA; ctx.shadowBlur = 40; ctx.fillStyle = CREA; ctx.beginPath(); ctx.arc(cx, cy, 9 * k, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

function sparkles(ctx: Ctx) {
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 14; i++) {
    const x = rnd() * W, y = rnd() * H * 0.62, r = 1 + rnd() * 1.8;
    ctx.fillStyle = `rgba(255,255,255,${(0.2 + rnd() * 0.45).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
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

function footer(ctx: Ctx) {
  ctx.fillStyle = "rgba(255,255,255,.14)"; ctx.fillRect(80, 1262, 920, 2);
  ctx.font = "500 26px Poppins"; ctx.fillStyle = "rgba(255,255,255,.62)";
  ctx.fillText("rewind.c3.com.sv", 80, 1312);
  ctx.textAlign = "right"; ctx.fillText("@c3.elsalvador", 1000, 1312); ctx.textAlign = "left";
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
  await Promise.all([document.fonts.load("800 100px Montserrat"), document.fonts.load("900 100px Montserrat"), document.fonts.load("500 40px Poppins"), document.fonts.load("500 26px Poppins")]);
  const lockup = await loadImage("/brand/lockup.png");
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const text = (value: string, x: number, y: number, size: number, weight: number, color = "#fff", family = "Montserrat") => {
    ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${family}`; ctx.fillText(value, x, y);
  };

  background(ctx);
  field(ctx, 810, 320, 2.2);
  sparkles(ctx);
  // keeps the copy legible where the rings pass behind it
  const veil = ctx.createLinearGradient(0, 640, 0, 1000);
  veil.addColorStop(0, "rgba(12,24,48,0)"); veil.addColorStop(1, "rgba(12,24,48,.82)");
  ctx.fillStyle = veil; ctx.fillRect(0, 640, W, H - 640);
  header(ctx, lockup);

  if (name) {
    if (mit) {
      text("Imagine what", 80, 1020, 70, 800); text("we could build", 80, 1094, 70, 800); text("together.", 80, 1168, 70, 800, CREA);
      text("C3 in El Salvador.", 80, 1224, 28, 500, "#fff", "Poppins");
      const { size, lines } = fitName(ctx, name, 130);
      const last = 905;
      lines.forEach((line, i) => text(line, 80, last - (lines.length - 1 - i) * size * 1.05, size, 800));
      text("FOR", 80, last - (lines.length - 1) * size * 1.05 - size - 14, 36, 800, CREA);
      footer(ctx);
    } else if (name === "Qudox") {
      text("Imaginemos lo que", 80, 1062, 62, 800); text("podemos crear juntos.", 80, 1138, 62, 800, CREA);
      text("C3 en El Salvador.", 80, 1208, 30, 500, "#fff", "Poppins");
      text(name, 80, 960, 130, 800);
      footer(ctx);
    } else {
      text("Apostamos por el talento", 80, 1062, 62, 800); text("salvadoreño.", 80, 1138, 62, 800, CREA);
      text("Este 2026 construimos oportunidades junto a C3.", 80, 1208, 30, 500, "#fff", "Poppins");
      const { size, lines } = fitName(ctx, name, 140);
      const last = 960;
      lines.forEach((line, i) => text(line, 80, last - (lines.length - 1 - i) * size * 1.05, size, 800));
      footer(ctx);
    }
  } else {
    text("2026.", 70, 905, 230, 900, CREA);
    text("Un año más", 80, 960, 44, 500, "#fff", "Poppins");
    ([["compitiendo.", COMPITE_L], ["creando.", CREA], ["conectando.", CONECTA_L]] as const).forEach(([line, color], i) => {
      const y = 1052 + i * 64;
      ctx.fillStyle = NAVY_D; ctx.beginPath(); ctx.arc(100, y - 22, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(100, y - 22, 12, 0, Math.PI * 2); ctx.fill();
      text(line, 134, y, 64, 800);
    });
    text("Vamos por más.", 80, 1240, 38, 800, CREA);
    footer(ctx);
  }

  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("PNG unavailable")), "image/png"));
}
