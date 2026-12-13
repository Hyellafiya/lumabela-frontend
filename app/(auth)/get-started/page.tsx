"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Briefcase, Building2, Check, Loader2, School, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FieldError } from "@/components/shared/ui-bits";
import { useStore } from "@/lib/store";
import { cn, slugify, sleep } from "@/lib/utils";
import type { Session } from "@/types";
import { academyCategories } from "@/data/constants";

const types: { id: Session["accountType"]; title: string; text: string; icon: React.ElementType }[] = [
  { id: "tutor", title: "Independent tutor", text: "I teach my own students, one-to-one or in small groups.", icon: UserRound },
  { id: "academy", title: "Online academy", text: "We run multiple courses with a small teaching team.", icon: Building2 },
  { id: "school", title: "Coaching centre", text: "We prepare learners for exams with timetabled classes.", icon: School },
  { id: "training", title: "Training organisation", text: "We deliver professional or corporate programmes.", icon: Briefcase },
];


function GetStartedInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { mutate } = useStore();
  const [step, setStep] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const [f, setF] = React.useState({
    name: "", email: "", password: "",
    type: (["tutors", "academies", "centres", "training"].indexOf(params.get("type") || "") >= 0 ? ({ tutors: "tutor", academies: "academy", centres: "school", training: "training" } as const)[params.get("type") as "tutors"] : "academy") as Session["accountType"],
    academy: "", category: academyCategories[0], location: "",
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (f.name.trim().length < 2) e.name = "Enter your full name.";
      if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email address.";
      if (f.password.length < 8) e.password = "Use at least 8 characters.";
    }
    if (step === 2) {
      if (f.academy.trim().length < 3) e.academy = "Academy name needs at least 3 characters.";
      if (f.location.trim().length < 2) e.location = "Add a city or country.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = async () => {
    if (!validate()) return;
    if (step < 2) return setStep(step + 1);
    setLoading(true);
    await sleep(900);
    mutate((d) => {
      d.session = { ...d.session, role: "educator", onboarded: true, accountType: f.type };
      d.settings.profile.name = f.name.trim();
      d.settings.profile.email = f.email.trim();
      d.academy.name = f.academy.trim();
      d.academy.slug = slugify(f.academy) || "my-academy";
      d.academy.category = f.category;
      d.academy.location = f.location.trim();
      d.academy.email = f.email.trim();
      d.academy.updatedAt = new Date().toISOString();
      const owner = d.teachers.find((t) => t.role === "owner");
      if (owner) { owner.name = f.name.trim(); owner.email = f.email.trim(); }
    });
    toast.success("Your demo workspace is ready", { description: "Sample courses and students are included so you can explore." });
    router.push("/studio/academy?welcome=1");
  };

  const useSample = async () => {
    setLoading(true);
    await sleep(500);
    mutate((d) => { d.session.role = "educator"; d.session.onboarded = true; });
    router.push("/studio");
  };

  const titles = ["Create your educator workspace", "What best describes you?", "Create your academy profile"];
  return (
    <div className="w-full max-w-xl">
      <div className="mb-5 flex items-center gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-[width] duration-500" style={{ width: step >= i ? "100%" : "0%" }} /></div>
        ))}
      </div>
      <div className="rounded-2xl border bg-card p-6 shadow-lift sm:p-8">
        <div className="eyebrow">Step {step + 1} of 3</div>
        <h1 className="mt-1 text-xl font-semibold tracking-tight">{titles[step]}</h1>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }} className="mt-6">
            {step === 0 && (
              <div className="space-y-4">
                <div><Label htmlFor="n">Full name</Label><Input id="n" className="mt-1.5" value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Amara Okafor" autoComplete="name" /><FieldError message={errors.name} /></div>
                <div><Label htmlFor="e">Work email</Label><Input id="e" type="email" className="mt-1.5" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="you@youracademy.com" autoComplete="email" /><FieldError message={errors.email} /></div>
                <div><Label htmlFor="p">Password</Label><Input id="p" type="password" className="mt-1.5" value={f.password} onChange={(e) => set("password", e.target.value)} autoComplete="new-password" /><FieldError message={errors.password} /><p className="mt-1 text-xs text-muted-foreground">Demo only — your password is never stored.</p></div>
              </div>
            )}
            {step === 1 && (
              <div role="radiogroup" aria-label="Account type" className="grid gap-3 sm:grid-cols-2">
                {types.map((t) => (
                  <button key={t.id} type="button" role="radio" aria-checked={f.type === t.id} onClick={() => set("type", t.id)} className={cn("relative rounded-xl border p-4 text-left transition-all hover:border-foreground/30", f.type === t.id && "border-primary bg-primary-soft/50 ring-1 ring-primary")}>
                    <t.icon className="h-5 w-5 text-primary" />
                    <div className="mt-3 text-sm font-semibold">{t.title}</div>
                    <div className="mt-1 text-xs leading-relaxed text-muted-foreground">{t.text}</div>
                    {f.type === t.id && <Check className="absolute right-3 top-3 h-4 w-4 text-primary" />}
                  </button>
                ))}
              </div>
            )}
            {step === 2 && (
              <div className="space-y-4">
                <div><Label htmlFor="a">Academy name</Label><Input id="a" className="mt-1.5" value={f.academy} onChange={(e) => set("academy", e.target.value)} placeholder="Brightpath Academy" /><FieldError message={errors.academy} />{f.academy && <p className="mt-1 text-xs text-muted-foreground">Your public link: <span className="font-mono text-foreground">lumabela.app/academy/{slugify(f.academy)}</span></p>}</div>
                <div>
                  <Label>Category</Label>
                  <Select value={f.category} onValueChange={(v) => set("category", v)}>
                    <SelectTrigger className="mt-1.5" aria-label="Category"><SelectValue /></SelectTrigger>
                    <SelectContent>{academyCategories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label htmlFor="l">Location</Label><Input id="l" className="mt-1.5" value={f.location} onChange={(e) => set("location", e.target.value)} placeholder="Port Harcourt, Nigeria" /><FieldError message={errors.location} /></div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="mt-8 flex items-center justify-between gap-3">
          {step > 0 ? <Button variant="ghost" onClick={() => setStep(step - 1)}><ArrowLeft /> Back</Button> : <span />}
          <Button onClick={next} disabled={loading} size="lg">{loading && <Loader2 className="animate-spin" />}{step === 2 ? "Create workspace" : "Continue"} {!loading && <ArrowRight />}</Button>
        </div>
      </div>
      <div className="mt-5 flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
        <button onClick={useSample} className="font-medium text-foreground hover:underline" disabled={loading}>Skip and explore the sample academy →</button>
        <span>Already have a workspace? <Link href="/sign-in" className="font-medium text-foreground hover:underline">Sign in</Link></span>
      </div>
    </div>
  );
}

export default function GetStartedPage() {
  return <React.Suspense><GetStartedInner /></React.Suspense>;
}
