"use client";

import * as React from "react";
import { useTheme } from "next-themes";

const keys = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "border", "muted-foreground", "card", "foreground", "primary", "lumen"] as const;
type Colors = Record<(typeof keys)[number], string>;

/** Resolves design-token colours to concrete values for SVG chart attributes. */
export function useChartColors(): Colors {
  const { resolvedTheme } = useTheme();
  const [c, setC] = React.useState<Colors>(() => Object.fromEntries(keys.map((k) => [k, "#888"])) as Colors);
  React.useEffect(() => {
    const read = () => {
      const s = getComputedStyle(document.documentElement);
      setC(Object.fromEntries(keys.map((k) => [k, `hsl(${s.getPropertyValue(`--${k}`).trim()})`])) as Colors);
    };
    read();
    const id = requestAnimationFrame(read);
    return () => cancelAnimationFrame(id);
  }, [resolvedTheme]);
  return c;
}
