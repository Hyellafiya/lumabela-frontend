"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, ClipboardList, Clock, Link2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, FieldError, PageHeader } from "@/components/shared/ui-bits";
import { useStudent } from "@/lib/student";
import { cn, daysUntil, formatDate, formatTime, uid } from "@/lib/utils";
import type { Assignment } from "@/types";

function statusOf(a: Assignment, sub: ReturnType<ReturnType<typeof useStudent>["submissionFor"]>) {
  if (sub?.status === "graded") return { key: "graded", label: "Graded", cls: "bg-success-soft text-success" };
  if (sub) return { key: "submitted", label: "Submitted", cls: "bg-info-soft text-info" };
  if (daysUntil(a.dueAt) < 0) return { key: "overdue", label: "Overdue", cls: "bg-destructive/10 text-destructive" };
  return { key: "todo", label: "To do", cls: "bg-warning-soft text-warning" };
}

function Inner() {
  const { state, mutate, sid, student, assignments, submissionFor } = useStudent();
  const params = useSearchParams(); const router = useRouter();
  const [tab, setTab] = React.useState("all");
  const openId = params?.get("id");
  const open = assignments.find((a) => a.id === openId) ?? null;
  const [text, setText] = React.useState(""); const [err, setErr] = React.useState("");
  React.useEffect(() => { setText(open ? submissionFor(open.id)?.content ?? "" : ""); setErr(""); }, [openId]); // eslint-disable-line react-hooks/exhaustive-deps

  const rows = assignments.map((a) => ({ a, sub: submissionFor(a.id), st: statusOf(a, submissionFor(a.id)) })).sort((x, y) => x.a.dueAt.localeCompare(y.a.dueAt));
  const list = rows.filter((r) => tab === "all" || (tab === "todo" ? ["todo", "overdue"].includes(r.st.key) : tab === r.st.key));
  const close = () => router.replace("/learn/assignments", { scroll: false });

  const submit = () => {
    if (!open) return;
    if (text.trim().length < 20) { setErr("Write at least 20 characters so your teacher has something to review."); return; }
    const existing = submissionFor(open.id);
    mutate((d) => {
      if (existing) { const s = d.submissions.find((x) => x.id === existing.id)!; s.content = text.trim(); s.submittedAt = new Date().toISOString(); }
      else d.submissions.push({ id: uid("sub"), assignmentId: open.id, studentId: sid, content: text.trim(), submittedAt: new Date().toISOString(), status: "submitted" });
      d.notifications.unshift({ id: uid("n"), title: existing ? "Submission updated" : "New submission", body: `${student?.name} ${existing ? "updated" : "submitted"} “${open.title}”`, at: new Date().toISOString(), read: false, kind: "submission", href: `/studio/assignments?id=${open.id}`, audience: "educator" });
      d.activities.unshift({ id: uid("act"), text: `${student?.name} submitted ${open.title}`, at: new Date().toISOString(), kind: "submission" });
    });
    toast.success(existing ? "Submission updated" : "Assignment submitted", { description: "Your teacher has been notified." });
    close();
  };

  const sub = open ? submissionFor(open.id) : undefined;
  return (
    <div className="space-y-6">
      <PageHeader title="Assignments" description="Submit your work and read feedback from your teachers." />
      <Tabs value={tab} onValueChange={setTab}><TabsList className="max-w-full overflow-x-auto scrollbar-none"><TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="todo">To do</TabsTrigger><TabsTrigger value="submitted">Submitted</TabsTrigger><TabsTrigger value="graded">Graded</TabsTrigger></TabsList></Tabs>
      {list.length === 0 ? <EmptyState icon={ClipboardList} title="No assignments here" description="New assignments from your courses will show up in this list." /> : (
        <ul className="space-y-2.5">
          {list.map(({ a, sub, st }) => { const d = daysUntil(a.dueAt); return (
            <li key={a.id}>
              <button onClick={() => router.replace(`/learn/assignments?id=${a.id}`, { scroll: false })} className="flex w-full flex-col gap-3 rounded-xl border bg-card p-4 text-left transition-shadow hover:shadow-soft sm:flex-row sm:items-center">
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{a.title}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{state.courses.find((c) => c.id === a.courseId)?.title} · {a.maxPoints} points</span>
                </span>
                <span className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1 text-muted-foreground"><Clock className="h-3.5 w-3.5" />{sub ? `Sent ${formatDate(sub.submittedAt)}` : d < 0 ? `Was due ${formatDate(a.dueAt)}` : d === 0 ? "Due today" : `Due in ${d} days`}</span>
                  {sub?.status === "graded" && <span className="font-semibold tabular">{sub.grade}/{a.maxPoints}</span>}
                  <span className={cn("rounded-full px-2 py-0.5 font-medium", st.cls)}>{st.label}</span>
                </span>
              </button>
            </li>); })}
        </ul>
      )}

      <Dialog open={!!open} onOpenChange={(o) => !o && close()}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
          {open && (<>
            <DialogHeader>
              <DialogTitle>{open.title}</DialogTitle>
              <DialogDescription>{state.courses.find((c) => c.id === open.courseId)?.title} · Due {formatDate(open.dueAt)}, {formatTime(open.dueAt)} · {open.maxPoints} points</DialogDescription>
            </DialogHeader>
            <div className="whitespace-pre-line rounded-lg bg-surface p-3 text-sm leading-relaxed">{open.instructions}</div>
            {open.materials.length > 0 && <ul className="space-y-1">{open.materials.map((m) => <li key={m.id}><a href={m.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-primary hover:underline"><Link2 className="h-4 w-4" />{m.title}</a></li>)}</ul>}
            {sub?.status === "graded" ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-success/30 bg-success-soft/50 p-4">
                  <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-sm font-semibold text-success"><CheckCircle2 className="h-4 w-4" /> Graded</span><span className="text-lg font-semibold tabular">{sub.grade}/{open.maxPoints}</span></div>
                  <p className="mt-2 whitespace-pre-line text-sm">{sub.feedback || "No written feedback."}</p>
                </div>
                <details className="rounded-lg border p-3 text-sm"><summary className="cursor-pointer font-medium">Your submission</summary><p className="mt-2 whitespace-pre-line text-muted-foreground">{sub.content}</p></details>
              </div>
            ) : (
              <div>
                <Label htmlFor="ans">{sub ? "Your submission (you can update it until it's graded)" : "Your answer"}</Label>
                <Textarea id="ans" rows={8} className="mt-1.5" value={text} onChange={(e) => { setText(e.target.value); setErr(""); }} placeholder="Type your answer or paste a link to your work…" aria-invalid={!!err} />
                <div className="mt-1 flex justify-between"><FieldError message={err} /><span className="ml-auto text-xs text-muted-foreground tabular">{text.trim().length} characters</span></div>
              </div>
            )}
            <DialogFooter>
              <Button variant="ghost" onClick={close}>Close</Button>
              {sub?.status !== "graded" && <Button onClick={submit}><Send /> {sub ? "Update submission" : "Submit assignment"}</Button>}
            </DialogFooter>
          </>)}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function StudentAssignments() { return <React.Suspense><Inner /></React.Suspense>; }
