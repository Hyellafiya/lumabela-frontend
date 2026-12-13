"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Ban, BookOpen, Download, Mail, MapPin, MessageSquare, MoreHorizontal, Pencil, Phone, Plus, Search, Trash2, UserCheck, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { EmptyState, FieldError, PageHeader, ProgressBar, StatCard, StatusBadge } from "@/components/shared/ui-bits";
import { PersonAvatar } from "@/components/shared/avatar";
import { useStore } from "@/lib/store";
import { progressOf, studentAverageGrade, studentEnrolments } from "@/lib/selectors";
import { formatDate, relativeTime, uid } from "@/lib/utils";
import type { Student } from "@/types";

type FormState = { name: string; email: string; phone: string; location: string; status: Student["status"]; notes: string; courseIds: string[] };
const empty: FormState = { name: "", email: "", phone: "", location: "", status: "active", notes: "", courseIds: [] };

function StudentForm({ open, onOpenChange, editing }: { open: boolean; onOpenChange: (o: boolean) => void; editing: Student | null }) {
  const { state, mutate } = useStore();
  const [f, setF] = React.useState<FormState>(empty);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  React.useEffect(() => {
    if (!open) return;
    setErrors({});
    setF(editing ? { name: editing.name, email: editing.email, phone: editing.phone, location: editing.location, status: editing.status, notes: editing.notes, courseIds: [] } : empty);
  }, [open, editing]);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = "Enter the student's full name.";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = "Enter a valid email address.";
    else if (state.students.some((s) => s.email.toLowerCase() === f.email.toLowerCase() && s.id !== editing?.id)) er.email = "A student with this email already exists.";
    setErrors(er);
    if (Object.keys(er).length) return;
    const now = new Date().toISOString();
    mutate((d) => {
      if (editing) {
        const s = d.students.find((x) => x.id === editing.id);
        if (s) Object.assign(s, { name: f.name.trim(), email: f.email.trim(), phone: f.phone, location: f.location, status: f.status, notes: f.notes });
      } else {
        const id = uid("s");
        d.students.unshift({ id, name: f.name.trim(), email: f.email.trim(), phone: f.phone, location: f.location, status: f.status, notes: f.notes, joinedAt: now });
        f.courseIds.forEach((cid) => d.enrolments.push({ id: uid("en"), studentId: id, courseId: cid, enrolledAt: now, status: "active", completedLessonIds: [] }));
        d.activities.unshift({ id: uid("act"), kind: "enrolment", text: `${f.name.trim()} was added as a student`, at: now });
      }
    });
    toast.success(editing ? "Student updated" : f.status === "invited" ? "Invitation prepared (simulated — no email sent)" : "Student added");
    onOpenChange(false);
  };
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((x) => ({ ...x, [k]: v }));
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader><DialogTitle>{editing ? "Edit student" : "Add a student"}</DialogTitle><DialogDescription>{editing ? "Update this learner's details." : "Add a learner manually and optionally enrol them in courses."}</DialogDescription></DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Label htmlFor="sn">Full name</Label><Input id="sn" className="mt-1.5" value={f.name} onChange={(e) => set("name", e.target.value)} /><FieldError message={errors.name} /></div>
            <div><Label htmlFor="se">Email</Label><Input id="se" type="email" className="mt-1.5" value={f.email} onChange={(e) => set("email", e.target.value)} /><FieldError message={errors.email} /></div>
            <div><Label htmlFor="sp">Phone</Label><Input id="sp" type="tel" className="mt-1.5" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+234…" /></div>
            <div><Label htmlFor="sl">Location</Label><Input id="sl" className="mt-1.5" value={f.location} onChange={(e) => set("location", e.target.value)} /></div>
            <div><Label>Status</Label><Select value={f.status} onValueChange={(v) => set("status", v as Student["status"])}><SelectTrigger className="mt-1.5" aria-label="Status"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="invited">Invited</SelectItem><SelectItem value="suspended">Suspended</SelectItem></SelectContent></Select></div>
          </div>
          {!editing && (
            <div><Label>Enrol in courses</Label>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {state.courses.filter((c) => c.status === "published").map((c) => (
                  <label key={c.id} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"><Checkbox checked={f.courseIds.includes(c.id)} onCheckedChange={(v) => set("courseIds", v ? [...f.courseIds, c.id] : f.courseIds.filter((x) => x !== c.id))} /><span className="truncate">{c.title}</span></label>
                ))}
              </div>
            </div>
          )}
          <div><Label htmlFor="sno">Private notes</Label><Textarea id="sno" rows={3} className="mt-1.5" value={f.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Only visible to educators" /></div>
          <DialogFooter><Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button><Button type="submit">{editing ? "Save changes" : "Add student"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function StudentsInner() {
  const { state, mutate } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = React.useState("");
  const [status, setStatus] = React.useState("all");
  const [course, setCourse] = React.useState("all");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Student | null>(null);
  const [profileId, setProfileId] = React.useState<string | null>(null);
  const [toDelete, setToDelete] = React.useState<Student | null>(null);
  const [enrolCourse, setEnrolCourse] = React.useState("");

  React.useEffect(() => {
    const id = params.get("id"); if (id) setProfileId(id);
    if (params.get("new")) { setEditing(null); setFormOpen(true); }
    if (id || params.get("new")) router.replace("/studio/students");
  }, [params, router]);

  const list = state.students.filter((s) => (status === "all" || s.status === status) && (course === "all" || state.enrolments.some((e) => e.studentId === s.id && e.courseId === course)) && (s.name + s.email + s.location).toLowerCase().includes(q.toLowerCase()));
  const profile = state.students.find((s) => s.id === profileId) ?? null;

  const setStatusFor = (s: Student, st: Student["status"]) => { mutate((d) => { const x = d.students.find((y) => y.id === s.id); if (x) x.status = st; }); toast.success(`${s.name} is now ${st}`); };
  const remove = () => {
    if (!toDelete) return;
    const id = toDelete.id;
    mutate((d) => { d.students = d.students.filter((s) => s.id !== id); d.enrolments = d.enrolments.filter((e) => e.studentId !== id); d.submissions = d.submissions.filter((x) => x.studentId !== id); d.classes.forEach((c) => { c.studentIds = c.studentIds.filter((x) => x !== id); }); });
    toast.success(`${toDelete.name} removed`); setToDelete(null); if (profileId === id) setProfileId(null);
  };
  const exportCsv = () => {
    const rows = [["Name", "Email", "Phone", "Location", "Status", "Joined", "Courses"], ...list.map((s) => [s.name, s.email, s.phone, s.location, s.status, s.joinedAt.slice(0, 10), String(studentEnrolments(state, s.id).length)])];
    const blob = new Blob([rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "students.csv"; a.click(); URL.revokeObjectURL(a.href);
    toast.success(`Exported ${list.length} students`);
  };

  const active = state.students.filter((s) => s.status === "active").length;
  const newThisMonth = state.students.filter((s) => Date.now() - new Date(s.joinedAt).getTime() < 30 * 864e5).length;

  const Actions = ({ s }: { s: Student }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label={`Actions for ${s.name}`} onClick={(e) => e.stopPropagation()}><MoreHorizontal /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuItem onSelect={() => setProfileId(s.id)}><Users /> View profile</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => { setEditing(s); setFormOpen(true); }}><Pencil /> Edit</DropdownMenuItem>
        {s.status !== "active" ? <DropdownMenuItem onSelect={() => setStatusFor(s, "active")}><UserCheck /> Activate</DropdownMenuItem> : <DropdownMenuItem onSelect={() => setStatusFor(s, "suspended")}><Ban /> Suspend</DropdownMenuItem>}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setToDelete(s)}><Trash2 /> Remove</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div>
      <PageHeader eyebrow="People" title="Students" description="Everyone learning at your academy, with their progress and performance." actions={<><Button variant="outline" onClick={exportCsv}><Download /> Export</Button><Button onClick={() => { setEditing(null); setFormOpen(true); }}><UserPlus /> Add student</Button></>} />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total students" value={state.students.length} icon={Users} />
        <StatCard label="Active" value={active} icon={UserCheck} />
        <StatCard label="Joined in 30 days" value={newThisMonth} icon={UserPlus} />
        <StatCard label="Enrolments" value={state.enrolments.length} icon={BookOpen} />
      </div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, email or location" className="pl-9" aria-label="Search students" /></div>
        <div className="flex gap-2">
          <Select value={status} onValueChange={setStatus}><SelectTrigger className="w-full sm:w-36" aria-label="Status filter"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="invited">Invited</SelectItem><SelectItem value="suspended">Suspended</SelectItem></SelectContent></Select>
          <Select value={course} onValueChange={setCourse}><SelectTrigger className="w-full sm:w-48" aria-label="Course filter"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All courses</SelectItem>{state.courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent></Select>
        </div>
      </div>

      {list.length === 0 ? <EmptyState icon={Users} title="No students found" description="Try a different search or filter, or add a new student." action={<Button onClick={() => { setEditing(null); setFormOpen(true); }}><Plus /> Add student</Button>} /> : (
        <Card className="overflow-hidden">
          <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_90px_minmax(0,1.4fr)_90px_40px] items-center gap-4 border-b bg-surface/60 px-4 py-2.5 text-xs font-medium text-muted-foreground lg:grid">
            <span>Student</span><span>Location</span><span>Courses</span><span>Average progress</span><span>Status</span><span />
          </div>
          <ul className="divide-y">
            {list.map((s) => {
              const ens = studentEnrolments(state, s.id);
              const avg = ens.length ? Math.round(ens.reduce((n, e) => n + progressOf(state, e.id), 0) / ens.length) : 0;
              return (
                <li key={s.id} className="grid cursor-pointer grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 hover:bg-muted/40 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_90px_minmax(0,1.4fr)_90px_40px] lg:gap-4" onClick={() => setProfileId(s.id)}>
                  <div className="flex min-w-0 items-center gap-3"><PersonAvatar name={s.name} /><div className="min-w-0"><div className="truncate font-medium">{s.name}</div><div className="truncate text-xs text-muted-foreground">{s.email}</div></div></div>
                  <span className="hidden truncate text-sm text-muted-foreground lg:block">{s.location || "—"}</span>
                  <span className="hidden text-sm tabular lg:block">{ens.length}</span>
                  <div className="hidden items-center gap-2 lg:flex"><ProgressBar value={avg} className="max-w-32" /><span className="text-xs tabular text-muted-foreground">{avg}%</span></div>
                  <span className="hidden lg:block"><StatusBadge status={s.status} /></span>
                  <div className="flex items-center gap-2 lg:block"><span className="lg:hidden"><StatusBadge status={s.status} /></span><Actions s={s} /></div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <Sheet open={!!profile} onOpenChange={(o) => !o && setProfileId(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          {profile && (() => {
            const ens = studentEnrolments(state, profile.id);
            const subs = state.submissions.filter((x) => x.studentId === profile.id);
            const atts = state.attempts.filter((x) => x.studentId === profile.id);
            const grade = studentAverageGrade(state, profile.id);
            const tx = state.transactions.filter((t) => t.studentId === profile.id);
            const convo = state.conversations.find((c) => c.participant.id === profile.id);
            return (
              <>
                <SheetHeader className="text-left"><SheetTitle className="sr-only">{profile.name}</SheetTitle></SheetHeader>
                <div className="flex items-start gap-4">
                  <PersonAvatar name={profile.name} size="xl" />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-semibold">{profile.name}</h2>
                    <div className="mt-1"><StatusBadge status={profile.status} /></div>
                    <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" /> <span className="truncate">{profile.email}</span></div>
                      {profile.phone && <div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /> {profile.phone}</div>}
                      {profile.location && <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {profile.location}</div>}
                    </div>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => { setEditing(profile); setFormOpen(true); }}><Pencil /> Edit</Button>
                  <Button size="sm" variant="outline" asChild><Link href={convo ? `/studio/messages?c=${convo.id}` : `/studio/messages?to=${profile.id}`}><MessageSquare /> Message</Link></Button>
                  {profile.status === "active" ? <Button size="sm" variant="outline" onClick={() => setStatusFor(profile, "suspended")}><Ban /> Suspend</Button> : <Button size="sm" variant="outline" onClick={() => setStatusFor(profile, "active")}><UserCheck /> Activate</Button>}
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border p-3"><div className="text-lg font-semibold tabular">{ens.length}</div><div className="text-xs text-muted-foreground">Courses</div></div>
                  <div className="rounded-xl border p-3"><div className="text-lg font-semibold tabular">{grade != null ? `${grade}%` : "—"}</div><div className="text-xs text-muted-foreground">Avg. grade</div></div>
                  <div className="rounded-xl border p-3"><div className="text-lg font-semibold tabular">{atts.length ? `${Math.round(atts.reduce((n, a) => n + a.score, 0) / atts.length)}%` : "—"}</div><div className="text-xs text-muted-foreground">Quiz avg.</div></div>
                </div>
                <Tabs defaultValue="progress" className="mt-6">
                  <TabsList className="w-full"><TabsTrigger value="progress" className="flex-1">Progress</TabsTrigger><TabsTrigger value="work" className="flex-1">Assignments</TabsTrigger><TabsTrigger value="history" className="flex-1">History</TabsTrigger></TabsList>
                  <TabsContent value="progress" className="space-y-3">
                    {ens.map((e) => { const c = state.courses.find((x) => x.id === e.courseId); const p = progressOf(state, e.id); return (
                      <div key={e.id} className="rounded-xl border p-3">
                        <div className="flex items-center justify-between gap-2"><span className="truncate text-sm font-medium">{c?.title}</span><span className="text-xs tabular text-muted-foreground">{p}%</span></div>
                        <ProgressBar value={p} className="mt-2" />
                        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground"><span>Enrolled {formatDate(e.enrolledAt)}</span>
                          <button className="text-destructive hover:underline" onClick={() => { mutate((d) => { d.enrolments = d.enrolments.filter((x) => x.id !== e.id); }); toast.success("Enrolment removed"); }}>Unenrol</button></div>
                      </div>); })}
                    {!ens.length && <p className="text-sm text-muted-foreground">Not enrolled in any courses yet.</p>}
                    <div className="flex gap-2 pt-1">
                      <Select value={enrolCourse} onValueChange={setEnrolCourse}><SelectTrigger aria-label="Course to enrol"><SelectValue placeholder="Enrol in a course…" /></SelectTrigger><SelectContent>{state.courses.filter((c) => !ens.some((e) => e.courseId === c.id)).map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent></Select>
                      <Button disabled={!enrolCourse} onClick={() => { mutate((d) => { d.enrolments.push({ id: uid("en"), studentId: profile.id, courseId: enrolCourse, enrolledAt: new Date().toISOString(), status: "active", completedLessonIds: [] }); }); setEnrolCourse(""); toast.success("Student enrolled"); }}>Enrol</Button>
                    </div>
                  </TabsContent>
                  <TabsContent value="work" className="space-y-2">
                    {subs.map((x) => { const a = state.assignments.find((y) => y.id === x.assignmentId); return (
                      <div key={x.id} className="flex items-center justify-between gap-3 rounded-xl border p-3 text-sm"><div className="min-w-0"><div className="truncate font-medium">{a?.title}</div><div className="text-xs text-muted-foreground">Submitted {relativeTime(x.submittedAt)}</div></div>{x.status === "graded" ? <span className="font-semibold tabular">{x.grade}/{a?.maxPoints}</span> : <StatusBadge status="submitted" />}</div>); })}
                    {atts.map((x) => { const qz = state.quizzes.find((y) => y.id === x.quizId); return (
                      <div key={x.id} className="flex items-center justify-between gap-3 rounded-xl border p-3 text-sm"><div className="min-w-0"><div className="truncate font-medium">Quiz · {qz?.title}</div><div className="text-xs text-muted-foreground">{formatDate(x.completedAt)}</div></div><span className="font-semibold tabular">{x.score}%</span></div>); })}
                    {!subs.length && !atts.length && <p className="text-sm text-muted-foreground">No submitted work yet.</p>}
                  </TabsContent>
                  <TabsContent value="history" className="space-y-2 text-sm">
                    <div className="rounded-xl border p-3">Joined the academy · <span className="text-muted-foreground">{formatDate(profile.joinedAt)}</span></div>
                    {ens.map((e) => <div key={e.id} className="rounded-xl border p-3">Enrolled in {state.courses.find((c) => c.id === e.courseId)?.title} · <span className="text-muted-foreground">{formatDate(e.enrolledAt)}</span></div>)}
                    {tx.map((t) => <div key={t.id} className="flex justify-between rounded-xl border p-3"><span>Sample payment <span className="font-mono text-xs">{t.reference}</span></span><StatusBadge status={t.status} /></div>)}
                    {profile.notes && <div className="rounded-xl bg-surface p-3 text-muted-foreground"><span className="font-medium text-foreground">Notes: </span>{profile.notes}</div>}
                  </TabsContent>
                </Tabs>
              </>
            );
          })()}
        </SheetContent>
      </Sheet>

      <StudentForm open={formOpen} onOpenChange={setFormOpen} editing={editing} />
      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Remove {toDelete?.name}?</AlertDialogTitle><AlertDialogDescription>Their enrolments and submissions will be removed from this prototype.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={remove} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Remove student</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function StudentsPage() { return <React.Suspense><StudentsInner /></React.Suspense>; }
