"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarClock, CheckCircle2, ClipboardList, FileText, Inbox, Link2, Loader2, MoreHorizontal, Pencil, Plus, Search, Sparkles, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EmptyState, FieldError, PageHeader, ProgressBar, SimulatedAiBadge, StatCard, StatusBadge } from "@/components/shared/ui-bits";
import { PersonAvatar } from "@/components/shared/avatar";
import { useStore } from "@/lib/store";
import { ai } from "@/lib/ai";
import { cn, formatDate, formatTime, relativeTime, uid } from "@/lib/utils";
import type { Assignment, Resource, Submission } from "@/types";

const toLocalInput = (iso: string) => { const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };

function AssignmentDialog({ open, onOpenChange, editing }: { open: boolean; onOpenChange: (o: boolean) => void; editing: Assignment | null }) {
  const { state, mutate } = useStore();
  const [title, setTitle] = React.useState(""); const [courseId, setCourseId] = React.useState(""); const [instructions, setInstructions] = React.useState("");
  const [due, setDue] = React.useState(""); const [points, setPoints] = React.useState("100"); const [materials, setMaterials] = React.useState<Resource[]>([]);
  const [mt, setMt] = React.useState(""); const [mu, setMu] = React.useState(""); const [errors, setErrors] = React.useState<Record<string, string>>({});
  React.useEffect(() => {
    if (!open) return;
    setErrors({}); setMt(""); setMu("");
    setTitle(editing?.title ?? ""); setCourseId(editing?.courseId ?? state.courses[0]?.id ?? ""); setInstructions(editing?.instructions ?? "");
    setDue(toLocalInput(editing?.dueAt ?? new Date(Date.now() + 7 * 864e5).toISOString())); setPoints(String(editing?.maxPoints ?? 100)); setMaterials(editing?.materials ?? []);
  }, [open, editing, state.courses]);
  const submit = (status: Assignment["status"]) => {
    const er: Record<string, string> = {};
    if (title.trim().length < 3) er.title = "Give the assignment a title.";
    if (instructions.trim().length < 15) er.instructions = "Add clear instructions (at least 15 characters).";
    if (!due) er.due = "Set a deadline.";
    else if (!editing && new Date(due).getTime() < Date.now()) er.due = "The deadline should be in the future.";
    if (!(Number(points) > 0)) er.points = "Points must be greater than 0.";
    setErrors(er); if (Object.keys(er).length) return;
    mutate((d) => {
      const data = { title: title.trim(), courseId, instructions: instructions.trim(), dueAt: new Date(due).toISOString(), maxPoints: Number(points), materials, status };
      if (editing) { const a = d.assignments.find((x) => x.id === editing.id); if (a) Object.assign(a, data); }
      else d.assignments.unshift({ id: uid("a"), ...data, createdAt: new Date().toISOString() });
    });
    toast.success(editing ? "Assignment updated" : status === "published" ? "Assignment published to students" : "Assignment saved as draft");
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader><DialogTitle>{editing ? "Edit assignment" : "Create an assignment"}</DialogTitle><DialogDescription>Students submit their work in the student portal and you review it here.</DialogDescription></DialogHeader>
        <div className="space-y-4">
          <div><Label htmlFor="at">Title</Label><Input id="at" className="mt-1.5" value={title} onChange={(e) => setTitle(e.target.value)} /><FieldError message={errors.title} /></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-3"><Label>Course</Label><Select value={courseId} onValueChange={setCourseId}><SelectTrigger className="mt-1.5" aria-label="Course"><SelectValue /></SelectTrigger><SelectContent>{state.courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent></Select></div>
            <div className="sm:col-span-2"><Label htmlFor="ad">Deadline</Label><Input id="ad" type="datetime-local" className="mt-1.5" value={due} onChange={(e) => setDue(e.target.value)} /><FieldError message={errors.due} /></div>
            <div><Label htmlFor="ap">Points</Label><Input id="ap" type="number" min={1} className="mt-1.5 tabular" value={points} onChange={(e) => setPoints(e.target.value)} /><FieldError message={errors.points} /></div>
          </div>
          <div><Label htmlFor="ai">Instructions</Label><Textarea id="ai" rows={6} className="mt-1.5" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="What should students do, how will it be marked, and how should they submit?" /><FieldError message={errors.instructions} /></div>
          <div>
            <Label>Materials</Label>
            <ul className="mt-2 space-y-1.5">{materials.map((m) => <li key={m.id} className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm"><Link2 className="h-4 w-4 text-muted-foreground" /><span className="min-w-0 flex-1 truncate">{m.title}</span><Button variant="ghost" size="icon-sm" aria-label={`Remove ${m.title}`} onClick={() => setMaterials(materials.filter((x) => x.id !== m.id))}><X /></Button></li>)}</ul>
            <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <Input value={mt} onChange={(e) => setMt(e.target.value)} placeholder="Material title" aria-label="Material title" />
              <Input value={mu} onChange={(e) => setMu(e.target.value)} placeholder="https://link (optional)" aria-label="Material link" />
              <Button type="button" variant="outline" onClick={() => { if (!mt.trim()) return toast.error("Give the material a title."); setMaterials([...materials, { id: uid("r"), title: mt.trim(), url: mu.trim() || "#" }]); setMt(""); setMu(""); }}><Plus /> Attach</Button>
            </div>
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="outline" onClick={() => submit("draft")}>Save draft</Button>
          <Button onClick={() => submit("published")}>{editing?.status === "published" ? "Save changes" : "Publish"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Review({ sub, onDone }: { sub: Submission; onDone: () => void }) {
  const { state, mutate } = useStore();
  const a = state.assignments.find((x) => x.id === sub.assignmentId)!;
  const s = state.students.find((x) => x.id === sub.studentId);
  const [grade, setGrade] = React.useState(sub.grade != null ? String(sub.grade) : "");
  const [feedback, setFeedback] = React.useState(sub.feedback ?? "");
  const [drafting, setDrafting] = React.useState(false); const [aiDraft, setAiDraft] = React.useState(false);
  const [err, setErr] = React.useState("");
  const draft = async () => {
    setDrafting(true);
    try { setFeedback(await ai.generateFeedback({ studentName: s?.name ?? "Student", assignmentTitle: a.title, submission: sub.content, grade: grade ? Number(grade) : undefined, maxPoints: a.maxPoints, tone: "encouraging" })); setAiDraft(true); }
    finally { setDrafting(false); }
  };
  const save = () => {
    const g = Number(grade);
    if (grade === "" || Number.isNaN(g) || g < 0 || g > a.maxPoints) { setErr(`Enter a grade between 0 and ${a.maxPoints}.`); return; }
    mutate((d) => {
      const x = d.submissions.find((y) => y.id === sub.id); if (x) { x.grade = g; x.feedback = feedback.trim(); x.status = "graded"; }
      d.notifications.unshift({ id: uid("n"), audience: "student", kind: "submission", title: "Assignment graded", body: `${a.title}: ${g}/${a.maxPoints}`, at: new Date().toISOString(), read: false, href: "/learn/assignments" });
    });
    toast.success(`Grade saved for ${s?.name}`, { description: "The student can now see their grade and feedback." });
    onDone();
  };
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3"><PersonAvatar name={s?.name ?? "?"} /><div><div className="font-medium">{s?.name}</div><div className="text-xs text-muted-foreground">Submitted {formatDate(sub.submittedAt)} at {formatTime(sub.submittedAt)}{new Date(sub.submittedAt) > new Date(a.dueAt) && <span className="ml-1 text-warning">· late</span>}</div></div></div>
      <div className="max-h-64 overflow-y-auto whitespace-pre-line rounded-xl border bg-surface/60 p-4 text-sm leading-relaxed">{sub.content}</div>
      <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
        <div><Label htmlFor="g">Grade</Label><div className="mt-1.5 flex items-center gap-1.5"><Input id="g" type="number" min={0} max={a.maxPoints} className="tabular" value={grade} onChange={(e) => { setGrade(e.target.value); setErr(""); }} /><span className="text-sm text-muted-foreground">/{a.maxPoints}</span></div></div>
        <div className="flex flex-wrap items-end gap-1.5">{[100, 85, 70, 50].map((p) => <Button key={p} type="button" size="sm" variant="outline" onClick={() => setGrade(String(Math.round((a.maxPoints * p) / 100)))}>{p}%</Button>)}</div>
      </div>
      <FieldError message={err} />
      <div>
        <div className="flex items-center justify-between"><Label htmlFor="fb">Feedback</Label><Button type="button" size="sm" variant="ghost" onClick={draft} disabled={drafting}>{drafting ? <Loader2 className="animate-spin" /> : <Sparkles />} Draft with AI</Button></div>
        {aiDraft && <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground"><SimulatedAiBadge /> Review and edit before saving.</div>}
        <Textarea id="fb" rows={7} className="mt-1.5" value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="What went well, and what should they work on next?" />
      </div>
      <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onDone}>Cancel</Button><Button onClick={save}><CheckCircle2 /> {sub.status === "graded" ? "Update grade" : "Save grade & feedback"}</Button></div>
    </div>
  );
}

function AssignmentsInner() {
  const { state, mutate } = useStore();
  const params = useSearchParams(); const router = useRouter();
  const [q, setQ] = React.useState(""); const [tab, setTab] = React.useState<"all" | "published" | "draft" | "needs">("all");
  const [formOpen, setFormOpen] = React.useState(false); const [editing, setEditing] = React.useState<Assignment | null>(null);
  const [openId, setOpenId] = React.useState<string | null>(null); const [reviewId, setReviewId] = React.useState<string | null>(null);
  React.useEffect(() => { const id = params.get("id"); if (id) setOpenId(id); if (params.get("new")) { setEditing(null); setFormOpen(true); } if (id || params.get("new")) router.replace("/studio/assignments"); }, [params, router]);

  const subsFor = (id: string) => state.submissions.filter((s) => s.assignmentId === id);
  const enrolledFor = (a: Assignment) => state.enrolments.filter((e) => e.courseId === a.courseId).length;
  const list = state.assignments.filter((a) => (tab === "all" || (tab === "needs" ? subsFor(a.id).some((s) => s.status === "submitted") : a.status === tab)) && a.title.toLowerCase().includes(q.toLowerCase()));
  const cur = state.assignments.find((a) => a.id === openId) ?? null;
  const reviewing = state.submissions.find((s) => s.id === reviewId) ?? null;
  const toGrade = state.submissions.filter((s) => s.status === "submitted").length;
  const graded = state.submissions.filter((s) => s.status === "graded");
  const avg = graded.length ? Math.round(graded.reduce((n, s) => n + ((s.grade ?? 0) / (state.assignments.find((a) => a.id === s.assignmentId)?.maxPoints ?? 100)) * 100, 0) / graded.length) : 0;

  return (
    <div>
      <PageHeader eyebrow="Teach" title="Assignments" description="Set work, collect submissions and give feedback that helps students improve." actions={<Button onClick={() => { setEditing(null); setFormOpen(true); }}><Plus /> New assignment</Button>} />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Assignments" value={state.assignments.length} icon={ClipboardList} />
        <StatCard label="Awaiting review" value={toGrade} icon={Inbox} />
        <StatCard label="Graded" value={graded.length} icon={CheckCircle2} />
        <StatCard label="Average grade" value={`${avg}%`} icon={FileText} />
      </div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-1 overflow-x-auto rounded-lg border bg-surface p-1 scrollbar-none">
          {([["all", "All"], ["needs", "Needs review"], ["published", "Published"], ["draft", "Drafts"]] as const).map(([v, l]) => <button key={v} onClick={() => setTab(v)} aria-pressed={tab === v} className={cn("h-8 whitespace-nowrap rounded-md px-3 text-sm", tab === v && "bg-card shadow-xs")}>{l}</button>)}
        </div>
        <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search assignments" className="pl-9" aria-label="Search assignments" /></div>
      </div>
      {list.length === 0 ? <EmptyState icon={ClipboardList} title="No assignments here" description="Create an assignment or change the filter." /> : (
        <div className="space-y-3">
          {list.map((a) => {
            const subs = subsFor(a.id); const pending = subs.filter((s) => s.status === "submitted").length; const total = enrolledFor(a);
            const overdue = new Date(a.dueAt).getTime() < Date.now();
            return (
              <Card key={a.id} className="flex flex-col gap-4 p-4 transition-shadow hover:shadow-soft sm:flex-row sm:items-center">
                <button className="min-w-0 flex-1 text-left" onClick={() => setOpenId(a.id)}>
                  <div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{a.title}</span><StatusBadge status={a.status} />{pending > 0 && <span className="rounded-full bg-lumen-soft px-2 py-0.5 text-[0.7rem] font-medium text-lumen-foreground">{pending} to review</span>}</div>
                  <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted-foreground"><span>{state.courses.find((c) => c.id === a.courseId)?.title}</span><span className={cn("flex items-center gap-1", overdue && "text-muted-foreground/70")}><CalendarClock className="h-3.5 w-3.5" />{overdue ? "Closed" : "Due"} {formatDate(a.dueAt)}</span><span>{a.maxPoints} pts</span></div>
                </button>
                <div className="flex items-center gap-3 sm:w-56"><ProgressBar value={total ? (subs.length / total) * 100 : 0} /><span className="whitespace-nowrap text-xs tabular text-muted-foreground">{subs.length}/{total} in</span></div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" className="self-end sm:self-auto" aria-label={`Actions for ${a.title}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => setOpenId(a.id)}><Inbox /> Submissions</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => { setEditing(a); setFormOpen(true); }}><Pencil /> Edit</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => { mutate((d) => { const x = d.assignments.find((y) => y.id === a.id); if (x) x.status = x.status === "published" ? "draft" : "published"; }); toast.success(a.status === "published" ? "Moved to drafts" : "Published"); }}>{a.status === "published" ? "Unpublish" : "Publish"}</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => { mutate((d) => { d.assignments = d.assignments.filter((x) => x.id !== a.id); d.submissions = d.submissions.filter((x) => x.assignmentId !== a.id); }); toast.success("Assignment deleted"); }}><Trash2 /> Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </Card>
            );
          })}
        </div>
      )}

      <Sheet open={!!cur} onOpenChange={(o) => { if (!o) { setOpenId(null); setReviewId(null); } }}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          {cur && (
            <>
              <SheetHeader className="text-left"><SheetTitle>{reviewing ? "Review submission" : cur.title}</SheetTitle><SheetDescription>{reviewing ? cur.title : `${state.courses.find((c) => c.id === cur.courseId)?.title} · due ${formatDate(cur.dueAt)}`}</SheetDescription></SheetHeader>
              <div className="mt-5">
                {reviewing ? <Review key={reviewing.id} sub={reviewing} onDone={() => setReviewId(null)} /> : (
                  <>
                    <div className="whitespace-pre-line rounded-xl bg-surface p-4 text-sm leading-relaxed">{cur.instructions}</div>
                    {cur.materials.length > 0 && <ul className="mt-3 space-y-1.5">{cur.materials.map((m) => <li key={m.id} className="flex items-center gap-2 text-sm"><Link2 className="h-4 w-4 text-muted-foreground" /> {m.title}</li>)}</ul>}
                    <h3 className="mb-2 mt-6 text-sm font-semibold">Submissions ({subsFor(cur.id).length})</h3>
                    <ul className="space-y-2">
                      {subsFor(cur.id).map((s) => { const st = state.students.find((x) => x.id === s.studentId); return (
                        <li key={s.id}><button onClick={() => setReviewId(s.id)} className="flex w-full items-center gap-3 rounded-xl border p-3 text-left hover:bg-muted/40">
                          <PersonAvatar name={st?.name ?? "?"} size="sm" /><div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{st?.name}</div><div className="text-xs text-muted-foreground">{relativeTime(s.submittedAt)}</div></div>
                          {s.status === "graded" ? <span className="text-sm font-semibold tabular">{s.grade}/{cur.maxPoints}</span> : <span className="rounded-full bg-lumen-soft px-2 py-0.5 text-[0.7rem] font-medium text-lumen-foreground">Review</span>}
                        </button></li>); })}
                      {!subsFor(cur.id).length && <li className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No submissions yet.</li>}
                    </ul>
                    {(() => { const submitted = new Set(subsFor(cur.id).map((s) => s.studentId)); const missing = state.enrolments.filter((e) => e.courseId === cur.courseId && !submitted.has(e.studentId)); return missing.length > 0 && (
                      <div className="mt-4"><h3 className="mb-2 text-sm font-semibold text-muted-foreground">Not yet submitted ({missing.length})</h3><div className="flex flex-wrap gap-1.5">{missing.map((e) => <span key={e.id} className="rounded-full bg-muted px-2.5 py-1 text-xs">{state.students.find((s) => s.id === e.studentId)?.name}</span>)}</div>
                        <Button size="sm" variant="outline" className="mt-3" onClick={() => toast.success(`Reminder queued for ${missing.length} students`, { description: "Simulated — no messages were sent." })}>Send reminder</Button></div>); })()}
                  </>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
      <AssignmentDialog open={formOpen} onOpenChange={setFormOpen} editing={editing} />
    </div>
  );
}

export default function AssignmentsPage() { return <React.Suspense><AssignmentsInner /></React.Suspense>; }
