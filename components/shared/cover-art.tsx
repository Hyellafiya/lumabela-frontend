import { cn } from "@/lib/utils";

/** Deterministic abstract cover art so courses and academies look designed without stock imagery. */
export const COVER_PRESETS: Record<string, { name: string; from: string; to: string; ink: string; pattern: "arcs" | "dots" | "lines" | "orbit" | "grid" | "waves" }> = {
  aurora: { name: "Aurora", from: "#0f6b55", to: "#0b3d4f", ink: "#f2c166", pattern: "arcs" },
  circuit: { name: "Circuit", from: "#1d2b53", to: "#0f172a", ink: "#5eead4", pattern: "grid" },
  paper: { name: "Paper", from: "#efe6d6", to: "#e2d4bb", ink: "#7a4b1f", pattern: "lines" },
  orbit: { name: "Orbit", from: "#2b1d4e", to: "#13112b", ink: "#fbbf77", pattern: "orbit" },
  grid: { name: "Ledger", from: "#14532d", to: "#0b2e1d", ink: "#bbf7d0", pattern: "dots" },
  ember: { name: "Ember", from: "#9a3412", to: "#4a1d0a", ink: "#fde68a", pattern: "waves" },
  tide: { name: "Tide", from: "#0c4a6e", to: "#082f49", ink: "#a5f3fc", pattern: "waves" },
  dusk: { name: "Dusk", from: "#831843", to: "#3b0a24", ink: "#fecdd3", pattern: "arcs" },
};

export function CoverArt({ preset = "aurora", image, className, title }: { preset?: string; image?: string | null; className?: string; title?: string }) {
  if (image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image} alt={title ? `${title} cover` : ""} className={cn("h-full w-full object-cover", className)} />;
  }
  const p = COVER_PRESETS[preset] ?? COVER_PRESETS.aurora;
  const id = `g-${preset}`;
  return (
    <svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" className={cn("h-full w-full", className)} role="img" aria-label={title ? `${title} cover art` : "Cover art"}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.from} />
          <stop offset="1" stopColor={p.to} />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill={`url(#${id})`} />
      <g stroke={p.ink} fill="none" opacity="0.55">
        {p.pattern === "arcs" && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx="320" cy="250" r={60 + i * 34} strokeWidth="1.2" opacity={1 - i * 0.14} />)}
        {p.pattern === "orbit" && (
          <>
            {[0, 1, 2].map((i) => <ellipse key={i} cx="290" cy="110" rx={70 + i * 40} ry={26 + i * 16} transform={`rotate(-18 290 110)`} strokeWidth="1.1" />)}
            <circle cx="290" cy="110" r="16" fill={p.ink} stroke="none" opacity="0.9" />
          </>
        )}
        {p.pattern === "lines" && Array.from({ length: 12 }).map((_, i) => <line key={i} x1="0" x2="400" y1={22 + i * 18} y2={22 + i * 18} strokeWidth="0.8" />)}
        {p.pattern === "grid" && Array.from({ length: 10 }).map((_, i) => (
          <g key={i}>
            <line x1={i * 44} x2={i * 44} y1="0" y2="225" strokeWidth="0.6" opacity="0.5" />
            <line x1="0" x2="400" y1={i * 30} y2={i * 30} strokeWidth="0.6" opacity="0.5" />
          </g>
        ))}
        {p.pattern === "grid" && <path d="M40 180 L120 120 L170 140 L240 70 L300 95 L370 40" strokeWidth="2.4" />}
        {p.pattern === "dots" && Array.from({ length: 70 }).map((_, i) => <circle key={i} cx={20 + (i % 14) * 28} cy={20 + Math.floor(i / 14) * 40} r={1.6 + ((i * 7) % 5) * 0.5} fill={p.ink} stroke="none" opacity={0.25 + ((i * 3) % 7) / 10} />)}
        {p.pattern === "waves" && [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M0 ${120 + i * 20} C 100 ${80 + i * 20}, 200 ${170 + i * 20}, 400 ${110 + i * 20}`} strokeWidth="1.3" />)}
      </g>
    </svg>
  );
}
