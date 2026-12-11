import { cn, initials } from "@/lib/utils";

const hues = [165, 36, 214, 340, 265, 20, 190, 120];
function hueFor(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return hues[h % hues.length];
}

export function PersonAvatar({ name, className, size = "md" }: { name: string; className?: string; size?: "xs" | "sm" | "md" | "lg" | "xl" }) {
  const h = hueFor(name);
  const sz = { xs: "h-6 w-6 text-[0.6rem]", sm: "h-8 w-8 text-[0.7rem]", md: "h-9 w-9 text-xs", lg: "h-12 w-12 text-sm", xl: "h-16 w-16 text-lg" }[size];
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold", sz, className)}
      style={{ backgroundColor: `hsl(${h} 45% 88%)`, color: `hsl(${h} 55% 25%)` }}
    >
      {initials(name)}
    </span>
  );
}
