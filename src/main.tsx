
  import { createRoot, hydrateRoot } from "react-dom/client";
  import { homeIsMobile } from "./app/components/ResponsiveLayout";
  import { preparePage } from "./app/components/secondaryPages";
  import App from "./app/App.tsx";
  import { auctionHeroSources, homeHeroSources, participateHeroSources, preloadHeroImage } from "./app/components/HeroImage.tsx";
  import "./styles/index.css";
  import "./styles/pointillism.css";

  const path = window.location.pathname.replace(/^\/+|\/+$/g, "");
  const hero = path === "" ? homeHeroSources : path === "participate" ? participateHeroSources : path === "fold-auction" ? auctionHeroSources : null;
  if (hero && path !== "" && !(path === "participate" && (window as any).interfoldEntry?.current.seconds)) preloadHeroImage(hero);

  const root = document.getElementById("root")!;

  function mount() {
    if (!root.hasAttribute("data-prerendered")) {
      createRoot(root).render(<App />);
      return;
    }
    if (root.dataset.route === "") {
      const mobile = homeIsMobile();
      if (mobile) root.querySelector(":scope > [data-home-header]")?.remove();
      const hidden = mobile ? "desktop" : "mobile";
      root.querySelector(':scope > [data-home-layout="' + hidden + '"]')?.replaceChildren();
    }
    hydrateRoot(root, <App initialPath={root.dataset.route} />);
  }

  const showStatic = () => (window as any).interfoldEntry?.showStatic();
  if (root.hasAttribute("data-prerendered") &&
      (!window.ResizeObserver || !window.IntersectionObserver || !window.AbortController ||
       !window.matchMedia("all").addEventListener)) {
    showStatic();
  } else {
    const pending = preparePage(root.dataset.route ?? path);
    if (pending) pending.then(mount, showStatic);
    else mount();
  }
