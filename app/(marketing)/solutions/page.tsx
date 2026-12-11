import Link from "next/link";
import { ArrowRight, Building2, Briefcase, School, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero, FinalCTA } from "@/components/marketing/sections";
import { Reveal } from "@/components/shared/ui-bits";

export const metadata = { title: "Solutions" };

const segments = [
  { id: "tutors", icon: UserRound, title: "Independent tutors", problem: "You teach paying students across chat groups, video calls, shared folders and bank transfers. Admin eats your evenings.", solution: ["One branded academy link for everything", "Courses and materials students can revisit", "Scheduled classes with attendance tracking", "Clear payment status for every student"] },
  { id: "academies", icon: Building2, title: "Online academies", problem: "Multiple courses, cohorts and teachers make it hard to keep quality and branding consistent.", solution: ["Teacher roles and granular permissions", "Course assignment per teacher", "Academy-wide analytics and revenue", "Consistent brand across every course"] },
  { id: "centres", icon: School, title: "Coaching centres", problem: "Exam preparation needs structure: timetables, practice, marking and progress reports.", solution: ["Weekly class calendar", "Timed quizzes with instant results", "Assignment marking with feedback", "Progress tracking per student"] },
  { id: "training", icon: Briefcase, title: "Training organisations", problem: "Professional programmes need polished delivery and clean records of who completed what.", solution: ["Structured courses with objectives", "Completion tracking", "Invite-only or approval-based enrolment", "Exportable records (planned)"] },
];

export default function SolutionsPage() {
  return (
    <>
      <PageHero eyebrow="Solutions" title="One platform, shaped around how you teach" description="Whether you tutor ten students or run a team of twenty teachers, Lumabela adapts to your academy's size and structure." />
      <div className="container space-y-6 py-16">
        {segments.map((s, i) => (
          <Reveal key={s.id} delay={i * 0.03}>
            <section id={s.id} className="grid scroll-mt-24 gap-8 rounded-2xl border bg-card p-7 shadow-xs sm:p-10 lg:grid-cols-[1fr_1.1fr]">
              <div>
                <s.icon className="h-6 w-6 text-primary" />
                <h2 className="display mt-4 text-[2rem]">{s.title}</h2>
                <p className="mt-3 leading-relaxed text-muted-foreground">{s.problem}</p>
                <Button asChild variant="outline" className="mt-6"><Link href={`/get-started?type=${s.id}`}>Start as {s.title.toLowerCase()} <ArrowRight /></Link></Button>
              </div>
              <ul className="grid content-start gap-3 sm:grid-cols-2">
                {s.solution.map((p) => (
                  <li key={p} className="rounded-xl border bg-surface/60 p-4 text-sm">{p}</li>
                ))}
              </ul>
            </section>
          </Reveal>
        ))}
      </div>
      <FinalCTA />
    </>
  );
}
