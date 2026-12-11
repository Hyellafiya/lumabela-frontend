"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, Copy, ExternalLink, List, Plus, Trash2, Users, Video } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { EmptyState, FieldError, PageHeader } from "@/components/shared/ui-bits";
import { PersonAvatar } from "@/components/shared/avatar";
import { useStore } from "@/lib/store";
import { cn, formatDate, formatTime, uid } from "@/lib/utils";
import type { AttendanceMark, ClassSession } from "@/types";

const DAY = 864e5;
const startOfDay = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const startOfWeek = (d: Date) => { const x = startOfDay(d); const wd = (x.getDay() + 6) % 7; return new Date(x.getTime() - wd * DAY); };
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const toLocalInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
const courseHue = (id: string) => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return [165, 36, 214, 340, 265, 190][h % 6]; };

function ClassDialog({ open, onOpenChange, defaultDate }: { open: boolean; onOpenChange: (o: boolean) => void; defaultDate?: Date }) {
  const { state, mutate } = useStore();
  const [title, setTitle] = React.useState(""); const [courseId, setCourseId] = React.useState(state.courses[0]?.id ?? "");
  const [teacherId, setTeacherId] = React.useState(state.teachers[0]?.id ?? ""); const [start, setStart] = React.useState("");
  const [duration, setDuration] = React.useState("60"); const [url, setUrl] = React.useState(""); const [desc, setDesc] = React.useState("");
  const [inviteAll, setInviteAll] = React.useState(true); const [errors, setErrors] = React.useState<Record<string, string>>({});
  React.useEffect(() => { if (open) { const d = defaultDate ?? new Date(Date.now() + DAY); d.setHours(defaultDate ? d.getHours() || 16 : 16, 0, 0, 0); setStart(toLocalInput(d)); setTitle(""); setUrl(""); setDesc(""); setErrors({}); } }, [open, defaultDate]);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (title.trim().length < 3) er.title = "Give the class a title.";
    if (!start || Number.isNaN(new Date(start).getTime())) er.start = "Choose a date and time.";
    if (url && !/^https?:\/\//.test(url)) er.url = "Meeting links should start with https://";
    setErrors(er); if (Object.keys(er).length) return;
    const studentIds = inviteAll ? state.enrolments.filter((x) => x.courseId === courseId).map((x) => x.studentId) : [];
    mutate((d) => {
      d.classes.push({ id: uid("k"), title: title.trim(), courseId, teacherId, start: new Date(start).toISOString(), durationMin: Number(duration), meetingUrl: url.trim(), description: desc.trim(), studentIds, attendance: {} });
      d.activities.unshift({ id: uid("act"), kind: "class", text: `Class “${title.trim()}” scheduled for ${formatDate(new Date(start).toISOString())}`, at: new Date().toISOString() });
    });
    toast.success("Class scheduled", { description: `${studentIds.length} students added to the class list.` });
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader><DialogTitle>Schedule a live class</DialogTitle><DialogDescription>Add a meeting link from the video tool you already use. Lumabela doesn&apos;t host video calls.</DialogDescription></DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div><Label htmlFor="kt">Title</Label><Input id="kt" className="mt-1.5" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Live revision: Quadratic equations" /><FieldError message={errors.title} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label>Course</Label><Select value={courseId} onValueChange={setCourseId}><SelectTrigger className="mt-1.5" aria-label="Course"><SelectValue /></SelectTrigger><SelectContent>{state.courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent></Select></div>
            <div><Label>Teacher</Label><Select value={teacherId} onValueChange={setTeacherId}><SelectTrigger className="mt-1.5" aria-label="Teacher"><SelectValue /></SelectTrigger><SelectContent>{state.teachers.filter((t) => t.status !== "deactivated").map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent></Select></div>
            <div><Label htmlFor="ks">Starts</Label><Input id="ks" type="datetime-local" className="mt-1.5" value={start} onChange={(e) => setStart(e.target.value)} /><FieldError message={errors.start} /></div>
            <div><Label>Duration</Label><Select value={duration} onValueChange={setDuration}><SelectTrigger className="mt-1.5" aria-label="Duration"><SelectValue /></SelectTrigger><SelectContent>{["30", "45", "60", "90", "120"].map((d) => <SelectItem key={d} value={d}>{d} minutes</SelectItem>)}</SelectContent></Select></div>
          </div>
          <div><Label htmlFor="ku">Meeting link</Label><Input id="ku" className="mt-1.5" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://meet.google.com/… or Zoom link" /><FieldError message={errors.url} /></div>
          <div><Label htmlFor="kd">Description</Label><Textarea id="kd" rows={3} className="mt-1.5" value={desc} onChange={(e) => setDesc(e.target.value)} /></div>
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={inviteAll} onCheckedChange={(v) => setInviteAll(!!v)} /> Add all students enrolled in this course</label>
          <DialogFooter><Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button><Button type="submit">Schedule class</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ClassesInner() {
  const { state, mutate } = useStore();
  const params = useSearchParams(); const router = useRouter();
  const [view, setView] = React.useState<"week" | "month" | "list">("week");
  const [anchor, setAnchor] = React.useState(() => new Date());
  const [creating, setCreating] = React.useState(false); const [defaultDate, setDefaultDate] = React.useState<Date | undefined>();
  const [openId, setOpenId] = React.useState<string | null>(null); const [addStudent, setAddStudent] = React.useState("");
  React.useEffect(() => { const id = params.get("id"); if (id) setOpenId(id); if (params.get("new")) setCreating(true); if (id || params.get("new")) router.replace("/studio/classes"); }, [params, router]);
  React.useEffect(() => { if (window.innerWidth < 768) setView("list"); }, []);

  const classes = [...state.classes].sort((a, b) => a.start.localeCompare(b.start));
  const k = classes.find((c) => c.id === openId) ?? null;
  const weekStart = startOfWeek(anchor);
  const days = Array.from({ length: 7 }, (_, i) => new Date(weekStart.getTime() + i * DAY));
  const monthStart = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const gridStart = startOfWeek(monthStart);
  const monthDays = Array.from({ length: 42 }, (_, i) => new Date(gridStart.getTime() + i * DAY));
  const shift = (dir: number) => setAnchor((a) => view === "month" ? new Date(a.getFullYear(), a.getMonth() + dir, 1) : new Date(a.getTime() + dir * 7 * DAY));
  const on = (d: Date) => classes.filter((c) => sameDay(new Date(c.start), d));
  const upcoming = classes.filter((c) => new Date(c.start).getTime() + c.durationMin * 6e4 > Date.now());
  const past = classes.filter((c) => new Date(c.start).getTime() + c.durationMin * 6e4 <= Date.now()).reverse();
  const label = view === "month" ? anchor.toLocaleDateString(undefined, { month: "long", year: "numeric" }) : `${formatDate(days[0].toISOString(), { day: "numeric", month: "short" })} – ${formatDate(days[6].toISOString(), { day: "numeric", month: "short", year: "numeric" })}`;

  const Chip = ({ c, compact }: { c: ClassSession; compact?: boolean }) => {
    const h = courseHue(c.courseId);
    return (
      <button onClick={() => setOpenId(c.id)} className="block w-full truncate rounded-md border-l-[3px] px-2 py-1 text-left text-xs transition-opacity hover:opacity-80" style={{ borderColor: `hsl(${h} 60% 40%)`, background: `hsl(${h} 60% 50% / 0.12)` }}>
        <span className="font-medium tabular">{formatTime(c.start)}</span>{!compact && <span className="block truncate">{c.title}</span>}{compact && <span> {c.title}</span>}
      </button>
    );
  };

  const setMark = (sid: string, m: AttendanceMark) => mutate((d) => { const x = d.classes.find((y) => y.id === k?.id); if (x) x.attendance[sid] = m; });

  return (
    <div>
      <PageHeader eyebrow="Teach" title="Classes" description="Schedule live sessions, share meeting links and take attendance." actions={<Button onClick={() => { setDefaultDate(undefined); setCreating(true); }}><Plus /> Schedule class</Button>} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {view !== "list" && <>
            <Button variant="outline" size="icon-sm" aria-label="Previous" onClick={() => shift(-1)}><ChevronLeft /></Button>
            <Button variant="outline" size="icon-sm" aria-label="Next" onClick={() => shift(1)}><ChevronRight /></Button>
            <Button variant="ghost" size="sm" onClick={() => setAnchor(new Date())}>Today</Button>
            <span className="ml-1 text-sm font-medium">{label}</span>
          </>}
          {view === "list" && <span className="text-sm text-muted-foreground">{upcoming.length} upcoming classes</span>}
        </div>
        <div className="flex rounded-lg border bg-surface p-1">
          {([["week", CalendarDays, "Week"], ["month", CalendarDays, "Month"], ["list", List, "List"]] as const).map(([v, I, l]) => <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={cn("flex h-8 items-center gap-1.5 rounded-md px-3 text-sm", view === v && "bg-card shadow-xs")}><I className="h-3.5 w-3.5" />{l}</button>)}
        </div>
      </div>

      {view === "week" && (
        <Card className="overflow-x-auto">
          <div className="grid min-w-[760px] grid-cols-7 divide-x">
            {days.map((d) => (
              <div key={d.toISOString()} className="min-h-[340px]">
                <div className={cn("border-b px-2 py-2 text-center", sameDay(d, new Date()) && "bg-primary-soft/50")}>
                  <div className="text-[0.7rem] uppercase tracking-wide text-muted-foreground">{d.toLocaleDateString(undefined, { weekday: "short" })}</div>
                  <div className={cn("mx-auto mt-0.5 grid h-7 w-7 place-items-center rounded-full text-sm font-semibold tabular", sameDay(d, new Date()) && "bg-primary text-primary-foreground")}>{d.getDate()}</div>
                </div>
                <div className="space-y-1.5 p-1.5">
                  {on(d).map((c) => <Chip key={c.id} c={c} />)}
                  <button onClick={() => { const x = new Date(d); x.setHours(16); setDefaultDate(x); setCreating(true); }} className="flex w-full items-center justify-center rounded-md py-1.5 text-xs text-muted-foreground opacity-60 hover:bg-muted hover:opacity-100" aria-label={`Add class on ${d.toDateString()}`}><Plus className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {view === "month" && (
        <Card className="overflow-x-auto">
          <div className="grid min-w-[700px] grid-cols-7 border-b text-center text-[0.7rem] uppercase tracking-wide text-muted-foreground">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d} className="py-2">{d}</div>)}</div>
          <div className="grid min-w-[700px] grid-cols-7">
            {monthDays.map((d) => (
              <div key={d.toISOString()} className={cn("min-h-24 border-b border-r p-1.5 [&:nth-child(7n)]:border-r-0", d.getMonth() !== anchor.getMonth() && "bg-surface/40 text-muted-foreground")}>
                <div className={cn("mb-1 grid h-6 w-6 place-items-center rounded-full text-xs tabular", sameDay(d, new Date()) && "bg-primary text-primary-foreground")}>{d.getDate()}</div>
                <div className="space-y-1">{on(d).slice(0, 3).map((c) => <Chip key={c.id} c={c} compact />)}{on(d).length > 3 && <div className="px-1 text-[0.7rem] text-muted-foreground">+{on(d).length - 3} more</div>}</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {view === "list" && (
        <div className="space-y-6">
          {[["Upcoming", upcoming], ["Past", past]].map(([t, arr]) => (
            <section key={t as string}>
              <h2 className="mb-2 text-sm font-semibold text-muted-foreground">{t as string}</h2>
              {(arr as ClassSession[]).length === 0 ? <EmptyState icon={CalendarDays} title={`No ${(t as string).toLowerCase()} classes`} /> : (
                <Card className="divide-y">{(arr as ClassSession[]).map((c) => (
                  <button key={c.id} onClick={() => setOpenId(c.id)} className="flex w-full items-center gap-4 p-4 text-left hover:bg-muted/40">
                    <div className="w-12 shrink-0 text-center"><div className="text-[0.7rem] uppercase text-muted-foreground">{new Date(c.start).toLocaleDateString(undefined, { month: "short" })}</div><div className="text-xl font-semibold tabular">{new Date(c.start).getDate()}</div></div>
                    <div className="min-w-0 flex-1"><div className="truncate font-medium">{c.title}</div><div className="truncate text-xs text-muted-foreground">{formatTime(c.start)} · {c.durationMin} min · {state.teachers.find((x) => x.id === c.teacherId)?.name}</div></div>
                    <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex"><Users className="h-3.5 w-3.5" /> {c.studentIds.length}</span>
                  </button>))}
                </Card>)}
            </section>
          ))}
        </div>
      )}

      <Sheet open={!!k} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {k && (() => {
            const course = state.courses.find((c) => c.id === k.courseId);
            const isPast = new Date(k.start).getTime() < Date.now();
            const present = Object.values(k.attendance).filter((m) => m !== "absent").length;
            return (
              <>
                <SheetHeader className="text-left"><SheetTitle>{k.title}</SheetTitle><SheetDescription>{course?.title}</SheetDescription></SheetHeader>
                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-muted-foreground" /> {formatDate(k.start, { weekday: "long", day: "numeric", month: "long" })}</div>
                  <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-muted-foreground" /> {formatTime(k.start)} · {k.durationMin} minutes</div>
                  {k.description && <p className="rounded-xl bg-surface p-3 text-muted-foreground">{k.description}</p>}
                </div>
                <div className="mt-5 space-y-3">
                  <div><Label>Teacher</Label><Select value={k.teacherId} onValueChange={(v) => { mutate((d) => { const x = d.classes.find((y) => y.id === k.id); if (x) x.teacherId = v; }); toast.success("Teacher updated"); }}><SelectTrigger className="mt-1.5" aria-label="Teacher"><SelectValue /></SelectTrigger><SelectContent>{state.teachers.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent></Select></div>
                  <div><Label htmlFor="mu">Meeting link</Label>
                    <div className="mt-1.5 flex gap-2"><Input id="mu" value={k.meetingUrl} onChange={(e) => mutate((d) => { const x = d.classes.find((y) => y.id === k.id); if (x) x.meetingUrl = e.target.value; })} placeholder="https://…" />
                      <Button variant="outline" size="icon" aria-label="Copy link" disabled={!k.meetingUrl} onClick={() => { navigator.clipboard?.writeText(k.meetingUrl); toast.success("Link copied"); }}><Copy /></Button></div>
                    {k.meetingUrl && <a href={k.meetingUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"><Video className="h-4 w-4" /> Open meeting link <ExternalLink className="h-3 w-3" /></a>}
                  </div>
                </div>
                <div className="mt-6">
                  <div className="mb-2 flex items-center justify-between"><h3 className="text-sm font-semibold">Students & attendance</h3><span className="text-xs text-muted-foreground tabular">{isPast ? `${present}/${k.studentIds.length} attended` : `${k.studentIds.length} invited`}</span></div>
                  <ul className="space-y-1.5">
                    {k.studentIds.map((sid) => { const s = state.students.find((x) => x.id === sid); if (!s) return null; const m = k.attendance[sid]; return (
                      <li key={sid} className="flex items-center gap-2 rounded-xl border px-3 py-2">
                        <PersonAvatar name={s.name} size="sm" /><span className="min-w-0 flex-1 truncate text-sm">{s.name}</span>
                        <div className="flex gap-1" role="group" aria-label={`Attendance for ${s.name}`}>
                          {(["present", "late", "absent"] as const).map((v) => <button key={v} onClick={() => setMark(sid, v)} aria-pressed={m === v} className={cn("h-8 rounded-md px-2 text-[0.7rem] font-medium capitalize", m === v ? v === "present" ? "bg-success text-white" : v === "late" ? "bg-warning text-white" : "bg-destructive text-white" : "bg-muted text-muted-foreground hover:text-foreground")}>{v}</button>)}
                        </div>
                        <button aria-label={`Remove ${s.name}`} className="text-muted-foreground hover:text-destructive" onClick={() => mutate((d) => { const x = d.classes.find((y) => y.id === k.id); if (x) { x.studentIds = x.studentIds.filter((z) => z !== sid); delete x.attendance[sid]; } })}><Trash2 className="h-3.5 w-3.5" /></button>
                      </li>); })}
                    {!k.studentIds.length && <li className="text-sm text-muted-foreground">No students on this class list yet.</li>}
                  </ul>
                  <div className="mt-2 flex gap-2">
                    <Select value={addStudent} onValueChange={setAddStudent}><SelectTrigger aria-label="Add student"><SelectValue placeholder="Add a student…" /></SelectTrigger><SelectContent>{state.students.filter((s) => !k.studentIds.includes(s.id)).map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent></Select>
                    <Button variant="outline" disabled={!addStudent} onClick={() => { mutate((d) => { d.classes.find((y) => y.id === k.id)?.studentIds.push(addStudent); }); setAddStudent(""); }}>Add</Button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => { mutate((d) => { const x = d.classes.find((y) => y.id === k.id); if (x) x.studentIds.forEach((sid) => { x.attendance[sid] = "present"; }); }); toast.success("Everyone marked present"); }}>Mark all present</Button>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => { mutate((d) => { d.classes = d.classes.filter((y) => y.id !== k.id); }); setOpenId(null); toast.success("Class cancelled"); }}><Trash2 /> Cancel class</Button>
                  </div>
                </div>
              </>
            );
          })()}
        </SheetContent>
      </Sheet>
      <ClassDialog open={creating} onOpenChange={setCreating} defaultDate={defaultDate} />
    </div>
  );
}

export default function ClassesPage() { return <React.Suspense><ClassesInner /></React.Suspense>; }
