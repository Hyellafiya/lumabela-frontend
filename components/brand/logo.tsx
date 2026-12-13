import { cn } from "@/lib/utils";

/** Lumabela mark: a rising arc of light over a horizon — learning as illumination. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("h-7 w-7", className)}>
      <rect width="32" height="32" rx="9" className="fill-foreground" />
      <path d="M8 21.5a8 8 0 0 1 16 0" fill="none" strokeWidth="2.6" strokeLinecap="round" className="stroke-background" />
      <circle cx="16" cy="13.2" r="2.6" className="fill-lumen" />
      <path d="M7 24.5h18" strokeWidth="2.2" strokeLinecap="round" className="stroke-background/60" />
    </svg>
  );
}

export function Logo({ className, wordmark = true }: { className?: string; wordmark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)} aria-label="Lumabela">
      <LogoMark />
      {wordmark && <span className="text-[1.05rem] font-semibold tracking-[-0.02em]">Lumabela</span>}
    </span>
  );
}
