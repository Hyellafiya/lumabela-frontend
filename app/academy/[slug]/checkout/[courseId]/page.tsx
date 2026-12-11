"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, CheckCircle2, CreditCard, Loader2, Lock, Smartphone, XCircle } from "lucide-react";
import { toast } from "sonner";
import { AcademyNotFound, PrototypeRibbon, useAcademyFromSlug } from "@/components/academy/academy-gate";
import { FieldError, LoadingScreen, SampleBadge } from "@/components/shared/ui-bits";
import { CoverArt } from "@/components/shared/cover-art";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn, formatMoney, sleep, uid } from "@/lib/utils";
import type { Transaction } from "@/types";

type Method = Transaction["method"];
type Phase = "form" | "processing" | "success" | "failed";

export default function CheckoutPage() {
  const { state, hydrated, match, slug, courseId, mutate } = useAcademyFromSlug();
  const router = useRouter();
  const student = state.students.find((s) => s.id === state.session.studentId);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [method, setMethod] = React.useState<Method>("card");
  const [outcome, setOutcome] = React.useState<"success" | "failure">("success");
  const [phase, setPhase] = React.useState<Phase>("form");
  const [ref, setRef] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  React.useEffect(() => { if (student) { setName(student.name); setEmail(student.email); } }, [student]);

  if (!hydrated) return <LoadingScreen />;
  const course = state.courses.find((c) => c.id === courseId && c.status === "published");
  if (!match || !course) return <AcademyNotFound slug={slug} state={state} />;
  const a = state.academy;
  const free = course.price === 0;
  const already = state.enrolments.some((e) => e.courseId === course.id && e.studentId === state.session.studentId);

  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (name.trim().length < 2) er.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(email)) er.email = "Enter a valid email address.";
    setErrors(er);
    if (Object.keys(er).length) return;
    setPhase("processing");
    await sleep(1600);
    const reference = `LMB-SAMPLE-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    setRef(reference);
    const ok = free || outcome === "success";
    mutate((d) => {
      const sid = d.session.studentId;
      if (!free) d.transactions.unshift({ id: uid("tx"), studentId: sid, courseId: course.id, amount: course.price, currency: a.currency, status: ok ? "paid" : "failed", method, reference, createdAt: new Date().toISOString() });
      if (ok && !d.enrolments.some((x) => x.courseId === course.id && x.studentId === sid)) {
        d.enrolments.push({ id: uid("en"), studentId: sid, courseId: course.id, enrolledAt: new Date().toISOString(), status: "active", completedLessonIds: [] });
        const sname = d.students.find((s) => s.id === sid)?.name ?? name;
        d.activities.unshift({ id: uid("act"), kind: "enrolment", text: `${sname} enrolled in ${course.title}`, at: new Date().toISOString() });
        d.notifications.unshift({ id: uid("n"), audience: "educator", kind: "payment", title: free ? "New free enrolment" : "Sample payment received", body: `${sname} · ${course.title}`, at: new Date().toISOString(), read: false, href: "/studio/payments" });
      }
    });
    setPhase(ok ? "success" : "failed");
    if (ok) toast.success("Enrolment confirmed (simulated)"); else toast.error("Simulated payment failed");
  };

  return (
    <div className="min-h-dvh bg-surface/40">
      <PrototypeRibbon />
      <header className="border-b bg-background">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-5">
          <Link href={`/academy/${a.slug}/courses/${course.id}`} className="flex items-center gap-2 text-sm font-medium"><ArrowLeft className="h-4 w-4" /> Back to course</Link>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="h-3.5 w-3.5" /> Simulated checkout</span>
        </div>
      </header>
      <main className="mx-auto grid max-w-4xl gap-6 px-5 py-8 md:grid-cols-[1fr_320px]">
        <section className="rounded-2xl border bg-card p-6 shadow-xs">
          {phase === "form" || phase === "processing" ? (
            already ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
                <h1 className="mt-3 text-lg font-semibold">You&apos;re already enrolled</h1>
                <Button className="mt-5" onClick={() => router.push(`/learn/courses/${course.id}`)}>Go to course</Button>
              </div>
            ) : (
              <form onSubmit={pay} noValidate className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h1 className="text-lg font-semibold">{free ? "Confirm your enrolment" : "Checkout"}</h1>
                  <SampleBadge label="No real payment" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><Label htmlFor="n">Full name</Label><Input id="n" className="mt-1.5" value={name} onChange={(e) => setName(e.target.value)} /><FieldError message={errors.name} /></div>
                  <div><Label htmlFor="e">Email</Label><Input id="e" type="email" className="mt-1.5" value={email} onChange={(e) => setEmail(e.target.value)} /><FieldError message={errors.email} /></div>
                </div>
                {!free && (
                  <>
                    <div>
                      <Label>Payment method</Label>
                      <div role="radiogroup" className="mt-2 grid gap-2 sm:grid-cols-3">
                        {([["card", "Card", CreditCard], ["bank_transfer", "Bank transfer", Building2], ["ussd", "USSD", Smartphone]] as const).map(([v, l, I]) => (
                          <button key={v} type="button" role="radio" aria-checked={method === v} onClick={() => setMethod(v)} className={cn("flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2.5 text-sm", method === v && "border-primary bg-primary-soft/40 ring-1 ring-primary")}><I className="h-4 w-4" /> {l}</button>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-xl border border-dashed bg-surface/60 p-4 text-sm text-muted-foreground">
                      {method === "card" && "In production, a secure hosted card form from the payment provider (e.g. Paystack) would appear here. No card details are collected in this prototype."}
                      {method === "bank_transfer" && "In production, a one-time virtual account number would be generated for this transfer. Nothing is generated here."}
                      {method === "ussd" && "In production, a USSD code for your bank would be shown here. This prototype only simulates the result."}
                    </div>
                    <div>
                      <Label>Simulated outcome</Label>
                      <div className="mt-2 flex gap-2">
                        {(["success", "failure"] as const).map((o) => (
                          <button key={o} type="button" aria-pressed={outcome === o} onClick={() => setOutcome(o)} className={cn("rounded-full border px-3 py-1 text-xs capitalize", outcome === o && "border-foreground bg-foreground text-background")}>{o}</button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
                <Button type="submit" size="lg" className="w-full" disabled={phase === "processing"}>
                  {phase === "processing" ? <><Loader2 className="animate-spin" /> Processing sample payment…</> : free ? "Confirm enrolment" : `Pay ${formatMoney(course.price, a.currency)} (simulated)`}
                </Button>
              </form>
            )
          ) : phase === "success" ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
              <h1 className="mt-4 text-xl font-semibold">You&apos;re enrolled!</h1>
              <p className="mt-2 text-sm text-muted-foreground">{free ? "Your free enrolment is confirmed." : <>Sample payment reference <span className="font-mono">{ref}</span>. No money was charged.</>}</p>
              <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
                <Button asChild><Link href={`/learn/courses/${course.id}`}>Start learning</Link></Button>
                <Button asChild variant="outline"><Link href={`/academy/${a.slug}`}>Back to academy</Link></Button>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center">
              <XCircle className="mx-auto h-12 w-12 text-destructive" />
              <h1 className="mt-4 text-xl font-semibold">Payment didn&apos;t go through</h1>
              <p className="mt-2 text-sm text-muted-foreground">This was a simulated failure (reference <span className="font-mono">{ref}</span>). It now appears as a failed sample transaction in the educator&apos;s Payments page.</p>
              <Button className="mt-6" onClick={() => setPhase("form")}>Try again</Button>
            </div>
          )}
        </section>
        <aside className="h-fit overflow-hidden rounded-2xl border bg-card shadow-xs">
          <div className="aspect-video"><CoverArt preset={course.coverPreset} image={course.cover} title={course.title} /></div>
          <div className="space-y-3 p-5 text-sm">
            <div className="font-semibold">{course.title}</div>
            <div className="flex justify-between text-muted-foreground"><span>Course price</span><span className="tabular">{free ? "Free" : formatMoney(course.price, a.currency)}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>Fees</span><span className="tabular">{formatMoney(0, a.currency)}</span></div>
            <div className="flex justify-between border-t pt-3 font-semibold"><span>Total</span><span className="tabular">{free ? "Free" : formatMoney(course.price, a.currency)}</span></div>
            <p className="text-xs text-muted-foreground">Sold by {a.name}. Prototype checkout — no payment provider is connected.</p>
          </div>
        </aside>
      </main>
    </div>
  );
}
