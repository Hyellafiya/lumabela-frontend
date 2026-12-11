"use client";

import Link from "next/link";
import { Award, BookOpen, CheckCircle2, ClipboardList, ListChecks } from "lucide-react";
import { Bars } from "@/components/analytics/charts";
import { EmptyState, PageHeader, ProgressBar, StatCard } from "@/components/shared/ui-bits";
import { useStudent } from "@/lib/student";
import { lessonCount, studentAverageGrade } from "@/lib/selectors";

export default function StudentProgress() {
  const { state, sid, courses, assignments, submissionFor, quizzes, attemptsFor } = useStudent();
  const total = courses.reduce((n, c) => n + lessonCount(c.course), 0);
  const done = courses.reduce((n, c) => n + c.enrolment.completedLessonIds.length, 0);
  const avg = studentAverageGrade(state, sid);
  const quizBest = quizzes.map((q) => ({ q, best: attemptsFor(q.id).reduce<number | null>((m, a) => (m == null || a.score > m ? a.score : m), null) }));
  const taken = quizBest.filter((x) => x.best != null);
  const quizAvg = taken.length ? Math.round(taken.reduce((n, x) => n + x.best!, 0) / taken.length) : null;
  const chart = courses.map(({ course, progress }) => ({ name: course.title.length > 22 ? course.title.slice(0, 20) + "…" : course.title, Progress: progress }));

  return (
    <div className="space-y-6">
      <PageHeader title="My progress" description="How you're doing across lessons, assignments and quizzes." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Lessons completed" value={`${done}/${total}`} icon={CheckCircle2} hint={`${total ? Math.round((done / total) * 100) : 0}% overall`} />
        <StatCard label="Courses finished" value={`${courses.filter((c) => c.progress === 100).length}/${courses.length}`} icon={Award} />
        <StatCard label="Assignment average" value={avg == null ? "—" : `${avg}%`} icon={ClipboardList} hint={`${assignments.filter((a) => submissionFor(a.id)).length}/${assignments.length} submitted`} />
        <StatCard label="Quiz average" value={quizAvg == null ? "—" : `${quizAvg}%`} icon={ListChecks} hint={`${taken.length}/${quizzes.length} taken`} />
      </div>

      {courses.length === 0 ? <EmptyState icon={BookOpen} title="No courses yet" description="Enrol in a course to start tracking progress." /> : (<>
        <section className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Course completion</h2>
          <div className="mt-4"><Bars data={chart} x="name" series={[{ key: "Progress", name: "Progress" }]} layout="vertical" height={Math.max(160, chart.length * 56)} format={(v) => `${v}%`} /></div>
        </section>
        <section className="grid gap-4 lg:grid-cols-2">
          {courses.map(({ course, progress, enrolment }) => {
            const cAssign = assignments.filter((a) => a.courseId === course.id);
            const cQuiz = quizBest.filter((x) => x.q.courseId === course.id);
            return (
              <article key={course.id} className="rounded-xl border bg-card p-5">
                <div className="flex items-start justify-between gap-3"><Link href={`/learn/courses/${course.id}`} className="font-medium hover:text-primary">{course.title}</Link><span className="text-sm font-semibold tabular">{progress}%</span></div>
                <ProgressBar value={progress} className="mt-3" tone={progress === 100 ? "lumen" : "primary"} />
                <p className="mt-2 text-xs text-muted-foreground">{enrolment.completedLessonIds.length} of {lessonCount(course)} lessons</p>
                <div className="mt-4 space-y-2 border-t pt-3 text-sm">
                  {cAssign.length === 0 && cQuiz.length === 0 && <p className="text-muted-foreground">No graded work in this course yet.</p>}
                  {cAssign.map((a) => { const s = submissionFor(a.id); return <div key={a.id} className="flex justify-between gap-3"><span className="flex min-w-0 items-center gap-2 truncate"><ClipboardList className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />{a.title}</span><span className="shrink-0 tabular text-muted-foreground">{s?.status === "graded" ? <span className="font-medium text-foreground">{s.grade}/{a.maxPoints}</span> : s ? "Awaiting grade" : "Not submitted"}</span></div>; })}
                  {cQuiz.map(({ q, best }) => <div key={q.id} className="flex justify-between gap-3"><span className="flex min-w-0 items-center gap-2 truncate"><ListChecks className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />{q.title}</span><span className="shrink-0 tabular text-muted-foreground">{best == null ? "Not taken" : <span className={best >= q.passMark ? "font-medium text-success" : "font-medium text-warning"}>{best}%</span>}</span></div>)}
                </div>
              </article>
            );
          })}
        </section>
      </>)}
    </div>
  );
}
