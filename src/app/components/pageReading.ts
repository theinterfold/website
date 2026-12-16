// The browser already tracks which blocks intersect the viewport. Keep only
// those nearby, so a flick never measures the whole document on every frame.
export function mountPageReading(layer: HTMLElement | null) {
  const page = layer?.closest(".interfold-page-transition");
  if (!page || !window.IntersectionObserver) return;

  const nearby = new Set<Element>();
  let previousY = window.scrollY;
  let previousTime = performance.now();
  let fastUntil = previousY > 0 ? previousTime + 190 : 0;
  let resume = 0;
  let moving = false;
  const setFast = (fast: boolean) => {
    if (fast === moving) return;
    moving = fast;
    page.toggleAttribute("data-if-fast", fast);
    page.dispatchEvent(new Event("if-scroll-speed"));
  };

  function reveal() {
    for (const node of nearby) {
      node.setAttribute("data-read-now", "");
      observer.unobserve(node);
    }
    nearby.clear();
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) nearby.add(target);
      else nearby.delete(target);
    }
    if (performance.now() < fastUntil) reveal();
  }, { rootMargin: "96px 0px" });

  for (const node of page.querySelectorAll(
    "div[data-content-reveal], h1, h2, .relative.isolate, .interfold-execution-flow-draw"
  )) {
    observer.observe(node);
  }

  function scroll() {
    const now = performance.now();
    const y = window.scrollY;
    const distance = Math.abs(y - previousY);
    const elapsed = Math.max(12, Math.min(95, now - previousTime));
    previousTime = now;
    previousY = y;
    // During the opening on touch WebKit, give even a one-screen swipe
    // priority over the first frames. Normal reading keeps the usual cutoff.
    const opening = (window as any).interfoldEntry?.direct2D &&
      document.documentElement.hasAttribute("data-if-opening");
    const speedThreshold = opening ? 0.00064 : 0.00165;
    if (distance > innerHeight * 0.15 || distance / elapsed > innerHeight * speedThreshold) {
      fastUntil = now + 190;
      setFast(true);
      window.clearTimeout(resume);
      resume = window.setTimeout(() => setFast(false), 135);
      if (nearby.size) reveal();
    }
  }

  window.addEventListener("scroll", scroll, { passive: true });
  return () => {
    window.removeEventListener("scroll", scroll);
    window.clearTimeout(resume);
    setFast(false);
    observer.disconnect();
    nearby.clear();
  };
}
