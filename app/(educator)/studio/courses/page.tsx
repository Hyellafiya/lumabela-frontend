"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, Clock, Copy, Eye, LayoutGrid, List, MoreHorizontal, Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { EmptyState, PageHeader, StatusBadge } from "@/components/shared/ui-bits";
import { CoverArt } from "@/components/shared/cover-art";
import { PersonAvatar } from "@/components/shared/avatar";
import { CourseFormDialog } from "@/components/courses/course-form-dialog";
import { useStore } from "@/lib/store";
import { courseEnrolments, courseMinutes, formatMinutes, lessonCount } from "@/lib/selectors";
import { cn, formatMoney, relativeTime, uid } from "@/lib/utils";
import { courseCategories } from "@/data/constants";
import type { Course } from "@/types";

function CoursesInner() {
  const { state, mutate } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = React.useState("");
  const [status, setStatus] = React.useState("all");
  const [cat, setCat] = React.useState("all");
  const [view, setView] = React.useState<"grid" | "list">("grid");
  const [creating, setCreating] = React.useState(false);
  const [toDelete, setToDelete] = React.useState<Course | null>(null);

  React.useEffect(() => { if (params.get("new")) { setCreating(true); router.replace("/studio/courses"); } }, [params, router]);

  const list = state.courses.filter((c) => (status === "all" || c.status === status) && (cat === "all" || c.category === cat) && (c.title + c.subtitle).toLowerCase().includes(q.toLowerCase()));
  const cur = state.academy.currency;

  const duplicate = (c: Course) => {
    const id = uid("c");
    mutate((d) => { d.courses.unshift({ ...structuredClone(c), id, title: `${c.title} (copy)`, status: "draft", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }); });
    toast.success("Course duplicated as a draft");
  };
  const remove = () => {
    if (!toDelete) return;
    const id = toDelete.id;
    mutate((d) => {
      d.courses = d.courses.filter((c) => c.id !== id);
      d.enrolments = d.enrolments.filter((e) => e.courseId !== id);
      d.teachers.forEach((t) => { t.courseIds = t.courseIds.filter((x) => x !== id); });
    });
    toast.success(`“${toDelete.title}” deleted`);
    setToDelete(null);
  };

  const Actions = ({ c }: { c: Course }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label={`Actions for ${c.title}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild><Link href={`/studio/courses/${c.id}`}><Pencil /> Edit course</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link href={`/studio/courses/${c.id}?tab=preview`}><Eye /> Preview</Link></DropdownMenuItem>
        <DropdownMenuItem onSelect={() => duplicate(c)}><Copy /> Duplicate</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setToDelete(c)}><Trash2 /> Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div>
      <PageHeader eyebrow="Teach" title="Courses" description="Create, organise and publish the courses that make up your academy." actions={<Button onClick={() => setCreating(true)}><Plus /> New course</Button>} />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search courses" className="pl-9" aria-label="Search courses" /></div>
        <div className="flex gap-2">
          <Select value={status} onValueChange={setStatus}><SelectTrigger className="w-full sm:w-36" aria-label="Status filter"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem><SelectItem value="published">Published</SelectItem><SelectItem value="draft">Draft</SelectItem></SelectContent></Select>
          <Select value={cat} onValueChange={setCat}><SelectTrigger className="w-full sm:w-44" aria-label="Category filter"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All categories</SelectItem>{courseCategories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
          <div className="hidden rounded-lg border bg-surface p-1 sm:flex">
            {([["grid", LayoutGrid], ["list", List]] as const).map(([v, I]) => <button key={v} onClick={() => setView(v)} aria-label={`${v} view`} aria-pressed={view === v} className={cn("grid h-8 w-8 place-items-center rounded-md", view === v && "bg-card shadow-xs")}><I className="h-4 w-4" /></button>)}
          </div>
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={BookOpen} title={state.courses.length ? "No courses match your filters" : "No courses yet"} description={state.courses.length ? "Try a different search or filter." : "Create your first course to start building your catalogue."} action={state.courses.length ? <Button variant="outline" onClick={() => { setQ(""); setStatus("all"); setCat("all"); }}>Clear filters</Button> : <Button onClick={() => setCreating(true)}><Plus /> New course</Button>} />
      ) : view === "grid" ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => {
            const t = state.teachers.find((x) => x.id === c.instructorId);
            return (
              <Card key={c.id} className="group flex flex-col overflow-hidden transition-shadow hover:shadow-soft">
                <Link href={`/studio/courses/${c.id}`} className="relative block aspect-[16/8]">
                  <CoverArt preset={c.coverPreset} image={c.cover} title={c.title} />
                  <span className="absolute left-3 top-3"><StatusBadge status={c.status} /></span>
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0"><div className="text-xs text-muted-foreground">{c.category}</div><Link href={`/studio/courses/${c.id}`} className="mt-0.5 block font-semibold leading-snug hover:underline">{c.title}</Link></div>
                    <Actions c={c} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" /> {lessonCount(c)} lessons</span>
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {formatMinutes(courseMinutes(c))}</span>
                    <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {courseEnrolments(state, c.id).length}</span>
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t pt-3 mt-4">
                    <span className="flex items-center gap-2 text-xs">{t && <PersonAvatar name={t.name} size="xs" />}{t?.name ?? "Unassigned"}</span>
                    <span className="text-sm font-semibold tabular">{c.price ? formatMoney(c.price, cur) : "Free"}</span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="divide-y">
          {list.map((c) => (
            <div key={c.id} className="flex items-center gap-4 p-3">
              <div className="h-12 w-20 shrink-0 overflow-hidden rounded-md"><CoverArt preset={c.coverPreset} image={c.cover} /></div>
              <div className="min-w-0 flex-1"><Link href={`/studio/courses/${c.id}`} className="block truncate font-medium hover:underline">{c.title}</Link><div className="text-xs text-muted-foreground">{lessonCount(c)} lessons · updated {relativeTime(c.updatedAt)}</div></div>
              <StatusBadge status={c.status} />
              <span className="hidden w-28 text-right text-sm tabular md:block">{c.price ? formatMoney(c.price, cur) : "Free"}</span>
              <span className="hidden w-16 text-right text-sm tabular md:block">{courseEnrolments(state, c.id).length}</span>
              <Actions c={c} />
            </div>
          ))}
        </Card>
      )}

      <CourseFormDialog open={creating} onOpenChange={setCreating} />
      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete this course?</AlertDialogTitle><AlertDialogDescription>“{toDelete?.title}” and its enrolments will be removed from this prototype. This can&apos;t be undone (except by resetting demo data).</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={remove} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete course</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function CoursesPage() { return <React.Suspense><CoursesInner /></React.Suspense>; }
