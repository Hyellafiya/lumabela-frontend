"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { Menu, ArrowRight } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { cn } from "@/lib/utils";

export const marketingLinks = [
  { href: "/", label: "Home" },
  { href: "/product", label: "Product" },
  { href: "/solutions", label: "Solutions" },
  { href: "/educators", label: "For Educators" },
  { href: "/pricing", label: "Pricing" },
  { href: "/resources", label: "Resources" },
];

export function MarketingNav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  React.useEffect(() => setOpen(false), [pathname]);

  return (
    <header className={cn("sticky top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300", scrolled ? "border-b bg-background/80 backdrop-blur-xl" : "border-b border-transparent")}>
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="shrink-0 rounded-md" aria-label="Lumabela home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
          {marketingLinks.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname?.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href} className={cn("rounded-md px-3 py-2 text-sm transition-colors hover:text-foreground", active ? "text-foreground font-medium" : "text-muted-foreground")}>
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/sign-in">Sign In</Link>
          </Button>
          <Button asChild variant="ink" size="sm" className="hidden sm:inline-flex">
            <Link href="/get-started">Get Started <ArrowRight /></Link>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-sm">
              <SheetHeader>
                <SheetTitle className="text-left"><Logo /></SheetTitle>
              </SheetHeader>
              <nav aria-label="Mobile" className="mt-6 flex flex-col">
                {marketingLinks.map((l) => (
                  <Link key={l.href} href={l.href} className="rounded-lg px-3 py-3 text-base hover:bg-accent">
                    {l.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-6 grid gap-2">
                <Button asChild variant="outline" size="lg"><Link href="/sign-in">Sign In</Link></Button>
                <Button asChild variant="ink" size="lg"><Link href="/get-started">Get Started</Link></Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
