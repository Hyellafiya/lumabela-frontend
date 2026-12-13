"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BookMarked, Bot, Check, CheckCircle2, ClipboardCheck, Copy, FileText, GraduationCap, HelpCircle, MessageSquareText, Plus, RefreshCw, Save, Send, ShieldCheck, Sparkles, Trash2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { FieldError, PageHeader, ProgressBar, SimulatedAiBadge } from "@/components/shared/ui-bits";
import { Generating } from "@/components/ai-studio/generating";
import { useStore } from "@/lib/store";
import { ai, type ChatMessage } from "@/lib/ai";
import { cn, relativeTime, uid } from "@/lib/utils";
import { courseLevels } from "@/data/constants";
import type { AiTool, QuizQuestion } from "@/types";

const tools: { id: AiTool; name: string; desc: string; icon: typeof Sparkles }[] = [
  { id: "quiz", name: "Quiz Generator", desc: "Multiple-choice questions from a topic", icon: HelpCircle },
  { id: "notes", name: "Notes Generator", desc: "Study notes and revision sheets", icon: FileText },
  { id: "lesson", name: "Lesson Assistant", desc: "Structured lesson plans", icon: GraduationCap },
  { id: "course", name: "Course Assistant", desc: "Chat about course design", icon: MessageSquareText },
  { id: "feedback", name: "Feedback Assistant", desc: "Draft feedback on student work", icon: ClipboardCheck },
];

function useCredits() {
  const { state, mutate } = useStore();
  const { monthlyCredits, used } = state.settings.ai;
  const spend = (n = 1) => {
    if (used + n > monthlyCredits) { toast.error("Monthly AI credits used up", { description: "Adjust the limit in Settings → AI usage (prototype)." }); return false; }
    mutate((d) => { d.settings.ai.used += n; });
    return true;
  };
  return { monthlyCredits, used, spend };
}

function OutputActions({ text, onRegenerate, onSave, busy, extra }: { text: string; onRegenerate: () => void; onSave: () => void; busy: boolean; extra?: React.ReactNode }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <div className="flex flex-wrap items-center gap-2 border-t bg-surface/50 px-4 py-3">
      <Button size="sm" variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); toast.success("Copied to clipboard"); } catch { toast.error("Copy isn't available in this browser"); } }}>{copied ? <Check /> : <Copy />} Copy</Button>
      <Button size="sm" variant="outline" onClick={onRegenerate} disabled={busy}><RefreshCw /> Regenerate</Button>
      <Button size="sm" variant="outline" onClick={onSave}><Save /> Save draft</Button>
      {extra}
    </div>
  );
}

function useGenerator<T>() {
  const [busy, setBusy] = React.useState(false);
  const ctrl = React.useRef<AbortController | null>(null);
  const run = async (fn: (s: AbortSignal) => Promise<T>, onDone: (r: T) => void) => {
    ctrl.current?.abort(); const c = new AbortController(); ctrl.current = c; setBusy(true);
    try { onDone(await fn(c.signal)); } catch (e) { if ((e as Error).name !== "AbortError") toast.error("Generation failed. Please try again."); } finally { if (ctrl.current === c) setBusy(false); }
  };
  const cancel = () => { ctrl.current?.abort(); setBusy(false); toast("Generation stopped"); };
  React.useEffect(() => () => ctrl.current?.abort(), []);
  return { busy, run, cancel };
}

function OutputShell({ children, empty, busy, onCancel, label }: { children: React.ReactNode; empty: boolean; busy: boolean; onCancel: () => void; label: string }) {
  return (
    <Card className="flex min-h-[420px] flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b px-4 py-2.5"><span className="text-sm font-medium">Output</span><SimulatedAiBadge /></div>
      {busy ? <Generating label={label} onCancel={onCancel} /> : empty ? (
        <div className="grid flex-1 place-items-center p-8 text-center"><div><span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-lumen-soft text-lumen-foreground"><Wand2 className="h-5 w-5" /></span><p className="mt-3 text-sm font-medium">Your draft will appear here</p><p className="mt-1 max-w-xs text-xs text-muted-foreground">Outputs are simulated examples. Everything is editable, and nothing reaches students until you approve it.</p></div></div>
      ) : children}
    </Card>
  );
}

function TextTool({ tool }: { tool: "notes" | "lesson" }) {
  const { mutate } = useStore(); const credits = useCredits(); const g = useGenerator<string>();
  const [topic, setTopic] = React.useState(""); const [level, setLevel] = React.useState<string>("Beginner");
  const [format, setFormat] = React.useState<"summary" | "detailed" | "revision">("detailed");
  const [duration, setDuration] = React.useState("60"); const [style, setStyle] = React.useState<"lecture" | "workshop" | "flipped">("lecture");
  const [out, setOut] = React.useState(""); const [err, setErr] = React.useState("");
  const generate = () => {
    if (topic.trim().length < 3) { setErr("Describe the topic in a few words."); return; }
    setErr(""); if (!credits.spend()) return;
    g.run((s) => tool === "notes" ? ai.generateNotes({ topic, level, format }, s) : ai.generateLessonPlan({ topic, level, durationMin: Number(duration), style }, s), setOut);
  };
  const save = () => { mutate((d) => { d.aiSaved.unshift({ id: uid("ai"), tool, title: `${tool === "notes" ? "Notes" : "Lesson plan"}: ${topic || "Untitled"}`, content: out, createdAt: new Date().toISOString() }); }); toast.success("Saved to your AI drafts"); };
  return (
    <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
      <Card className="h-fit space-y-4 p-5">
        <div><Label htmlFor="topic">Topic</Label><Textarea id="topic" rows={3} className="mt-1.5" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={tool === "notes" ? "e.g. Photosynthesis and the light-dependent reactions" : "e.g. Introduction to Python loops"} /><FieldError message={err} /></div>
        <div><Label>Learner level</Label><Select value={level} onValueChange={setLevel}><SelectTrigger className="mt-1.5" aria-label="Level"><SelectValue /></SelectTrigger><SelectContent>{courseLevels.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent></Select></div>
        {tool === "notes" ? (
          <div><Label>Format</Label><div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg border bg-surface p-1">{(["summary", "detailed", "revision"] as const).map((f) => <button key={f} onClick={() => setFormat(f)} aria-pressed={format === f} className={cn("h-8 rounded-md text-xs capitalize", format === f && "bg-card shadow-xs")}>{f}</button>)}</div></div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Duration</Label><Select value={duration} onValueChange={setDuration}><SelectTrigger className="mt-1.5" aria-label="Duration"><SelectValue /></SelectTrigger><SelectContent>{["30", "45", "60", "90"].map((x) => <SelectItem key={x} value={x}>{x} min</SelectItem>)}</SelectContent></Select></div>
            <div><Label>Style</Label><Select value={style} onValueChange={(v) => setStyle(v as typeof style)}><SelectTrigger className="mt-1.5" aria-label="Style"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="lecture">Lecture</SelectItem><SelectItem value="workshop">Workshop</SelectItem><SelectItem value="flipped">Flipped</SelectItem></SelectContent></Select></div>
          </div>
        )}
        <Button className="w-full" onClick={generate} disabled={g.busy}><Sparkles /> {out ? "Generate again" : "Generate draft"}</Button>
      </Card>
      <OutputShell empty={!out} busy={g.busy} onCancel={g.cancel} label={tool === "notes" ? "Writing notes" : "Planning lesson"}>
        <Textarea value={out} onChange={(e) => setOut(e.target.value)} className="min-h-[420px] flex-1 resize-y rounded-none border-0 font-mono text-[0.82rem] leading-relaxed shadow-none focus-visible:ring-0" aria-label="Generated output (editable)" />
        <OutputActions text={out} busy={g.busy} onRegenerate={generate} onSave={save} />
      </OutputShell>
    </div>
  );
}

function QuizTool() {
  const { state, mutate } = useStore(); const credits = useCredits(); const g = useGenerator<QuizQuestion[]>(); const router = useRouter();
  const [topic, setTopic] = React.useState(""); const [level, setLevel] = React.useState<string>("Intermediate");
  const [count, setCount] = React.useState("5"); const [difficulty, setDifficulty] = React.useState<"easy" | "medium" | "hard">("medium");
  const [courseId, setCourseId] = React.useState(state.courses[0]?.id ?? ""); const [qs, setQs] = React.useState<QuizQuestion[]>([]); const [err, setErr] = React.useState("");
  const generate = () => { if (topic.trim().length < 3) { setErr("Describe the quiz topic."); return; } setErr(""); if (!credits.spend()) return; g.run((s) => ai.generateQuiz({ topic, level, count: Number(count), difficulty }, s), setQs); };
  const asText = qs.map((q, i) => `${i + 1}. ${q.prompt}\n${q.options.map((o, k) => `   ${String.fromCharCode(65 + k)}. ${o}${k === q.correctIndex ? "  ✓" : ""}`).join("\n")}`).join("\n\n");
  const setQ = (id: string, fn: (q: QuizQuestion) => QuizQuestion) => setQs((x) => x.map((q) => (q.id === id ? fn(q) : q)));
  const toQuiz = () => {
    const id = uid("q");
    mutate((d) => { d.quizzes.unshift({ id, title: `${topic.trim()} quiz`, courseId, description: "Generated with AI Studio (simulated) and reviewed by an educator.", durationMin: Math.max(5, qs.length * 2), passMark: 60, status: "draft", questions: qs, createdAt: new Date().toISOString() }); });
    toast.success("Draft quiz created", { description: "Review it in Quizzes before publishing.", action: { label: "Open", onClick: () => router.push("/studio/quizzes") } });
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
      <Card className="h-fit space-y-4 p-5">
        <div><Label htmlFor="qtopic">Topic</Label><Textarea id="qtopic" rows={3} className="mt-1.5" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Simultaneous linear equations" /><FieldError message={err} /></div>
        <div><Label>Course</Label><Select value={courseId} onValueChange={setCourseId}><SelectTrigger className="mt-1.5" aria-label="Course"><SelectValue /></SelectTrigger><SelectContent>{state.courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent></Select></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Questions</Label><Select value={count} onValueChange={setCount}><SelectTrigger className="mt-1.5" aria-label="Number of questions"><SelectValue /></SelectTrigger><SelectContent>{["3", "5", "8"].map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select></div>
          <div><Label>Level</Label><Select value={level} onValueChange={setLevel}><SelectTrigger className="mt-1.5" aria-label="Level"><SelectValue /></SelectTrigger><SelectContent>{courseLevels.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent></Select></div>
        </div>
        <div><Label>Difficulty</Label><div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg border bg-surface p-1">{(["easy", "medium", "hard"] as const).map((f) => <button key={f} onClick={() => setDifficulty(f)} aria-pressed={difficulty === f} className={cn("h-8 rounded-md text-xs capitalize", difficulty === f && "bg-card shadow-xs")}>{f}</button>)}</div></div>
        <Button className="w-full" onClick={generate} disabled={g.busy}><Sparkles /> {qs.length ? "Generate again" : "Generate questions"}</Button>
      </Card>
      <OutputShell empty={!qs.length} busy={g.busy} onCancel={g.cancel} label="Writing questions">
        <ol className="max-h-[560px] flex-1 space-y-4 overflow-y-auto p-4">
          {qs.map((q, i) => (
            <li key={q.id} className="rounded-xl border p-3">
              <div className="flex items-start gap-2"><span className="mt-2 text-xs font-semibold text-muted-foreground tabular">{i + 1}</span><Textarea rows={2} value={q.prompt} onChange={(e) => setQ(q.id, (x) => ({ ...x, prompt: e.target.value }))} aria-label={`Question ${i + 1}`} /><Button variant="ghost" size="icon-sm" aria-label="Remove question" onClick={() => setQs(qs.filter((x) => x.id !== q.id))}><Trash2 /></Button></div>
              <div className="mt-2 space-y-1.5 pl-5">
                {q.options.map((o, k) => (
                  <div key={k} className="flex items-center gap-2">
                    <button role="radio" aria-checked={q.correctIndex === k} aria-label={`Mark ${String.fromCharCode(65 + k)} correct`} onClick={() => setQ(q.id, (x) => ({ ...x, correctIndex: k }))} className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[0.7rem] font-semibold", q.correctIndex === k ? "border-success bg-success text-white" : "hover:bg-muted")}>{q.correctIndex === k ? <Check className="h-3.5 w-3.5" /> : String.fromCharCode(65 + k)}</button>
                    <Input value={o} onChange={(e) => setQ(q.id, (x) => ({ ...x, options: x.options.map((y, j) => (j === k ? e.target.value : y)) }))} className="h-9" aria-label={`Option ${String.fromCharCode(65 + k)}`} />
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ol>
        <OutputActions text={asText} busy={g.busy} onRegenerate={generate} onSave={() => { mutate((d) => { d.aiSaved.unshift({ id: uid("ai"), tool: "quiz", title: `Quiz: ${topic}`, content: asText, createdAt: new Date().toISOString() }); }); toast.success("Saved to your AI drafts"); }}
          extra={<Button size="sm" onClick={toQuiz} disabled={!qs.length}><Plus /> Create draft quiz</Button>} />
      </OutputShell>
    </div>
  );
}

function FeedbackTool() {
  const { state, mutate } = useStore(); const credits = useCredits(); const g = useGenerator<string>();
  const pending = state.submissions.filter((s) => s.status === "submitted");
  const [subId, setSubId] = React.useState(pending[0]?.id ?? "custom");
  const [student, setStudent] = React.useState(""); const [title, setTitle] = React.useState(""); const [text, setText] = React.useState("");
  const [tone, setTone] = React.useState<"encouraging" | "direct" | "formal">("encouraging"); const [out, setOut] = React.useState(""); const [err, setErr] = React.useState("");
  React.useEffect(() => {
    const s = state.submissions.find((x) => x.id === subId);
    if (s) { setStudent(state.students.find((x) => x.id === s.studentId)?.name ?? ""); setTitle(state.assignments.find((x) => x.id === s.assignmentId)?.title ?? ""); setText(s.content); }
  }, [subId, state.submissions, state.students, state.assignments]);
  const sub = state.submissions.find((x) => x.id === subId);
  const generate = () => { if (text.trim().length < 10) { setErr("Paste or select the student's work."); return; } setErr(""); if (!credits.spend()) return; g.run((s) => ai.generateFeedback({ studentName: student || "Student", assignmentTitle: title || "this assignment", submission: text, tone }, s), setOut); };
  return (
    <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
      <Card className="h-fit space-y-4 p-5">
        <div><Label>Submission</Label><Select value={subId} onValueChange={setSubId}><SelectTrigger className="mt-1.5" aria-label="Submission"><SelectValue /></SelectTrigger><SelectContent>{pending.map((s) => <SelectItem key={s.id} value={s.id}>{state.students.find((x) => x.id === s.studentId)?.name} · {state.assignments.find((x) => x.id === s.assignmentId)?.title}</SelectItem>)}<SelectItem value="custom">Paste other work…</SelectItem></SelectContent></Select></div>
        {subId === "custom" && <div className="grid gap-3 sm:grid-cols-2"><div><Label htmlFor="fs">Student name</Label><Input id="fs" className="mt-1.5" value={student} onChange={(e) => setStudent(e.target.value)} /></div><div><Label htmlFor="fa">Assignment</Label><Input id="fa" className="mt-1.5" value={title} onChange={(e) => setTitle(e.target.value)} /></div></div>}
        <div><Label htmlFor="fw">Student work</Label><Textarea id="fw" rows={6} className="mt-1.5" value={text} onChange={(e) => setText(e.target.value)} readOnly={subId !== "custom"} /><FieldError message={err} /></div>
        <div><Label>Tone</Label><div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg border bg-surface p-1">{(["encouraging", "direct", "formal"] as const).map((f) => <button key={f} onClick={() => setTone(f)} aria-pressed={tone === f} className={cn("h-8 rounded-md text-xs capitalize", tone === f && "bg-card shadow-xs")}>{f}</button>)}</div></div>
        <Button className="w-full" onClick={generate} disabled={g.busy}><Sparkles /> Draft feedback</Button>
      </Card>
      <OutputShell empty={!out} busy={g.busy} onCancel={g.cancel} label="Drafting feedback">
        <Textarea value={out} onChange={(e) => setOut(e.target.value)} className="min-h-[360px] flex-1 resize-y rounded-none border-0 leading-relaxed shadow-none focus-visible:ring-0" aria-label="Generated feedback (editable)" />
        <OutputActions text={out} busy={g.busy} onRegenerate={generate} onSave={() => { mutate((d) => { d.aiSaved.unshift({ id: uid("ai"), tool: "feedback", title: `Feedback: ${student} · ${title}`, content: out, createdAt: new Date().toISOString() }); }); toast.success("Saved to your AI drafts"); }}
          extra={sub && <Button size="sm" onClick={() => { mutate((d) => { const x = d.submissions.find((y) => y.id === sub.id); if (x) x.feedback = out; }); toast.success("Feedback attached to submission", { description: "Add a grade in Assignments to return it to the student." }); }}><CheckCircle2 /> Attach to submission</Button>} />
      </OutputShell>
    </div>
  );
}

function CourseChat() {
  const { state, mutate } = useStore(); const credits = useCredits();
  const [courseId, setCourseId] = React.useState(state.courses[0]?.id ?? "");
  const [msgs, setMsgs] = React.useState<ChatMessage[]>([]); const [input, setInput] = React.useState(""); const [busy, setBusy] = React.useState(false);
  const end = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [msgs, busy]);
  const course = state.courses.find((c) => c.id === courseId);
  const send = async (text?: string) => {
    const t = (text ?? input).trim(); if (!t || busy) return; if (!credits.spend()) return;
    const next = [...msgs, { role: "user" as const, content: t }]; setMsgs(next); setInput(""); setBusy(true);
    const reply = await ai.chat(next, { courseTitle: course?.title }); setMsgs([...next, { role: "assistant", content: reply }]); setBusy(false);
  };
  const suggestions = ["Suggest a course outline", "How can I improve engagement?", "Write a course description", "How should I price this course?"];
  return (
    <Card className="flex h-[620px] flex-col overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b px-4 py-2.5">
        <Bot className="h-4 w-4 text-primary" /><span className="text-sm font-medium">Course Assistant</span><SimulatedAiBadge />
        <div className="ml-auto flex items-center gap-2"><Label className="sr-only">Course context</Label><Select value={courseId} onValueChange={setCourseId}><SelectTrigger className="h-8 w-52" aria-label="Course context"><SelectValue /></SelectTrigger><SelectContent>{state.courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent></Select>
          {msgs.length > 0 && <Button size="sm" variant="ghost" onClick={() => setMsgs([])}>Clear</Button>}</div>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {msgs.length === 0 && (
          <div className="mx-auto max-w-md py-8 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-primary-soft text-primary"><Bot className="h-5 w-5" /></span>
            <p className="mt-3 font-medium">Plan and improve “{course?.title}”</p>
            <p className="mt-1 text-sm text-muted-foreground">Ask anything about structure, engagement or marketing. Replies are simulated examples.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">{suggestions.map((s) => <button key={s} onClick={() => send(s)} className="rounded-full border px-3 py-1.5 text-xs hover:bg-muted">{s}</button>)}</div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
            <div className={cn("group max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed", m.role === "user" ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md border bg-surface")}>
              {m.content}
              {m.role === "assistant" && <div className="mt-2 flex gap-2 text-xs text-muted-foreground opacity-80"><button className="hover:text-foreground" onClick={() => { navigator.clipboard?.writeText(m.content); toast.success("Copied"); }}>Copy</button>·<button className="hover:text-foreground" onClick={() => { mutate((d) => { d.aiSaved.unshift({ id: uid("ai"), tool: "course", title: `Course Assistant: ${course?.title}`, content: m.content, createdAt: new Date().toISOString() }); }); toast.success("Saved to your AI drafts"); }}>Save</button>{i === msgs.length - 1 && <>·<button className="hover:text-foreground" onClick={async () => { setMsgs(msgs.slice(0, -1)); setBusy(true); const r = await ai.chat(msgs.slice(0, -1), { courseTitle: course?.title }); setMsgs([...msgs.slice(0, -1), { role: "assistant", content: r }]); setBusy(false); }}>Regenerate</button></>}</div>}
            </div>
          </div>
        ))}
        {busy && <div className="flex"><div className="flex gap-1 rounded-2xl rounded-bl-md border bg-surface px-4 py-3">{[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${i * 150}ms` }} />)}</div></div>}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 border-t p-3">
        <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask the Course Assistant…" aria-label="Message the Course Assistant" />
        <Button type="submit" size="icon" aria-label="Send" disabled={!input.trim() || busy}><Send /></Button>
      </form>
    </Card>
  );
}

function StudioInner() {
  const { state, mutate } = useStore();
  const params = useSearchParams(); const router = useRouter();
  const tool = (params.get("tool") as AiTool) || "quiz";
  const [savedOpen, setSavedOpen] = React.useState(false); const [viewing, setViewing] = React.useState<string | null>(null);
  const { monthlyCredits, used } = state.settings.ai;
  const saved = state.aiSaved.find((s) => s.id === viewing);
  return (
    <div>
      <PageHeader eyebrow="AI Studio" title="Create faster, stay in control" description="Draft quizzes, notes, lesson plans and feedback. Every output is a draft that you review and approve." actions={<Button variant="outline" onClick={() => setSavedOpen(true)}><BookMarked /> Saved drafts <span className="rounded bg-muted px-1.5 text-xs tabular">{state.aiSaved.length}</span></Button>} />
      <div className="mb-5 flex flex-col gap-3 rounded-xl border border-dashed bg-surface/50 p-4 sm:flex-row sm:items-center">
        <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
        <p className="flex-1 text-sm text-muted-foreground"><span className="font-medium text-foreground">Prototype notice:</span> AI Studio uses a simulated assistant in this demo — no external AI service is called. Outputs are illustrative and always editable.</p>
        <div className="w-full sm:w-48"><div className="flex justify-between text-xs"><span className="text-muted-foreground">Credits this month</span><span className="tabular">{used}/{monthlyCredits}</span></div><ProgressBar value={(used / monthlyCredits) * 100} className="mt-1.5" tone="lumen" /></div>
      </div>
      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5" role="tablist" aria-label="AI tools">
        {tools.map((t) => (
          <button key={t.id} role="tab" aria-selected={tool === t.id} onClick={() => router.replace(`/studio/ai-studio?tool=${t.id}`, { scroll: false })} className={cn("rounded-xl border p-3 text-left transition-colors", tool === t.id ? "border-primary bg-primary-soft/40 ring-1 ring-primary" : "bg-card hover:bg-muted/40")}>
            <t.icon className={cn("h-4 w-4", tool === t.id ? "text-primary" : "text-muted-foreground")} />
            <div className="mt-2 text-sm font-semibold">{t.name}</div><div className="mt-0.5 hidden text-xs text-muted-foreground sm:block">{t.desc}</div>
          </button>
        ))}
      </div>
      {tool === "quiz" && <QuizTool />}
      {tool === "notes" && <TextTool key="notes" tool="notes" />}
      {tool === "lesson" && <TextTool key="lesson" tool="lesson" />}
      {tool === "course" && <CourseChat />}
      {tool === "feedback" && <FeedbackTool />}

      <Sheet open={savedOpen} onOpenChange={(o) => { setSavedOpen(o); if (!o) setViewing(null); }}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader className="text-left"><SheetTitle>{saved ? saved.title : "Saved AI drafts"}</SheetTitle><SheetDescription>{saved ? "Edit the draft below. Changes save automatically." : "Stored locally in this browser."}</SheetDescription></SheetHeader>
          {saved ? (
            <div className="mt-5 space-y-3">
              <Textarea rows={18} className="font-mono text-[0.8rem]" value={saved.content} onChange={(e) => mutate((d) => { const x = d.aiSaved.find((y) => y.id === saved.id); if (x) x.content = e.target.value; })} aria-label="Saved draft content" />
              <div className="flex gap-2"><Button variant="outline" onClick={() => setViewing(null)}>Back</Button><Button variant="outline" onClick={() => { navigator.clipboard?.writeText(saved.content); toast.success("Copied"); }}><Copy /> Copy</Button><Button variant="ghost" className="ml-auto text-destructive" onClick={() => { mutate((d) => { d.aiSaved = d.aiSaved.filter((x) => x.id !== saved.id); }); setViewing(null); toast.success("Draft deleted"); }}><Trash2 /> Delete</Button></div>
            </div>
          ) : (
            <ul className="mt-5 space-y-2">
              {state.aiSaved.map((s) => { const T = tools.find((t) => t.id === s.tool); return (
                <li key={s.id}><button onClick={() => setViewing(s.id)} className="flex w-full items-start gap-3 rounded-xl border p-3 text-left hover:bg-muted/40">{T && <T.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />}<div className="min-w-0"><div className="truncate text-sm font-medium">{s.title}</div><div className="line-clamp-2 text-xs text-muted-foreground">{s.content}</div><div className="mt-1 text-[0.7rem] text-muted-foreground">{relativeTime(s.createdAt)}</div></div></button></li>); })}
              {!state.aiSaved.length && <li className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No saved drafts yet. Use “Save draft” on any output.</li>}
            </ul>
          )}
        </SheetContent>
      </Sheet>
      <p className="mt-6 text-center text-xs text-muted-foreground">Want to change AI defaults? <Link href="/studio/settings?tab=ai" className="text-primary hover:underline">AI usage settings</Link></p>
    </div>
  );
}

export default function AiStudioPage() { return <React.Suspense><StudioInner /></React.Suspense>; }
