// A transferred OffscreenCanvas must keep its original worker. Move the
// drawing into a matching crop during the swipe instead of copying a frame.
export function departure(hero: Element) {
  const canvas = hero.querySelector<HTMLCanvasElement>('.flow-stage canvas, .orb-layer[data-ready=true] canvas');
  if (!canvas?.width || !canvas.offsetWidth || getComputedStyle(canvas).visibility !== 'visible') return null;
  const host = canvas.parentElement!;
  const surface = host.cloneNode(false) as HTMLElement;
  host.dataset.departing = '1';
  surface.append(canvas);
  return surface;
}

export function releaseDrawing(worker: Worker, host: HTMLElement) {
  if (!host.dataset.departing) {
    worker.terminate();
    return;
  }
  worker.onmessage = null;
  worker.onerror = null;
  function stop() {
    window.clearTimeout(guard);
    window.removeEventListener('if-overlay-end', stop);
    worker.terminate();
  }
  const guard = window.setTimeout(stop, 1400);
  window.addEventListener('if-overlay-end', stop, { once: true });
}
