"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, BookOpen, CalendarPlus, ClipboardCheck, CreditCard, FileCheck2, GraduationCap, LayoutTemplate,
  Plus, Sparkles, UserPlus, Users, Video, BookMarked, ListChecks, CircleDollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader, SampleBadge, StatCard, FadeIn, StatusBadge, EmptyState } from "@/components/shared/ui-bits";
import { PersonAvatar } from "@/components/shared/avatar";
import { CoverArt } from "@/components/shared/cover-art";
import { AreaTrend } from "@/components/analytics/charts";
import { useStore } from "@/lib/store";
import { byId, revenue } from "@/lib/selectors";
import { cn, compactNumber, formatDate, formatMoney, formatTime, relativeTime } from "@/lib/utils";

const activityIcon = { enrolment: UserPlus, submission: FileCheck2, payment: CircleDollarSign, course: BookMarked, class: Video, quiz: ListChecks };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function OverviewPage() {
  const { state } = useStore();
  const { academy, courses, students, teachers, enrolments, classes, assignments, submissions, transactions, activities } = state;
  const first = state.settings.profile.name.split(" ")[0];

  const activeCourses = courses.filter((c) => c.status === "published").length;
  const activeStudents = students.filter((s) => s.status === "active").length;
  const newThisMonth = students.filter((s) => Date.now() - +new Date(s.joinedAt) < 30 * 864e5).length;
  const upcoming = classes.filter((c) => +new Date(c.start) + c.durationMin * 60000 > Date.now()).sort((a, b) => +new Date(a.start) - +new Date(b.start)).slice(0, 4);
  const recentEnrolments = [...enrolments].sort((a, b) => +new Date(b.enrolledAt) - +new Date(a.enrolledAt)).slice(0, 5);
  const toReview = submissions.filter((s) => s.status === "submitted").length;
  const openAssignments = assignments.filter((a) => a.status === "published" && +new Date(a.dueAt) > Date.now()).length;
  const graded = submissions.filter((s) => s.status === "graded").length;

  const months = React.useMemo(() => {
    const out: { month: string; revenue: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
      const m = d.getMonth(), y = d.getFullYear();
      const total = transactions.filter((t) => t.status === "paid" && new Date(t.createdAt).getMonth() === m && new Date(t.createdAt).getFullYear() === y).reduce((n, t) => n + t.amount, 0);
      out.push({ month: d.toLocaleDateString("en-GB", { month: "short" }), revenue: total / 100 });
    }
    return out;
  }, [transactions]);
  const total = revenue(state);
  const last30 = transactions.filter((t) => t.status === "paid" && Date.now() - +new Date(t.createdAt) < 30 * 864e5).reduce((n, t) => n + t.amount, 0);

  const quick = [
    { label: "New course", href: "/studio/courses?new=1", icon: Plus },
    { label: "Add student", href: "/studio/students?new=1", icon: UserPlus },
    { label: "Schedule class", href: "/studio/classes?new=1", icon: CalendarPlus },
    { label: "Create assignment", href: "/studio/assignments?new=1", icon: ClipboardCheck },
    { label: "Generate a quiz", href: "/studio/ai-studio?tool=quiz", icon: Sparkles },
    { label: "Edit academy", href: "/studio/academy", icon: LayoutTemplate },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
        title={`${greeting()}, ${first}`}
        description={`Here's what's happening at ${academy.name} today.`}
        actions={<><Button asChild variant="outline"><Link href={`/academy/${academy.slug}`}><ArrowUpRight /> View academy</Link></Button><Button asChild><Link href="/studio/courses?new=1"><Plus /> New course</Link></Button></>}
      />

      {/* Academy overview banner */}
      <FadeIn>
        <Card className="mb-6 overflow-hidden">
          <div className="grid md:grid-cols-[280px_1fr]">
            <div className="relative h-32 md:h-auto"><CoverArt preset={academy.coverPreset} image={academy.cover} title={academy.name} /></div>
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold">{academy.name}</h2>
                  <StatusBadge status={academy.published ? "published" : "draft"} />
                </div>
                <p className="mt-1 line-clamp-2 max-w-xl text-sm text-muted-foreground">{academy.tagline}</p>
                <p className="mt-2 font-mono text-xs text-muted-foreground">lumabela.app/academy/{academy.slug}</p>
              </div>
              <div className="flex shrink-0 gap-6 text-sm">
                <div><div className="text-muted-foreground">Courses</div><div className="text-lg font-semibold tabular">{courses.length}</div></div>
                <div><div className="text-muted-foreground">Enrolments</div><div className="text-lg font-semibold tabular">{enrolments.length}</div></div>
                <div><div className="text-muted-foreground">Visibility</div><div className="text-lg font-semibold capitalize">{academy.visibility}</div></div>
              </div>
            </div>
          </div>
        </Card>
      </FadeIn>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Total students" value={students.length} icon={Users} delta={`+${newThisMonth}`} tone="up" hint={`${activeStudents} active · last 30 days`} />
        <StatCard label="Active courses" value={activeCourses} icon={BookOpen} hint={`${courses.length - activeCourses} in draft`} />
        <StatCard label="Total teachers" value={teachers.filter((t) => t.status !== "deactivated").length} icon={GraduationCap} hint={`${teachers.filter((t) => t.status === "invited").length} invitation pending`} />
        <StatCard label="Revenue (sample)" value={formatMoney(total, academy.currency).replace(/\.00$/, "")} icon={CreditCard} hint={`${formatMoney(last30)} last 30 days`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3 [&>*]:min-w-0">
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div><CardTitle>Revenue overview</CardTitle><CardDescription>Paid course transactions, last 6 months</CardDescription></div>
            <SampleBadge />
          </CardHeader>
          <CardContent>
            <AreaTrend data={months} x="month" series={[{ key: "revenue", name: "Revenue" }]} format={(v) => `₦${v.toLocaleString()}`} yFormat={(v) => `₦${compactNumber(v)}`} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Quick actions</CardTitle><CardDescription>Common tasks, one click away</CardDescription></CardHeader>
          <CardContent className="grid grid-cols-2 gap-2">
            {quick.map((q) => (
              <Link key={q.label} href={q.href} className="group flex flex-col gap-2 rounded-xl border bg-surface/50 p-3 text-sm transition-all hover:border-foreground/20 hover:bg-card hover:shadow-xs">
                <q.icon className="h-4 w-4 text-primary" />
                <span className="font-medium leading-tight">{q.label}</span>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Upcoming classes</CardTitle>
            <Button asChild variant="ghost" size="sm"><Link href="/studio/classes">Calendar <ArrowRight /></Link></Button>
          </CardHeader>
          <CardContent className="space-y-1">
            {upcoming.length === 0 && <EmptyState icon={CalendarPlus} title="No upcoming classes" action={<Button asChild size="sm"><Link href="/studio/classes?new=1">Schedule a class</Link></Button>} />}
            {upcoming.map((c) => {
              const course = byId(courses, c.courseId);
              const today = new Date(c.start).toDateString() === new Date().toDateString();
              return (
                <Link key={c.id} href={`/studio/classes?id=${c.id}`} className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-accent">
                  <div className={cn("flex w-12 shrink-0 flex-col items-center rounded-lg border py-1.5", today && "border-lumen/50 bg-lumen-soft")}>
                    <span className="text-[0.62rem] uppercase text-muted-foreground">{new Date(c.start).toLocaleDateString("en-GB", { weekday: "short" })}</span>
                    <span className="text-sm font-semibold tabular">{new Date(c.start).getDate()}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{c.title}</div>
                    <div className="truncate text-xs text-muted-foreground">{formatTime(c.start)} · {course?.title}</div>
                  </div>
                  {today && <span className="rounded-full bg-lumen px-2 py-0.5 text-[0.65rem] font-semibold text-[hsl(30_80%_12%)]">Today</span>}
                </Link>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Recent enrolments</CardTitle>
            <Button asChild variant="ghost" size="sm"><Link href="/studio/students">All students <ArrowRight /></Link></Button>
          </CardHeader>
          <CardContent className="space-y-1">
            {recentEnrolments.map((e) => {
              const s = byId(students, e.studentId);
              const c = byId(courses, e.courseId);
              if (!s || !c) return null;
              return (
                <Link key={e.id} href={`/studio/students?id=${s.id}`} className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-accent">
                  <PersonAvatar name={s.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{s.name}</div>
                    <div className="truncate text-xs text-muted-foreground">{c.title}</div>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={e.status} />
                    <div className="mt-0.5 text-[0.68rem] text-muted-foreground">{relativeTime(e.enrolledAt)}</div>
                  </div>
                </Link>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 xl:col-span-1">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Assignment summary</CardTitle>
            <Button asChild variant="ghost" size="sm"><Link href="/studio/assignments">Review <ArrowRight /></Link></Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[["Open", openAssignments, ""], ["To review", toReview, "text-lumen-foreground bg-lumen-soft border-transparent"], ["Graded", graded, ""]].map(([l, v, cls]) => (
                <div key={l as string} className={cn("rounded-xl border p-3", cls as string)}>
                  <div className="text-xl font-semibold tabular">{v as number}</div>
                  <div className="text-xs text-muted-foreground">{l as string}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-3">
              {assignments.filter((a) => a.status === "published").slice(0, 3).map((a) => {
                const subs = submissions.filter((s) => s.assignmentId === a.id).length;
                const enrolled = enrolments.filter((e) => e.courseId === a.courseId).length || 1;
                return (
                  <div key={a.id}>
                    <div className="flex items-center justify-between text-sm"><span className="truncate pr-2">{a.title}</span><span className="shrink-0 text-xs text-muted-foreground tabular">{subs}/{enrolled}</span></div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (subs / enrolled) * 100)}%` }} /></div>
                    <div className="mt-1 text-[0.7rem] text-muted-foreground">Due {formatDate(a.dueAt, { day: "numeric", month: "short" })}</div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader><CardTitle>Recent activity</CardTitle><CardDescription>Across your academy</CardDescription></CardHeader>
        <CardContent>
          <ol className="relative space-y-4 border-l pl-6">
            {[...activities].sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, 7).map((a) => {
              const I = activityIcon[a.kind];
              return (
                <li key={a.id} className="relative">
                  <span className="absolute -left-[37px] grid h-6 w-6 place-items-center rounded-full border bg-card text-muted-foreground"><I className="h-3 w-3" /></span>
                  <div className="text-sm">{a.text}</div>
                  <div className="text-xs text-muted-foreground">{relativeTime(a.at)}</div>
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
