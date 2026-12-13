"use client";

import * as React from "react";
import Link from "next/link";
import { BookOpen, Compass, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CoverArt } from "@/components/shared/cover-art";
import { EmptyState, PageHeader, ProgressBar } from "@/components/shared/ui-bits";
import { useStudent } from "@/lib/student";
import { courseMinutes, formatMinutes, lessonCount } from "@/lib/selectors";

export default function MyCourses() {
  const { state, courses } = useStudent();
  const [tab, setTab] = React.useState("all");
  const list = courses.filter((c) => (tab === "all" ? true : tab === "done" ? c.progress === 100 : c.progress < 100));
  const others = state.courses.filter((c) => c.status === "published" && !courses.some((x) => x.course.id === c.id));
  return (
    <div className="space-y-6">
      <PageHeader title="My courses" description="Everything you're enrolled in, with your progress." actions={<Button asChild variant="outline"><Link href={`/academy/${state.academy.slug}`}><Compass /> Browse academy</Link></Button>} />
      <Tabs value={tab} onValueChange={setTab}><TabsList><TabsTrigger value="all">All ({courses.length})</TabsTrigger><TabsTrigger value="progress">In progress</TabsTrigger><TabsTrigger value="done">Completed</TabsTrigger></TabsList></Tabs>
      {list.length === 0 ? <EmptyState icon={BookOpen} title="Nothing here yet" description={tab === "done" ? "Finish every lesson in a course to see it here." : "Enrol in a course to start learning."} /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map(({ course, progress, enrolment }) => { const t = state.teachers.find((x) => x.id === course.instructorId); return (
            <article key={course.id} className="flex flex-col overflow-hidden rounded-xl border bg-card">
              <CoverArt preset={course.coverPreset} image={course.cover} title={course.title} className="aspect-[16/8] h-auto" />
              <div className="flex flex-1 flex-col p-4">
                <h2 className="font-medium leading-snug">{course.title}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{t?.name} · {lessonCount(course)} lessons · {formatMinutes(courseMinutes(course))}</p>
                <div className="mt-4 flex items-center gap-2"><ProgressBar value={progress} className="flex-1" tone={progress === 100 ? "lumen" : "primary"} /><span className="text-xs tabular text-muted-foreground">{progress}%</span></div>
                <Button asChild className="mt-4 w-full" variant={progress === 100 ? "outline" : "default"}><Link href={`/learn/courses/${course.id}${enrolment.lastLessonId ? `?lesson=${enrolment.lastLessonId}` : ""}`}><PlayCircle /> {progress === 0 ? "Start course" : progress === 100 ? "Review course" : "Continue"}</Link></Button>
              </div>
            </article>); })}
        </div>
      )}
      {others.length > 0 && (
        <section className="space-y-3 pt-4">
          <h2 className="font-semibold">More from {state.academy.name}</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {others.slice(0, 3).map((c) => (
              <Link key={c.id} href={`/academy/${state.academy.slug}/courses/${c.id}`} className="flex items-center gap-3 rounded-xl border bg-card p-3 hover:shadow-soft">
                <CoverArt preset={c.coverPreset} image={c.cover} className="h-14 w-20 shrink-0 rounded-lg" />
                <span className="min-w-0"><span className="line-clamp-1 text-sm font-medium">{c.title}</span><span className="text-xs text-muted-foreground">{c.level} · {lessonCount(c)} lessons</span></span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
