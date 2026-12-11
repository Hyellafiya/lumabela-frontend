"use client";

import { videoEmbed } from "@/lib/video";
import * as React from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowUp, BookOpen, Check, ExternalLink, FileText, GripVertical, ImagePlus, Link2, Loader2, PlayCircle, Plus, Rocket, Save, Trash2, Undo2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { EmptyState, FieldError, StatusBadge } from "@/components/shared/ui-bits";
import { CoverArt, COVER_PRESETS } from "@/components/shared/cover-art";
import { useStore } from "@/lib/store";
import { readImage } from "@/lib/files";
import { courseCategories, courseLevels } from "@/data/constants";
import { courseMinutes, formatMinutes, lessonCount } from "@/lib/selectors";
import { cn, formatMoney, uid } from "@/lib/utils";
import type { Course, Lesson } from "@/types";

function move<T>(arr: T[], i: number, dir: -1 | 1) {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function LessonEditor({ lesson, onChange, onClose }: { lesson: Lesson | null; onChange: (l: Lesson) => void; onClose: () => void }) {
  const [rt, setRt] = React.useState(""); const [ru, setRu] = React.useState("");
  if (!lesson) return null;
  const set = <K extends keyof Lesson>(k: K, v: Lesson[K]) => onChange({ ...lesson, [k]: v });
  const addRes = () => {
    if (!rt.trim()) return toast.error("Give the resource a title.");
    if (ru && !/^https?:\/\//.test(ru)) return toast.error("Resource links should start with http:// or https://");
    set("resources", [...lesson.resources, { id: uid("r"), title: rt.trim(), url: ru.trim() || "#" }]); setRt(""); setRu("");
  };
  return (
    <div className="space-y-5">
      <div><Label htmlFor="lt">Lesson title</Label><Input id="lt" className="mt-1.5" value={lesson.title} onChange={(e) => set("title", e.target.value)} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Type</Label>
          <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg border bg-surface p-1">
            {(["text", "video"] as const).map((t) => <button key={t} type="button" onClick={() => set("type", t)} aria-pressed={lesson.type === t} className={cn("flex h-8 items-center justify-center gap-1.5 rounded-md text-sm capitalize", lesson.type === t && "bg-card shadow-xs")}>{t === "text" ? <FileText className="h-3.5 w-3.5" /> : <PlayCircle className="h-3.5 w-3.5" />}{t}</button>)}
          </div>
        </div>
        <div><Label htmlFor="ld">Duration (min)</Label><Input id="ld" type="number" min={1} className="mt-1.5 tabular" value={lesson.durationMin} onChange={(e) => set("durationMin", Math.max(0, Number(e.target.value) || 0))} /></div>
      </div>
      {lesson.type === "video" && (
        <div>
          <Label htmlFor="lv">Video link</Label>
          <Input id="lv" className="mt-1.5" value={lesson.videoUrl} onChange={(e) => set("videoUrl", e.target.value)} placeholder="https://youtube.com/watch?v=… or Vimeo link" />
          <p className="mt-1 text-xs text-muted-foreground">Paste a YouTube or Vimeo link. Video hosting is not part of this prototype.</p>
        </div>
      )}
      <div><Label htmlFor="lc">{lesson.type === "video" ? "Lesson notes" : "Lesson content"}</Label><Textarea id="lc" rows={10} className="mt-1.5 font-[inherit] leading-relaxed" value={lesson.content} onChange={(e) => set("content", e.target.value)} placeholder="Write the lesson. Separate paragraphs with a blank line." /></div>
      <div>
        <Label>Resources</Label>
        <ul className="mt-2 space-y-2">
          {lesson.resources.map((r) => (
            <li key={r.id} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"><Link2 className="h-4 w-4 shrink-0 text-muted-foreground" /><span className="min-w-0 flex-1 truncate">{r.title}</span><Button variant="ghost" size="icon-sm" aria-label={`Remove ${r.title}`} onClick={() => set("resources", lesson.resources.filter((x) => x.id !== r.id))}><X /></Button></li>
          ))}
          {!lesson.resources.length && <li className="text-xs text-muted-foreground">No resources attached yet.</li>}
        </ul>
        <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <Input value={rt} onChange={(e) => setRt(e.target.value)} placeholder="Resource title" aria-label="Resource title" />
          <Input value={ru} onChange={(e) => setRu(e.target.value)} placeholder="https://link (optional)" aria-label="Resource link" />
          <Button type="button" variant="outline" onClick={addRes}><Plus /> Add</Button>
        </div>
      </div>
      <Button className="w-full" onClick={onClose}><Check /> Done</Button>
    </div>
  );
}

function BuilderInner() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const { state, mutate } = useStore();
  const original = state.courses.find((c) => c.id === id);
  const [draft, setDraft] = React.useState<Course | null>(original ? structuredClone(original) : null);
  const [tab, setTab] = React.useState(params.get("tab") ?? "overview");
  const [editing, setEditing] = React.useState<{ s: string; l: string } | null>(null);
  const [objective, setObjective] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [busy, setBusy] = React.useState(false);
  const [previewLesson, setPreviewLesson] = React.useState<string | null>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);

  if (!draft || !original) return <EmptyState icon={BookOpen} title="Course not found" description="It may have been deleted." action={<Button asChild><Link href="/studio/courses">Back to courses</Link></Button>} />;

  const dirty = JSON.stringify(draft) !== JSON.stringify(original);
  const set = <K extends keyof Course>(k: K, v: Course[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));
  const updateSections = (fn: (s: Course["sections"]) => Course["sections"]) => setDraft((d) => (d ? { ...d, sections: fn(d.sections) } : d));
  const cur = state.academy.currency;

  const validate = (forPublish: boolean) => {
    const e: Record<string, string> = {};
    if (draft.title.trim().length < 4) e.title = "Title needs at least 4 characters.";
    if (draft.price < 0) e.price = "Price can't be negative.";
    if (forPublish) {
      if (draft.description.trim().length < 20) e.description = "Add a description of at least 20 characters before publishing.";
      if (lessonCount(draft) === 0) e.curriculum = "Add at least one lesson before publishing.";
      if (draft.sections.some((s) => !s.title.trim())) e.curriculum = "Every section needs a title.";
    }
    setErrors(e);
    if (Object.keys(e).length) { toast.error(forPublish ? "Not quite ready to publish" : "Please fix the highlighted fields", { description: Object.values(e)[0] }); if (e.curriculum && !e.title && !e.description) setTab("curriculum"); else setTab("overview"); }
    return Object.keys(e).length === 0;
  };

  const save = async (status?: Course["status"]) => {
    if (!validate(status === "published")) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 350));
    const next = { ...draft, status: status ?? draft.status, updatedAt: new Date().toISOString() };
    mutate((d) => {
      const i = d.courses.findIndex((c) => c.id === id);
      if (i >= 0) d.courses[i] = next;
      if (status === "published" && original.status !== "published") d.activities.unshift({ id: uid("act"), kind: "course", text: `“${next.title}” was published`, at: next.updatedAt });
    });
    setDraft(structuredClone(next));
    setBusy(false);
    toast.success(status === "published" ? (original.status === "published" ? "Changes published" : "Course published") : status === "draft" ? "Course moved back to draft" : "Draft saved locally");
  };

  const activeLesson = editing ? draft.sections.find((s) => s.id === editing.s)?.lessons.find((l) => l.id === editing.l) ?? null : null;
  const allLessons = draft.sections.flatMap((s) => s.lessons);
  const shown = allLessons.find((l) => l.id === previewLesson) ?? allLessons[0];

  return (
    <div>
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <Link href="/studio/courses" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Courses</Link>
          <div className="mt-1 flex flex-wrap items-center gap-2"><h1 className="truncate text-2xl font-semibold tracking-tight">{draft.title || "Untitled course"}</h1><StatusBadge status={original.status} />{dirty && <span className="text-xs text-warning">Unsaved changes</span>}</div>
        </div>
        <div className="flex flex-wrap gap-2">
          {dirty && <Button variant="ghost" onClick={() => setDraft(structuredClone(original))}><Undo2 /> Discard</Button>}
          {original.status === "published" && <Button variant="outline" asChild><Link href={`/academy/${state.academy.slug}/courses/${id}`}><ExternalLink /> Public page</Link></Button>}
          {original.status === "published" && !dirty && <Button variant="outline" onClick={() => save("draft")}>Unpublish</Button>}
          <Button variant="outline" onClick={() => save()} disabled={busy || !dirty}>{busy ? <Loader2 className="animate-spin" /> : <Save />} Save draft</Button>
          <Button onClick={() => save("published")} disabled={busy || (original.status === "published" && !dirty)}><Rocket /> {original.status === "published" ? "Publish changes" : "Publish"}</Button>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="curriculum">Curriculum <span className="ml-1.5 rounded bg-muted px-1.5 text-[0.65rem] tabular">{lessonCount(draft)}</span></TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <Card className="space-y-5 p-5 sm:p-6">
              <div><Label htmlFor="t">Title</Label><Input id="t" className="mt-1.5" value={draft.title} onChange={(e) => set("title", e.target.value)} /><FieldError message={errors.title} /></div>
              <div><Label htmlFor="st">Subtitle</Label><Input id="st" className="mt-1.5" value={draft.subtitle} onChange={(e) => set("subtitle", e.target.value)} /></div>
              <div><Label htmlFor="d">Description</Label><Textarea id="d" rows={6} className="mt-1.5" value={draft.description} onChange={(e) => set("description", e.target.value)} placeholder="Who is this course for, and what will they be able to do afterwards?" /><FieldError message={errors.description} /></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><Label>Category</Label><Select value={draft.category} onValueChange={(v) => set("category", v)}><SelectTrigger className="mt-1.5" aria-label="Category"><SelectValue /></SelectTrigger><SelectContent>{courseCategories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
                <div><Label>Level</Label><Select value={draft.level} onValueChange={(v) => set("level", v as Course["level"])}><SelectTrigger className="mt-1.5" aria-label="Level"><SelectValue /></SelectTrigger><SelectContent>{courseLevels.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
                <div><Label htmlFor="p">Price ({cur})</Label><Input id="p" inputMode="decimal" className="mt-1.5 tabular" value={String(draft.price / 100)} onChange={(e) => set("price", Math.round((Number(e.target.value.replace(/[^0-9.]/g, "")) || 0) * 100))} /><p className="mt-1 text-xs text-muted-foreground">{draft.price ? formatMoney(draft.price, cur) : "Free course"} · stored in minor units</p></div>
                <div><Label>Instructor</Label><Select value={draft.instructorId} onValueChange={(v) => set("instructorId", v)}><SelectTrigger className="mt-1.5" aria-label="Instructor"><SelectValue /></SelectTrigger><SelectContent>{state.teachers.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent></Select></div>
              </div>
              <div>
                <Label>Learning objectives</Label>
                <ul className="mt-2 space-y-2">
                  {draft.objectives.map((o, i) => (
                    <li key={i} className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm"><Check className="h-4 w-4 shrink-0 text-primary" />
                      <input value={o} onChange={(e) => set("objectives", draft.objectives.map((x, j) => (j === i ? e.target.value : x)))} className="min-w-0 flex-1 bg-transparent py-1 outline-none" aria-label={`Objective ${i + 1}`} />
                      <Button variant="ghost" size="icon-sm" aria-label="Remove objective" onClick={() => set("objectives", draft.objectives.filter((_, j) => j !== i))}><X /></Button></li>
                  ))}
                </ul>
                <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (objective.trim()) { set("objectives", [...draft.objectives, objective.trim()]); setObjective(""); } }}>
                  <Input value={objective} onChange={(e) => setObjective(e.target.value)} placeholder="e.g. Solve simultaneous equations confidently" aria-label="New objective" />
                  <Button type="submit" variant="outline"><Plus /> Add</Button>
                </form>
              </div>
            </Card>
            <div className="space-y-4">
              <Card className="overflow-hidden">
                <div className="aspect-video"><CoverArt preset={draft.coverPreset} image={draft.cover} title={draft.title} /></div>
                <div className="space-y-3 p-4">
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}><ImagePlus /> Upload cover</Button>
                    {draft.cover && <Button variant="ghost" size="sm" onClick={() => set("cover", null)}><Trash2 /> Remove</Button>}
                  </div>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { set("cover", await readImage(f)); toast.success("Cover uploaded"); } catch (err) { toast.error((err as Error).message); } }} />
                  {!draft.cover && <div className="grid grid-cols-4 gap-1.5">{Object.keys(COVER_PRESETS).map((k) => <button key={k} onClick={() => set("coverPreset", k)} aria-label={`${COVER_PRESETS[k].name} cover`} aria-pressed={draft.coverPreset === k} className={cn("aspect-video overflow-hidden rounded-md ring-offset-1 ring-offset-card", draft.coverPreset === k && "ring-2 ring-foreground")}><CoverArt preset={k} /></button>)}</div>}
                </div>
              </Card>
              <Card className="space-y-2 p-4 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Sections</span><span className="tabular">{draft.sections.length}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Lessons</span><span className="tabular">{lessonCount(draft)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Total duration</span><span className="tabular">{formatMinutes(courseMinutes(draft))}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Enrolled</span><span className="tabular">{state.enrolments.filter((e) => e.courseId === id).length}</span></div>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="curriculum">
          {errors.curriculum && <p role="alert" className="mb-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{errors.curriculum}</p>}
          <div className="space-y-4">
            {draft.sections.map((s, si) => (
              <Card key={s.id} className="overflow-hidden">
                <div className="flex items-center gap-2 border-b bg-surface/60 px-3 py-2 sm:px-4">
                  <span className="text-xs font-medium text-muted-foreground tabular">S{si + 1}</span>
                  <input value={s.title} onChange={(e) => updateSections((ss) => ss.map((x) => (x.id === s.id ? { ...x, title: e.target.value } : x)))} placeholder="Section title" className="min-w-0 flex-1 rounded-md bg-transparent px-2 py-1.5 font-medium outline-none focus:bg-card focus:ring-2 focus:ring-ring/30" aria-label={`Section ${si + 1} title`} />
                  <Button variant="ghost" size="icon-sm" aria-label="Move section up" disabled={si === 0} onClick={() => updateSections((ss) => move(ss, si, -1))}><ArrowUp /></Button>
                  <Button variant="ghost" size="icon-sm" aria-label="Move section down" disabled={si === draft.sections.length - 1} onClick={() => updateSections((ss) => move(ss, si, 1))}><ArrowDown /></Button>
                  <Button variant="ghost" size="icon-sm" aria-label="Delete section" onClick={() => { if (s.lessons.length && !confirm(`Delete “${s.title}” and its ${s.lessons.length} lessons?`)) return; updateSections((ss) => ss.filter((x) => x.id !== s.id)); }}><Trash2 /></Button>
                </div>
                <ul className="divide-y">
                  {s.lessons.map((l, li) => (
                    <li key={l.id} className="flex items-center gap-2 px-3 py-2 sm:px-4">
                      <GripVertical className="hidden h-4 w-4 text-muted-foreground/50 sm:block" aria-hidden />
                      {l.type === "video" ? <PlayCircle className="h-4 w-4 shrink-0 text-info" /> : <FileText className="h-4 w-4 shrink-0 text-primary" />}
                      <button onClick={() => setEditing({ s: s.id, l: l.id })} className="min-w-0 flex-1 truncate py-1.5 text-left text-sm hover:underline">{l.title || "Untitled lesson"}</button>
                      <span className="hidden text-xs text-muted-foreground tabular sm:inline">{l.durationMin}m</span>
                      {l.resources.length > 0 && <span className="hidden text-xs text-muted-foreground sm:inline">· {l.resources.length} res.</span>}
                      <Button variant="ghost" size="icon-sm" aria-label="Move lesson up" disabled={li === 0} onClick={() => updateSections((ss) => ss.map((x) => (x.id === s.id ? { ...x, lessons: move(x.lessons, li, -1) } : x)))}><ArrowUp /></Button>
                      <Button variant="ghost" size="icon-sm" aria-label="Move lesson down" disabled={li === s.lessons.length - 1} onClick={() => updateSections((ss) => ss.map((x) => (x.id === s.id ? { ...x, lessons: move(x.lessons, li, 1) } : x)))}><ArrowDown /></Button>
                      <Button variant="ghost" size="icon-sm" aria-label="Delete lesson" onClick={() => updateSections((ss) => ss.map((x) => (x.id === s.id ? { ...x, lessons: x.lessons.filter((y) => y.id !== l.id) } : x)))}><Trash2 /></Button>
                    </li>
                  ))}
                </ul>
                <div className="flex gap-2 px-3 py-2 sm:px-4">
                  {(["text", "video"] as const).map((t) => (
                    <Button key={t} variant="ghost" size="sm" onClick={() => { const nl: Lesson = { id: uid("l"), title: t === "video" ? "New video lesson" : "New lesson", type: t, content: "", videoUrl: "", durationMin: 10, resources: [] }; updateSections((ss) => ss.map((x) => (x.id === s.id ? { ...x, lessons: [...x.lessons, nl] } : x))); setEditing({ s: s.id, l: nl.id }); }}>
                      <Plus /> {t === "text" ? "Text lesson" : "Video lesson"}
                    </Button>
                  ))}
                </div>
              </Card>
            ))}
            <Button variant="outline" className="w-full border-dashed" onClick={() => updateSections((ss) => [...ss, { id: uid("sec"), title: `Section ${ss.length + 1}`, lessons: [] }])}><Plus /> Add section</Button>
          </div>
        </TabsContent>

        <TabsContent value="preview">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b bg-surface/60 px-4 py-2 text-xs text-muted-foreground"><span>Student view preview — reflects unsaved changes</span></div>
            {allLessons.length === 0 ? <div className="p-10 text-center text-sm text-muted-foreground">Add lessons to preview the course.</div> : (
              <div className="grid md:grid-cols-[260px_1fr]">
                <nav className="max-h-[520px] overflow-y-auto border-b p-3 md:border-b-0 md:border-r" aria-label="Lessons">
                  {draft.sections.map((s) => (
                    <div key={s.id} className="mb-3"><div className="px-2 pb-1 text-xs font-medium text-muted-foreground">{s.title}</div>
                      {s.lessons.map((l) => <button key={l.id} onClick={() => setPreviewLesson(l.id)} className={cn("flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm", shown?.id === l.id ? "bg-primary-soft text-foreground" : "hover:bg-muted")}>{l.type === "video" ? <PlayCircle className="h-3.5 w-3.5 shrink-0" /> : <FileText className="h-3.5 w-3.5 shrink-0" />}<span className="truncate">{l.title}</span></button>)}
                    </div>
                  ))}
                </nav>
                {shown && (
                  <article className="min-w-0 p-5 sm:p-8">
                    <h2 className="text-xl font-semibold">{shown.title}</h2>
                    {shown.type === "video" && (
                      <div className="mt-4 aspect-video overflow-hidden rounded-xl bg-black">
                        {videoEmbed(shown.videoUrl) ? <iframe src={videoEmbed(shown.videoUrl)!} title={shown.title} className="h-full w-full" allowFullScreen /> : <div className="grid h-full place-items-center text-sm text-white/70"><span className="flex flex-col items-center gap-2"><PlayCircle className="h-10 w-10" />Video placeholder{shown.videoUrl ? "" : " — no link added"}</span></div>}
                      </div>
                    )}
                    <div className="prose-sm mt-5 max-w-none space-y-3 leading-relaxed text-foreground/90">{(shown.content || "No content yet.").split(/\n\s*\n/).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}</div>
                  </article>
                )}
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>

      <Sheet open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader><SheetTitle>Edit lesson</SheetTitle><SheetDescription>Changes are kept in the draft until you save or publish.</SheetDescription></SheetHeader>
          <div className="mt-5">
            <LessonEditor lesson={activeLesson} onClose={() => setEditing(null)} onChange={(nl) => updateSections((ss) => ss.map((x) => (x.id === editing?.s ? { ...x, lessons: x.lessons.map((y) => (y.id === nl.id ? nl : y)) } : x)))} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export default function CourseBuilderPage() { return <React.Suspense><BuilderInner /></React.Suspense>; }
