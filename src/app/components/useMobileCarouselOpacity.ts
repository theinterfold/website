import { useEffect, useRef } from "react";

const DIMMED_SLIDE_OPACITY = 0.64;
const FULL_OPACITY_CENTER_RADIUS = 0.5;
const TRACKING_WINDOW_MS = 650;

export function useMobileCarouselOpacity() {
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const carousel = carouselRef.current;
    const list = carousel?.querySelector<HTMLElement>(".slick-list");
    const track = carousel?.querySelector<HTMLElement>(".slick-track");

    if (!carousel || !list || !track) {
      return undefined;
    }

    let animationFrame = 0;
    let trackingUntil = 0;
    let nearby = !window.IntersectionObserver;

    const updateSlideOpacity = () => {
      const listRect = list.getBoundingClientRect();
      const listCenter = listRect.left + listRect.width / 2;

      // Read the whole row before writing styles, including Slick's cloned slides.
      const slides = Array.from(carousel.querySelectorAll<HTMLElement>(".slick-slide"), (slide) => ({
        slide,
        slideRect: slide.getBoundingClientRect(),
      }));
      slides.forEach(({ slide, slideRect }) => {
        if (!slideRect.width) {
          return;
        }

        const slideCenter = slideRect.left + slideRect.width / 2;
        const centerDistance = Math.min(Math.abs(slideCenter - listCenter) / slideRect.width, 1);
        const fadeProgress = Math.max(
          0,
          (centerDistance - FULL_OPACITY_CENTER_RADIUS) / (1 - FULL_OPACITY_CENTER_RADIUS),
        );
        const opacity = 1 - fadeProgress * (1 - DIMMED_SLIDE_OPACITY);
        const value = String(Math.round(opacity * 1000) / 1000);

        // Follow the track directly so a second tween cannot lag behind it.
        if (slide.style.transition !== "none") slide.style.transition = "none";
        if (slide.style.opacity !== value) slide.style.opacity = value;
      });
    };

    const measure = (time: number) => {
      animationFrame = 0;
      if (!nearby) return;
      updateSlideOpacity();
      if (time < trackingUntil) animationFrame = window.requestAnimationFrame(measure);
    };

    const queueMeasure = () => {
      if (nearby && !animationFrame) animationFrame = window.requestAnimationFrame(measure);
    };

    const stopTracking = () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      trackingUntil = 0;
    };

    // Slick writes inline transforms during dragging. Only a CSS transition
    // moves the track between those mutations and needs continuous sampling.
    const followTrackMotion = (event: TransitionEvent) => {
      if (!nearby || event.target !== track) return;
      trackingUntil = event.type === "transitionrun" ? window.performance.now() + TRACKING_WINDOW_MS : 0;
      queueMeasure();
    };

    const proximity = window.IntersectionObserver
      ? new IntersectionObserver(([entry]) => {
          nearby = entry.isIntersecting;
          if (nearby) queueMeasure();
          else stopTracking();
        }, { rootMargin: "320px 0px" })
      : null;
    const trackObserver = new MutationObserver(queueMeasure);
    const resizeObserver = new ResizeObserver(queueMeasure);

    proximity?.observe(list);
    trackObserver.observe(track, {
      attributeFilter: ["class", "style"],
      attributes: true,
    });
    resizeObserver.observe(list);
    resizeObserver.observe(track);
    track.addEventListener("transitionrun", followTrackMotion);
    track.addEventListener("transitionend", followTrackMotion);
    track.addEventListener("transitioncancel", followTrackMotion);
    queueMeasure();

    return () => {
      nearby = false;
      stopTracking();
      proximity?.disconnect();
      trackObserver.disconnect();
      resizeObserver.disconnect();
      track.removeEventListener("transitionrun", followTrackMotion);
      track.removeEventListener("transitionend", followTrackMotion);
      track.removeEventListener("transitioncancel", followTrackMotion);
      carousel.querySelectorAll<HTMLElement>(".slick-slide").forEach((slide) => {
        slide.style.removeProperty("opacity");
        slide.style.removeProperty("transition");
      });
    };
  }, []);

  return carouselRef;
}
