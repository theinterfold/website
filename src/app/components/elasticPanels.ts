import { panelBend } from "./panelBend";

// Pointer, wheel and keyboard inputs share a single position. Keep the physical
// distance separate from its elastic projection so reversing a pull is continuous.
export function attachElasticPanels(
  row: HTMLElement,
  select: (position: number) => void,
  setPositions: (count: number) => void,
) {
  const events = new AbortController();
  const options = { signal: events.signal };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
  const surface = panelBend(row);
  const cards = Array.from(row.children) as HTMLElement[];
  let stops = [0];
  let limit = 0;
  let stretch = 90;
  let x = 0;
  let selected = -1;
  let frame = 0;
  let idle = 0;
  let velocity = 0;
  let lastTime = 0;
  let pointer: number | null = null;
  let startX = 0;
  let dragged = false;
  let lastX = 0;
  let lastWheel = 0;
  let delta = 0;
  let tail = false;
  let decaying = 0;

  function nearest(value: number) {
    return stops.reduce((best, stop, i) =>
      Math.abs(value - stop) < Math.abs(value - stops[best]) ? i : best, 0);
  }
  function draw(value: number, dx = 0) {
    const bound = clamp(value, 0, limit);
    // Cap stored pull distance so a long trackpad swipe is easy to reverse.
    x = reduced.matches ? bound : clamp(value, -3 * stretch, limit + 3 * stretch);
    const over = x - bound;
    // The initial pull moves ~65% of the gesture, then gradually tightens.
    const give = stretch * (1 - Math.exp(-.65 * Math.abs(over) / stretch));
    const visible = bound + Math.sign(over) * give;
    row.style.setProperty("--pan", -visible + "px");
    if (!reduced.matches) surface.update(visible, bound, limit, dx);
    const i = nearest(bound);
    if (i !== selected) {
      selected = i;
      select(i);
      // Offscreen actions must not receive focus, including during a resize.
      const visible = cards.length - stops.length + 1;
      cards.forEach((card, index) => {
        const hidden = index < i || index >= i + visible;
        if (hidden && card.contains(document.activeElement)) row.focus({ preventScroll: true });
        card.inert = hidden;
      });
    }
  }
  function interrupt() {
    cancelAnimationFrame(frame);
    window.clearTimeout(idle);
    frame = idle = 0;
  }

  // Closed-form critically damped spring. Continue from the release velocity,
  // so even a short flick can carry the panel to the next stop.
  function settle(target: number, speed = 0) {
    interrupt();
    surface.release();
    const distance = x - target;
    if (reduced.matches || (Math.abs(distance) < .1 && Math.abs(speed) < .01)) {
      draw(target);
      return;
    }
    const outside = x < 0 || x > limit;
    const rate = outside ? 16 : 18;
    const initial = clamp(speed * 1000, -3200, 3200);
    const slope = initial + rate * distance;
    const start = performance.now();
    function tick(now: number) {
      const t = Math.max(0, now - start) / 1000;
      const decay = Math.exp(-rate * t);
      const offset = (distance + slope * t) * decay;
      const v = slope * decay - rate * offset;
      if ((Math.abs(offset) < .12 && Math.abs(v) < 4) || t > .85) {
        frame = 0;
        draw(target);
        return;
      }
      draw(target + offset);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  function go(i: number) {
    settle(stops[clamp(i, 0, stops.length - 1)]);
  }
  function advance(dx: number, time: number) {
    const dt = Math.max(4, time - lastTime);
    if (dt > 90) velocity = 0;
    const sample = dx / Math.min(dt, 40);
    velocity += (sample - velocity) * (1 - Math.exp(-dt / 34));
    lastTime = time;
    draw(x + dx, dx);
  }
  function snap(speed: number) {
    const projected = x + clamp(speed * 180, -235, 235);
    const atEdge = x <= 0 || x >= limit;
    const target = atEdge ? clamp(x, 0, limit) : stops[nearest(projected)];
    settle(target, speed);
  }

  function down(e: PointerEvent) {
    if (!limit || !e.isPrimary || e.button !== 0 || pointer !== null) return;
    interrupt();
    tail = false;
    surface.begin(e.clientY);
    pointer = e.pointerId;
    dragged = false;
    startX = lastX = e.clientX;
    lastTime = e.timeStamp;
    velocity = 0;
    // A tap on an action must still land on the link. A drag must never open it.
    const link = (e.target as Element).closest("a");
    (link ?? row).setPointerCapture(pointer);
  }
  function move(e: PointerEvent) {
    if (e.pointerId !== pointer) return;
    if (Math.abs(e.clientX - startX) > 5) dragged = true;
    advance(lastX - e.clientX, e.timeStamp);
    lastX = e.clientX;
  }
  function release(e: PointerEvent) {
    if (pointer !== e.pointerId) return;
    pointer = null;
    const pause = Math.max(0, e.timeStamp - lastTime - 25);
    snap(e.type === "pointercancel" ? 0 : velocity * Math.exp(-pause / 42));
  }

  function wheel(e: WheelEvent) {
    if (!limit || e.ctrlKey || pointer !== null) return;
    const horizontal = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
    if (!horizontal || (!e.shiftKey && Math.abs(horizontal) < Math.abs(e.deltaY))) return;
    e.preventDefault();
    const dx = horizontal * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? row.clientWidth : 1);
    const elapsed = e.timeStamp - lastWheel;
    const fresh = elapsed > 120 || dx * delta < 0 || Math.abs(dx) > Math.abs(delta) * 1.5 + 2;
    lastWheel = e.timeStamp;
    // Ignore only a fading momentum tail; an opposite or fresh pull always wins.
    if (fresh) tail = false;
    decaying = !fresh && Math.abs(dx) < Math.abs(delta) ? decaying + 1 : 0;
    delta = dx;
    if (tail) return;
    if (!idle) surface.begin(e.clientY);
    if (!idle || fresh) {
      velocity = 0;
      lastTime = e.timeStamp - 16;
    }
    interrupt();
    advance(dx, e.timeStamp);
    const outside = x < 0 || x > limit;
    // A trackpad can send momentum events long after the fingers lift.
    // Once that tail is clear, return without waiting for it to finish.
    if (outside && decaying >= 4 && Math.abs(dx) < 14) {
      tail = true;
      snap(0);
      return;
    }
    idle = window.setTimeout(() => {
      tail = true;
      snap(velocity * .38);
    }, outside ? 65 : 90);
  }

  function measure() {
    if (!row.clientWidth) return;
    interrupt();
    surface.measure();
    pointer = null;
    dragged = false;
    const previous = selected;
    selected = -1;
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    const last = cards[cards.length - 1];
    // Layout offsets exclude transforms, even during a drag or spring.
    limit = Math.max(0, last.offsetLeft + last.offsetWidth + cards[0].offsetLeft - row.clientWidth);
    // Fractional grid columns can round to a spare pixel on a fully visible row.
    if (limit <= 1) limit = 0;
    stretch = Math.min(110, step * .29);
    stops = !limit ? [0] : limit <= step + 1 ? [0, limit] : [0, step, limit];
    setPositions(stops.length);
    draw(stops[clamp(previous, 0, stops.length - 1)]);
  }
  row.scrollLeft = 0;
  row.dataset.elastic = "";
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(row);
  row.addEventListener("dragstart", event => {
    if (limit) event.preventDefault();
  }, options);
  row.addEventListener("click", event => {
    if (!event.detail || !dragged) return;
    event.preventDefault();
    event.stopPropagation();
  }, { ...options, capture: true });
  row.addEventListener("pointerdown", down, options);
  row.addEventListener("pointermove", move, options);
  row.addEventListener("pointerup", release, options);
  row.addEventListener("pointercancel", release, options);
  row.addEventListener("lostpointercapture", release, options);
  row.addEventListener("wheel", wheel, { ...options, passive: false });
  reduced.addEventListener("change", measure, options);
  return { go, destroy() {
    interrupt();
    observer.disconnect();
    events.abort();
    surface.reset();
    delete row.dataset.elastic;
    for (const card of cards) card.inert = false;
    row.style.removeProperty("--pan");
  }};
}
