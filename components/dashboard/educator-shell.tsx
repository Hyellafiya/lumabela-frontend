"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, ChevronsLeft, ChevronsRight, ExternalLink, Home, LayoutTemplate, LogOut, Menu, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LogoMark } from "@/components/brand/logo";
import { PersonAvatar } from "@/components/shared/avatar";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LoadingScreen } from "@/components/shared/ui-bits";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const educatorNav = [
  { href: "/studio", label: "Overview", icon: Home },
  { href: "/studio/academy", label: "My Academy", icon: LayoutTemplate },
  { href: "/studio/courses", label: "Courses", icon: BookOpen },
  { href: "/studio/enrolments", label: "Enrolments", icon: Users },
];

function NavList({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Workspace" className="flex flex-col gap-0.5">
      {educatorNav.map((item) => {
        const active = item.href === "/studio" ? pathname === "/studio" : pathname?.startsWith(item.href);
        const link = (
          <Link
            key={item.href} href={item.href} onClick={onNavigate} aria-current={active ? "page" : undefined}
            className={cn(
              "group relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[0.85rem] transition-colors",
              active ? "bg-card font-medium text-foreground shadow-xs ring-1 ring-border" : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
              collapsed && "justify-center px-0"
            )}
          >
            <item.icon className={cn("h-[1.05rem] w-[1.05rem] shrink-0", active && "text-primary")} />
            {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
          </Link>
        );
        return link;
      })}
    </nav>
  );
}

function AcademySwitcher({ collapsed }: { collapsed: boolean }) {
  const { academy } = useStore();
  const a = academy;
  if (!a) return null;
  return (
    <Link href="/studio/academy" className={cn("flex items-center gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-card/60", collapsed && "justify-center")}>
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-semibold text-white" style={{ background: a.brand_color ?? "#1E40AF" }}>{a.name[0]}</span>
      {!collapsed && (
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{a.name}</span>
          <span className="block truncate text-[0.7rem] text-muted-foreground">{a.status === "published" ? "Published" : "Draft"}</span>
        </span>
      )}
    </Link>
  );
}

export function EducatorShell({ children }: { children: React.ReactNode }) {
  const { profile, academy, hydrated, user, signOut } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => setMobileOpen(false), [pathname]);

  React.useEffect(() => {
    if (hydrated && !user) router.push("/sign-in");
  }, [hydrated, user, router]);

  return (
    <div className="flex min-h-dvh bg-surface/60">
      <aside className={cn("sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-surface/80 p-3 transition-[width] duration-300 ease-out lg:flex", collapsed ? "w-[68px]" : "w-[248px]")}>
        <div className={cn("mb-3 flex items-center gap-2 px-1.5 pt-1", collapsed ? "justify-center" : "justify-between")}>
          <Link href="/" aria-label="Lumabela home" className="flex items-center gap-2"><LogoMark />{!collapsed && <span className="font-semibold tracking-tight">Lumabela</span>}</Link>
        </div>
        <AcademySwitcher collapsed={collapsed} />
        <div className="my-3 h-px bg-border" />
        <div className="-mx-1 flex-1 overflow-y-auto px-1 scrollbar-none"><NavList collapsed={collapsed} /></div>
        <div className="mt-3 space-y-2">
          <Button variant="ghost" size="sm" className={cn("w-full text-muted-foreground", collapsed ? "justify-center px-0" : "justify-start")} onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <ChevronsRight /> : <><ChevronsLeft /> Collapse</>}
          </Button>
        </div>
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="flex w-[84vw] max-w-[300px] flex-col bg-surface p-3">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <div className="mb-3 flex items-center gap-2 px-1.5 pt-1"><LogoMark /><span className="font-semibold">Lumabela</span></div>
          <AcademySwitcher collapsed={false} />
          <div className="my-3 h-px bg-border" />
          <div className="flex-1 overflow-y-auto"><NavList collapsed={false} onNavigate={() => setMobileOpen(false)} /></div>
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur-xl sm:px-5">
          <Button variant="ghost" size="icon-sm" className="lg:hidden" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu className="h-5 w-5" /></Button>
          <div className="flex-1 sm:hidden" />
          {academy && <Button asChild variant="ghost" size="sm" className="hidden md:inline-flex"><Link href={`/academy/${academy.slug}`} target="_blank"><ExternalLink /> View academy</Link></Button>}
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="ml-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Account menu"><PersonAvatar name={profile?.full_name || "Educator"} size="sm" /></button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="font-normal">
                <div className="text-sm font-medium">{profile?.full_name || "Educator"}</div>
                <div className="truncate text-xs text-muted-foreground">{profile?.email}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {academy && <DropdownMenuItem onClick={() => router.push(`/academy/${academy.slug}`)}><ExternalLink className="mr-2 h-4 w-4" /> View public academy</DropdownMenuItem>}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={async () => { await signOut(); router.push("/"); }}><LogOut className="mr-2 h-4 w-4" /> Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main id="main" className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {hydrated ? children : <LoadingScreen />}
        </main>
      </div>
    </div>
  );
}
