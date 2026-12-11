"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, ClipboardList, MessageSquareQuote, PlayCircle, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CoverArt } from "@/components/shared/cover-art";
import { EmptyState, FadeIn, ProgressBar, SampleBadge } from "@/components/shared/ui-bits";
import { PersonAvatar } from "@/components/shared/avatar";
import { useStudent } from "@/lib/student";
import { lessonCount } from "@/lib/selectors";
import { daysUntil, formatDate, formatTime, relativeTime } from "@/lib/utils";

function greeting() { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; }

export default function LearnHome() {
  const { state, student, courses, assignments, submissionFor, classes } = useStudent();
  const now = Date.now();
  const resume = [...courses].filter((c) => c.progress < 100).sort((a, b) => b.progress - a.progress)[0];
  const resumeLessons = resume ? resume.course.sections.flatMap((s) => s.lessons) : [];
  const lastIdx = resume ? resumeLessons.findIndex((l) => l.id === resume.enrolment.lastLessonId) : -1;
  const resumeLesson = resume && ([...resumeLessons.slice(Math.max(0, lastIdx)), ...resumeLessons].find((l) => !resume.enrolment.completedLessonIds.includes(l.id)));
  const upcoming = classes.filter((k) => +new Date(k.start) + k.durationMin * 60000 > now).slice(0, 3);
  const pending = assignments.filter((a) => !submissionFor(a.id)).sort((a, b) => a.dueAt.localeCompare(b.dueAt)).slice(0, 4);
  const feedback = state.submissions.filter((s) => s.studentId === student?.id && s.status === "graded").sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)).slice(0, 3);
  const totalLessons = courses.reduce((n, c) => n + lessonCount(c.course), 0);
  const doneLessons = courses.reduce((n, c) => n + c.enrolment.completedLessonIds.length, 0);
  const overall = totalLessons ? Math.round((doneLessons / totalLessons) * 100) : 0;

  return (
    <div className="space-y-8">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">{formatDate(new Date().toISOString())}</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{greeting()}, {student?.name.split(" ")[0]}.</h1>
            <p className="mt-1 text-sm text-muted-foreground">You&apos;re {overall}% through your learning at {state.academy.name}. Keep the streak going.</p>
          </div>
          <SampleBadge label="Prototype · sample student" />
        </div>
      </FadeIn>

      {resume && resumeLesson && (
        <FadeIn delay={0.05}>
          <section aria-label="Continue learning" className="grid overflow-hidden rounded-2xl border bg-card shadow-soft md:grid-cols-[minmax(0,1fr)_280px]">
            <div className="p-5 sm:p-7">
              <p className="eyebrow text-primary">Continue learning</p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight">{resume.course.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">Next up: <span className="text-foreground">{resumeLesson.title}</span> · {resumeLesson.durationMin} min</p>
              <div className="mt-5 flex items-center gap-3"><ProgressBar value={resume.progress} className="max-w-xs flex-1" /><span className="text-sm tabular text-muted-foreground">{resume.progress}%</span></div>
              <Button asChild className="mt-5"><Link href={`/learn/courses/${resume.course.id}?lesson=${resumeLesson.id}`}><PlayCircle /> Resume lesson</Link></Button>
            </div>
            <CoverArt preset={resume.course.coverPreset} image={resume.course.cover} title={resume.course.title} className="hidden h-full min-h-[180px] md:block" />
          </section>
        </FadeIn>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section aria-labelledby="mc" className="space-y-3">
          <div className="flex items-center justify-between"><h2 id="mc" className="font-semibold">My courses</h2><Link href="/learn/courses" className="text-sm text-primary hover:underline">View all</Link></div>
          {courses.length === 0 ? <EmptyState icon={BookOpen} title="No courses yet" description="Browse the academy to enrol in your first course." action={<Button asChild><Link href={`/academy/${state.academy.slug}`}>Browse courses</Link></Button>} /> : (
            <div className="grid gap-3 sm:grid-cols-2">
              {courses.map(({ course, progress }) => (
                <Link key={course.id} href={`/learn/courses/${course.id}`} className="group overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-lift">
                  <CoverArt preset={course.coverPreset} image={course.cover} title={course.title} className="aspect-[16/7] h-auto" />
                  <div className="p-4">
                    <div className="line-clamp-1 font-medium">{course.title}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{lessonCount(course)} lessons · {course.level}</div>
                    <div className="mt-3 flex items-center gap-2"><ProgressBar value={progress} className="flex-1" tone={progress === 100 ? "lumen" : "primary"} /><span className="text-xs tabular text-muted-foreground">{progress}%</span></div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section aria-labelledby="uc" className="rounded-xl border bg-card p-4">
            <div className="mb-3 flex items-center justify-between"><h2 id="uc" className="font-semibold">Upcoming classes</h2><Link href="/learn/schedule" className="text-sm text-primary hover:underline">Schedule</Link></div>
            {upcoming.length === 0 ? <p className="py-4 text-sm text-muted-foreground">No upcoming live classes.</p> : (
              <ul className="space-y-3">{upcoming.map((k) => { const d = new Date(k.start); const live = +d <= now; return (
                <li key={k.id} className="flex items-center gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-primary-soft text-center leading-tight text-primary"><span className="text-[0.6rem] font-semibold uppercase">{d.toLocaleDateString("en-GB", { month: "short" })}</span><span className="text-sm font-semibold">{d.getDate()}</span></div>
                  <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{k.title}</div><div className="text-xs text-muted-foreground">{formatTime(k.start)} · {k.durationMin} min{live && <span className="ml-1 font-medium text-success">· Live now</span>}</div></div>
                  {k.meetingUrl && <Button asChild size="sm" variant={live ? "default" : "outline"}><a href={k.meetingUrl} target="_blank" rel="noreferrer"><Video /> Join</a></Button>}
                </li>); })}</ul>
            )}
          </section>

          <section aria-labelledby="pa" className="rounded-xl border bg-card p-4">
            <div className="mb-3 flex items-center justify-between"><h2 id="pa" className="font-semibold">Pending assignments</h2><Link href="/learn/assignments" className="text-sm text-primary hover:underline">All</Link></div>
            {pending.length === 0 ? <p className="py-4 text-sm text-muted-foreground">You&apos;re all caught up.</p> : (
              <ul className="divide-y">{pending.map((a) => { const d = daysUntil(a.dueAt); return (
                <li key={a.id}><Link href={`/learn/assignments?id=${a.id}`} className="flex items-center gap-3 py-2.5 hover:text-primary">
                  <ClipboardList className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{a.title}</span><span className="block text-xs text-muted-foreground">{state.courses.find((c) => c.id === a.courseId)?.title}</span></span>
                  <span className={d < 0 ? "text-xs font-medium text-destructive" : d <= 2 ? "text-xs font-medium text-warning" : "text-xs text-muted-foreground"}>{d < 0 ? "Overdue" : d === 0 ? "Due today" : `${d}d left`}</span>
                </Link></li>); })}</ul>
            )}
          </section>
        </div>
      </div>

      <section aria-labelledby="rf" className="space-y-3">
        <h2 id="rf" className="font-semibold">Recent feedback</h2>
        {feedback.length === 0 ? <EmptyState icon={MessageSquareQuote} title="No feedback yet" description="Graded work and teacher comments will appear here." /> : (
          <div className="grid gap-3 md:grid-cols-3">
            {feedback.map((s) => { const a = state.assignments.find((x) => x.id === s.assignmentId); const t = state.teachers.find((x) => x.id === state.courses.find((c) => c.id === a?.courseId)?.instructorId); return (
              <Link key={s.id} href={`/learn/assignments?id=${s.assignmentId}`} className="rounded-xl border bg-card p-4 transition-shadow hover:shadow-soft">
                <div className="flex items-center justify-between gap-2"><span className="truncate text-sm font-medium">{a?.title}</span><span className="shrink-0 rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success tabular">{s.grade}/{a?.maxPoints}</span></div>
                <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">&ldquo;{s.feedback || "Graded — no written comment."}&rdquo;</p>
                <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><PersonAvatar name={t?.name ?? "Teacher"} size="xs" />{t?.name} · {relativeTime(s.submittedAt)}</div>
              </Link>); })}
          </div>
        )}
      </section>

      <section aria-labelledby="lp" className="rounded-xl border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="lp" className="font-semibold">Learning progress</h2><Button asChild variant="ghost" size="sm"><Link href="/learn/progress">Full report <ArrowRight /></Link></Button></div>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[["Overall", `${overall}%`], ["Lessons done", `${doneLessons}/${totalLessons}`], ["Courses", courses.length], ["Upcoming classes", upcoming.length]].map(([l, v]) => (
            <div key={l as string}><div className="text-xs text-muted-foreground">{l}</div><div className="mt-1 text-xl font-semibold tabular">{v}</div></div>
          ))}
        </div>
      </section>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><CalendarDays className="h-3.5 w-3.5" /> All content in this portal is sample data for the prototype.</p>
    </div>
  );
}
