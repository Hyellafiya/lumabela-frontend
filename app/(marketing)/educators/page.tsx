import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero, FinalCTA, SectionHeading } from "@/components/marketing/sections";
import { Reveal } from "@/components/shared/ui-bits";

export const metadata = { title: "For Educators" };

const steps = [
  ["Create your workspace", "Choose your account type and tell us about your teaching."],
  ["Build your academy", "Add your name, logo, colours and a short description."],
  ["Publish a course", "Organise lessons into sections, add videos and resources."],
  ["Invite students", "Share your academy link or add existing students directly."],
  ["Teach and assess", "Schedule classes, set assignments and run quizzes."],
  ["Grow with insight", "Track progress, engagement and revenue over time."],
];

export default function EducatorsPage() {
  return (
    <>
      <PageHero eyebrow="For educators" title="You bring the expertise. Lumabela handles the rest." description="Built for teachers who already teach — and want a calmer, more professional way to run their academy.">
        <Button asChild size="lg" variant="ink"><Link href="/get-started">Create your workspace <ArrowRight /></Link></Button>
      </PageHero>
      <section className="container py-16 sm:py-20">
        <SectionHeading eyebrow="How it works" title="From first idea to first enrolment" />
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.04}>
              <li className="h-full rounded-2xl border bg-card p-6 shadow-xs">
                <span className="display text-[2.2rem] text-lumen">0{i + 1}</span>
                <h3 className="mt-2 font-semibold">{t}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{d}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>
      <section className="border-t bg-surface/50">
        <div className="container grid gap-10 py-16 sm:py-20 lg:grid-cols-2">
          <SectionHeading eyebrow="Our principles" title="Educators stay in charge" />
          <div className="space-y-5">
            {[["Your students are your students", "Lumabela is not a marketplace. You own your relationships, your brand and your pricing."], ["AI drafts, you decide", "AI tools help you prepare faster, but nothing is published or graded without your review."], ["Transparent payments", "Every transaction has a visible status, and access is designed to follow verified payment."], ["Privacy by default", "Clear roles mean teachers and students only see what they need."]].map(([t, d]) => (
              <Reveal key={t}><div className="border-l-2 border-primary pl-5"><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-muted-foreground">{d}</p></div></Reveal>
            ))}
          </div>
        </div>
      </section>
      <FinalCTA />
    </>
  );
}
