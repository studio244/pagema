import { useEffect, useRef } from "react";
import HL from "./kernel.js";
import type { FigureSpec } from "./types";

/** Draws one of the Page.ma figures and lets it demonstrate itself until the pointer arrives. */
export function CustomFigure({ figure, label }: { figure: FigureSpec; label: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = host.current;
    if (!stage) return;
    HL.inject(document);
    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);
    const handle = figure.mount({ stage, svg, read: { textContent: "" } }, figure.range[1]!);
    const play = HL.reducedMotion() ? null : HL.tour(stage, figure.tour);
    return () => {
      play?.stop();
      handle.destroy();
      svg.remove();
    };
  }, [figure]);

  return (
    <div
      ref={host}
      role="img"
      aria-label={label}
      data-hairline={figure.name}
      data-hairline-theme="light"
    />
  );
}
