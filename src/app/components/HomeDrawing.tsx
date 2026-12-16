import { mountPageReading } from "./pageReading";
import { useEffect, useRef, useState } from "react";
import { releaseDrawing } from "./drawingHandoff";
import { bindTouchPause } from "./touchPause";

const WORKER = "/assets/lua-ef7e4d25683e.js";

type Playback = "poster" | "deferred" | "starting" | "playing" | "paused";
type Connection = { saveData?: boolean };
type PrewarmedDrawing = {
  surface: HTMLCanvasElement;
  thread: Worker;
  abort: AbortController;
  reply?: string;
  started?: boolean;
  finished?: boolean;
};

export function HomeDrawing() {
  const layer = useRef<HTMLDivElement>(null);
  const toggle = useRef<(() => void) | null>(null);
  const [playback, setPlayback] = useState<Playback>("poster");

  useEffect(() => mountPageReading(layer.current), []);

  useEffect(() => {
    const surface = layer.current;
    const panel = surface?.parentElement;
    const entry = (window as any).interfoldEntry;
    if (!surface || !panel || !entry || !window.AbortController || !window.Worker || !window.DecompressionStream ||
        !window.OffscreenCanvas || !HTMLCanvasElement.prototype.transferControlToOffscreen ||
        !window.IntersectionObserver || !window.ResizeObserver) return;

    const host = surface;
    const page = host.closest(".interfold-page-transition");
    // A flick is temporary. Keep the last frame and leave the user's play
    // preference untouched, including when a worker finishes loading mid-flick.
    function running() {
      return active() && !paused && !page?.hasAttribute("data-if-fast");
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const controller = new AbortController();
    const events = { signal: controller.signal, passive: true };
    const revealPause = bindTouchPause(panel, controller.signal);
    const dimensions = () => entry.moonSize(host.offsetWidth, host.offsetHeight);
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
      window.dispatchEvent(new Event("if-poster-needed"));
      stop();
      finish();
    }

    async function start() {
      if (loading || !active() || worker) return;
      loading = true;
      try {
        const route = entry.current;
        if (route.unavailable) return fallback();
        const network = (navigator as Navigator & { connection?: Connection }).connection;
        if (!requested && network?.saveData) {
          window.dispatchEvent(new Event("if-poster-needed"));
          setPlayback("deferred");
          finish();
          return;
        }

        if (opening() && !route.moon && !field) entry.warmMoon(route, "high");

        // Reuse the surface already drawing during a route transition or a
        // cold load. A canvas can be transferred to a worker only once.
        route.claimed = true;
        const staged: PrewarmedDrawing | undefined = entry.takeDrawing(route);
        if (!staged && !field) {
          const response = await fetch(entry.fieldUrl(), { signal: controller.signal, priority: "low" });
          if (!response.ok) throw new Error("Orb field unavailable");
          field = await response.arrayBuffer();
        }
        if (!active() || !host.offsetWidth) {
          staged?.abort.abort();
          staged?.thread.terminate();
          return;
        }
        const canvas = staged?.surface ?? document.createElement("canvas");
        if (canvas.parentElement !== host) host.replaceChildren(canvas);
        const thread = staged?.thread ?? new Worker(WORKER, { type: "classic" });
        worker = thread;
        thread.onerror = thread.onmessageerror = () => {
          if (worker === thread) fallback();
        };
        function receive(data: string) {
          if (worker !== thread) return;
          if (data === "wave-ready") {
            const wave = opening();
            const { seconds, swipe } = entry.current;
            if (wave) window.dispatchEvent(new Event("if-wave-ready"));
            const pace = seconds === 0.88 ? 1.56 : seconds === 1.09 ? 1.23 : 1;
            const lead = swipe ? 0.35 : (entry.current.lead ?? 0);
            thread.postMessage({ type: "begin", wave, pace, lead });
            if (!running()) thread.postMessage({ type: "active", active: false });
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
          if (!document.documentElement.hasAttribute("data-if-opening")) revealPause();
          if (!running()) thread.postMessage({ type: "active", active: false });
        }
        thread.onmessage = ({ data }) => receive(data);
        window.addEventListener("if-finish-wave", () => {
          if (worker !== thread) return;
          thread.postMessage({ type: "finish-wave" });
          revealPause();
        }, events);
        if (staged) {
          controller.signal.addEventListener("abort", () => staged.abort.abort(), { once: true });
          if (staged.started && opening()) window.dispatchEvent(new Event("if-wave-ready"));
          if (staged.reply) receive(staged.reply);
          if (staged.finished && !failed) finish();
          if (staged.started && !staged.finished) {
            thread.postMessage({ type: "active", active: running() });
          }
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
        worker.postMessage({ type: "active", active: running() });
      } else if (running()) {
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
      worker.postMessage({ type: "active", active: running() });
    };

    const intersection = new IntersectionObserver(([event]) => {
      const next = event.isIntersecting && event.intersectionRect.height > 0;
      if (visible === next) return;
      visible = next;
      update();
      // Stop rendering before finishing a wave outside the viewport.
      if (!document.hidden && !next && worker && document.documentElement.dataset.ifOpening) finish();
    });
    intersection.observe(panel);
    // Route swipes start at the top. Adopt the live surface on mount, before
    // the observer's first asynchronous notification. Ignore the hidden layout.
    const rect = host.getBoundingClientRect();
    if ((entry.current.swipe || entry.current.moon || opening()) && rect.width && rect.top < innerHeight && rect.bottom > 0) {
      visible = true;
      update();
    }
    const resize = new ResizeObserver(() => {
      if (host.offsetWidth) worker?.postMessage({ type: "resize", size: dimensions() });
    });
    resize.observe(host);
    page?.addEventListener("if-scroll-speed", update, events);
    reduced.addEventListener("change", update, events);
    document.addEventListener("visibilitychange", update, events);

    let pointerInside = false;
    const sendPointer = (type: "move" | "click", event: PointerEvent) => {
      if (!worker || paused) return;
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerInside = true;
      worker.postMessage({
        type,
        x: (event.clientX - rect.left) / rect.width,
        y: (event.clientY - rect.top) / rect.height,
      });
    };
    let pointerFrame = 0;
    let latest: PointerEvent | null = null;
    const cancelPointer = () => {
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      latest = null;
    };
    const clearPointer = () => {
      cancelPointer();
      press = null;
      if (pointerInside) worker?.postMessage({ type: "clear" });
      pointerInside = false;
    };
    panel.addEventListener("pointermove", (event) => {
      if (event.pointerType === "mouse" && worker && !paused && active()) {
        latest = event;
        if (!pointerFrame) pointerFrame = requestAnimationFrame(() => {
          pointerFrame = 0;
          if (latest && active()) sendPointer("move", latest);
          latest = null;
        });
      }
      if (press && Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY) > 8) press = null;
    }, events);
    panel.addEventListener("pointerleave", () => {
      cancelPointer();
      press = null;
      pointerInside = false;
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
      cancelPointer();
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
      <div className="orb-layer" ref={layer} aria-hidden="true" data-ready={ready}>
        {/* The pre-rendered first frame can already be live at hydration. */}
        <canvas suppressHydrationWarning />
      </div>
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
