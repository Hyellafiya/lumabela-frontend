"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, Crown, Mail, MoreHorizontal, Search, Send, ShieldCheck, Trash2, UserCheck, UserMinus, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EmptyState, FieldError, PageHeader, StatusBadge } from "@/components/shared/ui-bits";
import { PersonAvatar } from "@/components/shared/avatar";
import { useStore } from "@/lib/store";
import { formatDate, uid } from "@/lib/utils";
import type { Teacher, TeacherPermissions, TeacherRole } from "@/types";

const permissionLabels: Record<keyof TeacherPermissions, [string, string]> = {
  createCourses: ["Create courses", "Start new draft courses"],
  editAllCourses: ["Edit all courses", "Edit courses they don't teach"],
  gradeWork: ["Grade work", "Review submissions and give grades"],
  manageStudents: ["Manage students", "Add, edit and enrol students"],
  viewPayments: ["View payments", "See transactions and revenue"],
  messageStudents: ["Message students", "Send and reply to messages"],
  useAiStudio: ["Use AI Studio", "Generate drafts with AI tools"],
};
const rolePresets: Record<Exclude<TeacherRole, "owner">, TeacherPermissions> = {
  teacher: { createCourses: true, editAllCourses: false, gradeWork: true, manageStudents: false, viewPayments: false, messageStudents: true, useAiStudio: true },
  assistant: { createCourses: false, editAllCourses: false, gradeWork: true, manageStudents: false, viewPayments: false, messageStudents: true, useAiStudio: false },
};

function InviteDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { state, mutate } = useStore();
  const [name, setName] = React.useState(""); const [email, setEmail] = React.useState(""); const [title, setTitle] = React.useState("");
  const [role, setRole] = React.useState<"teacher" | "assistant">("teacher"); const [courses, setCourses] = React.useState<string[]>([]); const [note, setNote] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  React.useEffect(() => { if (open) { setName(""); setEmail(""); setTitle(""); setRole("teacher"); setCourses([]); setNote(""); setErrors({}); } }, [open]);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (name.trim().length < 2) er.name = "Enter their name.";
    if (!/^\S+@\S+\.\S+$/.test(email)) er.email = "Enter a valid email address.";
    else if (state.teachers.some((t) => t.email.toLowerCase() === email.toLowerCase())) er.email = "This person is already on your team.";
    setErrors(er); if (Object.keys(er).length) return;
    mutate((d) => { d.teachers.push({ id: uid("t"), name: name.trim(), email: email.trim(), title: title.trim() || (role === "teacher" ? "Teacher" : "Teaching assistant"), bio: "", subjects: [], status: "invited", role, permissions: { ...rolePresets[role] }, courseIds: courses, joinedAt: new Date().toISOString() }); });
    toast.success(`Invitation prepared for ${name.trim()}`, { description: "Simulated — no email was sent in this prototype." });
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader><DialogTitle>Invite a teacher</DialogTitle><DialogDescription>They&apos;ll be able to teach the courses you assign, with the permissions of their role.</DialogDescription></DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label htmlFor="tn">Name</Label><Input id="tn" className="mt-1.5" value={name} onChange={(e) => setName(e.target.value)} /><FieldError message={errors.name} /></div>
            <div><Label htmlFor="te">Email</Label><Input id="te" type="email" className="mt-1.5" value={email} onChange={(e) => setEmail(e.target.value)} /><FieldError message={errors.email} /></div>
            <div><Label htmlFor="tt">Title</Label><Input id="tt" className="mt-1.5" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Chemistry Tutor" /></div>
            <div><Label>Role</Label><Select value={role} onValueChange={(v) => setRole(v as typeof role)}><SelectTrigger className="mt-1.5" aria-label="Role"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="teacher">Teacher</SelectItem><SelectItem value="assistant">Teaching assistant</SelectItem></SelectContent></Select></div>
          </div>
          <div><Label>Assign courses</Label><div className="mt-2 grid gap-2 sm:grid-cols-2">{state.courses.map((c) => <label key={c.id} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"><Checkbox checked={courses.includes(c.id)} onCheckedChange={(v) => setCourses(v ? [...courses, c.id] : courses.filter((x) => x !== c.id))} /><span className="truncate">{c.title}</span></label>)}</div></div>
          <div><Label htmlFor="tno">Personal note (optional)</Label><Textarea id="tno" rows={2} className="mt-1.5" value={note} onChange={(e) => setNote(e.target.value)} /></div>
          <DialogFooter><Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button><Button type="submit"><Send /> Send invitation</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TeachersInner() {
  const { state, mutate } = useStore();
  const params = useSearchParams(); const router = useRouter();
  const [q, setQ] = React.useState(""); const [filter, setFilter] = React.useState("all");
  const [invite, setInvite] = React.useState(false); const [openId, setOpenId] = React.useState<string | null>(null);
  React.useEffect(() => { const id = params.get("id"); if (id) setOpenId(id); if (params.get("new")) setInvite(true); if (id || params.get("new")) router.replace("/studio/teachers"); }, [params, router]);

  const list = state.teachers.filter((t) => (filter === "all" || t.status === filter) && (t.name + t.email + t.title).toLowerCase().includes(q.toLowerCase()));
  const t = state.teachers.find((x) => x.id === openId) ?? null;
  const update = (id: string, fn: (t: Teacher) => void) => mutate((d) => { const x = d.teachers.find((y) => y.id === id); if (x) fn(x as Teacher); });

  return (
    <div>
      <PageHeader eyebrow="People" title="Teachers" description="Your teaching team, what they teach and what they can do in Lumabela." actions={<Button onClick={() => setInvite(true)}><UserPlus /> Invite teacher</Button>} />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search teachers" className="pl-9" aria-label="Search teachers" /></div>
        <Select value={filter} onValueChange={setFilter}><SelectTrigger className="sm:w-40" aria-label="Status filter"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="invited">Invited</SelectItem><SelectItem value="deactivated">Deactivated</SelectItem></SelectContent></Select>
      </div>
      {list.length === 0 ? <EmptyState icon={Users} title="No teachers found" description="Try another search, or invite someone to your team." /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((x) => (
            <Card key={x.id} className="flex flex-col p-5 transition-shadow hover:shadow-soft">
              <div className="flex items-start justify-between gap-3">
                <button className="flex min-w-0 items-center gap-3 text-left" onClick={() => setOpenId(x.id)}>
                  <PersonAvatar name={x.name} size="lg" />
                  <div className="min-w-0"><div className="flex items-center gap-1.5 truncate font-semibold">{x.name}{x.role === "owner" && <Crown className="h-3.5 w-3.5 text-lumen" aria-label="Owner" />}</div><div className="truncate text-sm text-muted-foreground">{x.title}</div></div>
                </button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label={`Actions for ${x.name}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => setOpenId(x.id)}><ShieldCheck /> Profile & permissions</DropdownMenuItem>
                    {x.status === "invited" && <DropdownMenuItem onSelect={() => toast.success(`Invitation re-sent to ${x.email}`, { description: "Simulated — no email sent." })}><Mail /> Resend invite</DropdownMenuItem>}
                    {x.role !== "owner" && <>
                      <DropdownMenuSeparator />
                      {x.status === "deactivated" ? <DropdownMenuItem onSelect={() => { update(x.id, (y) => { y.status = "active"; }); toast.success(`${x.name} reactivated`); }}><UserCheck /> Reactivate</DropdownMenuItem>
                        : <DropdownMenuItem onSelect={() => { update(x.id, (y) => { y.status = "deactivated"; }); toast.success(`${x.name} deactivated`); }}><UserMinus /> Deactivate</DropdownMenuItem>}
                      <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => { mutate((d) => { d.teachers = d.teachers.filter((y) => y.id !== x.id); }); toast.success(`${x.name} removed from team`); }}><Trash2 /> Remove</DropdownMenuItem>
                    </>}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5"><StatusBadge status={x.status} /><span className="rounded-full bg-muted px-2 py-0.5 text-[0.7rem] font-medium capitalize">{x.role}</span></div>
              <div className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground"><BookOpen className="h-4 w-4" /> {x.courseIds.length} course{x.courseIds.length === 1 ? "" : "s"}</div>
              <div className="mt-1 line-clamp-1 text-xs text-muted-foreground">{x.courseIds.map((id) => state.courses.find((c) => c.id === id)?.title).filter(Boolean).join(" · ") || "No courses assigned"}</div>
              <Button variant="outline" size="sm" className="mt-4 self-start" onClick={() => setOpenId(x.id)}>Manage</Button>
            </Card>
          ))}
        </div>
      )}

      <Sheet open={!!t} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {t && (
            <>
              <SheetHeader className="text-left"><SheetTitle className="sr-only">{t.name}</SheetTitle></SheetHeader>
              <div className="flex items-center gap-4"><PersonAvatar name={t.name} size="xl" /><div><h2 className="text-lg font-semibold">{t.name}</h2><p className="text-sm text-muted-foreground">{t.title}</p><div className="mt-1.5 flex gap-1.5"><StatusBadge status={t.status} /><span className="rounded-full bg-muted px-2 py-0.5 text-[0.7rem] font-medium capitalize">{t.role}</span></div></div></div>
              <Tabs defaultValue="profile" className="mt-6">
                <TabsList className="w-full"><TabsTrigger value="profile" className="flex-1">Profile</TabsTrigger><TabsTrigger value="courses" className="flex-1">Courses</TabsTrigger><TabsTrigger value="perms" className="flex-1">Permissions</TabsTrigger></TabsList>
                <TabsContent value="profile" className="space-y-4">
                  <div><Label htmlFor="ptitle">Title</Label><Input id="ptitle" className="mt-1.5" value={t.title} onChange={(e) => update(t.id, (y) => { y.title = e.target.value; })} /></div>
                  <div><Label htmlFor="pbio">Bio</Label><Textarea id="pbio" rows={5} className="mt-1.5" value={t.bio} onChange={(e) => update(t.id, (y) => { y.bio = e.target.value; })} placeholder="Shown on your public academy page" /></div>
                  <div className="space-y-1 text-sm text-muted-foreground"><div className="flex items-center gap-2"><Mail className="h-4 w-4" /> {t.email}</div><div>Joined {formatDate(t.joinedAt)}</div></div>
                  <p className="text-xs text-muted-foreground">Profile edits save automatically.</p>
                </TabsContent>
                <TabsContent value="courses" className="space-y-2">
                  <p className="text-sm text-muted-foreground">Choose which courses {t.name.split(" ")[0]} teaches.</p>
                  {state.courses.map((c) => (
                    <label key={c.id} className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-sm">
                      <span className="min-w-0 truncate">{c.title}</span>
                      <Switch checked={t.courseIds.includes(c.id)} onCheckedChange={(v) => { update(t.id, (y) => { y.courseIds = v ? [...y.courseIds, c.id] : y.courseIds.filter((z) => z !== c.id); }); toast.success(v ? `Assigned to ${c.title}` : `Removed from ${c.title}`); }} aria-label={`Assign ${c.title}`} />
                    </label>
                  ))}
                </TabsContent>
                <TabsContent value="perms" className="space-y-2">
                  {t.role === "owner" ? <div className="rounded-xl bg-lumen-soft p-4 text-sm text-lumen-foreground"><Crown className="mb-1 h-4 w-4" />Owners always have full access. Permissions can&apos;t be limited.</div> : (
                    <>
                      <div className="flex items-center gap-2"><Label className="shrink-0">Role preset</Label>
                        <Select value={t.role} onValueChange={(v) => { update(t.id, (y) => { y.role = v as TeacherRole; y.permissions = { ...rolePresets[v as "teacher" | "assistant"] }; }); toast.success("Role updated"); }}><SelectTrigger aria-label="Role"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="teacher">Teacher</SelectItem><SelectItem value="assistant">Teaching assistant</SelectItem></SelectContent></Select>
                      </div>
                      {(Object.keys(permissionLabels) as (keyof TeacherPermissions)[]).map((k) => (
                        <label key={k} className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5">
                          <span><span className="block text-sm font-medium">{permissionLabels[k][0]}</span><span className="text-xs text-muted-foreground">{permissionLabels[k][1]}</span></span>
                          <Switch checked={t.permissions[k]} onCheckedChange={(v) => update(t.id, (y) => { y.permissions[k] = v; })} aria-label={permissionLabels[k][0]} />
                        </label>
                      ))}
                      <p className="pt-1 text-xs text-muted-foreground">Permissions are a prototype interface; enforcement would happen on the server in production.</p>
                    </>
                  )}
                </TabsContent>
              </Tabs>
            </>
          )}
        </SheetContent>
      </Sheet>
      <InviteDialog open={invite} onOpenChange={setInvite} />
    </div>
  );
}

export default function TeachersPage() { return <React.Suspense><TeachersInner /></React.Suspense>; }
