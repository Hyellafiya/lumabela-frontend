"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, CalendarDays, ClipboardList, FlaskConical, Home, ListChecks, LogOut, Menu, MessageSquare, MoreHorizontal, LayoutDashboard, TrendingUp, User, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PersonAvatar } from "@/components/shared/avatar";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LoadingScreen } from "@/components/shared/ui-bits";
import { NotificationsButton } from "@/components/dashboard/notifications";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const studentNav = [
  { href: "/learn", label: "Home", icon: Home },
  { href: "/learn/courses", label: "My Courses", icon: BookOpen },
  { href: "/learn/assignments", label: "Assignments", icon: ClipboardList },
  { href: "/learn/quizzes", label: "Quizzes", icon: ListChecks },
  { href: "/learn/schedule", label: "Schedule", icon: CalendarDays },
  { href: "/learn/messages", label: "Messages", icon: MessageSquare },
  { href: "/learn/progress", label: "Progress", icon: TrendingUp },
  { href: "/learn/profile", label: "Profile", icon: User },
];
const mobileTabs = ["/learn", "/learn/courses", "/learn/assignments", "/learn/schedule"];

function useBadges() {
  const { state } = useStore();
  const sid = state.session.studentId;
  const courseIds = state.enrolments.filter((e) => e.studentId === sid).map((e) => e.courseId);
  const pendingAssignments = state.assignments.filter((a) => a.status === "published" && courseIds.includes(a.courseId) && new Date(a.dueAt) > new Date() && !state.submissions.some((s) => s.assignmentId === a.id && s.studentId === sid)).length;
  const unread = state.conversations.filter((c) => c.participant.id === sid).reduce((n, c) => n + c.studentUnread, 0);
  return { "/learn/assignments": pendingAssignments, "/learn/messages": unread } as Record<string, number>;
}

function AcademyBrand() {
  const { state } = useStore(); const a = state.academy;
  return (
    <Link href="/learn" className="flex min-w-0 items-center gap-2.5">
      {a.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={a.logo} alt="" className="h-8 w-8 rounded-lg object-cover" />
      ) : <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-semibold text-white" style={{ background: a.primaryColor }}>{a.name[0]}</span>}
      <span className="min-w-0"><span className="block truncate text-sm font-semibold">{a.name}</span><span className="block text-[0.7rem] text-muted-foreground">Student portal</span></span>
    </Link>
  );
}

export function StudentShell({ children }: { children: React.ReactNode }) {
  const { state, hydrated, mutate } = useStore();
  const pathname = usePathname() ?? ""; const router = useRouter();
  const [moreOpen, setMoreOpen] = React.useState(false);
  const badges = useBadges();
  const student = state.students.find((s) => s.id === state.session.studentId);
  const immersive = /^\/learn\/courses\/[^/]+/.test(pathname);
  const isActive = (href: string) => (href === "/learn" ? pathname === "/learn" : pathname.startsWith(href));
  React.useEffect(() => { if (hydrated && state.session.role !== "student") mutate((d) => { d.session.role = "student"; }); }, [hydrated, state.session.role, mutate]);
  React.useEffect(() => setMoreOpen(false), [pathname]);

  const accountMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><button className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Account menu"><PersonAvatar name={student?.name ?? "Student"} size="sm" /></button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal"><div className="text-sm font-medium">{student?.name}</div><div className="truncate text-xs text-muted-foreground">{student?.email}</div></DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push("/learn/profile")}><User className="mr-2 h-4 w-4" /> Profile</DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push(`/academy/${state.academy.slug}`)}><ExternalLink className="mr-2 h-4 w-4" /> Browse academy courses</DropdownMenuItem>
        <DropdownMenuItem onClick={() => { mutate((d) => { d.session.role = "educator"; }); router.push("/studio"); }}><LayoutDashboard className="mr-2 h-4 w-4" /> Switch to educator studio</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => { mutate((d) => { d.session.role = null; }); router.push("/"); }}><LogOut className="mr-2 h-4 w-4" /> Exit demo</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  if (immersive) {
    return <div className="min-h-dvh bg-background">{hydrated ? children : <LoadingScreen />}</div>;
  }

  return (
    <div className="flex min-h-dvh bg-surface/60">
      <aside className="sticky top-0 hidden h-dvh w-[232px] shrink-0 flex-col border-r bg-surface/80 p-3 lg:flex">
        <div className="p-1.5"><AcademyBrand /></div>
        <div className="my-3 h-px bg-border" />
        <nav aria-label="Student" className="flex flex-1 flex-col gap-0.5">
          {studentNav.map((n) => { const a = isActive(n.href); const b = badges[n.href]; return (
            <Link key={n.href} href={n.href} aria-current={a ? "page" : undefined} className={cn("flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[0.85rem] transition-colors", a ? "bg-card font-medium text-foreground shadow-xs ring-1 ring-border" : "text-muted-foreground hover:bg-card/60 hover:text-foreground")}>
              <n.icon className={cn("h-[1.05rem] w-[1.05rem]", a && "text-primary")} /><span className="flex-1">{n.label}</span>{b > 0 && <span className="rounded-full bg-foreground px-1.5 text-[0.65rem] font-medium leading-4 text-background tabular">{b}</span>}
            </Link>); })}
        </nav>
        <div className="rounded-xl border border-dashed border-warning/40 bg-warning-soft/60 p-3 text-[0.72rem] leading-relaxed text-warning"><div className="mb-0.5 flex items-center gap-1.5 font-semibold"><FlaskConical className="h-3.5 w-3.5" /> Prototype portal</div>Viewing as a sample student. Progress saves in this browser.</div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur-xl sm:px-6">
          <div className="min-w-0 flex-1 lg:hidden"><AcademyBrand /></div>
          <div className="hidden flex-1 lg:block" />
          <ThemeToggle />
          <NotificationsButton audience="student" />
          {accountMenu}
        </header>
        <main id="main" className="mx-auto w-full max-w-[1180px] flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-10 lg:pt-8">{hydrated ? children : <LoadingScreen />}</main>
      </div>

      <nav aria-label="Student mobile" className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <div className="grid grid-cols-5">
          {studentNav.filter((n) => mobileTabs.includes(n.href)).map((n) => { const a = isActive(n.href); const b = badges[n.href]; return (
            <Link key={n.href} href={n.href} aria-current={a ? "page" : undefined} className={cn("relative flex min-h-[60px] flex-col items-center justify-center gap-1 text-[0.68rem]", a ? "font-medium text-primary" : "text-muted-foreground")}>
              <n.icon className="h-5 w-5" />{n.label === "My Courses" ? "Courses" : n.label}{b > 0 && <span className="absolute right-[calc(50%-18px)] top-2 h-2 w-2 rounded-full bg-lumen" />}
            </Link>); })}
          <button onClick={() => setMoreOpen(true)} className={cn("relative flex min-h-[60px] flex-col items-center justify-center gap-1 text-[0.68rem]", studentNav.some((n) => !mobileTabs.includes(n.href) && isActive(n.href)) ? "font-medium text-primary" : "text-muted-foreground")} aria-label="More pages">
            <MoreHorizontal className="h-5 w-5" />More{badges["/learn/messages"] > 0 && <span className="absolute right-[calc(50%-18px)] top-2 h-2 w-2 rounded-full bg-lumen" />}
          </button>
        </div>
      </nav>
      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl pb-[calc(env(safe-area-inset-bottom)+1rem)]">
          <SheetTitle className="mb-3 text-base">More</SheetTitle>
          <div className="grid grid-cols-2 gap-2">
            {studentNav.filter((n) => !mobileTabs.includes(n.href)).map((n) => (
              <Link key={n.href} href={n.href} className={cn("flex min-h-14 items-center gap-3 rounded-xl border px-4 text-sm", isActive(n.href) && "border-primary bg-primary-soft/40")}><n.icon className="h-5 w-5 text-primary" />{n.label}{badges[n.href] > 0 && <span className="ml-auto rounded-full bg-lumen px-1.5 text-[0.65rem] font-semibold text-lumen-foreground">{badges[n.href]}</span>}</Link>
            ))}
          </div>
          <div className="mt-3 flex gap-2"><Button variant="outline" className="flex-1" asChild><Link href={`/academy/${state.academy.slug}`}>Browse courses</Link></Button><Button variant="ghost" className="flex-1" onClick={() => { mutate((d) => { d.session.role = "educator"; }); router.push("/studio"); }}><Menu /> Educator view</Button></div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
