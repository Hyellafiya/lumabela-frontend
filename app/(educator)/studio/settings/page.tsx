"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { Bell, Building2, Check, Database, Download, Globe2, Laptop, Moon, Palette, RotateCcw, Shield, Sparkles, Sun, User, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { FieldError, PageHeader, ProgressBar } from "@/components/shared/ui-bits";
import { PersonAvatar } from "@/components/shared/avatar";
import { useStore } from "@/lib/store";
import { accentColors, brandColors } from "@/data/constants";
import { plans } from "@/components/marketing/sections";
import { cn } from "@/lib/utils";
import type { Settings } from "@/types";

const sections = [
  { id: "profile", label: "Profile", icon: User }, { id: "academy", label: "Academy", icon: Building2 }, { id: "branding", label: "Branding", icon: Palette },
  { id: "appearance", label: "Appearance", icon: Sun }, { id: "notifications", label: "Notifications", icon: Bell }, { id: "preferences", label: "Preferences", icon: Globe2 },
  { id: "ai", label: "AI usage", icon: Sparkles }, { id: "privacy", label: "Privacy", icon: Shield }, { id: "plan", label: "Plan", icon: CreditCard }, { id: "data", label: "Demo data", icon: Database },
];

function Row({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return <div className="flex items-center justify-between gap-4 py-3.5"><div className="min-w-0"><div className="text-sm font-medium">{title}</div>{desc && <div className="text-xs text-muted-foreground">{desc}</div>}</div><div className="shrink-0">{children}</div></div>;
}

function SettingsInner() {
  const { state, mutate, reset } = useStore();
  const params = useSearchParams(); const router = useRouter();
  const { theme, setTheme } = useTheme();
  const tab = params.get("tab") ?? "profile";
  const go = (t: string) => router.replace(`/studio/settings?tab=${t}`, { scroll: false });
  const [profile, setProfile] = React.useState(state.settings.profile);
  const [academy, setAcademy] = React.useState({ name: state.academy.name, tagline: state.academy.tagline, email: state.academy.email, phone: state.academy.phone });
  const [err, setErr] = React.useState<Record<string, string>>({});
  const s = state.settings;
  const setS = <K extends keyof Settings>(k: K, v: Partial<Settings[K]>) => { mutate((d) => { d.settings[k] = { ...(d.settings[k] as object), ...v } as Settings[K]; }); };
  const toggle = <K extends "notifications" | "privacy">(k: K, key: keyof Settings[K], label: string) => (v: boolean) => { setS(k, { [key]: v } as Partial<Settings[K]>); toast.success(`${label} ${v ? "on" : "off"}`); };

  const saveProfile = () => {
    const e: Record<string, string> = {};
    if (profile.name.trim().length < 2) e.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(profile.email)) e.email = "Enter a valid email.";
    setErr(e); if (Object.keys(e).length) return;
    mutate((d) => { d.settings.profile = profile; const t = d.teachers.find((x) => x.id === "t_amara"); if (t) { t.name = profile.name; t.title = profile.title; t.bio = profile.bio; t.email = profile.email; } });
    toast.success("Profile saved");
  };

  return (
    <div>
      <PageHeader eyebrow="Workspace" title="Settings" description="Manage your profile, academy, preferences and prototype data." />
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Settings sections" className="-mx-1 flex gap-1 overflow-x-auto px-1 scrollbar-none lg:flex-col">
          {sections.map((x) => <button key={x.id} onClick={() => go(x.id)} aria-current={tab === x.id ? "page" : undefined} className={cn("flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors", tab === x.id ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground")}><x.icon className="h-4 w-4" />{x.label}</button>)}
        </nav>
        <div className="min-w-0">
          {tab === "profile" && (
            <Card className="space-y-5 p-5 sm:p-6">
              <div className="flex items-center gap-4"><PersonAvatar name={profile.name || "?"} size="xl" /><div><div className="font-semibold">{profile.name}</div><div className="text-sm text-muted-foreground">Academy owner</div></div></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><Label htmlFor="pn">Full name</Label><Input id="pn" className="mt-1.5" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /><FieldError message={err.name} /></div>
                <div><Label htmlFor="pt">Title</Label><Input id="pt" className="mt-1.5" value={profile.title} onChange={(e) => setProfile({ ...profile, title: e.target.value })} /></div>
                <div><Label htmlFor="pe">Email</Label><Input id="pe" type="email" className="mt-1.5" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /><FieldError message={err.email} /></div>
                <div><Label htmlFor="pp">Phone</Label><Input id="pp" type="tel" className="mt-1.5" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></div>
                <div className="sm:col-span-2"><Label htmlFor="pb">Bio</Label><Textarea id="pb" rows={4} className="mt-1.5" value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} /></div>
              </div>
              <div className="flex justify-end"><Button onClick={saveProfile}>Save profile</Button></div>
            </Card>
          )}
          {tab === "academy" && (
            <Card className="space-y-5 p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2"><Label htmlFor="an">Academy name</Label><Input id="an" className="mt-1.5" value={academy.name} onChange={(e) => setAcademy({ ...academy, name: e.target.value })} /></div>
                <div className="sm:col-span-2"><Label htmlFor="at">Tagline</Label><Input id="at" className="mt-1.5" value={academy.tagline} onChange={(e) => setAcademy({ ...academy, tagline: e.target.value })} /></div>
                <div><Label htmlFor="ae">Contact email</Label><Input id="ae" className="mt-1.5" value={academy.email} onChange={(e) => setAcademy({ ...academy, email: e.target.value })} /></div>
                <div><Label htmlFor="aph">Phone</Label><Input id="aph" className="mt-1.5" value={academy.phone} onChange={(e) => setAcademy({ ...academy, phone: e.target.value })} /></div>
              </div>
              <div className="rounded-xl bg-surface p-4 text-sm"><span className="text-muted-foreground">Public address: </span><span className="font-mono">/academy/{state.academy.slug}</span></div>
              <div className="flex flex-wrap justify-end gap-2"><Button variant="outline" asChild><Link href="/studio/academy">Open academy builder</Link></Button><Button onClick={() => { if (academy.name.trim().length < 3) return toast.error("Academy name needs at least 3 characters"); mutate((d) => { Object.assign(d.academy, academy, { updatedAt: new Date().toISOString() }); }); toast.success("Academy details saved"); }}>Save</Button></div>
            </Card>
          )}
          {tab === "branding" && (
            <Card className="space-y-6 p-5 sm:p-6">
              {([["Brand colour", "primaryColor", brandColors], ["Accent colour", "accentColor", accentColors]] as const).map(([l, k, opts]) => (
                <div key={k}><Label>{l}</Label><div className="mt-2 flex flex-wrap gap-2">{opts.map((c) => <button key={c} onClick={() => { mutate((d) => { d.academy[k] = c; }); toast.success(`${l} updated`); }} aria-label={`Use ${c}`} aria-pressed={state.academy[k] === c} className={cn("grid h-9 w-9 place-items-center rounded-lg ring-offset-2 ring-offset-card", state.academy[k] === c && "ring-2 ring-foreground")} style={{ background: c }}>{state.academy[k] === c && <Check className="h-4 w-4 text-white" />}</button>)}</div></div>
              ))}
              <div className="flex items-center gap-3 rounded-xl border p-4"><span className="h-10 w-10 rounded-lg" style={{ background: state.academy.primaryColor }} /><span className="h-10 w-10 rounded-lg" style={{ background: state.academy.accentColor }} /><div className="text-sm text-muted-foreground">Logo, cover and fonts are managed in the academy builder.</div></div>
              <div className="flex justify-end"><Button variant="outline" asChild><Link href="/studio/academy">Edit full branding</Link></Button></div>
            </Card>
          )}
          {tab === "appearance" && (
            <Card className="p-5 sm:p-6">
              <Label>Theme</Label>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {([["light", "Light", Sun], ["dark", "Dark", Moon], ["system", "System", Laptop]] as const).map(([v, l, I]) => (
                  <button key={v} onClick={() => setTheme(v)} aria-pressed={theme === v} className={cn("rounded-xl border p-3 text-left transition-colors", theme === v && "border-primary ring-1 ring-primary")}>
                    <div className={cn("mb-3 h-20 overflow-hidden rounded-lg border", v === "dark" ? "bg-[#0d1412]" : v === "light" ? "bg-[#f7f6f2]" : "bg-gradient-to-r from-[#f7f6f2] from-50% to-[#0d1412] to-50%")}><div className="m-2 h-2 w-1/2 rounded bg-current opacity-20" /><div className="mx-2 h-2 w-1/3 rounded bg-[#0f6b55]" /></div>
                    <span className="flex items-center gap-2 text-sm font-medium"><I className="h-4 w-4" />{l}</span>
                  </button>
                ))}
              </div>
            </Card>
          )}
          {tab === "notifications" && (
            <Card className="divide-y px-5 sm:px-6">
              <Row title="New enrolments" desc="When a student joins a course"><Switch checked={s.notifications.enrolments} onCheckedChange={toggle("notifications", "enrolments", "Enrolment alerts")} aria-label="New enrolments" /></Row>
              <Row title="Assignment submissions" desc="When work is ready to review"><Switch checked={s.notifications.submissions} onCheckedChange={toggle("notifications", "submissions", "Submission alerts")} aria-label="Submissions" /></Row>
              <Row title="Payments" desc="Sample payment activity"><Switch checked={s.notifications.payments} onCheckedChange={toggle("notifications", "payments", "Payment alerts")} aria-label="Payments" /></Row>
              <Row title="Messages" desc="New messages from students and teachers"><Switch checked={s.notifications.messages} onCheckedChange={toggle("notifications", "messages", "Message alerts")} aria-label="Messages" /></Row>
              <Row title="Weekly digest" desc="A Monday summary of your academy"><Switch checked={s.notifications.weeklyDigest} onCheckedChange={toggle("notifications", "weeklyDigest", "Weekly digest")} aria-label="Weekly digest" /></Row>
              <Row title="Product updates" desc="News about Lumabela features"><Switch checked={s.notifications.productUpdates} onCheckedChange={toggle("notifications", "productUpdates", "Product updates")} aria-label="Product updates" /></Row>
            </Card>
          )}
          {tab === "preferences" && (
            <Card className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
              {([["language", "Language", ["English (UK)", "English (US)", "Français", "Yorùbá (preview)"]], ["timezone", "Time zone", ["Africa/Lagos (WAT)", "Africa/Accra (GMT)", "Africa/Nairobi (EAT)", "Europe/London (GMT/BST)"]], ["dateFormat", "Date format", ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"]], ["weekStart", "Week starts on", ["monday", "sunday"]]] as const).map(([k, l, opts]) => (
                <div key={k}><Label>{l}</Label><Select value={s.preferences[k]} onValueChange={(v) => { setS("preferences", { [k]: v } as Partial<Settings["preferences"]>); toast.success(`${l} updated`); }}><SelectTrigger className="mt-1.5 capitalize" aria-label={l}><SelectValue /></SelectTrigger><SelectContent>{opts.map((o) => <SelectItem key={o} value={o} className="capitalize">{o}</SelectItem>)}</SelectContent></Select></div>
              ))}
            </Card>
          )}
          {tab === "ai" && (
            <Card className="p-5 sm:p-6">
              <div className="flex items-end justify-between"><div><div className="text-sm text-muted-foreground">Credits used this month</div><div className="mt-1 text-3xl font-semibold tabular">{s.ai.used}<span className="text-base font-normal text-muted-foreground"> / {s.ai.monthlyCredits}</span></div></div><span className="text-xs text-muted-foreground">Resets on the 1st</span></div>
              <ProgressBar value={(s.ai.used / s.ai.monthlyCredits) * 100} className="mt-3 h-2" tone="lumen" />
              <div className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                {[["Quizzes", 0.38], ["Notes", 0.27], ["Lesson plans", 0.2], ["Feedback & chat", 0.15]].map(([l, f]) => <div key={l as string} className="rounded-xl border p-3"><div className="text-xs text-muted-foreground">{l}</div><div className="mt-1 font-semibold tabular">{Math.round(s.ai.used * (f as number))}</div></div>)}
              </div>
              <div className="mt-4 divide-y">
                <Row title="Require review before publishing" desc="AI outputs stay as drafts until an educator approves them"><Switch checked={s.ai.reviewBeforePublish} disabled aria-label="Require review (always on)" /></Row>
                <Row title="Reset usage counter" desc="Prototype helper"><Button size="sm" variant="outline" onClick={() => { setS("ai", { used: 0 }); toast.success("AI usage reset"); }}>Reset</Button></Row>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">Usage reflects simulated generations in this prototype. Credit allowances depend on your plan.</p>
            </Card>
          )}
          {tab === "privacy" && (
            <Card className="divide-y px-5 sm:px-6">
              <Row title="Show student count publicly" desc="Display the number of learners on your academy page"><Switch checked={s.privacy.showStudentCount} onCheckedChange={toggle("privacy", "showStudentCount", "Public student count")} aria-label="Show student count" /></Row>
              <Row title="Allow students to message you" desc="Students can start conversations from their portal"><Switch checked={s.privacy.allowStudentMessages} onCheckedChange={toggle("privacy", "allowStudentMessages", "Student messages")} aria-label="Allow student messages" /></Row>
              <Row title="AI uses only your course content" desc="Limit AI context to material you've created"><Switch checked={s.privacy.aiUsesCourseContentOnly} onCheckedChange={toggle("privacy", "aiUsesCourseContentOnly", "AI content restriction")} aria-label="AI uses course content only" /></Row>
              <Row title="Share anonymous usage analytics" desc="Help improve Lumabela (no personal data)"><Switch checked={s.privacy.shareAnonymousAnalytics} onCheckedChange={toggle("privacy", "shareAnonymousAnalytics", "Anonymous analytics")} aria-label="Share anonymous analytics" /></Row>
            </Card>
          )}
          {tab === "plan" && (
            <Card className="p-5 sm:p-6">
              {(() => { const p = plans.find((x) => x.id === s.plan)!; return (<>
                <div className="text-sm text-muted-foreground">Current plan</div><div className="mt-1 text-2xl font-semibold">{p.name}</div><p className="text-sm text-muted-foreground">{p.blurb}</p>
                <ul className="mt-4 grid gap-1.5 text-sm sm:grid-cols-2">{p.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 text-primary" />{f}</li>)}</ul>
                <Button className="mt-5" asChild><Link href="/studio/payments?tab=billing">Manage plan & billing</Link></Button></>); })()}
            </Card>
          )}
          {tab === "data" && (
            <Card className="space-y-4 p-5 sm:p-6">
              <p className="text-sm text-muted-foreground">Everything you create in this prototype is stored in your browser&apos;s localStorage. Nothing is sent to a server.</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" })); a.download = "lumabela-prototype-data.json"; a.click(); toast.success("Data exported"); }}><Download /> Export as JSON</Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild><Button variant="outline" className="text-destructive"><RotateCcw /> Reset demo data</Button></AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader><AlertDialogTitle>Reset all demo data?</AlertDialogTitle><AlertDialogDescription>Your courses, students, messages and settings will return to the original sample academy. This can&apos;t be undone.</AlertDialogDescription></AlertDialogHeader>
                    <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => { reset(); toast.success("Demo data reset"); setTimeout(() => window.location.reload(), 400); }}>Reset data</AlertDialogAction></AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() { return <React.Suspense><SettingsInner /></React.Suspense>; }
