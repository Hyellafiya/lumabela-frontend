"use client";

import * as React from "react";
import Link from "next/link";
import { BookOpen, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState, PageHeader, StatusBadge } from "@/components/shared/ui-bits";
import { useStore } from "@/lib/store";
import { api } from "@/lib/api";
import { formatMoney, slugify } from "@/lib/utils";
import type { Course } from "@/types";

export default function CoursesPage() {
  const { courses, refresh } = useStore();
  const [creating, setCreating] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({ title: "", slug: "", description: "", price_minor: 0 });

  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api<Course>("/courses", {
        method: "POST",
        body: JSON.stringify({
          title: form.title,
          slug: form.slug || slugify(form.title),
          description: form.description || null,
          price_minor: form.price_minor,
          currency: "NGN",
        }),
      });
      await refresh();
      setCreating(false);
      setForm({ title: "", slug: "", description: "", price_minor: 0 });
      toast.success("Course created");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create course.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Teach" title="Courses" description="Create and publish courses for your academy." actions={<Button onClick={() => setCreating((value) => !value)}><Plus /> New course</Button>} />
      {creating && (
        <Card className="mb-5 p-5">
          <form onSubmit={create} className="grid gap-4 sm:grid-cols-2">
            <div><Label htmlFor="title">Course title</Label><Input id="title" className="mt-1.5" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value, slug: slugify(event.target.value) })} /></div>
            <div><Label htmlFor="slug">Course slug</Label><Input id="slug" className="mt-1.5" value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value.toLowerCase() })} /></div>
            <div className="sm:col-span-2"><Label htmlFor="description">Description</Label><Textarea id="description" rows={4} className="mt-1.5" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></div>
            <div><Label htmlFor="price">Price (kobo)</Label><Input id="price" type="number" min={0} className="mt-1.5" value={form.price_minor} onChange={(event) => setForm({ ...form, price_minor: Number(event.target.value) })} /></div>
            <div className="flex items-end"><Button type="submit" disabled={saving}>{saving ? <Loader2 className="animate-spin" /> : null} Create course</Button></div>
          </form>
        </Card>
      )}
      {courses.length === 0 ? (
        <EmptyState icon={BookOpen} title="No courses yet" description="Create your first course to start building your catalogue." action={<Button onClick={() => setCreating(true)}><Plus /> New course</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <Card key={course.id} className="p-5">
              <div className="flex items-start justify-between gap-3"><h2 className="font-semibold">{course.title}</h2><StatusBadge status={course.status} /></div>
              <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{course.description || "No description"}</p>
              <div className="mt-4 flex items-center justify-between"><span className="text-sm font-medium">{course.price_minor === 0 ? "Free" : formatMoney(course.price_minor, course.currency)}</span><Button asChild size="sm" variant="outline"><Link href={`/studio/courses/${course.id}`}>Manage</Link></Button></div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
