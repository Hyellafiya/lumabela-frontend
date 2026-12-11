"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowDown, ArrowUp, BarChart3, CheckCircle2, Copy, Eye, HelpCircle, MoreHorizontal, Pencil, Plus, Rocket, Save, Search, Sparkles, Timer, Trash2, Trophy, X } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EmptyState, FieldError, PageHeader, ProgressBar, StatCard, StatusBadge } from "@/components/shared/ui-bits";
import { PersonAvatar } from "@/components/shared/avatar";
import { QuizPlayer } from "@/components/quizzes/quiz-player";
import { useStore } from "@/lib/store";
import { cn, formatDate, uid } from "@/lib/utils";
import type { Quiz, QuizQuestion } from "@/types";

const blankQ = (): QuizQuestion => ({ id: uid("qq"), prompt: "", options: ["", "", "", ""], correctIndex: 0, explanation: "" });

function QuizEditor({ quiz, onClose }: { quiz: Quiz; onClose: () => void }) {
  const { state, mutate } = useStore();
  const [d, setD] = React.useState<Quiz>(structuredClone(quiz));
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const isNew = !state.quizzes.some((q) => q.id === quiz.id);
  const setQ = (id: string, fn: (q: QuizQuestion) => QuizQuestion) => setD((x) => ({ ...x, questions: x.questions.map((q) => (q.id === id ? fn(q) : q)) }));
  const moveQ = (i: number, dir: -1 | 1) => setD((x) => { const qs = [...x.questions]; const j = i + dir; if (j < 0 || j >= qs.length) return x; [qs[i], qs[j]] = [qs[j], qs[i]]; return { ...x, questions: qs }; });

  const save = (status: Quiz["status"]) => {
    const e: Record<string, string> = {};
    if (d.title.trim().length < 3) e.title = "Give the quiz a title.";
    if (!(d.durationMin > 0)) e.duration = "Duration must be at least 1 minute.";
    if (status === "published") {
      if (!d.questions.length) e.questions = "Add at least one question before publishing.";
      d.questions.forEach((q, i) => {
        if (!q.prompt.trim()) e[q.id] = `Question ${i + 1} needs a prompt.`;
        else if (q.options.filter((o) => o.trim()).length < 2) e[q.id] = `Question ${i + 1} needs at least two answer options.`;
        else if (!q.options[q.correctIndex]?.trim()) e[q.id] = `Question ${i + 1}: the correct answer can't be empty.`;
      });
    }
    setErrors(e);
    if (Object.keys(e).length) { toast.error("Please fix the highlighted issues", { description: Object.values(e)[0] }); return; }
    const clean = { ...d, status, questions: d.questions.map((q) => { const opts = q.options.map((o) => o.trim()); return { ...q, options: opts }; }) };
    mutate((s) => { const i = s.quizzes.findIndex((q) => q.id === d.id); if (i >= 0) s.quizzes[i] = clean; else s.quizzes.unshift(clean); });
    toast.success(status === "published" ? "Quiz published" : "Quiz saved as draft");
    onClose();
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Label htmlFor="qt">Quiz title</Label><Input id="qt" className="mt-1.5" value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} /><FieldError message={errors.title} /></div>
        <div className="sm:col-span-2"><Label htmlFor="qd">Description</Label><Input id="qd" className="mt-1.5" value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} /></div>
        <div className="sm:col-span-2"><Label>Course</Label><Select value={d.courseId} onValueChange={(v) => setD({ ...d, courseId: v })}><SelectTrigger className="mt-1.5" aria-label="Course"><SelectValue /></SelectTrigger><SelectContent>{state.courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent></Select></div>
        <div><Label htmlFor="qdur">Duration (minutes)</Label><Input id="qdur" type="number" min={1} className="mt-1.5 tabular" value={d.durationMin} onChange={(e) => setD({ ...d, durationMin: Number(e.target.value) })} /><FieldError message={errors.duration} /></div>
        <div><Label htmlFor="qpass">Pass mark (%)</Label><Input id="qpass" type="number" min={0} max={100} className="mt-1.5 tabular" value={d.passMark} onChange={(e) => setD({ ...d, passMark: Math.min(100, Math.max(0, Number(e.target.value))) })} /></div>
      </div>
      <div className="flex items-center justify-between"><h3 className="font-semibold">Questions ({d.questions.length})</h3><Link href="/studio/ai-studio?tool=quiz" className="flex items-center gap-1 text-xs text-primary hover:underline"><Sparkles className="h-3.5 w-3.5" /> Generate with AI Studio</Link></div>
      {errors.questions && <p role="alert" className="text-sm text-destructive">{errors.questions}</p>}
      <ol className="space-y-4">
        {d.questions.map((q, i) => (
          <li key={q.id} className={cn("rounded-xl border p-4", errors[q.id] && "border-destructive")}>
            <div className="mb-2 flex items-center gap-1"><span className="mr-auto text-xs font-semibold text-muted-foreground">Question {i + 1}</span>
              <Button variant="ghost" size="icon-sm" aria-label="Move up" disabled={i === 0} onClick={() => moveQ(i, -1)}><ArrowUp /></Button>
              <Button variant="ghost" size="icon-sm" aria-label="Move down" disabled={i === d.questions.length - 1} onClick={() => moveQ(i, 1)}><ArrowDown /></Button>
              <Button variant="ghost" size="icon-sm" aria-label="Duplicate question" onClick={() => setD((x) => { const qs = [...x.questions]; qs.splice(i + 1, 0, { ...structuredClone(q), id: uid("qq") }); return { ...x, questions: qs }; })}><Copy /></Button>
              <Button variant="ghost" size="icon-sm" aria-label="Delete question" onClick={() => setD((x) => ({ ...x, questions: x.questions.filter((y) => y.id !== q.id) }))}><Trash2 /></Button>
            </div>
            <Textarea rows={2} value={q.prompt} onChange={(e) => setQ(q.id, (x) => ({ ...x, prompt: e.target.value }))} placeholder="Write the question" aria-label={`Question ${i + 1} prompt`} />
            <div className="mt-3 space-y-2" role="radiogroup" aria-label="Correct answer">
              {q.options.map((o, k) => (
                <div key={k} className="flex items-center gap-2">
                  <button type="button" role="radio" aria-checked={q.correctIndex === k} aria-label={`Mark option ${String.fromCharCode(65 + k)} correct`} onClick={() => setQ(q.id, (x) => ({ ...x, correctIndex: k }))} className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full border text-xs font-semibold", q.correctIndex === k ? "border-success bg-success text-white" : "hover:bg-muted")}>{q.correctIndex === k ? <CheckCircle2 className="h-4 w-4" /> : String.fromCharCode(65 + k)}</button>
                  <Input value={o} onChange={(e) => setQ(q.id, (x) => ({ ...x, options: x.options.map((y, j) => (j === k ? e.target.value : y)) }))} placeholder={`Option ${String.fromCharCode(65 + k)}`} aria-label={`Option ${String.fromCharCode(65 + k)}`} />
                  {q.options.length > 2 && <Button variant="ghost" size="icon-sm" aria-label="Remove option" onClick={() => setQ(q.id, (x) => ({ ...x, options: x.options.filter((_, j) => j !== k), correctIndex: x.correctIndex === k ? 0 : x.correctIndex > k ? x.correctIndex - 1 : x.correctIndex }))}><X /></Button>}
                </div>
              ))}
              {q.options.length < 6 && <Button variant="ghost" size="sm" onClick={() => setQ(q.id, (x) => ({ ...x, options: [...x.options, ""] }))}><Plus /> Add option</Button>}
            </div>
            <Input className="mt-3" value={q.explanation} onChange={(e) => setQ(q.id, (x) => ({ ...x, explanation: e.target.value }))} placeholder="Explanation shown after submission (optional)" aria-label="Explanation" />
            <FieldError message={errors[q.id]} />
          </li>
        ))}
      </ol>
      <Button variant="outline" className="w-full border-dashed" onClick={() => setD((x) => ({ ...x, questions: [...x.questions, blankQ()] }))}><Plus /> Add question</Button>
      <div className="sticky bottom-0 -mx-6 flex justify-end gap-2 border-t bg-background/95 px-6 py-3 backdrop-blur">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="outline" onClick={() => save("draft")}><Save /> {isNew ? "Save draft" : "Save as draft"}</Button>
        <Button onClick={() => save("published")}><Rocket /> Publish</Button>
      </div>
    </div>
  );
}

function QuizzesInner() {
  const { state, mutate } = useStore();
  const params = useSearchParams(); const router = useRouter();
  const [q, setQ] = React.useState("");
  const [editing, setEditing] = React.useState<Quiz | null>(null);
  const [previewing, setPreviewing] = React.useState<Quiz | null>(null);
  const [resultsId, setResultsId] = React.useState<string | null>(null);
  const newQuiz = React.useCallback((): Quiz => ({ id: uid("q"), title: "", courseId: state.courses[0]?.id ?? "", description: "", durationMin: 10, passMark: 60, status: "draft", questions: [blankQ()], createdAt: new Date().toISOString() }), [state.courses]);
  React.useEffect(() => { if (params.get("new")) { setEditing(newQuiz()); router.replace("/studio/quizzes"); } }, [params, router, newQuiz]);

  const list = state.quizzes.filter((x) => x.title.toLowerCase().includes(q.toLowerCase()));
  const attemptsFor = (id: string) => state.attempts.filter((a) => a.quizId === id);
  const avg = state.attempts.length ? Math.round(state.attempts.reduce((n, a) => n + a.score, 0) / state.attempts.length) : 0;
  const passRate = state.attempts.length ? Math.round((state.attempts.filter((a) => a.score >= (state.quizzes.find((z) => z.id === a.quizId)?.passMark ?? 60)).length / state.attempts.length) * 100) : 0;
  const res = state.quizzes.find((x) => x.id === resultsId) ?? null;

  return (
    <div>
      <PageHeader eyebrow="Teach" title="Quizzes" description="Build multiple-choice quizzes, preview them as a student and track results." actions={<><Button variant="outline" asChild><Link href="/studio/ai-studio?tool=quiz"><Sparkles /> Generate with AI</Link></Button><Button onClick={() => setEditing(newQuiz())}><Plus /> New quiz</Button></>} />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Quizzes" value={state.quizzes.length} icon={HelpCircle} />
        <StatCard label="Attempts" value={state.attempts.length} icon={BarChart3} />
        <StatCard label="Average score" value={`${avg}%`} icon={Trophy} />
        <StatCard label="Pass rate" value={`${passRate}%`} icon={CheckCircle2} />
      </div>
      <div className="relative mb-4"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search quizzes" className="pl-9" aria-label="Search quizzes" /></div>
      {list.length === 0 ? <EmptyState icon={HelpCircle} title="No quizzes yet" description="Create a quiz from scratch or generate a draft in AI Studio." action={<Button onClick={() => setEditing(newQuiz())}><Plus /> New quiz</Button>} /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((x) => {
            const at = attemptsFor(x.id); const a = at.length ? Math.round(at.reduce((n, y) => n + y.score, 0) / at.length) : null;
            return (
              <Card key={x.id} className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><div className="flex items-center gap-2"><StatusBadge status={x.status} /></div><button onClick={() => setEditing(x)} className="mt-2 block text-left font-semibold hover:underline">{x.title}</button><div className="mt-0.5 truncate text-xs text-muted-foreground">{state.courses.find((c) => c.id === x.courseId)?.title}</div></div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label={`Actions for ${x.title}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => setEditing(x)}><Pencil /> Edit</DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => setPreviewing(x)}><Eye /> Preview</DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => setResultsId(x.id)}><BarChart3 /> Results</DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => { mutate((d) => { d.quizzes.unshift({ ...structuredClone(x), id: uid("q"), title: `${x.title} (copy)`, status: "draft" }); }); toast.success("Quiz duplicated"); }}><Copy /> Duplicate</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => { mutate((d) => { d.quizzes = d.quizzes.filter((y) => y.id !== x.id); d.attempts = d.attempts.filter((y) => y.quizId !== x.id); }); toast.success("Quiz deleted"); }}><Trash2 /> Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-surface py-2"><div className="text-base font-semibold tabular">{x.questions.length}</div>questions</div>
                  <div className="rounded-lg bg-surface py-2"><div className="flex items-center justify-center gap-1 text-base font-semibold tabular"><Timer className="h-3.5 w-3.5" />{x.durationMin}</div>minutes</div>
                  <div className="rounded-lg bg-surface py-2"><div className="text-base font-semibold tabular">{a != null ? `${a}%` : "—"}</div>{at.length} attempts</div>
                </div>
                <div className="mt-4 flex gap-2"><Button size="sm" variant="outline" onClick={() => setPreviewing(x)}><Eye /> Preview</Button><Button size="sm" variant="ghost" onClick={() => setResultsId(x.id)}><BarChart3 /> Results</Button></div>
              </Card>
            );
          })}
        </div>
      )}

      <Sheet open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <SheetContent className="w-full overflow-y-auto pb-0 sm:max-w-2xl">
          <SheetHeader className="text-left"><SheetTitle>{editing && state.quizzes.some((z) => z.id === editing.id) ? "Edit quiz" : "New quiz"}</SheetTitle><SheetDescription>Click a letter to mark the correct answer.</SheetDescription></SheetHeader>
          <div className="mt-5">{editing && <QuizEditor key={editing.id} quiz={editing} onClose={() => setEditing(null)} />}</div>
        </SheetContent>
      </Sheet>

      <Dialog open={!!previewing} onOpenChange={(o) => !o && setPreviewing(null)}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
          <DialogHeader><DialogTitle>{previewing?.title}</DialogTitle><DialogDescription>Student preview — answers aren&apos;t recorded.</DialogDescription></DialogHeader>
          {previewing && <QuizPlayer key={previewing.id} quiz={previewing} preview onExit={() => setPreviewing(null)} />}
        </DialogContent>
      </Dialog>

      <Sheet open={!!res} onOpenChange={(o) => !o && setResultsId(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          {res && (() => {
            const at = attemptsFor(res.id).sort((a, b) => b.score - a.score);
            return (
              <>
                <SheetHeader className="text-left"><SheetTitle>Results · {res.title}</SheetTitle><SheetDescription>{at.length} attempts · sample results included</SheetDescription></SheetHeader>
                <h3 className="mb-2 mt-6 text-sm font-semibold">Question performance</h3>
                <div className="space-y-2">
                  {res.questions.map((qq, k) => { const rate = at.length ? Math.round((at.filter((a) => a.answers[k] === qq.correctIndex).length / at.length) * 100) : 0; return (
                    <div key={qq.id} className="rounded-xl border p-3"><div className="flex justify-between gap-3 text-sm"><span className="line-clamp-1">{k + 1}. {qq.prompt}</span><span className="shrink-0 tabular text-muted-foreground">{rate}%</span></div><ProgressBar value={rate} className="mt-2" tone={rate < 50 ? "lumen" : "primary"} /></div>); })}
                </div>
                <h3 className="mb-2 mt-6 text-sm font-semibold">Students</h3>
                <ul className="space-y-1.5">
                  {at.map((a) => { const s = state.students.find((x) => x.id === a.studentId); return (
                    <li key={a.id} className="flex items-center gap-3 rounded-xl border px-3 py-2"><PersonAvatar name={s?.name ?? "?"} size="sm" /><span className="min-w-0 flex-1 truncate text-sm">{s?.name}</span><span className="text-xs text-muted-foreground">{formatDate(a.completedAt)}</span><span className={cn("w-12 text-right text-sm font-semibold tabular", a.score >= res.passMark ? "text-success" : "text-warning")}>{a.score}%</span></li>); })}
                  {!at.length && <li className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No attempts yet.</li>}
                </ul>
              </>
            );
          })()}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export default function QuizzesPage() { return <React.Suspense><QuizzesInner /></React.Suspense>; }
