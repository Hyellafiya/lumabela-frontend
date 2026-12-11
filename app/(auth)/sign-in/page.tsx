"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, GraduationCap, Loader2, School } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/shared/ui-bits";
import { useStore } from "@/lib/store";
import { cn, sleep } from "@/lib/utils";

function SignInInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { mutate } = useStore();
  const [role, setRole] = React.useState<"educator" | "student">(params.get("role") === "student" ? "student" : "educator");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = React.useState(false);

  const enter = async (r: "educator" | "student") => {
    setLoading(true);
    await sleep(600);
    mutate((d) => { d.session.role = r; d.session.onboarded = true; });
    toast.success(r === "educator" ? "Welcome to the educator demo workspace" : "Welcome to the student portal demo");
    router.push(r === "educator" ? "/studio" : "/learn");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = "Enter a valid email address.";
    if (password.length < 6) errs.password = "Password must be at least 6 characters.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    enter(role);
  };

  return (
    <div className="w-full max-w-md">
      <div className="rounded-2xl border bg-card p-6 shadow-lift sm:p-8">
        <h1 className="text-xl font-semibold tracking-tight">Sign in to Lumabela</h1>
        <p className="mt-1 text-sm text-muted-foreground">Any email and password will work — this is a demo sign-in, nothing is checked or stored on a server.</p>
        <div role="radiogroup" aria-label="Account" className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-surface p-1">
          {([["educator", "Educator", School], ["student", "Student", GraduationCap]] as const).map(([v, l, I]) => (
            <button key={v} type="button" role="radio" aria-checked={role === v} onClick={() => setRole(v)} className={cn("flex h-10 items-center justify-center gap-2 rounded-lg text-sm transition-all", role === v ? "bg-card font-medium shadow-xs" : "text-muted-foreground")}>
              <I className="h-4 w-4" /> {l}
            </button>
          ))}
        </div>
        <form onSubmit={submit} noValidate className="mt-5 space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={role === "educator" ? "amara@brightpath.academy" : "chidinma.eze@example.com"} className="mt-1.5" aria-invalid={!!errors.email} />
            <FieldError message={errors.email} />
          </div>
          <div>
            <div className="flex items-center justify-between"><Label htmlFor="password">Password</Label><button type="button" onClick={() => toast.info("Password reset is not available in the prototype.")} className="text-xs text-muted-foreground hover:text-foreground">Forgot password?</button></div>
            <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5" aria-invalid={!!errors.password} />
            <FieldError message={errors.password} />
          </div>
          <Button type="submit" className="w-full" size="lg" disabled={loading}>{loading ? <Loader2 className="animate-spin" /> : null} Sign in</Button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
        <div className="grid gap-2">
          <Button variant="outline" size="lg" onClick={() => enter("educator")} disabled={loading}><School /> Enter educator demo</Button>
          <Button variant="outline" size="lg" onClick={() => enter("student")} disabled={loading}><GraduationCap /> Enter student demo</Button>
        </div>
      </div>
      <p className="mt-5 text-center text-sm text-muted-foreground">New to Lumabela? <Link href="/get-started" className="inline-flex items-center gap-1 font-medium text-foreground hover:underline">Create a workspace <ArrowRight className="h-3.5 w-3.5" /></Link></p>
    </div>
  );
}

export default function SignInPage() {
  return <React.Suspense><SignInInner /></React.Suspense>;
}
