import { useEffect, useRef } from "react";
import { HeroImage, useCasesHeroSources } from "./HeroImage";

// The Use Cases hero, brought to life.
//
// The stippled image stays as the base: it is what prerendered HTML, no-JS and
// reduced-motion visitors see, and what everyone sees on the first frame. A
// canvas on top adds moving dots in the same ink and size: private inputs
// travelling down each stream into the orb, a slow orbit in its halo, and the
// shared outcome flowing out the other side.
//
// Geometry is in the image's own 1672×941 pixels and must match
// scripts/generate-use-cases-hero.py.
const BASE_W = 1672;
const BASE_H = 941;
const FOCUS = { x: 1040, y: 470 };
const ORB_R = 104;
const INPUTS: Array<[number, number, number, number]> = [
  [-60, 20, 118, 16],
  [-60, 330, 86, 12],
  [-60, 660, 130, 18],
  [-60, 1000, 100, 14],
  [430, -60, 74, 12],
  [640, 1010, 64, 10],
];
const OUTPUT: [number, number, number, number] = [1740, 500, 96, 40];

// Matches the img's object-position, so the canvas lands on the image.
const OBJECT_POSITION = { x: 0.62, y: 0.5 };

const INK = "18, 23, 24";

type Stream = {
  sx: number;
  sy: number;
  ux: number;
  uy: number;
  length: number;
  wEdge: number;
  wFocus: number;
  // Where the stream meets the orb, as a fraction of its length.
  end: number;
};

type Traveller = {
  stream: Stream;
  t: number;
  side: number;
  speed: number;
  light: boolean;
  outbound: boolean;
};

type Orbiter = {
  angle: number;
  radius: number;
  speed: number;
  phase: number;
};

function makeStream([sx, sy, wEdge, wFocus]: [number, number, number, number]): Stream {
  const dx = FOCUS.x - sx;
  const dy = FOCUS.y - sy;
  const length = Math.hypot(dx, dy);
  return { sx, sy, ux: dx / length, uy: dy / length, length, wEdge, wFocus, end: 1 - (ORB_R * 1.02) / length };
}

function spawnTraveller(stream: Stream, outbound: boolean, scatter: boolean): Traveller {
  return {
    stream,
    // On the first frame, spread them along the whole stream rather than
    // starting every dot at the edge.
    t: scatter ? Math.random() * stream.end : -0.04 * Math.random(),
    // Biased toward the middle of the stream, where the image is densest.
    side: (Math.random() + Math.random() - 1) * 0.85,
    speed: 0.05 + Math.random() * 0.05,
    light: Math.random() < 0.5,
    outbound,
  };
}

export function UseCasesHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const inputs = INPUTS.map(makeStream);
    const output = makeStream(OUTPUT);
    const travellers: Traveller[] = [
      ...inputs.flatMap((stream) => Array.from({ length: 80 }, () => spawnTraveller(stream, false, true))),
      ...Array.from({ length: 110 }, () => spawnTraveller(output, true, true)),
    ];
    const orbiters: Orbiter[] = Array.from({ length: 260 }, () => {
      const radius = ORB_R * (1.08 + Math.pow(Math.random(), 1.8) * 1.3);
      return {
        angle: Math.random() * Math.PI * 2,
        radius,
        // Inner dots turn faster, like anything held by the centre.
        speed: (0.16 + Math.random() * 0.08) * (ORB_R / radius),
        phase: Math.random() * Math.PI * 2,
      };
    });

    let width = 0;
    let height = 0;
    let scale = 1;
    let offsetX = 0;
    let offsetY = 0;
    let dotRadius = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      // object-fit: cover, positioned like the img.
      scale = Math.max(width / BASE_W, height / BASE_H);
      offsetX = (width - BASE_W * scale) * OBJECT_POSITION.x;
      offsetY = (height - BASE_H * scale) * OBJECT_POSITION.y;
      dotRadius = Math.max(0.9, 0.95 * scale * 1.4);
    };

    const dot = (x: number, y: number, rgb: string, alpha: number, radius = dotRadius) => {
      if (alpha <= 0.01) return;
      context.fillStyle = `rgba(${rgb}, ${alpha})`;
      context.beginPath();
      context.arc(offsetX + x * scale, offsetY + y * scale, radius, 0, Math.PI * 2);
      context.fill();
    };

    let frame = 0;
    let last = performance.now();
    let running = false;
    let visible = true;
    const start = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const time = (now - start) / 1000;
      context.clearRect(0, 0, width, height);

      // A soft light in the orb that breathes: the shared outcome.
      const glow = 0.55 + 0.3 * Math.sin(time * 1.1);
      const gx = offsetX + FOCUS.x * scale;
      const gy = offsetY + FOCUS.y * scale;
      const gradient = context.createRadialGradient(gx - ORB_R * scale * 0.25, gy - ORB_R * scale * 0.25, 0, gx, gy, ORB_R * scale * 0.95);
      gradient.addColorStop(0, `rgba(255, 255, 255, ${glow})`);
      gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
      context.fillStyle = gradient;
      context.beginPath();
      context.arc(gx, gy, ORB_R * scale * 0.95, 0, Math.PI * 2);
      context.fill();

      for (const traveller of travellers) {
        const { stream } = traveller;
        // Accelerate as the stream narrows toward the orb.
        traveller.t += traveller.speed * (0.55 + 1.1 * Math.max(0, traveller.t)) * dt;
        if (traveller.t >= stream.end) {
          Object.assign(traveller, spawnTraveller(stream, traveller.outbound, false));
        }
        const t = Math.max(0, traveller.t);
        // Outbound dots run the output stream backwards: out of the orb.
        const along = traveller.outbound ? stream.end - t : t;
        const half = stream.wEdge + (stream.wFocus - stream.wEdge) * along;
        const x = stream.sx + stream.ux * stream.length * along - stream.uy * traveller.side * half;
        const y = stream.sy + stream.uy * stream.length * along + stream.ux * traveller.side * half;
        const fadeIn = Math.min(1, t / 0.06);
        const fadeOut = Math.min(1, (stream.end - t) / 0.08);
        const alpha = fadeIn * fadeOut;
        // A short trail behind each dot, so it reads as travelling rather
        // than flickering. Light dots read on the dense outer stream, ink
        // dots where it thins.
        const direction = traveller.outbound ? -1 : 1;
        const step = 7 * direction;
        for (let k = 0; k < 4; k++) {
          const tx = x - stream.ux * step * k;
          const ty = y - stream.uy * step * k;
          const tail = 1 - k / 4;
          if (traveller.light) dot(tx, ty, "255, 255, 255", alpha * tail * (0.35 + 0.6 * (1 - along)), dotRadius * (1.15 - k * 0.12));
          else dot(tx, ty, INK, alpha * tail * (0.45 + 0.55 * along), dotRadius * (1 - k * 0.12));
        }
      }

      for (const orbiter of orbiters) {
        orbiter.angle += orbiter.speed * dt;
        const radius = orbiter.radius * (1 + 0.035 * Math.sin(time * 0.9 + orbiter.phase));
        const fade = 1 - (orbiter.radius / ORB_R - 1.08) / 1.3;
        dot(FOCUS.x + Math.cos(orbiter.angle) * radius, FOCUS.y + Math.sin(orbiter.angle) * radius, INK, 0.25 + 0.6 * fade);
      }

      // Ease the layer in, so the first frame is the still image.
      canvas.style.opacity = String(Math.min(1, time / 0.8));
      frame = requestAnimationFrame(draw);
    };

    const play = () => {
      if (running || !visible || document.hidden) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };
    const pause = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    // Nothing runs while the hero is off screen or the tab is hidden.
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) play();
      else pause();
    });
    intersection.observe(canvas);
    const onVisibility = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVisibility);
    play();

    return () => {
      pause();
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="relative h-64 w-full overflow-hidden bg-[#d9fce8] md:h-[min(44.444vw,640px)]">
      <HeroImage
        alt=""
        className="h-full w-full object-cover object-[62%_50%]"
        fadeIn={false}
        pictureClassName="block h-full w-full"
        sources={useCasesHeroSources}
      />
      <canvas aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-0" ref={canvasRef} />
    </div>
  );
}
