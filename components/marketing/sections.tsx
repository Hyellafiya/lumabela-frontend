"use client";

import Link from "next/link";
import * as React from "react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Reveal } from "@/components/shared/ui-bits";
import { cn } from "@/lib/utils";

export function SectionHeading({ eyebrow, title, description, align = "left", className }: { eyebrow?: string; title: React.ReactNode; description?: string; align?: "left" | "center"; className?: string }) {
  return (
    <Reveal className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <div className="eyebrow mb-3 text-primary">{eyebrow}</div>}
      <h2 className="display text-[2.1rem] sm:text-[2.75rem]">{title}</h2>
      {description && <p className="mt-4 text-[1.02rem] leading-relaxed text-muted-foreground">{description}</p>}
    </Reveal>
  );
}

export function PageHero({ eyebrow, title, description, children }: { eyebrow: string; title: React.ReactNode; description: string; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b">
      <div className="pointer-events-none absolute inset-0 grid-bg [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 glow-lumen" />
      <div className="container relative py-20 sm:py-24">
        <div className="eyebrow mb-4 text-primary">{eyebrow}</div>
        <h1 className="display max-w-3xl text-[2.6rem] sm:text-[3.6rem]">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{description}</p>
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}

export const plans = [
  {
    id: "starter", name: "Starter", ngn: 0, usd: 0, blurb: "For tutors validating their first online course.",
    features: ["1 academy page", "Up to 3 published courses", "Up to 50 students", "Assignments and quizzes", "50 AI credits / month"],
  },
  {
    id: "growth", name: "Growth", ngn: 15000, usd: 19, blurb: "For established tutors running paid cohorts.", popular: true,
    features: ["Everything in Starter", "Unlimited courses", "Up to 500 students", "Up to 5 teachers", "Course payments and payouts", "500 AI credits / month"],
  },
  {
    id: "academy", name: "Academy", ngn: 45000, usd: 59, blurb: "For academies and centres with a teaching team.",
    features: ["Everything in Growth", "Unlimited students", "Unlimited teachers and roles", "Advanced analytics", "Priority support", "2,000 AI credits / month"],
  },
] as const;

export function PricingTable({ compact = false }: { compact?: boolean }) {
  const [yearly, setYearly] = React.useState(false);
  const [currency, setCurrency] = React.useState<"NGN" | "USD">("NGN");
  const price = (p: (typeof plans)[number]) => {
    const base = currency === "NGN" ? p.ngn : p.usd;
    const v = yearly ? Math.round(base * 10) : base;
    if (v === 0) return "Free";
    return currency === "NGN" ? `₦${v.toLocaleString()}` : `$${v.toLocaleString()}`;
  };
  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
        <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-full border bg-card p-1 text-sm shadow-xs">
          {[["Monthly", false], ["Yearly · 2 months free", true]].map(([l, v]) => (
            <button key={String(l)} role="radio" aria-checked={yearly === v} onClick={() => setYearly(v as boolean)} className={cn("rounded-full px-4 py-1.5 transition-colors", yearly === v ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>
              {l as string}
            </button>
          ))}
        </div>
        <div role="radiogroup" aria-label="Currency" className="inline-flex rounded-full border bg-card p-1 text-sm shadow-xs">
          {(["NGN", "USD"] as const).map((c) => (
            <button key={c} role="radio" aria-checked={currency === c} onClick={() => setCurrency(c)} className={cn("rounded-full px-3.5 py-1.5 transition-colors", currency === c ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.06}>
            <div className={cn("relative flex h-full flex-col rounded-2xl border bg-card p-6 shadow-xs", "popular" in p && p.popular && "border-primary/40 shadow-glow")}>
              {"popular" in p && p.popular && <span className="absolute -top-3 left-6 rounded-full bg-primary px-2.5 py-0.5 text-[0.7rem] font-medium text-primary-foreground">Most popular</span>}
              <h3 className="text-base font-semibold">{p.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{p.blurb}</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-4xl font-semibold tracking-[-0.03em] tabular">{price(p)}</span>
                {price(p) !== "Free" && <span className="text-sm text-muted-foreground">/{yearly ? "year" : "month"}</span>}
              </div>
              {!compact && (
                <ul className="mt-6 space-y-2.5 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{f}</li>
                  ))}
                </ul>
              )}
              <div className="mt-auto pt-7">
                <Button asChild className="w-full" variant={"popular" in p && p.popular ? "default" : "outline"} size="lg">
                  <Link href={`/get-started?plan=${p.id}`}>{p.ngn === 0 ? "Start free" : `Choose ${p.name}`}</Link>
                </Button>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-muted-foreground">Prototype pricing for illustration only. Plans and limits will be confirmed with educators before launch. No payment is taken in this demo.</p>
    </div>
  );
}

export const faqs = [
  ["Do I need technical skills to set up my academy?", "No. The academy builder walks you through your name, branding and settings, then publishes a ready-made academy page. You can change anything later without touching code."],
  ["Can I keep my own brand?", "Yes. Your academy page uses your logo, colours, cover image and description. Students see your academy first, with Lumabela running quietly in the background."],
  ["How do students pay for courses?", "Lumabela is designed to connect to a supported payment provider so students can pay at checkout, with access granted after a verified payment. In this prototype, checkout and transactions are simulated."],
  ["Does Lumabela replace Zoom or Google Meet?", "No. You schedule classes, track attendance and share meeting links from Lumabela, while the live session runs in the meeting tool you already use."],
  ["How does the AI Studio work?", "AI tools draft quizzes, notes, lesson outlines and feedback from your own course material. Everything is a draft for you to review and edit — nothing is published or graded automatically. In this prototype, AI responses are simulated."],
  ["Can I add other teachers to my academy?", "Yes. Invite teachers, assign them to courses and choose what each person can do, such as grading work, managing students or viewing payments."],
  ["Will it work on mobile phones?", "Yes. Both the educator workspace and the student portal are designed mobile-first, so you and your students can work comfortably from an Android phone."],
] as const;

export function FAQ() {
  return (
    <Accordion type="single" collapsible className="divide-y rounded-2xl border bg-card px-5 shadow-xs">
      {faqs.map(([q, a], i) => (
        <AccordionItem key={i} value={`f${i}`} className="border-0">
          <AccordionTrigger className="py-5 text-left text-[0.95rem] font-medium hover:no-underline">{q}</AccordionTrigger>
          <AccordionContent className="pb-5 text-[0.95rem] leading-relaxed text-muted-foreground">{a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function FinalCTA() {
  return (
    <section className="container py-20 sm:py-28">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-[hsl(165_60%_12%)] px-6 py-16 text-center text-[hsl(40_30%_96%)] sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute inset-0 opacity-50" style={{ background: "radial-gradient(50% 70% at 50% 0%, hsl(36 92% 55% / 0.35), transparent 70%)" }} />
          <svg className="pointer-events-none absolute -bottom-24 left-1/2 w-[900px] -translate-x-1/2 opacity-30" viewBox="0 0 900 300" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx="450" cy="320" r={120 + i * 60} fill="none" stroke="hsl(40 80% 75%)" strokeWidth="1" />)}
          </svg>
          <div className="relative">
            <h2 className="display mx-auto max-w-2xl text-[2.3rem] sm:text-[3.2rem]">Your academy deserves a proper home.</h2>
            <p className="mx-auto mt-4 max-w-xl text-[1.02rem] text-[hsl(40_20%_85%)]">Bring your courses, students and teaching team together. Explore the full prototype in under a minute — no account required.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="xl" variant="lumen"><Link href="/get-started">Build Your Academy <ArrowRight /></Link></Button>
              <Button asChild size="xl" variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"><Link href="/academy/brightpath">See a sample academy</Link></Button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
