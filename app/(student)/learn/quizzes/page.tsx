"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Clock, ListChecks, PlayCircle, RotateCcw, Target, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/shared/ui-bits";
import { QuizPlayer } from "@/components/quizzes/quiz-player";
import { useStudent } from "@/lib/student";
import { cn, formatDate, uid } from "@/lib/utils";

function Inner() {
  const { state, mutate, sid, student, quizzes, attemptsFor } = useStudent();
  const params = useSearchParams(); const router = useRouter();
  const activeId = params?.get("id");
  const [taking, setTaking] = React.useState<string | null>(null);
  const [runKey, setRunKey] = React.useState(0);
  const active = quizzes.find((q) => q.id === (taking ?? activeId));

  if (taking && active) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setTaking(null)}><ArrowLeft /> Leave quiz</Button>
        <div className="rounded-2xl border bg-card p-4 shadow-soft sm:p-6">
          <h1 className="mb-4 text-lg font-semibold">{active.title}</h1>
          <QuizPlayer key={runKey} quiz={active} onExit={() => setTaking(null)} onFinish={(answers, score) => {
            mutate((d) => {
              d.attempts.push({ id: uid("at"), quizId: active.id, studentId: sid, score, answers, completedAt: new Date().toISOString() });
              d.activities.unshift({ id: uid("act"), text: `${student?.name} scored ${score}% on ${active.title}`, at: new Date().toISOString(), kind: "quiz" });
            });
          }} />
          <div className="mt-4 flex justify-end border-t pt-4"><Button variant="outline" size="sm" onClick={() => setRunKey((k) => k + 1)}><RotateCcw /> Retake</Button></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Quizzes" description="Check your understanding. You can retake any quiz; your best score counts." />
      {quizzes.length === 0 ? <EmptyState icon={ListChecks} title="No quizzes yet" description="Quizzes your teachers publish will appear here." /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {quizzes.map((q) => { const at = attemptsFor(q.id); const best = at.length ? Math.max(...at.map((a) => a.score)) : null; const passed = best != null && best >= q.passMark; return (
            <article key={q.id} className={cn("flex flex-col rounded-xl border bg-card p-5", activeId === q.id && "ring-2 ring-primary")}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0"><h2 className="font-medium">{q.title}</h2><p className="mt-0.5 text-xs text-muted-foreground">{state.courses.find((c) => c.id === q.courseId)?.title}</p></div>
                {best != null && <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold tabular", passed ? "bg-success-soft text-success" : "bg-warning-soft text-warning")}>{passed ? "Passed" : "Best"} {best}%</span>}
              </div>
              {q.description && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{q.description}</p>}
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"><span className="flex items-center gap-1"><ListChecks className="h-3.5 w-3.5" />{q.questions.length} questions</span><span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{q.durationMin} min</span><span className="flex items-center gap-1"><Target className="h-3.5 w-3.5" />Pass {q.passMark}%</span></div>
              {at.length > 0 && (
                <div className="mt-4 rounded-lg bg-surface p-3">
                  <div className="mb-1.5 text-xs font-medium text-muted-foreground">Past attempts</div>
                  <ul className="space-y-1">{at.slice(0, 3).map((a) => <li key={a.id} className="flex justify-between text-sm"><span className="text-muted-foreground">{formatDate(a.completedAt)}</span><span className="font-medium tabular">{a.score}%</span></li>)}</ul>
                </div>
              )}
              <div className="mt-auto pt-4"><Button className="w-full" variant={at.length ? "outline" : "default"} onClick={() => { router.replace(`/learn/quizzes?id=${q.id}`, { scroll: false }); setTaking(q.id); setRunKey((k) => k + 1); }}>{at.length ? <><RotateCcw /> Retake quiz</> : <><PlayCircle /> Start quiz</>}</Button></div>
            </article>); })}
        </div>
      )}
      {quizzes.some((q) => attemptsFor(q.id).some((a) => a.score >= q.passMark)) && <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Trophy className="h-3.5 w-3.5 text-lumen" /> Passed quizzes count towards your course progress report.</p>}
    </div>
  );
}

export default function StudentQuizzes() { return <React.Suspense><Inner /></React.Suspense>; }
