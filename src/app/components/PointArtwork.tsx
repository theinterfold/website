import { useEffect, useRef } from "react";

type ArtworkProps = {
  kind: 0 | 1 | 2;
  src: string;
  className: string;
};

type Drawing = {
  ready: () => void;
  fallback: () => void;
};

// Share one renderer across the three cards and the carousel's cloned slides.
const drawings = new Map<number, Drawing>();
let nextId = 0;
let renderer: Worker | undefined;

function getRenderer() {
  if (renderer) return renderer;

  const worker = new Worker("/assets/gravuras-d9aabf37eb17.js", { type: "classic" });
  worker.onmessage = ({ data }: MessageEvent<{ id: number; ready: boolean }>) => {
    const drawing = drawings.get(data.id);
    if (data.ready) drawing?.ready();
    else drawing?.fallback();
  };
  worker.onerror = () => {
    if (renderer !== worker) return;
    renderer = undefined;
    worker.terminate();
    for (const drawing of drawings.values()) drawing.fallback();
  };
  renderer = worker;
  return worker;
}

function mountArtwork(stage: HTMLSpanElement, { kind, src, className }: ArtworkProps) {
  const id = ++nextId;
  const slide = stage.closest(".slick-slide");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = 688;
  canvas.height = 536;

  let started = false;
  let ready = false;
  let active = false;
  let visible = false;
  let inside = false;
  let stopped = false;
  let preload: IntersectionObserver | undefined;
  let visibility: IntersectionObserver | undefined;
  let currentSlide: MutationObserver | undefined;

  function sync() {
    if (!ready || stopped) return;
    const current = !slide || slide.classList.contains("slick-current");
    const play = current && visible && !reduced.matches && !document.hidden;
    if (play === active) return;
    active = play;
    if (!active) inside = false;
    renderer?.postMessage({ type: "active", id, active, reduced: reduced.matches });
  }

  function leave() {
    if (inside) renderer?.postMessage({ type: "leave", id });
    inside = false;
  }

  function onPointer(event: PointerEvent) {
    // All touch gestures belong to the native carousel.
    if (!active || event.pointerType !== "mouse" || !event.isPrimary) return;
    const bounds = canvas.getBoundingClientRect();
    const scale = Math.min(bounds.width / 344, bounds.height / 268);
    if (!scale) return;
    const x = (event.clientX - bounds.left - bounds.width / 2) / scale;
    const y = (event.clientY - bounds.top - bounds.height / 2) / scale;
    if (Math.abs(x) > 172 || Math.abs(y) > 134) return leave();
    inside = true;
    renderer?.postMessage({ type: "move", id, x, y });
    if (event.type === "pointerdown" && event.button === 0) {
      renderer?.postMessage({ type: "press", id, x, y });
    }
  }

  function stop() {
    if (stopped) return;
    stopped = true;
    active = false;
    events.abort();
    stage.style.pointerEvents = "";
    currentSlide?.disconnect();
    preload?.disconnect();
    visibility?.disconnect();
    if (started) renderer?.postMessage({ type: "remove", id });
    drawings.delete(id);
    if (drawings.size === 0) {
      renderer?.terminate();
      renderer = undefined;
    }
  }

  function fallback() {
    if (stopped) return;
    stop();
    const image = document.createElement("img");
    image.alt = "";
    image.className = className;
    image.decoding = "async";
    image.loading = "lazy";
    image.src = src;
    stage.replaceChildren(image);
  }

  function start() {
    if (stopped || started) return;
    preload?.disconnect();
    started = true;
    try {
      const worker = getRenderer();
      stage.appendChild(canvas);
      const surface = canvas.transferControlToOffscreen();
      worker.postMessage({ type: "add", id, kind, canvas: surface }, [surface]);
    } catch {
      fallback();
    }
  }

  function cleanup() {
    stop();
    stage.replaceChildren();
  }

  if (!window.IntersectionObserver || !window.Worker || !window.OffscreenCanvas || !canvas.transferControlToOffscreen) {
    fallback();
    return cleanup;
  }

  drawings.set(id, {
    ready: () => { ready = true; sync(); },
    fallback,
  });
  stage.style.pointerEvents = "auto";
  stage.addEventListener("pointermove", onPointer, options);
  stage.addEventListener("pointerdown", onPointer, options);
  stage.addEventListener("pointerleave", leave, options);
  stage.addEventListener("pointercancel", leave, options);
  window.addEventListener("scroll", leave, options);
  window.addEventListener("blur", leave, options);
  window.addEventListener("resize", leave, options);
  reduced.addEventListener("change", sync, options);
  document.addEventListener("visibilitychange", sync, options);

  if (slide) {
    currentSlide = new MutationObserver(sync);
    currentSlide.observe(slide, { attributes: true, attributeFilter: ["class"] });
  }

  // Draw a still just before entry. Animate only the visible/current card.
  preload = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) start();
  }, { rootMargin: "320px 0px" });
  visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio > 0.03;
    if (visible) start();
    sync();
  }, { threshold: [0, 0.035] });
  preload.observe(stage);
  visibility.observe(stage);
  return cleanup;
}

export function PointArtwork({ kind, src, className }: ArtworkProps) {
  const stage = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (stage.current) return mountArtwork(stage.current, { kind, src, className });
  }, [kind, src, className]);

  return (
    <span className="print-wrap" data-print={kind}>
      <span ref={stage} className="print-stage" />
      <noscript>
        <img alt="" className={className} decoding="async" loading="lazy" src={src} />
      </noscript>
    </span>
  );
}
