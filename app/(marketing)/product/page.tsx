import Link from "next/link";
import { ArrowRight, BarChart3, BookOpen, Brush, CalendarDays, CreditCard, GraduationCap, ListChecks, MessageSquare, Settings, Sparkles, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero, FinalCTA } from "@/components/marketing/sections";
import { AiMock, BuilderMock, CourseBuilderMock, PaymentsMock, StudentsMock } from "@/components/marketing/mocks";
import { Reveal } from "@/components/shared/ui-bits";

export const metadata = { title: "Product" };

const modules = [
  { id: "builder", icon: Brush, title: "Academy builder", text: "A four-step wizard for your academy information, branding, enrolment settings and publishing — with a live preview of your public page.", visual: <BuilderMock /> },
  { id: "courses", icon: BookOpen, title: "Course builder", text: "Create courses with sections, lessons, video links, text content, learning resources and objectives. Reorder lessons, save drafts and publish when ready.", visual: <CourseBuilderMock /> },
  { id: "students", icon: Users, title: "Students", text: "A searchable directory with filters, rich profiles, enrolment history, progress, assignment performance and account status controls.", visual: <StudentsMock /> },
  { id: "ai", icon: Sparkles, title: "AI Studio", text: "Quiz generator, notes generator, lesson assistant, course assistant and feedback assistant. All outputs are editable drafts that you approve.", visual: <AiMock /> },
  { id: "payments", icon: CreditCard, title: "Payments", text: "Course pricing, checkout, payment status, transaction history, subscription plans and payout settings in one place.", visual: <PaymentsMock /> },
];

export default function ProductPage() {
  return (
    <>
      <PageHero eyebrow="Product" title="The complete toolkit for running an online academy" description="Lumabela combines an academy website builder, a focused learning management system and a business dashboard — designed to work together from day one.">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" variant="ink"><Link href="/get-started">Try the prototype <ArrowRight /></Link></Button>
          <Button asChild size="lg" variant="outline"><Link href="/academy/brightpath">View a sample academy</Link></Button>
        </div>
      </PageHero>
      <section className="container py-16">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[[GraduationCap, "Teachers & roles"], [CalendarDays, "Classes & attendance"], [ListChecks, "Assignments & quizzes"], [BarChart3, "Analytics"], [MessageSquare, "Messaging"], [Settings, "Settings & privacy"], [Users, "Student portal"], [Brush, "Public academy"]].map(([I, t]) => {
            const Icon = I as React.ElementType;
            return (
              <div key={t as string} className="flex items-center gap-3 rounded-xl border bg-card p-4 text-sm font-medium shadow-xs">
                <Icon className="h-4 w-4 shrink-0 text-primary" /> {t as string}
              </div>
            );
          })}
        </div>
      </section>
      {modules.map((m, i) => (
        <section key={m.id} id={m.id} className="border-t">
          <div className="container grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-20">
            <Reveal className={i % 2 ? "lg:order-2" : ""}>
              <m.icon className="h-6 w-6 text-primary" />
              <h2 className="display mt-4 text-[2.2rem]">{m.title}</h2>
              <p className="mt-3 max-w-lg leading-relaxed text-muted-foreground">{m.text}</p>
            </Reveal>
            <Reveal delay={0.08} className={i % 2 ? "lg:order-1" : ""}>{m.visual}</Reveal>
          </div>
        </section>
      ))}
      <section id="analytics" className="border-t bg-surface/50">
        <div className="container py-16 text-center">
          <BarChart3 className="mx-auto h-6 w-6 text-primary" />
          <h2 className="display mt-4 text-[2.2rem]">Analytics that answer real questions</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Which course is growing? Who is falling behind? Which quiz questions confuse students? Enrolment, engagement, assessment and revenue charts with date filters.</p>
        </div>
      </section>
      <FinalCTA />
    </>
  );
}
