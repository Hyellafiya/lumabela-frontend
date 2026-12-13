"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { LayoutDashboard, LogOut, Monitor, Moon, RotateCcw, Save, Sun } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { FieldError, PageHeader } from "@/components/shared/ui-bits";
import { PersonAvatar } from "@/components/shared/avatar";
import { useStudent } from "@/lib/student";
import { useStore } from "@/lib/store";
import { cn, formatDate } from "@/lib/utils";

export default function StudentProfile() {
  const { mutate, student, sid } = useStudent();
  const { reset } = useStore();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [form, setForm] = React.useState({ name: student?.name ?? "", phone: student?.phone ?? "", location: student?.location ?? "" });
  const [err, setErr] = React.useState("");
  const dirty = !!student && (form.name !== student.name || form.phone !== student.phone || form.location !== student.location);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) { setErr("Enter your full name."); return; }
    mutate((d) => {
      const s = d.students.find((x) => x.id === sid); if (s) Object.assign(s, { name: form.name.trim(), phone: form.phone.trim(), location: form.location.trim() });
      d.conversations.forEach((c) => { if (c.participant.id === sid) c.participant.name = form.name.trim(); });
    });
    toast.success("Profile saved");
  };

  if (!student) return null;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Profile" description="Your details at this academy." />
      <section className="flex items-center gap-4 rounded-xl border bg-card p-5">
        <PersonAvatar name={form.name || student.name} size="lg" />
        <div className="min-w-0"><div className="truncate font-semibold">{form.name || student.name}</div><div className="truncate text-sm text-muted-foreground">{student.email}</div><div className="text-xs text-muted-foreground">Student since {formatDate(student.joinedAt)}</div></div>
      </section>

      <form onSubmit={save} className="space-y-4 rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Personal details</h2>
        <div><Label htmlFor="pn">Full name</Label><Input id="pn" className="mt-1.5" value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); setErr(""); }} aria-invalid={!!err} /><FieldError message={err} /></div>
        <div><Label htmlFor="pe">Email</Label><Input id="pe" className="mt-1.5" value={student.email} disabled /><p className="mt-1 text-xs text-muted-foreground">Contact your academy to change your email.</p></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="pp">Phone</Label><Input id="pp" type="tel" inputMode="tel" className="mt-1.5" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div><Label htmlFor="pl">Location</Label><Input id="pl" className="mt-1.5" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
        </div>
        <div className="flex justify-end"><Button type="submit" disabled={!dirty}><Save /> Save changes</Button></div>
      </form>

      <section className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Appearance</h2>
        <div className="mt-3 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Theme">
          {([["light", "Light", Sun], ["dark", "Dark", Moon], ["system", "System", Monitor]] as const).map(([v, l, I]) => (
            <button key={v} role="radio" aria-checked={theme === v} onClick={() => setTheme(v)} className={cn("flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-xl border text-sm transition-colors", theme === v ? "border-primary bg-primary-soft/40 font-medium" : "hover:bg-accent")}><I className="h-4 w-4" />{l}</button>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Prototype session</h2>
        <p className="text-sm text-muted-foreground">You&apos;re viewing Lumabela as a sample student. Nothing here is a real account.</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="outline" onClick={() => { mutate((d) => { d.session.role = "educator"; }); router.push("/studio"); }}><LayoutDashboard /> Switch to educator studio</Button>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="ghost"><RotateCcw /> Reset sample data</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader><AlertDialogTitle>Reset all prototype data?</AlertDialogTitle><AlertDialogDescription>This clears everything saved in this browser and restores the original sample academy.</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => { reset(); toast.success("Sample data restored"); }}>Reset</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button variant="ghost" className="text-destructive hover:text-destructive sm:ml-auto" onClick={() => { mutate((d) => { d.session.role = null; }); router.push("/"); }}><LogOut /> Sign out</Button>
        </div>
      </section>
    </div>
  );
}
