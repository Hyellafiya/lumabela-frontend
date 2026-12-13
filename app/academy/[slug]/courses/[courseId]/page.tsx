"use client";

import Link from "next/link";
import { ArrowLeft, BookOpen, Check, Clock, FileText, PlayCircle, BarChart3 } from "lucide-react";
import { AcademyNotFound, PrototypeRibbon, useAcademyFromSlug } from "@/components/academy/academy-gate";
import { LoadingScreen } from "@/components/shared/ui-bits";
import { CoverArt } from "@/components/shared/cover-art";
import { PersonAvatar } from "@/components/shared/avatar";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { courseMinutes, formatMinutes, lessonCount } from "@/lib/selectors";
import { formatMoney } from "@/lib/utils";

export default function PublicCoursePage() {
  const { state, hydrated, match, slug, courseId } = useAcademyFromSlug();
  if (!hydrated) return <LoadingScreen />;
  const course = state.courses.find((c) => c.id === courseId && c.status === "published");
  if (!match || !course) return <AcademyNotFound slug={match ? `${slug}/courses/${courseId}` : slug} state={state} />;
  const a = state.academy;
  const t = state.teachers.find((x) => x.id === course.instructorId);
  const enrolled = state.enrolments.some((e) => e.courseId === course.id && e.studentId === state.session.studentId);

  return (
    <div className="min-h-dvh bg-background">
      <PrototypeRibbon />
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
          <Link href={`/academy/${a.slug}`} className="flex items-center gap-2 text-sm font-medium"><ArrowLeft className="h-4 w-4" /> {a.name}</Link>
          <Link href="/sign-in?role=student" className="text-sm text-muted-foreground hover:text-foreground">Student sign in</Link>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: a.primaryColor }}>{course.category} · {course.level}</div>
          <h1 className="mt-3 text-[2.1rem] font-semibold leading-tight tracking-tight">{course.title}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{course.subtitle}</p>
          <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><BookOpen className="h-4 w-4" /> {lessonCount(course)} lessons</span>
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {formatMinutes(courseMinutes(course))}</span>
            <span className="flex items-center gap-1.5"><BarChart3 className="h-4 w-4" /> {course.level}</span>
          </div>
          <div className="mt-8 aspect-[16/8] overflow-hidden rounded-2xl lg:hidden"><CoverArt preset={course.coverPreset} image={course.cover} title={course.title} /></div>
          <section className="mt-10">
            <h2 className="text-lg font-semibold">About this course</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">{course.description}</p>
          </section>
          {course.objectives.length > 0 && (
            <section className="mt-10 rounded-2xl border bg-surface/50 p-6">
              <h2 className="text-lg font-semibold">What you&apos;ll learn</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {course.objectives.map((o) => <li key={o} className="flex gap-2.5 text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: a.primaryColor }} /> {o}</li>)}
              </ul>
            </section>
          )}
          <section className="mt-10">
            <h2 className="text-lg font-semibold">Curriculum</h2>
            <Accordion type="multiple" defaultValue={[course.sections[0]?.id]} className="mt-4 rounded-2xl border">
              {course.sections.map((s, i) => (
                <AccordionItem key={s.id} value={s.id} className="px-5 last:border-b-0">
                  <AccordionTrigger className="text-left"><span><span className="text-muted-foreground">Section {i + 1} · </span>{s.title} <span className="ml-1 text-xs font-normal text-muted-foreground">({s.lessons.length} lessons)</span></span></AccordionTrigger>
                  <AccordionContent>
                    <ul className="space-y-2">
                      {s.lessons.map((l) => (
                        <li key={l.id} className="flex items-center justify-between gap-3 text-sm">
                          <span className="flex min-w-0 items-center gap-2">{l.type === "video" ? <PlayCircle className="h-4 w-4 shrink-0 text-muted-foreground" /> : <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />}<span className="truncate">{l.title}</span></span>
                          <span className="shrink-0 text-xs text-muted-foreground tabular">{l.durationMin}m</span>
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
          {t && (
            <section className="mt-10">
              <h2 className="text-lg font-semibold">Your instructor</h2>
              <div className="mt-4 flex gap-4 rounded-2xl border p-5">
                <PersonAvatar name={t.name} size="lg" />
                <div><div className="font-semibold">{t.name}</div><div className="text-sm" style={{ color: a.primaryColor }}>{t.title}</div><p className="mt-2 text-sm text-muted-foreground">{t.bio}</p></div>
              </div>
            </section>
          )}
        </div>
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
            <div className="hidden aspect-video lg:block"><CoverArt preset={course.coverPreset} image={course.cover} title={course.title} /></div>
            <div className="p-6">
              <div className="text-3xl font-semibold tabular">{course.price === 0 ? "Free" : formatMoney(course.price, a.currency)}</div>
              <p className="mt-1 text-xs text-muted-foreground">One-time payment · lifetime access</p>
              {enrolled ? (
                <Link href={`/learn/courses/${course.id}`} className="mt-5 flex h-11 w-full items-center justify-center rounded-lg text-sm font-medium text-white" style={{ background: a.primaryColor }}>Continue learning</Link>
              ) : (
                <Link href={`/academy/${a.slug}/checkout/${course.id}`} className="mt-5 flex h-11 w-full items-center justify-center rounded-lg text-sm font-medium text-white" style={{ background: a.primaryColor }}>{a.enrolment === "open" ? (course.price === 0 ? "Enrol for free" : "Enrol now") : a.enrolment === "approval" ? "Apply to enrol" : "Request an invitation"}</Link>
              )}
              <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
                <li className="flex gap-2"><Check className="h-4 w-4" /> {lessonCount(course)} lessons, {formatMinutes(courseMinutes(course))} of content</li>
                <li className="flex gap-2"><Check className="h-4 w-4" /> Assignments and quizzes with feedback</li>
                <li className="flex gap-2"><Check className="h-4 w-4" /> Works on phone, tablet and desktop</li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
