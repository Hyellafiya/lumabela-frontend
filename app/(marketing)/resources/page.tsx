"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageHero, FinalCTA } from "@/components/marketing/sections";
import { CoverArt } from "@/components/shared/cover-art";
import { cn } from "@/lib/utils";

const guides = [
  { t: "Planning your first paid online course", c: "Getting started", p: "aurora", m: 8, d: "Choose a focused outcome, structure modules and decide what live support to include." },
  { t: "Moving students from chat groups to an academy", c: "Operations", p: "tide", m: 6, d: "A gentle migration plan that keeps existing students engaged." },
  { t: "Writing quiz questions that actually test understanding", c: "Teaching", p: "paper", m: 10, d: "Plausible distractors, one idea per question and feedback that teaches." },
  { t: "Pricing a course for local and international students", c: "Business", p: "grid", m: 7, d: "Value-based pricing, cohort discounts and multi-currency considerations." },
  { t: "Using AI drafts responsibly in your teaching", c: "AI", p: "orbit", m: 9, d: "Where AI saves time, where it doesn't, and why review always matters." },
  { t: "Running engaging live classes on any meeting tool", c: "Teaching", p: "ember", m: 5, d: "Attendance, interaction and recordings without a custom video platform." },
];
const cats = ["All", "Getting started", "Teaching", "Operations", "Business", "AI"];

export default function ResourcesPage() {
  const [q, setQ] = React.useState("");
  const [cat, setCat] = React.useState("All");
  const list = guides.filter((g) => (cat === "All" || g.c === cat) && (g.t + g.d).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHero eyebrow="Resources" title="Guides for building a better academy" description="Practical playbooks for planning, teaching and growing online. Sample editorial content for the prototype." />
      <section className="container py-12">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={cn("rounded-full border px-3.5 py-1.5 text-sm transition-colors", cat === c ? "border-foreground bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground")}>{c}</button>
            ))}
          </div>
          <div className="relative sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input aria-label="Search guides" placeholder="Search guides" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
          </div>
        </div>
        {list.length === 0 ? (
          <div className="rounded-xl border border-dashed p-12 text-center text-sm text-muted-foreground"><BookOpen className="mx-auto mb-3 h-5 w-5" />No guides match “{q}”.</div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((g) => (
              <article key={g.t} className="group overflow-hidden rounded-2xl border bg-card shadow-xs transition-shadow hover:shadow-soft">
                <div className="aspect-[16/8]"><CoverArt preset={g.p} /></div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground"><span className="font-medium text-primary">{g.c}</span>·<span>{g.m} min read</span></div>
                  <h3 className="mt-2 font-semibold leading-snug">{g.t}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{g.d}</p>
                  <Link href="/get-started" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">Try it in the prototype <ArrowUpRight className="h-3.5 w-3.5" /></Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      <FinalCTA />
    </>
  );
}
