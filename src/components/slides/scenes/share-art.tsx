"use client";

import { useEffect, useState } from "react";
import { Icon } from "../primitives.tsx";

export function ShareArt({ name, mit = false }: { name?: string; mit?: boolean }) {
  const [open, setOpen] = useState(false);
  const [image, setImage] = useState<{ url: string; file: File } | null>(null);
  const [error, setError] = useState(false);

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
        <img src={image.url} alt={mit ? "C3 Rewind 2026: imagine what we could build together" : name ? `C3 Rewind 2026: ${name} apostó por el talento salvadoreño` : "C3 Rewind 2026: compitiendo, creando, conectando"} />
        <div className="share-art__actions">
          <a className="cl-sec" href={image.url} download="c3-rewind-2026.png"><Icon name="download" />{mit ? "Download image" : "Descargar imagen"}</a>
          {typeof navigator.share === "function" && navigator.canShare?.({ files: [image.file] }) && <button type="button" className="cl-sec" onClick={() => { void navigator.share({ files: [image.file] }).catch(() => {}); }}>{mit ? "Share" : "Compartir"}</button>}
        </div>
      </> : <p role="status">{mit ? (error ? "Could not create the image. Close and try again." : "Preparing image…") : error ? "No se pudo crear la imagen. Cierra y vuelve a intentarlo." : "Preparando imagen…"}</p>}
    </div>}
  </div>;
}
