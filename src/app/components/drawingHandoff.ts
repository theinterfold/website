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

// Do not kill an OffscreenCanvas worker in the same commit that detaches
// its surface. Let the queued stop/remove messages drain and give WebKit
// time to release the final composited frame. No new drawing is requested.
export function retireRenderer(worker: Worker) {
  worker.onmessage = null;
  worker.onmessageerror = null;
  worker.onerror = null;
  window.setTimeout(() => worker.terminate(), 450);
}

export function releaseDrawing(worker: Worker, host: HTMLElement) {
  const pause = host.classList.contains('flow-stage')
    ? { state: [false, false] }
    : { type: 'active', active: false };
  function retire() {
    worker.postMessage(pause);
    retireRenderer(worker);
  }
  if (!host.dataset.departing) {
    retire();
    return;
  }
  worker.onmessage = null;
  worker.onerror = null;
  function stop() {
    window.clearTimeout(guard);
    window.removeEventListener('if-overlay-end', stop);
    retire();
  }
  const guard = window.setTimeout(stop, 1400);
  window.addEventListener('if-overlay-end', stop, { once: true });
}
