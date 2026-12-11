"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3, BookOpen, CalendarDays, ChevronsLeft, ChevronsRight, ClipboardList, CreditCard, ExternalLink, FlaskConical, GraduationCap,
  Home, LayoutTemplate, ListChecks, LogOut, Menu, MessageSquare, Settings, Sparkles, Users, UserRoundCog,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { LogoMark } from "@/components/brand/logo";
import { PersonAvatar } from "@/components/shared/avatar";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LoadingScreen } from "@/components/shared/ui-bits";
import { NotificationsButton } from "./notifications";
import { CommandSearch } from "./command-search";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const educatorNav = [
  { href: "/studio", label: "Overview", icon: Home },
  { href: "/studio/academy", label: "My Academy", icon: LayoutTemplate },
  { href: "/studio/courses", label: "Courses", icon: BookOpen },
  { href: "/studio/students", label: "Students", icon: Users },
  { href: "/studio/teachers", label: "Teachers", icon: GraduationCap },
  { href: "/studio/classes", label: "Classes", icon: CalendarDays },
  { href: "/studio/assignments", label: "Assignments", icon: ClipboardList },
  { href: "/studio/quizzes", label: "Quizzes", icon: ListChecks },
  { href: "/studio/ai-studio", label: "AI Studio", icon: Sparkles },
  { href: "/studio/payments", label: "Payments", icon: CreditCard },
  { href: "/studio/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/studio/messages", label: "Messages", icon: MessageSquare },
  { href: "/studio/settings", label: "Settings", icon: Settings },
];

function NavList({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const { state } = useStore();
  const unread = state.conversations.reduce((n, c) => n + c.unread, 0);
  return (
    <nav aria-label="Workspace" className="flex flex-col gap-0.5">
      {educatorNav.map((item) => {
        const active = item.href === "/studio" ? pathname === "/studio" : pathname?.startsWith(item.href);
        const badge = item.label === "Messages" && unread > 0 ? unread : null;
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
            {!collapsed && item.label === "AI Studio" && <span className="rounded bg-lumen-soft px-1.5 text-[0.6rem] font-semibold text-lumen-foreground">AI</span>}
            {badge && (collapsed ? <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-lumen" /> : <span className="rounded-full bg-foreground px-1.5 text-[0.65rem] font-medium leading-4 text-background tabular">{badge}</span>)}
          </Link>
        );
        return collapsed ? (
          <Tooltip key={item.href}><TooltipTrigger asChild>{link}</TooltipTrigger><TooltipContent side="right">{item.label}</TooltipContent></Tooltip>
        ) : link;
      })}
    </nav>
  );
}

function AcademySwitcher({ collapsed }: { collapsed: boolean }) {
  const { state } = useStore();
  const a = state.academy;
  return (
    <Link href="/studio/academy" className={cn("flex items-center gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-card/60", collapsed && "justify-center")}>
      {a.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={a.logo} alt="" className="h-8 w-8 rounded-lg object-cover" />
      ) : (
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-semibold text-white" style={{ background: a.primaryColor }}>{a.name[0]}</span>
      )}
      {!collapsed && (
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{a.name}</span>
          <span className="block truncate text-[0.7rem] text-muted-foreground">{a.published ? "Published" : "Draft"} · {state.settings.plan[0].toUpperCase() + state.settings.plan.slice(1)} plan</span>
        </span>
      )}
    </Link>
  );
}

export function EducatorShell({ children }: { children: React.ReactNode }) {
  const { state, hydrated, mutate } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    if (hydrated && state.session.role !== "educator") mutate((d) => { d.session.role = "educator"; });
  }, [hydrated, state.session.role, mutate]);
  React.useEffect(() => setMobileOpen(false), [pathname]);

  const profile = state.settings.profile;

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
          {!collapsed && (
            <div className="rounded-xl border border-dashed border-warning/40 bg-warning-soft/60 p-3 text-[0.72rem] leading-relaxed text-warning">
              <div className="mb-0.5 flex items-center gap-1.5 font-semibold"><FlaskConical className="h-3.5 w-3.5" /> Prototype workspace</div>
              Sample data, simulated payments and AI. Changes are saved in this browser only.
            </div>
          )}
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
          <div className="mt-3 rounded-xl border border-dashed border-warning/40 bg-warning-soft/60 p-3 text-[0.72rem] text-warning">Prototype workspace · sample data</div>
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur-xl sm:px-5">
          <Button variant="ghost" size="icon-sm" className="lg:hidden" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu className="h-5 w-5" /></Button>
          <div className="hidden flex-1 sm:block"><CommandSearch pages={educatorNav} /></div>
          <div className="flex-1 sm:hidden" />
          <Button asChild variant="ghost" size="sm" className="hidden md:inline-flex"><Link href={`/academy/${state.academy.slug}`} target="_blank"><ExternalLink /> View academy</Link></Button>
          <ThemeToggle />
          <NotificationsButton audience="educator" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="ml-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Account menu"><PersonAvatar name={profile.name} size="sm" /></button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="font-normal">
                <div className="text-sm font-medium">{profile.name}</div>
                <div className="truncate text-xs text-muted-foreground">{profile.email}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/studio/settings")}><UserRoundCog className="mr-2 h-4 w-4" /> Profile & settings</DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push(`/academy/${state.academy.slug}`)}><ExternalLink className="mr-2 h-4 w-4" /> View public academy</DropdownMenuItem>
              <DropdownMenuItem onClick={() => { mutate((d) => { d.session.role = "student"; }); router.push("/learn"); }}><GraduationCap className="mr-2 h-4 w-4" /> Switch to student portal</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => { mutate((d) => { d.session.role = null; }); router.push("/"); }}><LogOut className="mr-2 h-4 w-4" /> Exit demo</DropdownMenuItem>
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
