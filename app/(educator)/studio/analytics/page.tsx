"use client";

import * as React from "react";
import { Activity, BookOpen, CheckCircle2, Download, Lightbulb, Trophy, TrendingDown, TrendingUp, Users, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, ProgressBar, SampleBadge, StatCard } from "@/components/shared/ui-bits";
import { AreaTrend, Bars, Donut, Lines, useChartPalette } from "@/components/analytics/charts";
import { useStore } from "@/lib/store";
import { progressOf } from "@/lib/selectors";
import { cn, compactNumber, formatMoney } from "@/lib/utils";

type Range = "7" | "30" | "90" | "365";
const ranges: Record<Range, { label: string; points: number; step: number; fmt: Intl.DateTimeFormatOptions }> = {
  "7": { label: "Last 7 days", points: 7, step: 1, fmt: { weekday: "short" } },
  "30": { label: "Last 30 days", points: 10, step: 3, fmt: { day: "numeric", month: "short" } },
  "90": { label: "Last 90 days", points: 13, step: 7, fmt: { day: "numeric", month: "short" } },
  "365": { label: "Last 12 months", points: 12, step: 30.4, fmt: { month: "short" } },
};
function noise(i: number, seed: number) { const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453; return x - Math.floor(x); }

export default function AnalyticsPage() {
  const { state } = useStore();
  const [range, setRange] = React.useState<Range>("30");
  const [course, setCourse] = React.useState("all");
  const palette = useChartPalette();
  const r = ranges[range]; const cur = state.academy.currency;
  const days = Number(range);
  const since = Date.now() - days * 864e5;
  const inCourse = (id: string) => course === "all" || id === course;

  // Synthetic, clearly labelled sample time series scaled to the academy's real size.
  const series = React.useMemo(() => {
    const scale = Math.max(1, state.enrolments.filter((e) => inCourse(e.courseId)).length / 6);
    return Array.from({ length: r.points }, (_, i) => {
      const d = new Date(Date.now() - (r.points - 1 - i) * r.step * 864e5);
      const trend = 0.7 + (i / r.points) * 0.6;
      return {
        label: d.toLocaleDateString(undefined, r.fmt),
        enrolments: Math.round((2 + noise(i, 1) * 4) * trend * scale * (r.step > 7 ? 3 : 1)),
        active: Math.round((8 + noise(i, 2) * 6) * trend * scale),
        lessons: Math.round((14 + noise(i, 3) * 12) * trend * scale),
        revenue: Math.round((40000 + noise(i, 4) * 90000) * trend * scale * (r.step > 7 ? 3 : 1)),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range, course, state.enrolments.length]);

  const coursePerf = state.courses.filter((c) => c.status === "published" && inCourse(c.id)).map((c) => {
    const ens = state.enrolments.filter((e) => e.courseId === c.id);
    return { name: c.title.length > 22 ? c.title.slice(0, 21) + "…" : c.title, full: c.title, students: ens.length, progress: ens.length ? Math.round(ens.reduce((n, e) => n + progressOf(state, e.id), 0) / ens.length) : 0, revenue: state.transactions.filter((t) => t.courseId === c.id && t.status === "paid").reduce((n, t) => n + t.amount, 0) };
  });
  const assignmentRows = state.assignments.filter((a) => a.status === "published" && inCourse(a.courseId)).map((a) => {
    const total = state.enrolments.filter((e) => e.courseId === a.courseId).length; const subs = state.submissions.filter((s) => s.assignmentId === a.id);
    return { name: a.title.length > 20 ? a.title.slice(0, 19) + "…" : a.title, submitted: subs.length, missing: Math.max(0, total - subs.length), rate: total ? Math.round((subs.length / total) * 100) : 0 };
  });
  const quizRows = state.quizzes.filter((q) => inCourse(q.courseId)).map((q) => { const at = state.attempts.filter((a) => a.quizId === q.id); return { name: q.title.length > 20 ? q.title.slice(0, 19) + "…" : q.title, average: at.length ? Math.round(at.reduce((n, a) => n + a.score, 0) / at.length) : 0, attempts: at.length, pass: q.passMark }; });
  const bands = [["90–100%", 90, 101], ["70–89%", 70, 90], ["50–69%", 50, 70], ["Below 50%", 0, 50]].map(([name, lo, hi]) => ({ name: name as string, value: state.attempts.filter((a) => inCourse(state.quizzes.find((q) => q.id === a.quizId)?.courseId ?? "") && a.score >= (lo as number) && a.score < (hi as number)).length }));

  const realRevenue = state.transactions.filter((t) => t.status === "paid" && new Date(t.createdAt).getTime() >= since && inCourse(t.courseId)).reduce((n, t) => n + t.amount, 0);
  const newEnrol = state.enrolments.filter((e) => new Date(e.enrolledAt).getTime() >= since && inCourse(e.courseId)).length;
  const ens = state.enrolments.filter((e) => inCourse(e.courseId));
  const avgProgress = ens.length ? Math.round(ens.reduce((n, e) => n + progressOf(state, e.id), 0) / ens.length) : 0;
  const totalSubs = assignmentRows.reduce((n, a) => n + a.submitted, 0); const totalExpected = assignmentRows.reduce((n, a) => n + a.submitted + a.missing, 0);
  const completion = totalExpected ? Math.round((totalSubs / totalExpected) * 100) : 0;
  const quizAvg = quizRows.filter((q) => q.attempts).length ? Math.round(quizRows.filter((q) => q.attempts).reduce((n, q) => n + q.average, 0) / quizRows.filter((q) => q.attempts).length) : 0;

  const insights: { icon: typeof Lightbulb; tone: "up" | "down" | "info"; text: string }[] = [];
  const best = [...coursePerf].sort((a, b) => b.progress - a.progress)[0];
  const weakest = [...coursePerf].filter((c) => c.students).sort((a, b) => a.progress - b.progress)[0];
  const lowAssign = [...assignmentRows].sort((a, b) => a.rate - b.rate)[0];
  const hardQuiz = [...quizRows].filter((q) => q.attempts).sort((a, b) => a.average - b.average)[0];
  if (best) insights.push({ icon: TrendingUp, tone: "up", text: `${best.full} has the strongest average progress (${best.progress}%). Consider using its structure as a template.` });
  if (weakest && weakest !== best) insights.push({ icon: TrendingDown, tone: "down", text: `Learners in ${weakest.full} average ${weakest.progress}% progress. A live check-in class could help re-engage them.` });
  if (lowAssign) insights.push({ icon: CheckCircle2, tone: "info", text: `“${lowAssign.name}” has a ${lowAssign.rate}% submission rate — ${lowAssign.missing} students haven't submitted yet.` });
  if (hardQuiz) insights.push({ icon: Trophy, tone: hardQuiz.average < hardQuiz.pass ? "down" : "info", text: `${hardQuiz.name} averages ${hardQuiz.average}% (pass mark ${hardQuiz.pass}%). Review the questions most students miss.` });

  const exportReport = () => {
    const lines = [`Lumabela analytics (prototype) — ${r.label}`, "", "Course,Students,Avg progress,Revenue", ...coursePerf.map((c) => `"${c.full}",${c.students},${c.progress}%,${(c.revenue / 100).toFixed(2)}`)];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" })); a.download = "analytics-sample.csv"; a.click();
    toast.success("Report exported");
  };

  return (
    <div>
      <PageHeader eyebrow="Insights" title="Analytics" description="How learners are enrolling, engaging and performing across your academy." actions={<>
        <Select value={course} onValueChange={setCourse}><SelectTrigger className="w-full sm:w-48" aria-label="Course filter"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All courses</SelectItem>{state.courses.filter((c) => c.status === "published").map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent></Select>
        <div className="flex rounded-lg border bg-surface p-1">{(Object.keys(ranges) as Range[]).map((k) => <button key={k} onClick={() => setRange(k)} aria-pressed={range === k} className={cn("h-8 rounded-md px-2.5 text-xs font-medium", range === k && "bg-card shadow-xs")}>{k === "365" ? "12m" : `${k}d`}</button>)}</div>
        <Button variant="outline" size="icon" aria-label="Export report" onClick={exportReport}><Download /></Button>
      </>} />
      <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground"><SampleBadge /> Trend charts use generated sample series; course, assignment and quiz figures come from your prototype data.</div>
      <div className="mb-6 mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={`New enrolments · ${r.label.toLowerCase()}`} value={newEnrol} icon={Users} />
        <StatCard label="Average progress" value={`${avgProgress}%`} icon={Activity} />
        <StatCard label="Assignment completion" value={`${completion}%`} icon={CheckCircle2} />
        <StatCard label={`Sample revenue · ${r.label.toLowerCase()}`} value={formatMoney(realRevenue, cur)} icon={Wallet} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="p-5 xl:col-span-2">
          <div className="mb-3 flex items-center justify-between"><div><h2 className="text-sm font-semibold">Enrolment trend</h2><p className="text-xs text-muted-foreground">New enrolments per period</p></div><SampleBadge /></div>
          <AreaTrend data={series} x="label" series={[{ key: "enrolments", name: "Enrolments" }]} height={250} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold">Key insights</h2>
          <ul className="space-y-3">
            {insights.map((x, i) => <li key={i} className="flex gap-3 text-sm"><span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full", x.tone === "up" ? "bg-success-soft text-success" : x.tone === "down" ? "bg-warning-soft text-warning" : "bg-info-soft text-info")}><x.icon className="h-3.5 w-3.5" /></span><span className="text-muted-foreground">{x.text}</span></li>)}
            {!insights.length && <li className="text-sm text-muted-foreground">Not enough data for insights yet.</li>}
          </ul>
        </Card>

        <Card className="p-5 xl:col-span-2">
          <div className="mb-3 flex items-center justify-between"><div><h2 className="text-sm font-semibold">Engagement</h2><p className="text-xs text-muted-foreground">Active learners and lessons completed</p></div><SampleBadge /></div>
          <Lines data={series} x="label" series={[{ key: "active", name: "Active learners" }, { key: "lessons", name: "Lessons completed", color: 1 }]} height={250} />
        </Card>
        <Card className="p-5">
          <h2 className="text-sm font-semibold">Quiz score distribution</h2><p className="mb-2 text-xs text-muted-foreground">All attempts, {quizAvg}% average</p>
          <Donut data={bands} height={180} />
          <ul className="mt-3 grid grid-cols-2 gap-2 text-xs">{bands.map((b, i) => <li key={b.name} className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: palette[i] }} />{b.name}<span className="ml-auto tabular text-muted-foreground">{b.value}</span></li>)}</ul>
        </Card>

        <Card className="p-5 xl:col-span-2">
          <h2 className="text-sm font-semibold">Course performance</h2><p className="mb-3 text-xs text-muted-foreground">Students enrolled and average progress</p>
          <Bars data={coursePerf} x="name" series={[{ key: "students", name: "Students" }, { key: "progress", name: "Avg progress %", color: 1 }]} height={260} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold">Revenue by course</h2>
          <ul className="space-y-3">{[...coursePerf].sort((a, b) => b.revenue - a.revenue).map((c) => { const max = Math.max(1, ...coursePerf.map((x) => x.revenue)); return <li key={c.full}><div className="flex justify-between gap-2 text-sm"><span className="truncate">{c.full}</span><span className="tabular text-muted-foreground">{formatMoney(c.revenue, cur)}</span></div><ProgressBar value={(c.revenue / max) * 100} className="mt-1.5" tone="lumen" /></li>; })}</ul>
        </Card>

        <Card className="p-5 xl:col-span-2">
          <h2 className="text-sm font-semibold">Assignment completion</h2><p className="mb-3 text-xs text-muted-foreground">Submitted vs. not yet submitted</p>
          <Bars data={assignmentRows} x="name" series={[{ key: "submitted", name: "Submitted" }, { key: "missing", name: "Not submitted", color: 3 }]} stacked height={250} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold">Quiz performance</h2>
          <Bars data={quizRows} x="name" layout="vertical" series={[{ key: "average", name: "Average %", color: 2 }]} height={230} />
        </Card>

        <Card className="p-5 xl:col-span-3">
          <div className="mb-3 flex items-center justify-between"><div><h2 className="text-sm font-semibold">Sample revenue trend</h2><p className="text-xs text-muted-foreground">Illustrative — not real financial data</p></div><SampleBadge /></div>
          <AreaTrend data={series.map((s) => ({ ...s, revenue: s.revenue / 100 }))} x="label" series={[{ key: "revenue", name: "Revenue", color: 1 }]} height={230} format={(v) => formatMoney(v * 100, cur)} yFormat={(v) => compactNumber(v)} />
        </Card>
      </div>
      <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground"><BookOpen className="h-3.5 w-3.5" /> Analytics in production would be computed server-side from real activity events.</p>
    </div>
  );
}
