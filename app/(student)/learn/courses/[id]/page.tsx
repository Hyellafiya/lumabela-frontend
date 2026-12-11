"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, ClipboardList, FileText, Link2, ListChecks, Lock, Menu, PartyPopper, PlayCircle, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { CoverArt } from "@/components/shared/cover-art";
import { ProgressBar } from "@/components/shared/ui-bits";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useStore } from "@/lib/store";
import { courseMinutes, formatMinutes, lessonCount, progressOf } from "@/lib/selectors";
import { videoEmbed } from "@/lib/video";
import { cn, formatMoney, uid } from "@/lib/utils";
import type { Course, Enrolment } from "@/types";

function Outline({ course, enrolment, current, onPick }: { course: Course; enrolment: Enrolment; current: string; onPick: (id: string) => void }) {
  return (
    <nav aria-label="Lessons" className="space-y-5">
      {course.sections.map((s, si) => {
        const done = s.lessons.filter((l) => enrolment.completedLessonIds.includes(l.id)).length;
        return (
          <div key={s.id}>
            <div className="mb-1.5 flex items-baseline justify-between gap-2 px-2"><span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{si + 1}. {s.title}</span><span className="text-[0.7rem] tabular text-muted-foreground">{done}/{s.lessons.length}</span></div>
            <ul className="space-y-0.5">
              {s.lessons.map((l) => { const isDone = enrolment.completedLessonIds.includes(l.id); const active = l.id === current; return (
                <li key={l.id}>
                  <button onClick={() => onPick(l.id)} aria-current={active ? "step" : undefined} className={cn("flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-left text-sm transition-colors", active ? "bg-primary-soft/70 text-foreground" : "hover:bg-accent")}>
                    {isDone ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> : <Circle className={cn("mt-0.5 h-4 w-4 shrink-0", active ? "text-primary" : "text-muted-foreground/60")} />}
                    <span className="min-w-0 flex-1"><span className={cn("block leading-snug", active && "font-medium")}>{l.title}</span><span className="mt-0.5 flex items-center gap-1 text-[0.7rem] text-muted-foreground">{l.type === "video" ? <PlayCircle className="h-3 w-3" /> : <FileText className="h-3 w-3" />}{l.durationMin} min</span></span>
                  </button>
                </li>); })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

function Player() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams(); const router = useRouter();
  const { state, mutate } = useStore();
  const course = state.courses.find((c) => c.id === id);
  const enrolment = state.enrolments.find((e) => e.courseId === id && e.studentId === state.session.studentId);
  const lessons = course?.sections.flatMap((s) => s.lessons) ?? [];
  const requested = params?.get("lesson");
  const currentId = (requested && lessons.some((l) => l.id === requested) ? requested : enrolment?.lastLessonId && lessons.some((l) => l.id === enrolment.lastLessonId) ? enrolment.lastLessonId : lessons[0]?.id) ?? "";
  const idx = lessons.findIndex((l) => l.id === currentId);
  const lesson = lessons[idx];
  const [drawer, setDrawer] = React.useState(false);
  const [celebrate, setCelebrate] = React.useState(false);
  const mainRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!enrolment || !currentId || enrolment.lastLessonId === currentId) return;
    mutate((d) => { const e = d.enrolments.find((x) => x.id === enrolment.id); if (e) e.lastLessonId = currentId; });
  }, [currentId, enrolment, mutate]);

  if (!course) return (
    <div className="grid min-h-dvh place-items-center p-6 text-center"><div><h1 className="text-xl font-semibold">Course not found</h1><p className="mt-1 text-sm text-muted-foreground">It may have been removed by the academy.</p><Button asChild className="mt-4"><Link href="/learn/courses">Back to my courses</Link></Button></div></div>
  );

  if (!enrolment) return (
    <div className="mx-auto grid min-h-dvh max-w-xl place-items-center p-6">
      <div className="w-full overflow-hidden rounded-2xl border bg-card shadow-soft">
        <CoverArt preset={course.coverPreset} image={course.cover} title={course.title} className="aspect-[16/7] h-auto" />
        <div className="p-6 text-center">
          <Lock className="mx-auto h-6 w-6 text-muted-foreground" />
          <h1 className="mt-3 text-xl font-semibold">You&apos;re not enrolled in {course.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Enrol to unlock {lessonCount(course)} lessons, quizzes and assignments.</p>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            <Button asChild><Link href={`/academy/${state.academy.slug}/checkout/${course.id}`}>{course.price ? `Enrol · ${formatMoney(course.price, state.academy.currency)}` : "Enrol for free"}</Link></Button>
            <Button asChild variant="outline"><Link href="/learn/courses">Back to my courses</Link></Button>
          </div>
        </div>
      </div>
    </div>
  );

  const progress = progressOf(state, enrolment.id);
  const isDone = lesson ? enrolment.completedLessonIds.includes(lesson.id) : false;
  const go = (lid: string) => { router.replace(`/learn/courses/${course.id}?lesson=${lid}`, { scroll: false }); setDrawer(false); mainRef.current?.scrollTo({ top: 0 }); window.scrollTo({ top: 0 }); };
  const toggleComplete = () => {
    if (!lesson) return;
    const willComplete = !isDone;
    mutate((d) => {
      const e = d.enrolments.find((x) => x.id === enrolment.id)!;
      e.completedLessonIds = willComplete ? Array.from(new Set([...e.completedLessonIds, lesson.id])) : e.completedLessonIds.filter((x) => x !== lesson.id);
      const all = lessons.every((l) => e.completedLessonIds.includes(l.id));
      e.status = all ? "completed" : "active";
      if (all && willComplete) {
        d.activities.unshift({ id: uid("act"), text: `${state.students.find((s) => s.id === enrolment.studentId)?.name} completed ${course.title}`, at: new Date().toISOString(), kind: "course" });
      }
    });
    if (willComplete) {
      const allNow = lessons.every((l) => l.id === lesson.id || enrolment.completedLessonIds.includes(l.id));
      if (allNow) setCelebrate(true);
      else { toast.success("Lesson complete"); if (lessons[idx + 1]) go(lessons[idx + 1].id); }
    }
  };
  const quizzes = state.quizzes.filter((q) => q.courseId === course.id && q.status === "published");
  const assignments = state.assignments.filter((a) => a.courseId === course.id && a.status === "published");
  const embed = lesson?.type === "video" && lesson.videoUrl ? videoEmbed(lesson.videoUrl) : null;
  const section = course.sections.find((s) => s.lessons.some((l) => l.id === lesson?.id));

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background/90 px-3 backdrop-blur-xl sm:px-5">
        <Button asChild variant="ghost" size="icon-sm" aria-label="Back to my courses"><Link href="/learn/courses"><ArrowLeft className="h-4 w-4" /></Link></Button>
        <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{course.title}</div><div className="flex items-center gap-2"><ProgressBar value={progress} className="h-1 w-24 sm:w-40" /><span className="text-[0.7rem] tabular text-muted-foreground">{progress}% complete</span></div></div>
        <ThemeToggle />
        <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setDrawer(true)} aria-label="Open lesson list"><Menu /> Lessons</Button>
      </header>

      <div className="flex flex-1">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-[320px] shrink-0 overflow-y-auto border-r bg-surface/60 p-4 lg:block">
          <div className="mb-4 rounded-xl border bg-card p-3 text-xs text-muted-foreground">{lessonCount(course)} lessons · {formatMinutes(courseMinutes(course))} · {course.level}</div>
          <Outline course={course} enrolment={enrolment} current={currentId} onPick={go} />
          {(quizzes.length > 0 || assignments.length > 0) && (
            <div className="mt-6 space-y-1 border-t pt-4">
              <div className="mb-1.5 px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Practice</div>
              {quizzes.map((q) => <Link key={q.id} href={`/learn/quizzes?id=${q.id}`} className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-accent"><ListChecks className="h-4 w-4 text-primary" /> {q.title}</Link>)}
              {assignments.map((a) => <Link key={a.id} href={`/learn/assignments?id=${a.id}`} className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-accent"><ClipboardList className="h-4 w-4 text-primary" /> {a.title}</Link>)}
            </div>
          )}
        </aside>

        <div ref={mainRef} className="min-w-0 flex-1">
          {lesson ? (
            <article className="mx-auto max-w-3xl px-4 pb-32 pt-6 sm:px-8 lg:pb-16 lg:pt-10">
              <p className="eyebrow">{section?.title} · Lesson {idx + 1} of {lessons.length}</p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{lesson.title}</h1>
              {lesson.type === "video" && (
                <div className="mt-6 aspect-video overflow-hidden rounded-xl bg-neutral-900">
                  {embed ? <iframe src={embed} title={lesson.title} className="h-full w-full" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen /> : (
                    <div className="grid h-full place-items-center text-white/75"><span className="flex flex-col items-center gap-2 text-sm"><PlayCircle className="h-12 w-12" />Video placeholder · {lesson.durationMin} min<span className="text-xs text-white/50">The academy hasn&apos;t attached a video link yet</span></span></div>
                  )}
                </div>
              )}
              <div className="mt-6 space-y-4 text-[1.02rem] leading-relaxed text-foreground/90">{(lesson.content || "This lesson has no written notes yet.").split(/\n\s*\n/).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}</div>

              {lesson.resources.length > 0 && (
                <section className="mt-8 rounded-xl border bg-card p-4">
                  <h2 className="text-sm font-semibold">Resources</h2>
                  <ul className="mt-2 space-y-1">{lesson.resources.map((r) => <li key={r.id}><a href={r.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-primary hover:bg-accent"><Link2 className="h-4 w-4" /> {r.title}</a></li>)}</ul>
                </section>
              )}

              <div className="mt-8 flex flex-col gap-3 rounded-xl border bg-surface/60 p-4 sm:flex-row sm:items-center">
                <div className="flex-1 text-sm">{isDone ? <span className="flex items-center gap-2 font-medium text-success"><CheckCircle2 className="h-4 w-4" /> You completed this lesson</span> : <span className="text-muted-foreground">Finished? Mark the lesson complete to track your progress.</span>}</div>
                <Button onClick={toggleComplete} variant={isDone ? "outline" : "default"}>{isDone ? "Mark as not complete" : <><CheckCircle2 /> Mark complete</>}</Button>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <Button variant="ghost" disabled={idx <= 0} onClick={() => go(lessons[idx - 1].id)}><ArrowLeft /> <span className="hidden sm:inline">Previous</span></Button>
                <Button variant="ghost" disabled={idx >= lessons.length - 1} onClick={() => go(lessons[idx + 1].id)}><span className="hidden sm:inline">Next lesson</span><span className="sm:hidden">Next</span> <ArrowRight /></Button>
              </div>

              {(quizzes.length > 0 || assignments.length > 0) && (
                <section className="mt-8 grid gap-3 sm:grid-cols-2 lg:hidden">
                  {quizzes.map((q) => <Link key={q.id} href={`/learn/quizzes?id=${q.id}`} className="flex items-center gap-3 rounded-xl border bg-card p-3 text-sm"><ListChecks className="h-5 w-5 text-primary" /><span><span className="block font-medium">{q.title}</span><span className="text-xs text-muted-foreground">Quiz · {q.questions.length} questions</span></span></Link>)}
                  {assignments.map((a) => <Link key={a.id} href={`/learn/assignments?id=${a.id}`} className="flex items-center gap-3 rounded-xl border bg-card p-3 text-sm"><ClipboardList className="h-5 w-5 text-primary" /><span><span className="block font-medium">{a.title}</span><span className="text-xs text-muted-foreground">Assignment · {a.maxPoints} pts</span></span></Link>)}
                </section>
              )}
            </article>
          ) : <div className="p-10 text-center text-sm text-muted-foreground">This course has no lessons yet.</div>}
        </div>
      </div>

      <Sheet open={drawer} onOpenChange={setDrawer}>
        <SheetContent side="left" className="w-[88vw] max-w-[340px] overflow-y-auto p-4">
          <SheetTitle className="mb-3 text-base">Course lessons</SheetTitle>
          <Outline course={course} enrolment={enrolment} current={currentId} onPick={go} />
        </SheetContent>
      </Sheet>

      <AnimatePresence>
        {celebrate && (
          <motion.div className="fixed inset-0 z-50 grid place-items-center bg-background/70 p-4 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div role="dialog" aria-modal="true" aria-label="Course complete" className="relative w-full max-w-sm rounded-2xl border bg-card p-6 text-center shadow-lift" initial={{ y: 16, scale: 0.97 }} animate={{ y: 0, scale: 1 }}>
              <button onClick={() => setCelebrate(false)} className="absolute right-3 top-3 rounded p-1 text-muted-foreground hover:text-foreground" aria-label="Close"><X className="h-4 w-4" /></button>
              <PartyPopper className="mx-auto h-9 w-9 text-lumen" />
              <h2 className="mt-3 text-xl font-semibold">Course complete</h2>
              <p className="mt-1 text-sm text-muted-foreground">You finished every lesson in {course.title}. Your teacher can see this in their studio.</p>
              <div className="mt-5 flex flex-col gap-2"><Button asChild><Link href="/learn/progress">See my progress</Link></Button><Button variant="ghost" onClick={() => setCelebrate(false)}>Stay here</Button></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CoursePlayerPage() {
  return <React.Suspense><Player /></React.Suspense>;
}
