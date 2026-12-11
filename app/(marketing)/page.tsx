import Link from "next/link";
import {
  ArrowRight, BookOpen, Brush, CalendarClock, CreditCard, GraduationCap, Layers, LineChart, MessageSquare,
  ShieldCheck, Smartphone, Sparkles, Users, Building2, UserRound, Puzzle, Wallet, Clock3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardPreview } from "@/components/marketing/dashboard-preview";
import { AiMock, BuilderMock, CourseBuilderMock, PaymentsMock, StudentsMock } from "@/components/marketing/mocks";
import { FAQ, FinalCTA, PricingTable, SectionHeading } from "@/components/marketing/sections";
import { FadeIn, Reveal } from "@/components/shared/ui-bits";

function Feature({ id, eyebrow, title, description, bullets, visual, flip }: { id?: string; eyebrow: string; title: string; description: string; bullets: [React.ElementType, string][]; visual: React.ReactNode; flip?: boolean }) {
  return (
    <section id={id} className="container py-16 sm:py-24">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className={flip ? "lg:order-2" : ""}>
          <SectionHeading eyebrow={eyebrow} title={title} description={description} />
          <Reveal delay={0.08}>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {bullets.map(([Icon, text]) => (
                <li key={text} className="flex gap-3 text-sm">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border bg-card text-primary shadow-xs"><Icon className="h-4 w-4" /></span>
                  <span className="pt-1.5 leading-snug">{text}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <Reveal delay={0.1} className={flip ? "lg:order-1" : ""}>
          <div className="relative">
            <div className="pointer-events-none absolute -inset-6 rounded-[2rem] glow-ink opacity-70" />
            <div className="relative">{visual}</div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      {/* 1. Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 grid-bg [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] glow-lumen" />
        <div className="container relative pb-10 pt-16 sm:pt-24">
          <FadeIn className="mx-auto max-w-3xl text-center">
            <Link href="/product#ai" className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border bg-card/80 px-3 py-1 text-xs text-muted-foreground shadow-xs backdrop-blur transition-colors hover:text-foreground">
              <Sparkles className="h-3.5 w-3.5 text-lumen" /> AI Studio for educators, built on your own course material <ArrowRight className="h-3 w-3" />
            </Link>
            <h1 className="display text-[3rem] leading-[1] sm:text-[4.6rem]">
              Your Academy. Your Brand.<br className="hidden sm:block" /> <span className="italic text-primary">Your Future.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Everything you need to create, manage and grow your online academy. Bring your courses, students, educators and AI-powered learning tools together in one place.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="xl" variant="ink"><Link href="/get-started">Build Your Academy <ArrowRight /></Link></Button>
              <Button asChild size="xl" variant="outline"><Link href="/product">Explore Lumabela</Link></Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Interactive prototype · no sign-up or payment details needed</p>
          </FadeIn>
          <FadeIn delay={0.15} className="relative mx-auto mt-14 max-w-5xl">
            <div className="pointer-events-none absolute -inset-x-10 -bottom-10 top-10 rounded-[3rem] bg-primary/10 blur-3xl" />
            <DashboardPreview className="relative" />
          </FadeIn>
        </div>
      </section>

      {/* 2. Product showcase */}
      <section className="border-y bg-surface/50">
        <div className="container py-16 sm:py-20">
          <SectionHeading align="center" eyebrow="One workspace" title="Everything an academy runs on" description="Replace the patchwork of chat groups, spreadsheets, shared drives and manual payment checks with one connected system." />
          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[
              [Brush, "Academy website", "Branded public page and course catalogue"],
              [BookOpen, "Courses", "Sections, lessons, video and resources"],
              [Users, "Students", "Directory, enrolments and progress"],
              [GraduationCap, "Teachers", "Roles, permissions and assignments"],
              [CalendarClock, "Classes", "Scheduling, links and attendance"],
              [Layers, "Assessments", "Assignments, quizzes and grading"],
              [Sparkles, "AI Studio", "Drafts quizzes, notes and feedback"],
              [CreditCard, "Payments", "Checkout, transactions and billing"],
              [LineChart, "Analytics", "Enrolment, engagement and revenue"],
              [MessageSquare, "Messages", "Conversations and notifications"],
            ].map(([Icon, t, d], i) => {
              const I = Icon as React.ElementType;
              return (
                <Reveal key={t as string} delay={i * 0.03}>
                  <div className="h-full rounded-xl border bg-card p-4 shadow-xs transition-shadow hover:shadow-soft">
                    <I className="h-5 w-5 text-primary" />
                    <div className="mt-3 text-sm font-semibold">{t as string}</div>
                    <div className="mt-1 text-xs leading-relaxed text-muted-foreground">{d as string}</div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Why Lumabela */}
      <section className="container py-16 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <SectionHeading eyebrow="Why Lumabela" title="Run your academy like a business, not a group chat." description="Most educators teach brilliantly and administer painfully. Lumabela gives you the structure of a professional academy without needing a technical team." />
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              [Building2, "Your brand, front and centre", "Students meet your academy, your colours and your teachers — not a marketplace of competitors."],
              [Puzzle, "Connected, not cobbled together", "Courses, enrolments, classes, grades and payments share one record of every learner."],
              [ShieldCheck, "Responsible by design", "Clear roles and permissions, visible payment status and AI that only drafts — you stay in control."],
              [Smartphone, "Built for phones first", "Comfortable on an Android phone for you and your students, with no app install required."],
            ].map(([Icon, t, d], i) => {
              const I = Icon as React.ElementType;
              return (
                <Reveal key={t as string} delay={i * 0.05}>
                  <div className="h-full rounded-2xl border bg-card p-6 shadow-xs">
                    <I className="h-5 w-5 text-primary" />
                    <h3 className="mt-4 font-semibold">{t as string}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d as string}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4–8. Feature deep dives */}
      <div className="border-t">
        <Feature id="builder" eyebrow="Academy builder" title="Launch a branded academy in an afternoon" description="A guided four-step builder turns your name, logo and colours into a public academy page with a course catalogue and enrolment buttons." bullets={[[Brush, "Logo, colours and cover image"], [Layers, "Custom public academy link"], [ShieldCheck, "Open, approval or invite-only enrolment"], [Smartphone, "Live preview on desktop and mobile"]]} visual={<BuilderMock />} />
        <Feature id="courses" flip eyebrow="Course management" title="Structure knowledge the way you teach it" description="Build courses from sections and lessons, mix text and video, attach resources and learning objectives, then publish when you are ready." bullets={[[BookOpen, "Sections, lessons and objectives"], [Layers, "Drag-free reordering on any device"], [Clock3, "Draft, preview and publish"], [Wallet, "Set a price per course"]]} visual={<CourseBuilderMock />} />
        <Feature id="students" eyebrow="Student management" title="Know every learner, not just a headcount" description="A single profile for each student shows enrolments, course progress, assignment performance and account status." bullets={[[Users, "Searchable, filterable directory"], [LineChart, "Progress across every course"], [GraduationCap, "Grades and feedback history"], [MessageSquare, "Message students directly"]]} visual={<StudentsMock />} />
        <Feature id="ai" flip eyebrow="AI-powered education" title="AI that works from your material — and waits for your approval" description="Generate draft quizzes, revision notes, lesson outlines and feedback from your own lessons. Every result is editable and labelled as a draft." bullets={[[Sparkles, "Quiz and notes generators"], [BookOpen, "Lesson outline assistant"], [MessageSquare, "Course-grounded student assistant"], [ShieldCheck, "Educator review before anything is shared"]]} visual={<AiMock />} />
        <Feature id="payments" eyebrow="Payments & business" title="Get paid without chasing transfers" description="Price your courses, give students a clean checkout and see every transaction with a clear status — paid, pending, failed or refunded." bullets={[[CreditCard, "Course checkout"], [Wallet, "Transaction history and payouts"], [LineChart, "Revenue trends"], [ShieldCheck, "Access granted after verified payment"]]} visual={<PaymentsMock />} />
      </div>

      {/* 9–10. Solutions */}
      <section className="border-y bg-surface/50">
        <div className="container py-16 sm:py-24">
          <SectionHeading align="center" eyebrow="Solutions" title="Made for the way you teach" />
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            {[
              { icon: UserRound, title: "Independent tutors", href: "/solutions#tutors", body: "You already have paying students. Give them a professional home: one link for your courses, schedule, materials and payments — and win back the evenings you spend on admin.", points: ["Publish your first course in a day", "Collect course fees with clear receipts", "Share one academy link instead of ten chat groups"] },
              { icon: Building2, title: "Online academies & coaching centres", href: "/solutions#academies", body: "Coordinate a teaching team across multiple courses and cohorts. Assign teachers, control permissions and see the whole academy's performance at a glance.", points: ["Roles for owners, teachers and assistants", "Academy-wide analytics and revenue", "Consistent branding across every course"] },
            ].map((s, i) => (
              <Reveal key={s.title} delay={i * 0.06}>
                <div className="flex h-full flex-col rounded-2xl border bg-card p-7 shadow-xs sm:p-9">
                  <s.icon className="h-6 w-6 text-primary" />
                  <h3 className="display mt-5 text-[1.9rem]">{s.title}</h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{s.body}</p>
                  <ul className="mt-6 space-y-2 text-sm">
                    {s.points.map((p) => <li key={p} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lumen" />{p}</li>)}
                  </ul>
                  <div className="mt-auto pt-8">
                    <Button asChild variant="outline"><Link href={s.href}>Learn more <ArrowRight /></Link></Button>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Pricing */}
      <section id="pricing" className="container py-16 sm:py-24">
        <SectionHeading align="center" eyebrow="Pricing" title="Simple plans that grow with you" description="Start free while you validate, then upgrade when your academy grows." className="mb-10" />
        <PricingTable />
      </section>

      {/* 12. FAQ */}
      <section className="border-t bg-surface/50">
        <div className="container grid gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.6fr]">
          <SectionHeading eyebrow="FAQ" title="Questions educators ask us" description="Can't find what you're looking for? Explore the prototype — every part of it is clickable." />
          <Reveal><FAQ /></Reveal>
        </div>
      </section>

      {/* 13. Final CTA */}
      <FinalCTA />
    </>
  );
}
