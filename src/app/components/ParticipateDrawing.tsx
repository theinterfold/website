import { mountPageReading } from "./pageReading";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import { HeroImage, participateHeroSources } from "./HeroImage";
import { releaseDrawing } from "./drawingHandoff";
import { bindTouchPause } from "./touchPause";

const mobile = "(max-width: 600px)";
const seeding = "(scripting: enabled) and (prefers-reduced-motion: no-preference)";

export const flowSeed = {
  src: "/assets/faixas-1440-e5273504d061.webp",
  srcSet: "/assets/faixas-1440-e5273504d061.webp",
  width: 1440,
  height: 810,
  formats: [{ media: mobile, srcSet: "/assets/faixas-768-703f731d6ad9.webp", type: "image/webp" }],
};

export function flowSource(plan?: { seconds?: number }) {
  return plan?.seconds ? flowSeed : participateHeroSources;
}

// The same picture hydrates on every device. With scripting off or motion
// reduced the browser selects the completed illustration directly.
const openingPoster = {
  ...participateHeroSources,
  formats: [
    { ...flowSeed.formats[0], media: `${seeding} and ${mobile}`, seed: true },
    { media: seeding, srcSet: flowSeed.srcSet, type: "image/webp", seed: true },
    ...(participateHeroSources.formats ?? []),
  ],
};

const workerUrl = "/assets/quatro-faixas-6390ab1befc9.js";
let pending: Worker | undefined;

export function discardFlow() {
  pending?.terminate();
  pending = undefined;
}

export function prepareFlow() {
  discardFlow();
  try {
    // Decompress the field during the outgoing text transition.
    const thread = pending = new Worker(workerUrl);
    const cancel = () => { if (pending === thread) discardFlow(); };
    thread.onerror = cancel;
    thread.onmessage = cancel;
    window.setTimeout(cancel, 1500);
  } catch {
    // Mount can still use the poster.
  }
}

export function ParticipateDrawing() {
  const ref = useRef<HTMLDivElement>(null);
  const [poster, setPoster] = useState<ComponentProps<typeof HeroImage>["sources"]>(openingPoster);

  useEffect(() => mountPageReading(ref.current), []);

  useEffect(() => {
    const host = ref.current;
    if (!host?.parentElement) return;
    return mountParticipate(host, host.parentElement, () => setPoster(participateHeroSources));
  }, []);

  return (
    <>
      <HeroImage
        className="h-full w-full object-cover object-top md:hidden"
        fadeIn={false}
        pictureClassName="block h-full w-full md:hidden"
        sources={poster}
      />
      <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-full -translate-x-1/2 overflow-hidden bg-white md:block">
        <HeroImage
          className="absolute inset-0 h-full w-full object-cover object-top"
          fadeIn={false}
          sources={poster}
        />
      </div>
      <div ref={ref} className="flow-stage">
        <canvas aria-hidden="true" data-if-seed-canvas="" suppressHydrationWarning />
      </div>
    </>
  );
}

function mountParticipate(host: HTMLDivElement, panel: HTMLElement, fullPoster: () => void) {
  if (
    !window.Worker || !window.DecompressionStream || !window.IntersectionObserver ||
    !window.ResizeObserver || !window.AbortController || !HTMLCanvasElement.prototype.transferControlToOffscreen
  ) {
    fullPoster();
    return;
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const light = net?.saveData;
  const entry = (window as any).interfoldEntry?.current;
  if (entry) entry.claimed = true;
  let early = entry?.bands;
  if (early) {
    early.detach();
    entry.bands = null;
  }
  let span = entry?.path === "participate" && !early?.arrived ? entry.seconds : 0;
  let active = !light;
  let worker: Worker | null = null;
  let canvas: HTMLCanvasElement | null = null;
  let visible = false;
  let ready = false;
  let dead = false;
  let lastSize = "";

  const input = new AbortController();
  const revealPause = bindTouchPause(panel, input.signal);
  const button = document.createElement("button");
  button.type = "button";
  button.className = "orb-motion";
  const glyph = document.createElement("span");
  glyph.className = "orb-switch";
  glyph.setAttribute("aria-hidden", "true");
  button.append(glyph);

  function arrived() {
    span = 0;
    delete host.dataset.arriving;
    if (ready) revealPause();
  }

  function skip() {
    if (!span) return;
    arrived();
    worker?.postMessage({ finish: true });
  }

  function end() {
    if (early) {
      early.worker.terminate();
      early.canvas.removeAttribute("data-if-live");
      early = null;
    }
    if (worker) releaseDrawing(worker, host);
    worker = null;
    ready = false;
    lastSize = "";
    // The outgoing page may have handed its canvas to the transition layer.
    if (canvas?.parentNode === host) canvas.remove();
    canvas = null;
    button.remove();
  }

  function failed() {
    dead = true;
    arrived();
    end();
    fullPoster();
  }

  function size() {
    if (!worker || !host.clientWidth || !host.clientHeight) return;
    const next = [host.clientWidth, host.clientHeight, window.devicePixelRatio || 1];
    if (next.join() === lastSize) return;
    lastSize = next.join();
    worker.postMessage({ size: next });
  }

  function update() {
    if (dead) return;
    if (reduced.matches) {
      arrived();
      end();
      fullPoster();
      return;
    }
    const show = visible && !document.hidden;
    if ((show || early) && active && !worker) {
      try {
        let offscreen: OffscreenCanvas | undefined;
        if (early) {
          canvas = early.canvas as HTMLCanvasElement;
          worker = early.worker as Worker;
          lastSize = early.size.join();
          ready = !!early.ready;
          if (ready && !span) revealPause();
          early = null;
        } else {
          canvas = document.createElement("canvas");
          canvas.setAttribute("aria-hidden", "true");
          canvas.style.visibility = "hidden";
          host.replaceChildren(canvas);
          offscreen = canvas.transferControlToOffscreen();
          worker = pending ?? new Worker(workerUrl);
          pending = undefined;
        }
        const thread = worker;
        thread.onmessage = ({ data }) => {
          if (worker !== thread || !canvas || dead) return;
          if (data === "arrived") return arrived();
          if (data !== "painted") return failed();
          ready = true;
          if (!span) revealPause();
          canvas.style.visibility = "visible";
          update();
        };
        const onError = () => { if (worker === thread && !dead) failed(); };
        thread.onerror = onError;
        thread.onmessageerror = onError;
        const lead = entry?.swipe && span
          ? Math.min(0.26, 0.06 + Math.max(0, performance.now() - entry.start) / (1000 * span))
          : (entry?.lead ?? 0);
        if (offscreen) thread.postMessage({
          canvas: offscreen, span, lead, direct2D: (window as any).interfoldEntry?.direct2D,
        }, [offscreen]);
        size();
      } catch {
        failed();
        return;
      }
    }
    worker?.postMessage({ state: [active, show] });
    button.dataset.playing = String(active);
    button.setAttribute("aria-label", active ? "Pause animation" : "Play animation");
    button.setAttribute("aria-busy", String(active && !ready));
    if ((ready || light) && !button.isConnected) host.append(button);
  }

  // Keep the small first frame while the worker loads. Only the worker's
  // visible animation clock advances the entrance, even after a tab switch.
  if (span) {
    host.dataset.arriving = entry.mode;
  } else if (!early) {
    fullPoster();
  }
  button.onclick = () => {
    active = !active;
    update();
  };

  let press: { id: number; x: number; y: number } | null = null;
  let pointer: number[] | null = null;
  let raf = 0;

  function clearPress() {
    press = null;
  }
  function down(event: PointerEvent) {
    const link = event.target instanceof Element && event.target.closest("button,a");
    press = active && ready && event.isPrimary && event.button === 0 && !link
      ? { id: event.pointerId, x: event.clientX, y: event.clientY }
      : null;
  }
  function tap(event: PointerEvent) {
    const from = press;
    if (!from || event.pointerId !== from.id) return;
    clearPress();
    if (!ready || !active || (event.target instanceof Element && event.target.closest("button,a"))) return;
    if (Math.hypot(event.clientX - from.x, event.clientY - from.y) > 8) return;
    const rect = host.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x >= 0 && y >= 0 && x < rect.width && y < rect.height) worker?.postMessage({ tap: [x, y] });
  }
  function move(event: PointerEvent) {
    if (press && event.pointerId === press.id && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8) {
      clearPress();
    }
    if (!active || !ready || event.pointerType === "touch" || (event.target instanceof Node && button.contains(event.target))) return;
    if (!pointer) pointer = [0, 0, 0, 0];
    pointer[0] = event.clientX;
    pointer[1] = event.clientY;
    pointer[2] += event.movementX;
    pointer[3] += event.movementY;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      if (!pointer) return;
      const rect = host.getBoundingClientRect();
      pointer[0] -= rect.left;
      pointer[1] -= rect.top;
      worker?.postMessage({ pointer });
      pointer = null;
    });
  }

  const options = { signal: input.signal, passive: true };
  panel.addEventListener("pointerdown", down, options);
  panel.addEventListener("pointerup", tap, options);
  panel.addEventListener("pointercancel", clearPress, options);
  panel.addEventListener("pointermove", move, options);
  window.addEventListener("blur", clearPress, options);
  window.addEventListener("scroll", clearPress, options);
  document.addEventListener("visibilitychange", update, options);
  reduced.addEventListener("change", update, options);
  window.addEventListener("resize", size, options);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    // A real scroll past the hero can finish the wave offscreen. Hiding
    // the tab or scrolling by a few pixels should just preserve its phase.
    const rect = entry.boundingClientRect;
    if (active && !visible && !document.hidden && rect.height > 0 && rect.bottom <= 0) skip();
    update();
  });
  const ro = new ResizeObserver(size);
  io.observe(host);
  const bounds = entry?.swipe || early ? host.getBoundingClientRect() : null;
  if (bounds) {
    visible = !!bounds.width && bounds.bottom > 0 && bounds.top < innerHeight;
    update();
  }
  ro.observe(host);

  return () => {
    dead = true;
    input.abort();
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    end();
  };
}
