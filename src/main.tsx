
  import { createRoot, hydrateRoot } from "react-dom/client";
  import App from "./app/App.tsx";
  import { auctionHeroSources, homeHeroSources, participateHeroSources, preloadHeroImage } from "./app/components/HeroImage.tsx";
  import "./styles/index.css";
  import "./styles/pointillism.css";

  const path = window.location.pathname.replace(/^\/+|\/+$/g, "");
  const hero = path === "" ? homeHeroSources : path === "participate" ? participateHeroSources : path === "fold-auction" ? auctionHeroSources : null;
  if (hero && !(path === "participate" && (window as any).interfoldEntry?.current.seconds)) preloadHeroImage(hero);

  const root = document.getElementById("root")!;
  if (root.hasAttribute("data-prerendered")) {
    const hydrate = () => hydrateRoot(root, <App initialPath={root.dataset.route} />);
    // On a cold mobile home load, hydration can occupy the main thread just
    // as the hero arrives. Give the image a short head start, bounded even
    // if the transfer stalls. An interaction ends the wait immediately.
    const image = path === "" && window.matchMedia("(max-width: 767px)").matches
      ? root.querySelector<HTMLImageElement>(".interfold-home-hero-image")
      : null;
    if (image && !image.complete && image.decode) {
      const controller = new AbortController();
      const start = () => {
        if (controller.signal.aborted) return;
        controller.abort();
        clearTimeout(timeout);
        hydrate();
      };
      const timeout = window.setTimeout(start, 200);
      for (const event of ["pointerdown", "keydown", "scroll"]) {
        window.addEventListener(event, start, { signal: controller.signal, passive: true });
      }
      image.decode().then(() => requestAnimationFrame(() => requestAnimationFrame(start)), start);
    } else {
      hydrate();
    }
  } else {
    createRoot(root).render(<App />);
  }
  
