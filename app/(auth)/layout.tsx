import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <div className="pointer-events-none absolute inset-0 grid-bg [mask-image:radial-gradient(ellipse_at_top,black,transparent_65%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-96 glow-lumen" />
      <header className="container relative flex h-16 items-center justify-between">
        <Link href="/" aria-label="Lumabela home"><Logo /></Link>
        <ThemeToggle />
      </header>
      <main id="main" className="container relative flex flex-1 items-start justify-center py-8 sm:items-center sm:py-12">{children}</main>
    </div>
  );
}
