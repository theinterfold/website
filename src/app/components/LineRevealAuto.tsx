import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { observeReveal } from "./revealSequencer";

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// Reveals a single string one *rendered* line at a time. It measures where the
// text actually wraps (re-measuring on resize and after fonts load), then
// staggers each line with the site's fade-up motion. Use for headings that are
// a single sentence which wraps, where the line breaks are not known up front.
export function LineRevealAuto({
  text,
  className = "",
  delay = 0,
  stagger = 0.09,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [lines, setLines] = useState<string[] | null>(null);
  const words = text.split(" ");
  const count = lines?.length ?? 0;
  useEffect(() => {
    if (count) return observeReveal(wrapperRef.current, delay, (count - 1) * stagger);
  }, [count, delay, stagger]);

  useBrowserLayoutEffect(() => {
    const node = measureRef.current;
    if (!node) {
      return;
    }

    const compute = () => {
      const wordSpans = Array.from(node.querySelectorAll<HTMLElement>("[data-word]"));
      if (!wordSpans.length) {
        return;
      }

      const result: string[] = [];
      let currentTop: number | null = null;
      let current = "";

      wordSpans.forEach((span) => {
        const top = span.offsetTop;
        const word = span.textContent ?? "";
        if (currentTop === null || Math.abs(top - currentTop) < 1) {
          current = current ? `${current} ${word}` : word;
          currentTop = currentTop ?? top;
        } else {
          result.push(current);
          current = word;
          currentTop = top;
        }
      });

      if (current) {
        result.push(current);
      }

      setLines((previous) =>
        previous && previous.length === result.length && previous.every((line, i) => line === result[i])
          ? previous
          : result,
      );
    };

    compute();

    // Observe the measuring layer. A new line count changes its parent's
    // height and must not trigger another state update during layout.
    let frame = 0;
    let width = node.getBoundingClientRect().width;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === width) return;
      width = entry.contentRect.width;
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; compute(); });
    });
    observer.observe(node);

    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          compute();
        }
      });
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [text]);

  return (
    <span className={`relative block ${className}`} ref={wrapperRef} data-if-lines="">
      {/* Measurement layer: laid out at the real width to detect line breaks. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 block opacity-0"
        ref={measureRef}
        style={{ visibility: lines ? "hidden" : "visible" }}
      >
        {words.map((word, index) => (
          <span data-word key={index}>
            {word}
            {index < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>

      {/* Height reservation before the first measurement completes. */}
      {!lines && (
        <span data-content-reveal="" className="block opacity-0">
          {text}
        </span>
      )}

      {lines && (
        <span aria-label={text} className="block">
          {lines.map((line, index) => (
            <span
              aria-hidden="true"
              data-content-reveal=""
              className="block"
              key={index}
              style={{ transitionDelay: (index * stagger) + "s" }}
            >
              {line}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}
