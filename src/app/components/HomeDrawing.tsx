import { useEffect, useRef, useState } from "react";
import { releaseDrawing } from "./drawingHandoff";

const FIELD = "/assets/field-bed31a22c7.bin";
const WORKER = "/assets/lua-74c399030cbd.js";

type Playback = "poster" | "deferred" | "starting" | "playing" | "paused";
type Connection = { saveData?: boolean; effectiveType?: string; downlink?: number };
type PrewarmedDrawing = {
  surface: HTMLCanvasElement;
  thread: Worker;
  abort: AbortController;
  reply?: string;
  started?: boolean;
};

// During a fast scroll, make the blocks landing in the viewport readable in
// the same frame. The normal sequencer still sets the pace for slower reading.
function mountHomeReading(layer: HTMLElement | null) {
  const page = layer?.closest(".interfold-page-transition");
  if (!page) return;

  const pending = new Set(page.querySelectorAll("div[data-content-reveal], h1, h2, .relative.isolate"));
  let previousY = window.scrollY;
  let previousTime = performance.now();
  let fastUntil = 0;
  let frame = 0;

  function reveal() {
    frame = 0;
    const bottom = window.innerHeight + 96;
    const visible: Element[] = [];
    pending.forEach((node) => {
      if (!node.isConnected) {
        pending.delete(node);
        return;
      }
      const rect = node.getBoundingClientRect();
      if (rect.width && rect.top <= bottom && rect.bottom >= -96) visible.push(node);
    });
    for (const node of visible) {
      node.setAttribute("data-read-now", "");
      pending.delete(node);
    }
  }

  function scroll() {
    const now = performance.now();
    const y = window.scrollY;
    const distance = Math.abs(y - previousY);
    const elapsed = Math.max(12, Math.min(95, now - previousTime));
    previousTime = now;
    previousY = y;
    if (distance > innerHeight * 0.15 || distance / elapsed > innerHeight * 0.00165) {
      fastUntil = now + 190;
    }
    if (pending.size && !frame && now < fastUntil) frame = requestAnimationFrame(reveal);
  }

  if (previousY > 0) reveal();
  window.addEventListener("scroll", scroll, { passive: true });
  return () => {
    window.removeEventListener("scroll", scroll);
    cancelAnimationFrame(frame);
  };
}

function shouldDefer(poster: HTMLImageElement | null) {
  const network = (navigator as Navigator & { connection?: Connection }).connection;
  if (network?.saveData || /^(slow-2g|2g|3g)$/.test(network?.effectiveType || "") ||
      (network?.downlink != null && network.downlink <= 1.5)) return true;
  if (!poster?.currentSrc) return false;
  const entries = performance.getEntriesByName(poster.currentSrc, "resource");
  return entries.length > 0 && entries[entries.length - 1].duration >= 1500;
}

export function HomeDrawing() {
  const layer = useRef<HTMLDivElement>(null);
  const toggle = useRef<(() => void) | null>(null);
  const [playback, setPlayback] = useState<Playback>("poster");

  useEffect(() => mountHomeReading(layer.current), []);

  useEffect(() => {
    const surface = layer.current;
    const panel = surface?.parentElement;
    const entry = (window as any).interfoldEntry;
    if (!surface || !panel || !entry || !window.Worker || !window.DecompressionStream ||
        !window.OffscreenCanvas || !HTMLCanvasElement.prototype.transferControlToOffscreen ||
        !window.IntersectionObserver || !window.ResizeObserver) return;

    const host = surface;
    const poster = panel.querySelector("img");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const controller = new AbortController();
    const events = { signal: controller.signal, passive: true };
    const dimensions = () => ({
      width: host.offsetWidth,
      height: host.offsetHeight,
      dpr: Math.min(2, window.devicePixelRatio || 1, 4096 / host.offsetWidth),
    });
    let worker: Worker | null = null;
    let field: ArrayBuffer | undefined;
    let visible = false;
    let disposed = false;
    let failed = false;
    let loading = false;
    let requested = false;
    let paused = false;
    let press: PointerEvent | null = null;
    const active = () => visible && !document.hidden && !reduced.matches && !disposed && !failed;
    const opening = () => document.documentElement.dataset.ifOpening === "waiting";
    const finish = () => window.dispatchEvent(new Event("if-wave-done"));

    function stop() {
      if (worker) releaseDrawing(worker, host);
      worker = null;
      host.replaceChildren();
      if (!disposed) setPlayback("poster");
    }

    function fallback() {
      failed = true;
      stop();
      finish();
    }

    async function start() {
      if (loading || !active() || worker) return;
      loading = true;
      try {
        const route = entry.current;
        if (!route.swipe) await poster?.decode().catch(() => {});
        if (!active()) return;
        if (!requested && shouldDefer(poster)) {
          setPlayback("deferred");
          finish();
          return;
        }

        // Reuse the surface already drawing during a route transition or a
        // cold load. A canvas can be transferred to a worker only once.
        route.claimed = true;
        const staged: PrewarmedDrawing | undefined = entry.takeDrawing(route);
        if (!staged && !field) {
          const response = await fetch(FIELD, { signal: controller.signal, priority: "low" });
          if (!response.ok) throw new Error("Orb field unavailable");
          field = await response.arrayBuffer();
        }
        if (!active() || !host.offsetWidth) {
          staged?.abort.abort();
          staged?.thread.terminate();
          return;
        }
        const canvas = staged?.surface ?? document.createElement("canvas");
        host.replaceChildren(canvas);
        const thread = staged?.thread ?? new Worker(WORKER, { type: "classic" });
        worker = thread;
        thread.onerror = () => {
          if (worker === thread) fallback();
        };
        function receive(data: string) {
          if (worker !== thread) return;
          if (data === "wave-ready") {
            const wave = opening();
            const { seconds, swipe } = entry.current;
            if (wave) window.dispatchEvent(new Event("if-wave-ready"));
            const pace = seconds === 0.88 ? 1.56 : seconds === 1.09 ? 1.23 : 1;
            const lead = swipe ? 0.35 : 0;
            thread.postMessage({ type: "begin", wave, pace, lead });
            return;
          }
          if (data === "wave-done") {
            finish();
            return;
          }
          if (data !== "ready") {
            fallback();
            return;
          }
          setPlayback(paused ? "paused" : "playing");
          if (paused || !active()) thread.postMessage({ type: "active", active: false });
        }
        thread.onmessage = ({ data }) => receive(data);
        window.addEventListener("if-finish-wave", () => {
          if (worker === thread) thread.postMessage({ type: "finish-wave" });
        }, events);
        if (staged) {
          controller.signal.addEventListener("abort", () => staged.abort.abort(), { once: true });
          if (staged.started && opening()) window.dispatchEvent(new Event("if-wave-ready"));
          if (staged.reply) receive(staged.reply);
        } else if (field) {
          const offscreen = canvas.transferControlToOffscreen();
          thread.postMessage({
            type: "init", canvas: offscreen, buffer: field, size: dimensions(), wave: opening(),
          }, [offscreen, field]);
          field = undefined;
        }
      } catch {
        if (!disposed) fallback();
      } finally {
        loading = false;
      }
    }

    function update() {
      if (reduced.matches) {
        stop();
        requested = paused = false;
      } else if (worker) {
        worker.postMessage({ type: "active", active: active() && !paused });
      } else if (active()) {
        void start();
      }
    }

    toggle.current = () => {
      if (!worker) {
        if (!active() || requested) return;
        requested = true;
        setPlayback("starting");
        void start();
        return;
      }
      paused = !paused;
      setPlayback(paused ? "paused" : "playing");
      worker.postMessage({ type: "active", active: active() && !paused });
    };

    const intersection = new IntersectionObserver(([event]) => {
      visible = event.isIntersecting && event.intersectionRect.height > 0;
      update();
    });
    intersection.observe(panel);
    // Route swipes start at the top. Adopt the live surface on mount, before
    // the observer's first asynchronous notification. Ignore the hidden layout.
    if (entry.current.swipe && host.offsetWidth && host.getBoundingClientRect().top < innerHeight) {
      visible = true;
      update();
    }
    const resize = new ResizeObserver(() => {
      if (host.offsetWidth) worker?.postMessage({ type: "resize", size: dimensions() });
    });
    resize.observe(host);
    reduced.addEventListener("change", update, events);
    document.addEventListener("visibilitychange", update, events);

    const sendPointer = (type: "move" | "click", event: PointerEvent) => {
      if (!worker || paused) return;
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      worker.postMessage({
        type,
        x: (event.clientX - rect.left) / rect.width,
        y: (event.clientY - rect.top) / rect.height,
      });
    };
    const clearPointer = () => {
      press = null;
      worker?.postMessage({ type: "clear" });
    };
    panel.addEventListener("pointermove", (event) => {
      if (event.pointerType === "mouse") sendPointer("move", event);
      if (press && Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY) > 8) press = null;
    }, events);
    panel.addEventListener("pointerleave", () => {
      press = null;
      worker?.postMessage({ type: "leave" });
    }, events);
    panel.addEventListener("pointerdown", (event) => {
      press = event.button === 0 && event.isPrimary && !(event.target as Element).closest("button") ? event : null;
    }, events);
    panel.addEventListener("pointerup", (event) => {
      if (press?.pointerId === event.pointerId &&
          Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY) <= 8) sendPointer("click", event);
      if (event.pointerType !== "mouse") worker?.postMessage({ type: "leave" });
      press = null;
    }, events);
    panel.addEventListener("pointercancel", clearPointer, events);
    window.addEventListener("scroll", clearPointer, events);
    window.addEventListener("blur", clearPointer, events);
    return () => {
      disposed = true;
      toggle.current = null;
      controller.abort();
      intersection.disconnect();
      resize.disconnect();
      stop();
    };
  }, []);

  const playing = playback === "playing";
  const ready = playing || playback === "paused";
  const loading = playback === "starting";
  return (
    <>
      <div className="orb-layer" ref={layer} aria-hidden="true" data-ready={ready} />
      {playback !== "poster" && (
        <button
          className="orb-motion"
          type="button"
          data-playing={playing}
          aria-label={loading ? "Loading animation" : playing ? "Pause animation" : "Play animation"}
          aria-busy={loading}
          onClick={() => toggle.current?.()}
        >
          <span aria-hidden="true" className="orb-switch" />
        </button>
      )}
    </>
  );
}
