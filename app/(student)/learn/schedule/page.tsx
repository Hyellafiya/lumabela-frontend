"use client";

import * as React from "react";
import { CalendarDays, Clock, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, PageHeader } from "@/components/shared/ui-bits";
import { PersonAvatar } from "@/components/shared/avatar";
import { useStudent } from "@/lib/student";
import { cn, formatTime } from "@/lib/utils";

export default function StudentSchedule() {
  const { state, sid, classes } = useStudent();
  const [tab, setTab] = React.useState("upcoming");
  const now = Date.now();
  const list = classes.filter((k) => { const end = +new Date(k.start) + k.durationMin * 60000; return tab === "upcoming" ? end > now : end <= now; });
  if (tab === "past") list.reverse();
  const groups = list.reduce<Record<string, typeof list>>((g, k) => { const key = new Date(k.start).toDateString(); (g[key] ||= []).push(k); return g; }, {});
  const dayLabel = (s: string) => { const d = new Date(s); const t = new Date(); const diff = Math.round((+new Date(d.toDateString()) - +new Date(t.toDateString())) / 86400000); return diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : diff === -1 ? "Yesterday" : d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }); };

  return (
    <div className="space-y-6">
      <PageHeader title="Schedule" description="Live classes for your courses. Join links open your teacher's meeting tool." />
      <Tabs value={tab} onValueChange={setTab}><TabsList><TabsTrigger value="upcoming">Upcoming</TabsTrigger><TabsTrigger value="past">Past</TabsTrigger></TabsList></Tabs>
      {list.length === 0 ? <EmptyState icon={CalendarDays} title={tab === "upcoming" ? "No upcoming classes" : "No past classes"} description="Your teachers will schedule live sessions here." /> : (
        <div className="space-y-6">
          {Object.entries(groups).map(([day, ks]) => (
            <section key={day}>
              <h2 className="mb-2 text-sm font-semibold text-muted-foreground">{dayLabel(day)}</h2>
              <ul className="space-y-2.5">{ks.map((k) => { const start = +new Date(k.start); const live = start <= now && start + k.durationMin * 60000 > now; const t = state.teachers.find((x) => x.id === k.teacherId); const mark = k.attendance[sid]; return (
                <li key={k.id} className={cn("flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center", live && "border-success/50 ring-1 ring-success/30")}>
                  <div className="flex w-20 shrink-0 items-center gap-1.5 text-sm font-semibold tabular"><Clock className="h-4 w-4 text-muted-foreground" />{formatTime(k.start)}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 font-medium">{k.title}{live && <span className="rounded-full bg-success-soft px-2 py-0.5 text-[0.7rem] font-semibold text-success">Live now</span>}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{state.courses.find((c) => c.id === k.courseId)?.title} · {k.durationMin} min</div>
                    {k.description && <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{k.description}</p>}
                    <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground"><PersonAvatar name={t?.name ?? "Teacher"} size="xs" />{t?.name}</div>
                  </div>
                  {tab === "upcoming" ? (k.meetingUrl ? <Button asChild variant={live ? "default" : "outline"} className="w-full sm:w-auto"><a href={k.meetingUrl} target="_blank" rel="noreferrer"><Video /> {live ? "Join now" : "Meeting link"}</a></Button> : <span className="text-xs text-muted-foreground">Link coming soon</span>)
                    : <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium capitalize", mark === "present" ? "bg-success-soft text-success" : mark === "late" ? "bg-warning-soft text-warning" : mark === "absent" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground")}>{mark ?? "Not marked"}</span>}
                </li>); })}</ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
