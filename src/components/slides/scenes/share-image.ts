export async function createShareImage(name?: string, mit = false): Promise<Blob> {
  await Promise.all([document.fonts.load('800 100px Montserrat'), document.fonts.load('900 100px Montserrat'), document.fonts.load('500 40px Poppins')]);
  const canvas = document.createElement("canvas");
  canvas.width = 1080; canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const text = (value: string, x: number, y: number, size: number, weight: number, color = "#fff", family = "Montserrat") => {
    ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${family}`; ctx.fillText(value, x, y);
  };
  ctx.fillStyle = "#0f203e"; ctx.fillRect(0, 0, 1080, 1350);
  for (const [radius, width, color] of [[610, 210, "#205298"], [350, 130, "#4f5ba9"], [130, 48, "#33beac"]] as const) {
    ctx.beginPath(); ctx.arc(1200, 1450, radius, 0, Math.PI * 2); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }
  text(name ? "C3 / REWIND 2026" : "C3 / REWIND", 80, 115, 32, 800);
  if (name) {
    text(mit ? "FOR" : "ESTE 2026,", 80, 335, 42, 800, "#33beac");
    let size = 170;
    let lines: string[] = [];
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
    lines.forEach((line, index) => text(line, 80, 465 + index * size * 1.05, size, 800));
    const y = Math.max(700, 465 + lines.length * size * 1.05);
    text(mit ? "Imagine what" : "apostó por", 80, y, 92, 800); text(mit ? "we could build" : "el talento", 80, y + 112, 92, 800);
    text(mit ? "together." : "salvadoreño.", 80, y + 224, 92, 800, "#33beac");
    text(mit ? "C3 in El Salvador." : "Construyendo oportunidades junto a C3.", 80, 1190, 30, 500, "#fff", "Poppins");
  } else {
    text("2026.", 70, 420, 290, 900, "#33beac"); text("Un año más", 80, 575, 52, 500, "#fff", "Poppins");
    ["compitiendo.", "creando.", "conectando."].forEach((line, index) => text(line, 70, 735 + index * 135, 106, 800));
    text("Vamos por más.", 80, 1190, 42, 800, "#33beac");
  }
  text("c3.com.sv", 80, 1280, 27, 500, "#fff", "Poppins");
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("PNG unavailable")), "image/png"));
}
