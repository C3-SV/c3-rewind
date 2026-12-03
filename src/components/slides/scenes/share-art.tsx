"use client";

import { useEffect, useState } from "react";
import { Icon } from "../primitives.tsx";

export function ShareArt({ name, mit = false }: { name?: string; mit?: boolean }) {
  const [open, setOpen] = useState(false);
  const [image, setImage] = useState<{ url: string; file: File } | null>(null);
  const [error, setError] = useState(false);

  const caption = mit
    ? "Imagine what we could build together. #C3Rewind2026 rewind.c3.com.sv"
    : name === "Qudox" ? "Imaginemos lo que C3 y Qudox podemos construir juntos. #C3Rewind2026 rewind.c3.com.sv" : name ? "Este 2026 apostamos por el talento salvadoreño junto a C3. #C3Rewind2026 rewind.c3.com.sv" : "Este 2026 C3 compitió, creó y conectó. Vamos por más. #C3Rewind2026 rewind.c3.com.sv";
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let url = "";
    setError(false);
    import("./share-image.ts").then(({ createShareImage }) => createShareImage(name, mit)).then((blob) => {
      if (cancelled) return;
      url = URL.createObjectURL(blob);
      setImage({ url, file: new File([blob], "c3-rewind-2026.png", { type: "image/png" }) });
    }).catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url); setImage(null); };
  }, [open, name, mit]);

  return <div className="share-art">
    <button type="button" className="cl-go" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="share" />{mit ? "Shareable image" : "Arte para compartir"}</button>
    {open && <div className="share-art__panel">
      {image ? <>
        <img src={image.url} alt={mit ? "C3 Rewind 2026: imagine what we could build together" : name === "Qudox" ? "C3 Rewind 2026: imaginemos lo que podemos crear junto a Qudox" : name ? `C3 Rewind 2026: ${name} apuesta por el talento salvadoreño` : "C3 Rewind 2026: compitiendo, creando, conectando"} />
        <div className="share-art__actions">
          <a className="cl-sec" href={image.url} download="c3-rewind-2026.png"><Icon name="download" />{mit ? "Download image" : "Descargar imagen"}</a>
          {typeof navigator.clipboard?.writeText === "function" && <button type="button" className="cl-sec" onClick={() => { void navigator.clipboard.writeText(caption).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2000); }).catch(() => {}); }}><Icon name="link" />{copied ? (mit ? "Copied" : "Texto copiado") : (mit ? "Copy caption" : "Copiar texto")}</button>}
          {typeof navigator.share === "function" && navigator.canShare?.({ files: [image.file] }) && <button type="button" className="cl-sec" onClick={() => { void navigator.share({ files: [image.file], text: caption }).catch(() => {}); }}>{mit ? "Share" : "Compartir"}</button>}
        </div>
      </> : <p role="status">{mit ? (error ? "Could not create the image. Close and try again." : "Preparing image…") : error ? "No se pudo crear la imagen. Cierra y vuelve a intentarlo." : "Preparando imagen…"}</p>}
    </div>}
  </div>;
}
