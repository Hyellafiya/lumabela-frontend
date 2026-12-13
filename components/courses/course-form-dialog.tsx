"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FieldError } from "@/components/shared/ui-bits";
import { COVER_PRESETS } from "@/components/shared/cover-art";
import { useStore } from "@/lib/store";
import { courseCategories, courseLevels } from "@/data/constants";
import { uid } from "@/lib/utils";
import type { Course } from "@/types";

export function CourseFormDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { state, mutate } = useStore();
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [subtitle, setSubtitle] = React.useState("");
  const [category, setCategory] = React.useState(courseCategories[0]);
  const [level, setLevel] = React.useState<Course["level"]>("Beginner");
  const [price, setPrice] = React.useState("0");
  const [instructorId, setInstructorId] = React.useState(state.teachers[0]?.id ?? "");
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  React.useEffect(() => { if (open) { setTitle(""); setSubtitle(""); setPrice("0"); setErrors({}); } }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (title.trim().length < 4) er.title = "Give your course a title of at least 4 characters.";
    const p = Number(price);
    if (Number.isNaN(p) || p < 0) er.price = "Price must be zero or a positive number.";
    setErrors(er);
    if (Object.keys(er).length) return;
    const id = uid("c");
    const presets = Object.keys(COVER_PRESETS);
    const now = new Date().toISOString();
    mutate((d) => {
      d.courses.unshift({
        id, title: title.trim(), subtitle: subtitle.trim(), description: "", category, level, price: Math.round(p * 100), instructorId, status: "draft",
        coverPreset: presets[Math.floor(Math.random() * presets.length)], cover: null, objectives: [],
        sections: [{ id: uid("sec"), title: "Getting started", lessons: [{ id: uid("l"), title: "Welcome to the course", type: "text", content: "", videoUrl: "", durationMin: 5, resources: [] }] }],
        createdAt: now, updatedAt: now,
      });
      d.activities.unshift({ id: uid("act"), kind: "course", text: `Draft course “${title.trim()}” created`, at: now });
    });
    toast.success("Draft course created", { description: "Add sections and lessons, then publish when ready." });
    onOpenChange(false);
    router.push(`/studio/courses/${id}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create a course</DialogTitle>
          <DialogDescription>Start with the basics. You can change everything later in the course builder.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div><Label htmlFor="ct">Course title</Label><Input id="ct" className="mt-1.5" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Introduction to Data Analysis" autoFocus /><FieldError message={errors.title} /></div>
          <div><Label htmlFor="cs">Short subtitle</Label><Input id="cs" className="mt-1.5" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="One line on what learners will achieve" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label>Category</Label><Select value={category} onValueChange={setCategory}><SelectTrigger className="mt-1.5" aria-label="Category"><SelectValue /></SelectTrigger><SelectContent>{courseCategories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
            <div><Label>Level</Label><Select value={level} onValueChange={(v) => setLevel(v as Course["level"])}><SelectTrigger className="mt-1.5" aria-label="Level"><SelectValue /></SelectTrigger><SelectContent>{courseLevels.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
            <div><Label htmlFor="cp">Price ({state.academy.currency})</Label><Input id="cp" inputMode="decimal" className="mt-1.5 tabular" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^0-9.]/g, ""))} /><FieldError message={errors.price} /><p className="mt-1 text-xs text-muted-foreground">Use 0 for a free course.</p></div>
            <div><Label>Instructor</Label><Select value={instructorId} onValueChange={setInstructorId}><SelectTrigger className="mt-1.5" aria-label="Instructor"><SelectValue /></SelectTrigger><SelectContent>{state.teachers.filter((t) => t.status !== "deactivated").map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent></Select></div>
          </div>
          <DialogFooter><Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button><Button type="submit">Create draft</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
