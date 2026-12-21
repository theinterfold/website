import { pullArtwork } from "./PointArtwork";

export function panelBend(row: HTMLElement) {
  const cards = Array.from(row.children, node => {
    const card = node as HTMLElement;
    return { card, stage: card.querySelector<HTMLElement>('.print-stage'), width: 0, force: 0, speed: 0, target: 0, last: 0 };
  });
  let grip = .65;
  let frame = 0;
  let lastTime = 0;
  let held = false;
  let travel = 0;
  const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

  function render(item: typeof cards[number], force: number) {
    const { card, stage, width } = item;
    if (!force && !item.last) return;
    item.last = force;
    card.toggleAttribute("data-bending", !!force);
    if (!force) {
      for (const key of ["--light", "--edge", "--focus", "--depth-unit", "--turn", "--pressure"]) {
        card.style.removeProperty(key);
      }
    } else {
      // Keep the near edge in the original plane as the far edge recedes.
      card.style.setProperty("--depth-unit", width / 2 + "px");
      card.style.setProperty("--turn", String(-force));
      card.style.setProperty("--pressure", String(Math.abs(force)));
      card.style.setProperty("--focus", (50 + (grip - .5) * 55) + "%");
      card.style.setProperty("--edge", force > 0 ? "to right" : "to left");
      card.style.setProperty("--light", String(Math.abs(force) * .085));
    }
    if (stage) pullArtwork(stage, force, grip);
  }

  function tick(now: number) {
    const dt = Math.min(.05, Math.max(.001, (now - lastTime) / 1000));
    lastTime = now;
    frame = 0;
    let moving = false;
    for (const item of cards) {
      // Exact critically damped response: retain velocity across interruptions.
      const k = held ? 52 : 32;
      const offset = item.force - item.target;
      const v = item.speed + k * offset;
      const fade = Math.exp(-k * dt);
      item.force = item.target + (offset + v * dt) * fade;
      item.speed = (item.speed - k * v * dt) * fade;
      if (Math.abs(item.force-item.target) < .001 && Math.abs(item.speed) < .04) {
        item.force = item.target;
        item.speed = 0;
      } else moving = true;
      if (item.force !== item.last) render(item, item.force);
    }
    if (moving) frame = requestAnimationFrame(tick);
  }
  function begin(clientY: number) {
    const rect = row.getBoundingClientRect();
    grip = clamp((clientY - rect.top) / rect.height, .23, .79);
    travel = 0;
    held = true;
  }
  function update(pan: number, bound: number, limit: number, dx = 0) {
    travel = clamp(travel - dx, -165, 165);
    const pressure = bound - pan;
    const edge = pressure > 0 ? 0 : cards.length - 1;
    const drag = held ? Math.tanh(travel / 90) * .4 : 0;
    const tension = Math.tanh(pressure / 60);
    for (const [i, item] of cards.entries()) {
      const touch = limit ? drag * (1 - Math.abs(tension)) : 0;
      item.target = touch + tension * (i === edge ? 1 : .22);
    }
    if (!frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    held = false;
    for (const item of cards) {
      item.force = item.speed = item.target = 0;
      render(item, 0);
    }
  }
  function measure() {
    reset();
    for (const item of cards) {
      item.width = item.card.offsetWidth;
    }
  }
  return { begin, update, measure, reset, release() { held = false; } };
}
