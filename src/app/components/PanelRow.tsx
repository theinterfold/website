import { useEffect, useRef, useState, type ReactNode } from "react";
import { attachElasticPanels } from "./elasticPanels";
import "../../styles/panels.css";

type PanelProps = {
  variant: "possibilities" | "pathways";
  label: string;
  titles: string[];
  children: ReactNode;
};

// Both sections have three panels, but they reach a full row at different widths.
export function PanelRow({ variant, label, titles, children }: PanelProps) {
  const track = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof attachElasticPanels>>();
  const [selected, setSelected] = useState(0);
  const [positions, setPositions] = useState(0);

  useEffect(() => {
    const row = track.current!;
    const api = attachElasticPanels(row, setSelected, setPositions);
    controller.current = api;
    return () => {
      controller.current = undefined;
      api.destroy();
    };
  }, []);

  return (
    <div className={`panel-row ${variant}`}>
      <div
        ref={track}
        className="panel-track"
        role="group"
        aria-label={label}
        tabIndex={positions > 1 ? 0 : undefined}
        onKeyDown={event => {
          if (positions < 2 || event.altKey || event.metaKey || event.ctrlKey) return;
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
          controller.current?.go(selected + (event.key === "ArrowRight" ? 1 : -1));
        }}
      >
        {children}
      </div>
      {positions > 1 && (
        <div className="panel-steps">
          {titles.slice(0, positions).map((title, i) => (
            <button type="button" key={title}
              aria-pressed={i === selected}
              aria-label={`Show ${titles.slice(i, i + titles.length - positions + 1).join(" and ")}`}
              onClick={() => controller.current?.go(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
