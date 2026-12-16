// Scope the idle state to this hero. Keep the button in the tab order
// and let CSS keep play, keyboard focus and a held press visible.
export function bindTouchPause(panel: HTMLElement, signal: AbortSignal) {
  const touch = window.matchMedia("(hover: none) and (pointer: coarse)");
  let timer: number | undefined;

  function clear() {
    window.clearTimeout(timer);
    delete panel.dataset.pauseIdle;
  }

  function reveal() {
    clear();
    if (touch.matches) {
      timer = window.setTimeout(() => { panel.dataset.pauseIdle = ""; }, 2000);
    }
  }

  // Wait for click rather than pointerdown. A scroll won't wake the control,
  // and a tap in its old position cannot also activate it on touch browsers.
  panel.addEventListener("click", reveal, { passive: true, signal });
  touch.addEventListener("change", reveal, { signal });
  signal.addEventListener("abort", clear, { once: true });
  return reveal;
}
