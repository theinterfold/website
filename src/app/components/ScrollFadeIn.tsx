import { useEffect, useRef, ReactNode } from "react";
import { observeReveal } from "./revealSequencer";

interface ScrollFadeInProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function ScrollFadeIn({ children, delay = 0, className }: ScrollFadeInProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => observeReveal(ref.current, delay, 0), [delay]);
  return (
    <div data-content-reveal="" data-if-rise="" ref={ref} className={className}>
      {children}
    </div>
  );
}
