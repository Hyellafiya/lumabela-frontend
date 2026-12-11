"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, ExternalLink, ImagePlus, Laptop, Loader2, Rocket, Save, Smartphone, Trash2, Upload, PartyPopper } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FieldError, PageHeader, StatusBadge } from "@/components/shared/ui-bits";
import { CoverArt, COVER_PRESETS } from "@/components/shared/cover-art";
import { AcademySite } from "@/components/academy/academy-site";
import { useStore } from "@/lib/store";
import { readImage } from "@/lib/files";
import { academyCategories, accentColors, brandColors } from "@/data/constants";
import { cn, slugify, sleep } from "@/lib/utils";
import type { Academy } from "@/types";

const steps = ["Academy information", "Branding", "Academy settings", "Preview & publish"];
const reserved = ["admin", "studio", "learn", "api", "lumabela", "app", "www"];

function ImageDrop({ label, value, onChange, aspect, hint }: { label: string; value: string | null; onChange: (v: string | null) => void; aspect: string; hint: string }) {
  const ref = React.useRef<HTMLInputElement>(null);
  const [busy, setBusy] = React.useState(false);
  const [drag, setDrag] = React.useState(false);
  const handle = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try { onChange(await readImage(file, label === "Logo" ? 400 : 1600)); toast.success(`${label} uploaded`); }
    catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  };
  return (
    <div>
      <Label>{label}</Label>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files[0]); }}
        className={cn("relative mt-1.5 overflow-hidden rounded-xl border-2 border-dashed bg-surface/50 transition-colors", aspect, drag && "border-primary bg-primary-soft/40")}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={`${label} preview`} className="h-full w-full object-cover" />
        ) : (
          <button type="button" onClick={() => ref.current?.click()} className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-4 text-center text-sm text-muted-foreground">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
            <span className="font-medium text-foreground">Upload {label.toLowerCase()}</span>
            <span className="text-xs">{hint}</span>
          </button>
        )}
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ""; }} />
      {value && (
        <div className="mt-2 flex gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => ref.current?.click()}><Upload /> Replace</Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => onChange(null)}><Trash2 /> Remove</Button>
        </div>
      )}
    </div>
  );
}

function ColorPicker({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {options.map((c) => (
          <button key={c} type="button" onClick={() => onChange(c)} aria-label={`Use colour ${c}`} aria-pressed={value === c} className={cn("grid h-9 w-9 place-items-center rounded-lg ring-offset-2 ring-offset-card transition-transform hover:scale-105", value === c && "ring-2 ring-foreground")} style={{ background: c }}>
            {value === c && <Check className="h-4 w-4 text-white" />}
          </button>
        ))}
        <label className="relative flex h-9 items-center gap-2 rounded-lg border bg-card px-2.5 text-xs">
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0" aria-label={`Custom ${label.toLowerCase()}`} />
          <span className="font-mono uppercase">{value}</span>
        </label>
      </div>
    </div>
  );
}

function BuilderInner() {
  const { state, mutate } = useStore();
  const params = useSearchParams();
  const [draft, setDraft] = React.useState<Academy>(state.academy);
  const [step, setStep] = React.useState(0);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [device, setDevice] = React.useState<"desktop" | "mobile">("desktop");
  const [publishing, setPublishing] = React.useState(false);
  const [celebrate, setCelebrate] = React.useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(state.academy);
  const set = <K extends keyof Academy>(k: K, v: Academy[K]) => setDraft((d) => ({ ...d, [k]: v }));

  React.useEffect(() => { if (params.get("welcome")) toast("Let's set up your academy", { description: "Complete the four steps, then publish your academy page." }); }, [params]);

  const validate = (s = step) => {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (draft.name.trim().length < 3) e.name = "Academy name needs at least 3 characters.";
      if (draft.description.trim().length < 30) e.description = "Write at least 30 characters so visitors know what you offer.";
      if (draft.email && !/^\S+@\S+\.\S+$/.test(draft.email)) e.email = "Enter a valid email address.";
    }
    if (s === 2) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug)) e.slug = "Use lowercase letters, numbers and single hyphens only.";
      else if (draft.slug.length < 3) e.slug = "Slug must be at least 3 characters.";
      else if (reserved.includes(draft.slug)) e.slug = "That address is reserved. Try another.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = (quiet = false) => {
    for (const s of [0, 2]) if (!validate(s)) { setStep(s); toast.error("Please fix the highlighted fields."); return false; }
    mutate((d) => { d.academy = { ...draft, updatedAt: new Date().toISOString() }; });
    if (!quiet) toast.success("Academy saved", { description: "Changes are stored locally in this browser." });
    return true;
  };

  const publish = async () => {
    if (!save(true)) return;
    setPublishing(true);
    await sleep(1100);
    mutate((d) => { d.academy.published = true; d.academy.updatedAt = new Date().toISOString(); });
    setDraft((d) => ({ ...d, published: true }));
    setPublishing(false);
    setCelebrate(true);
    toast.success("Your academy is live (prototype)");
  };

  return (
    <div>
      <PageHeader
        eyebrow="My Academy"
        title="Academy builder"
        description="Shape how your academy looks and works. Everything here powers your public academy page."
        actions={<>
          <StatusBadge status={state.academy.published ? "published" : "draft"} />
          <Button asChild variant="outline"><Link href={`/academy/${state.academy.slug}`}><ExternalLink /> View academy page</Link></Button>
          <Button onClick={() => save()} disabled={!dirty}><Save /> {dirty ? "Save changes" : "Saved"}</Button>
        </>}
      />

      <div className="mb-6 overflow-x-auto scrollbar-none">
        <ol className="flex min-w-max gap-2">
          {steps.map((s, i) => (
            <li key={s}>
              <button onClick={() => { if (i <= step || validate()) setStep(i); }} className={cn("flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors", i === step ? "border-foreground bg-foreground text-background" : i < step ? "bg-card text-foreground" : "bg-card text-muted-foreground")}>
                <span className={cn("grid h-5 w-5 place-items-center rounded-full text-[0.65rem] font-semibold", i === step ? "bg-background text-foreground" : i < step ? "bg-primary text-primary-foreground" : "bg-muted")}>{i < step ? <Check className="h-3 w-3" /> : i + 1}</span>
                {s}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className={cn("grid gap-6", step < 3 && "xl:grid-cols-[1fr_420px]")}>
        <Card className="p-5 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
              {step === 0 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2"><Label htmlFor="name">Academy name</Label><Input id="name" className="mt-1.5" value={draft.name} onChange={(e) => set("name", e.target.value)} /><FieldError message={errors.name} /></div>
                  <div className="sm:col-span-2"><Label htmlFor="tagline">Tagline</Label><Input id="tagline" className="mt-1.5" value={draft.tagline} maxLength={90} onChange={(e) => set("tagline", e.target.value)} placeholder="A short promise to your learners" /><p className="mt-1 text-right text-xs text-muted-foreground tabular">{draft.tagline.length}/90</p></div>
                  <div className="sm:col-span-2"><Label htmlFor="desc">Description</Label><Textarea id="desc" rows={5} className="mt-1.5" value={draft.description} onChange={(e) => set("description", e.target.value)} /><FieldError message={errors.description} /></div>
                  <div>
                    <Label>Category</Label>
                    <Select value={draft.category} onValueChange={(v) => set("category", v)}>
                      <SelectTrigger className="mt-1.5" aria-label="Category"><SelectValue /></SelectTrigger>
                      <SelectContent>{academyCategories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div><Label htmlFor="loc">Location</Label><Input id="loc" className="mt-1.5" value={draft.location} onChange={(e) => set("location", e.target.value)} /></div>
                  <div><Label htmlFor="em">Contact email</Label><Input id="em" type="email" className="mt-1.5" value={draft.email} onChange={(e) => set("email", e.target.value)} /><FieldError message={errors.email} /></div>
                  <div><Label htmlFor="ph">Phone</Label><Input id="ph" type="tel" className="mt-1.5" value={draft.phone} onChange={(e) => set("phone", e.target.value)} /></div>
                  <div className="sm:col-span-2"><Label htmlFor="web">Website (optional)</Label><Input id="web" className="mt-1.5" value={draft.website} onChange={(e) => set("website", e.target.value)} placeholder="youracademy.com" /></div>
                </div>
              )}
              {step === 1 && (
                <div className="space-y-6">
                  <div className="grid gap-5 sm:grid-cols-[160px_1fr]">
                    <ImageDrop label="Logo" value={draft.logo} onChange={(v) => set("logo", v)} aspect="aspect-square" hint="Square, 400×400" />
                    <ImageDrop label="Cover image" value={draft.cover} onChange={(v) => set("cover", v)} aspect="aspect-[16/7]" hint="Wide, 1600×700 recommended" />
                  </div>
                  {!draft.cover && (
                    <div>
                      <Label>Or choose a cover pattern</Label>
                      <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-8">
                        {Object.entries(COVER_PRESETS).map(([k, p]) => (
                          <button key={k} type="button" onClick={() => set("coverPreset", k)} aria-label={`${p.name} cover`} aria-pressed={draft.coverPreset === k} className={cn("aspect-video overflow-hidden rounded-lg ring-offset-2 ring-offset-card", draft.coverPreset === k && "ring-2 ring-foreground")}><CoverArt preset={k} /></button>
                        ))}
                      </div>
                    </div>
                  )}
                  <ColorPicker label="Brand colour" value={draft.primaryColor} options={brandColors} onChange={(v) => set("primaryColor", v)} />
                  <ColorPicker label="Accent colour" value={draft.accentColor} options={accentColors} onChange={(v) => set("accentColor", v)} />
                  <div>
                    <Label>Heading style</Label>
                    <div className="mt-2 grid grid-cols-2 gap-3">
                      {(["serif", "sans"] as const).map((f) => (
                        <button key={f} type="button" onClick={() => set("fontStyle", f)} aria-pressed={draft.fontStyle === f} className={cn("rounded-xl border p-4 text-left transition-colors", draft.fontStyle === f && "border-primary ring-1 ring-primary")}>
                          <span className={cn("block text-2xl", f === "serif" ? "font-display" : "font-semibold tracking-tight")}>Aa</span>
                          <span className="mt-1 block text-xs text-muted-foreground">{f === "serif" ? "Editorial serif — warm and classic" : "Modern sans — clean and direct"}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="slug">Public academy address</Label>
                    <div className="mt-1.5 flex items-center overflow-hidden rounded-lg border bg-card shadow-xs focus-within:ring-2 focus-within:ring-ring/40">
                      <span className="border-r bg-surface px-3 py-2.5 text-sm text-muted-foreground">lumabela.app/academy/</span>
                      <input id="slug" value={draft.slug} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/\s/g, "-"))} className="h-10 min-w-0 flex-1 bg-transparent px-3 font-mono text-sm outline-none" />
                    </div>
                    <FieldError message={errors.slug} />
                    <button type="button" className="mt-1.5 text-xs text-primary hover:underline" onClick={() => set("slug", slugify(draft.name))}>Generate from academy name</button>
                  </div>
                  <div>
                    <Label>Enrolment preference</Label>
                    <div role="radiogroup" className="mt-2 grid gap-3 sm:grid-cols-3">
                      {([["open", "Open", "Anyone can enrol or buy a course."], ["approval", "Approval", "Students apply and you approve them."], ["invite", "Invite-only", "Only students you invite can join."]] as const).map(([v, t, d]) => (
                        <button key={v} type="button" role="radio" aria-checked={draft.enrolment === v} onClick={() => set("enrolment", v)} className={cn("rounded-xl border p-4 text-left transition-colors", draft.enrolment === v && "border-primary bg-primary-soft/40 ring-1 ring-primary")}>
                          <div className="text-sm font-semibold">{t}</div><div className="mt-1 text-xs text-muted-foreground">{d}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label>Visibility</Label>
                    <div role="radiogroup" className="mt-2 grid gap-3 sm:grid-cols-3">
                      {([["public", "Public", "Listed and discoverable."], ["unlisted", "Unlisted", "Only people with the link."], ["private", "Private", "Only signed-in members."]] as const).map(([v, t, d]) => (
                        <button key={v} type="button" role="radio" aria-checked={draft.visibility === v} onClick={() => set("visibility", v)} className={cn("rounded-xl border p-4 text-left transition-colors", draft.visibility === v && "border-primary bg-primary-soft/40 ring-1 ring-primary")}>
                          <div className="text-sm font-semibold">{t}</div><div className="mt-1 text-xs text-muted-foreground">{d}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label>Currency</Label>
                      <Select value={draft.currency} onValueChange={(v) => set("currency", v as Academy["currency"])}>
                        <SelectTrigger className="mt-1.5" aria-label="Currency"><SelectValue /></SelectTrigger>
                        <SelectContent>{["NGN", "USD", "GBP", "GHS", "KES"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <label className="flex items-center justify-between gap-3 rounded-xl border p-4">
                      <span><span className="block text-sm font-medium">Show teacher profiles</span><span className="text-xs text-muted-foreground">Display your team on the academy page</span></span>
                      <Switch checked={draft.showTeachers} onCheckedChange={(v) => set("showTeachers", v)} />
                    </label>
                  </div>
                </div>
              )}
              {step === 3 && (
                <div>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-semibold">Preview your academy</h2>
                      <p className="text-sm text-muted-foreground">This is how visitors will see <span className="font-mono">/academy/{draft.slug}</span>.</p>
                    </div>
                    <div className="flex rounded-lg border bg-surface p-1">
                      {([["desktop", Laptop], ["mobile", Smartphone]] as const).map(([d, I]) => (
                        <button key={d} onClick={() => setDevice(d)} aria-pressed={device === d} aria-label={`${d} preview`} className={cn("grid h-8 w-10 place-items-center rounded-md", device === d && "bg-card shadow-xs")}><I className="h-4 w-4" /></button>
                      ))}
                    </div>
                  </div>
                  <div className={cn("mx-auto overflow-hidden rounded-xl border shadow-soft transition-[max-width] duration-500", device === "mobile" ? "max-w-[390px]" : "max-w-full")}>
                    <div className="h-[560px] overflow-y-auto">
                      <div className={device === "mobile" ? "[&_.sm\\:grid-cols-2]:grid-cols-1" : ""}>
                        <AcademySite academy={draft} courses={state.courses} teachers={state.teachers} studentCount={state.students.length} preview />
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border bg-surface/60 p-5 sm:flex-row sm:items-center">
                    <div>
                      <div className="font-semibold">{state.academy.published ? "Your academy is published" : "Ready to go live?"}</div>
                      <p className="text-sm text-muted-foreground">{state.academy.published ? "Publishing again saves your latest changes to the public page." : "Publishing makes your academy page visible according to your visibility setting."}</p>
                    </div>
                    <Button onClick={publish} disabled={publishing} size="lg">{publishing ? <Loader2 className="animate-spin" /> : <Rocket />} {state.academy.published ? "Publish changes" : "Publish academy"}</Button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="mt-8 flex items-center justify-between border-t pt-5">
            <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}><ArrowLeft /> Back</Button>
            {step < 3 ? <Button onClick={() => { if (validate()) setStep(step + 1); }}>Continue <ArrowRight /></Button> : <Button variant="outline" onClick={() => save()} disabled={!dirty}><Save /> Save draft</Button>}
          </div>
        </Card>

        {step < 3 && (
          <div className="hidden xl:block">
            <div className="sticky top-20">
              <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground"><span className="eyebrow">Live preview</span>{dirty && <span className="text-warning">Unsaved changes</span>}</div>
              <div className="h-[640px] overflow-hidden rounded-xl border shadow-soft">
                <div className="h-full origin-top-left scale-[0.5] overflow-y-auto" style={{ width: "200%", height: "200%" }}>
                  <AcademySite academy={draft} courses={state.courses} teachers={state.teachers} studentCount={state.students.length} preview />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {celebrate && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center bg-background/70 p-4 backdrop-blur" onClick={() => setCelebrate(false)}>
            <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} className="w-full max-w-md rounded-2xl border bg-card p-8 text-center shadow-lift" onClick={(e) => e.stopPropagation()}>
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-lumen-soft text-lumen-foreground"><PartyPopper className="h-6 w-6" /></span>
              <h2 className="mt-4 text-lg font-semibold">{state.academy.name} is published</h2>
              <p className="mt-1 text-sm text-muted-foreground">Your academy page is live in this prototype at <span className="font-mono">/academy/{state.academy.slug}</span>.</p>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                <Button variant="outline" onClick={() => setCelebrate(false)}>Keep editing</Button>
                <Button asChild><Link href={`/academy/${state.academy.slug}`}>View academy <ArrowRight /></Link></Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AcademyBuilderPage() {
  return <React.Suspense><BuilderInner /></React.Suspense>;
}
