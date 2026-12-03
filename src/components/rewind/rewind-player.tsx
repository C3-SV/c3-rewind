"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Edition, Slide } from "../../content/schema.ts";
import { OrbitField } from "../motion/orbit-field.tsx";
import type { RecipientPresentation } from "../slides/scene-context.tsx";
import { SlideFrame } from "../slides/slide-frame.tsx";
import { Navigation } from "../ui/navigation.tsx";
import { usePresentation } from "./use-presentation.ts";
import { mitPhotos, mitSlides } from "../../content/2026/mit-slides.ts";

type Props = {
  slides: Slide[];
  edition: string;
  photos?: Edition["photos"];
  imageKitEndpoint?: string;
  recipient?: RecipientPresentation;
  isDevelopment?: boolean;
  isReviewPreview?: boolean;
  pdfHref?: string;
};

export function RewindPlayer({ slides: sourceSlides, edition, photos, imageKitEndpoint, recipient, isDevelopment = false, isReviewPreview = false, pdfHref: pdfHrefProp }: Props) {
  const slides = useMemo(() => {
    if (recipient?.id === "mit" && edition === "2026") return mitSlides(sourceSlides);
    if (recipient?.id === "qudox" && edition === "2026") return sourceSlides.filter((slide) => slide.id !== "huella");
    return sourceSlides;
  }, [sourceSlides, recipient?.id, edition]);
  const localizedPhotos = useMemo(() => photos && recipient?.id === "mit" && edition === "2026" ? mitPhotos(photos) : photos, [photos, recipient?.id, edition]);
  const stageRef = useRef<HTMLDivElement>(null);
  const wheelTimes = useRef({ event: 0, navigation: 0 });
  const [fullscreen, setFullscreen] = useState(false);
  const p = usePresentation(slides);
  const active = slides[p.activeIndex];
  const pdfHref = pdfHrefProp ?? `/${edition}/pdf`;
  const showDraft = isDevelopment || isReviewPreview;
  const { go } = p;

  useEffect(() => {
    if (recipient?.id !== "mit") return;
    const previous = document.documentElement.lang;
    document.documentElement.lang = "en";
    return () => { document.documentElement.lang = previous; };
  }, [recipient?.id]);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.defaultPrevented || Math.abs(event.deltaY) <= Math.abs(event.deltaX) || !event.deltaY) return;
      const now = Date.now();
      const freshGesture = now - wheelTimes.current.event > 200;
      wheelTimes.current.event = now;
      for (let el = event.target instanceof Element ? event.target : null; el && el !== stage; el = el.parentElement) {
        if (!(el instanceof HTMLElement)) continue;
        const style = getComputedStyle(el);
        if (/(auto|scroll)/.test(style.overflowX) && el.scrollWidth > el.clientWidth + 1) return;
        if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 1 &&
            (event.deltaY < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1)) return;
      }
      event.preventDefault();
      if (!freshGesture || now - wheelTimes.current.navigation < 700) return;
      wheelTimes.current.navigation = now;
      go(p.activeIndex + (event.deltaY > 0 ? 1 : -1));
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [go, p.activeIndex]);
  const toggleFullscreen = useCallback(async () => {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
    else await document.exitFullscreen?.();
  }, []);

  const originOf = useCallback((event: { clientX: number; clientY: number; detail?: number }) => p.originOf(event, stageRef.current), [p]);
  const actions = useRef({ next: () => {}, home: () => {}, jump: (_id: string) => {} });
  actions.current = {
    next: () => go(p.activeIndex + 1),
    home: () => go(0),
    jump: (id) => { const i = slides.findIndex((s) => s.id === id); if (i >= 0) go(i); },
  };
  const stableActions = useRef({ next: () => actions.current.next(), home: () => actions.current.home(), jump: (id: string) => actions.current.jump(id) }).current;

  return (
    <main className={`rewind-app is-live${recipient ? "" : " is-general"}${p.paused || p.reducedMotion ? " is-paused" : ""}${fullscreen ? " is-fullscreen" : ""}`}>
      <div
        ref={stageRef}
        className={`experience-stage${p.reducedMotion || p.paused ? " reduce-motion" : ""}`}
        onTouchStart={p.onTouchStart}
        onTouchEnd={(event) => p.onTouchEnd(event, stageRef.current)}
        aria-roledescription={recipient?.id === "mit" ? "presentation" : "presentación"}
      >
        {slides.map((slide, index) => {
          if (Math.abs(index - p.activeIndex) > 1 && index !== p.transition.leaving) return null;
          const isActive = index === p.activeIndex;
          const entering = isActive && p.transition.leaving !== null;
          const cls = [isActive ? "is-active" : "", entering ? "top reveal" : "", index === p.transition.leaving ? "leaving out" : ""].filter(Boolean).join(" ");
          const o = p.transition.origin;
          return (
            <SlideFrame
              key={slide.id}
              slide={slide}
              edition={edition}
              photos={localizedPhotos}
              imageKitEndpoint={imageKitEndpoint}
              recipient={recipient}
              showDraft={showDraft}
              hidePdf={isReviewPreview}
              pdfHref={pdfHref}
              active={isActive}
              reducedMotion={p.reducedMotion || p.paused}
              className={cls}
              label={`${index + 1} ${recipient?.id === "mit" ? "of" : "de"} ${slides.length}: ${slide.title}`}
              hidden={!isActive}
              inert={!isActive}
              actions={stableActions}
              originStyle={entering ? o : null}
            />
          );
        })}
        <OrbitField slideId={active?.id ?? "portada"} />
        <Navigation
          slides={slides}
          activeIndex={p.activeIndex}
          paused={p.paused}
          reducedMotion={p.reducedMotion}
          fullscreen={fullscreen}
          nudgeNext={p.activeIndex === 0}
          onGo={p.go}
          onPause={() => p.setPaused((v) => !v)}
          onFullscreen={toggleFullscreen}
          originOf={originOf}
          notes={active?.editorialNotes ?? []}
          showNotes={showDraft}
          english={recipient?.id === "mit"}
        />
        {isDevelopment && <p className="dev-ribbon">VISTA DE DESARROLLO · {recipient ? "EMPRESA" : "GENERAL"}</p>}
        {isReviewPreview && <p className="dev-ribbon review-ribbon" role="status">VISTA PÚBLICA DE REVISIÓN</p>}
      </div>
      <span className="sr-only" aria-live="polite">{active ? `Slide ${p.activeIndex + 1}: ${active.title}` : ""}</span>
    </main>
  );
}
