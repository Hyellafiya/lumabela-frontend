"use client";

import * as React from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/shared/ui-bits";
import { cn } from "@/lib/utils";
import type { Quiz } from "@/types";

export function scoreQuiz(quiz: Quiz, answers: number[]) {
  const correct = quiz.questions.filter((q, i) => answers[i] === q.correctIndex).length;
  return quiz.questions.length ? Math.round((correct / quiz.questions.length) * 100) : 0;
}

/** Interactive, timed quiz. Used for educator preview and student attempts. */
export function QuizPlayer({ quiz, onFinish, onExit, preview = false }: { quiz: Quiz; onFinish?: (answers: number[], score: number) => void; onExit?: () => void; preview?: boolean }) {
  const [i, setI] = React.useState(0);
  const [answers, setAnswers] = React.useState<number[]>(() => quiz.questions.map(() => -1));
  const [done, setDone] = React.useState(false);
  const [left, setLeft] = React.useState(quiz.durationMin * 60);
  const finish = React.useCallback((a: number[]) => { setDone(true); onFinish?.(a, scoreQuiz(quiz, a)); }, [onFinish, quiz]);

  React.useEffect(() => {
    if (done) return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [done]);
  React.useEffect(() => { if (left <= 0 && !done) finish(answers); }, [left, done, answers, finish]);

  const q = quiz.questions[i];
  const answered = answers.filter((a) => a >= 0).length;
  const score = scoreQuiz(quiz, answers);
  const mm = String(Math.max(0, Math.floor(left / 60))).padStart(2, "0"); const ss = String(Math.max(0, left % 60)).padStart(2, "0");

  if (!quiz.questions.length) return <div className="p-8 text-center text-sm text-muted-foreground">This quiz has no questions yet.</div>;

  if (done) {
    const passed = score >= quiz.passMark;
    return (
      <div>
        <div className="rounded-2xl border bg-surface/60 p-6 text-center">
          {passed ? <CheckCircle2 className="mx-auto h-10 w-10 text-success" /> : <XCircle className="mx-auto h-10 w-10 text-warning" />}
          <div className="mt-3 text-4xl font-semibold tabular">{score}%</div>
          <p className="mt-1 text-sm text-muted-foreground">{passed ? "Passed" : "Not passed yet"} · pass mark {quiz.passMark}% · {quiz.questions.filter((qq, k) => answers[k] === qq.correctIndex).length}/{quiz.questions.length} correct</p>
          {preview && <p className="mt-2 text-xs text-muted-foreground">Preview attempt — not saved to results.</p>}
        </div>
        <ol className="mt-5 space-y-3">
          {quiz.questions.map((qq, k) => {
            const ok = answers[k] === qq.correctIndex;
            return (
              <li key={qq.id} className="rounded-xl border p-4">
                <div className="flex gap-2 text-sm font-medium">{ok ? <CheckCircle2 className="h-4 w-4 shrink-0 text-success" /> : <XCircle className="h-4 w-4 shrink-0 text-destructive" />}{k + 1}. {qq.prompt}</div>
                <div className="mt-2 pl-6 text-sm">
                  {!ok && <div className="text-muted-foreground">Your answer: {answers[k] >= 0 ? qq.options[answers[k]] : "No answer"}</div>}
                  <div className="text-success">Correct: {qq.options[qq.correctIndex]}</div>
                  {qq.explanation && <p className="mt-1.5 text-xs text-muted-foreground">{qq.explanation}</p>}
                </div>
              </li>
            );
          })}
        </ol>
        <div className="mt-5 flex justify-end gap-2">
          {preview && <Button variant="outline" onClick={() => { setAnswers(quiz.questions.map(() => -1)); setI(0); setLeft(quiz.durationMin * 60); setDone(false); }}><RotateCcw /> Try again</Button>}
          {onExit && <Button onClick={onExit}>Done</Button>}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-muted-foreground">Question {i + 1} of {quiz.questions.length}</span>
        <span className={cn("flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium tabular", left < 60 ? "bg-destructive/10 text-destructive" : "bg-muted")} aria-live="polite"><Clock className="h-3.5 w-3.5" /> {mm}:{ss}</span>
      </div>
      <ProgressBar value={((i + 1) / quiz.questions.length) * 100} className="mt-3" />
      <h3 className="mt-6 text-lg font-semibold leading-snug">{q.prompt}</h3>
      <div role="radiogroup" aria-label="Answer options" className="mt-4 space-y-2">
        {q.options.map((o, k) => (
          <button key={k} role="radio" aria-checked={answers[i] === k} onClick={() => setAnswers((a) => a.map((x, j) => (j === i ? k : x)))} className={cn("flex min-h-12 w-full items-center gap-3 rounded-xl border p-3 text-left text-sm transition-colors", answers[i] === k ? "border-primary bg-primary-soft/50 ring-1 ring-primary" : "hover:bg-muted/50")}>
            <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs font-semibold", answers[i] === k && "border-primary bg-primary text-primary-foreground")}>{String.fromCharCode(65 + k)}</span>{o}
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-1.5" aria-label="Question navigator">
        {quiz.questions.map((_, k) => <button key={k} onClick={() => setI(k)} aria-label={`Go to question ${k + 1}`} className={cn("h-8 w-8 rounded-md text-xs font-medium tabular", k === i ? "bg-foreground text-background" : answers[k] >= 0 ? "bg-primary-soft text-foreground" : "bg-muted text-muted-foreground")}>{k + 1}</button>)}
      </div>
      <div className="mt-6 flex items-center justify-between gap-2 border-t pt-4">
        <Button variant="ghost" onClick={() => setI((x) => Math.max(0, x - 1))} disabled={i === 0}><ChevronLeft /> Previous</Button>
        {i < quiz.questions.length - 1 ? <Button onClick={() => setI(i + 1)}>Next <ChevronRight /></Button> : <Button onClick={() => { if (answered < quiz.questions.length && !confirm(`You've answered ${answered} of ${quiz.questions.length}. Submit anyway?`)) return; finish(answers); }}>Submit quiz</Button>}
      </div>
    </div>
  );
}
