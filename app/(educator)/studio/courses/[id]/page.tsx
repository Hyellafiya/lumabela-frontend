"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, StatusBadge } from "@/components/shared/ui-bits";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import type { Course, Material } from "@/types";

export default function CourseDetailPage() {
  const params = useParams<{ id: string }>();
  const { courses, refresh } = useStore();
  const course = courses.find((item) => item.id === params.id);
  const [materials, setMaterials] = React.useState<Material[]>([]);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({ title: "", description: "", price_minor: 0 });
  const [link, setLink] = React.useState({ title: "", url: "" });

  React.useEffect(() => {
    if (!course) return;
    setForm({ title: course.title, description: course.description ?? "", price_minor: course.price_minor });
  }, [course]);

  React.useEffect(() => {
    if (!params.id) return;
    api<Material[]>(`/courses/${params.id}/materials`).then(setMaterials).catch(() => setMaterials([]));
  }, [params.id]);

  if (!course) return <PageHeader title="Course not found" description="This course is not available in your workspace." />;

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api<Course>(`/courses/${course.id}`, { method: "PATCH", body: JSON.stringify({ title: form.title, description: form.description || null, price_minor: form.price_minor }) });
      await refresh();
      toast.success("Course saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save course.");
    } finally {
      setSaving(false);
    }
  };

  const publish = async () => {
    try {
      await api<Course>(`/courses/${course.id}`, { method: "PATCH", body: JSON.stringify({ status: course.status === "published" ? "draft" : "published" }) });
      await refresh();
      toast.success("Course status updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update course.");
    }
  };

  const upload = async (file: File) => {
    try {
      const signed = await api<{ storage_path: string; signed_url: string }>(`/materials/upload-url`, {
        method: "POST",
        body: JSON.stringify({ course_id: course.id, file_name: file.name, mime_type: file.type, file_size_bytes: file.size }),
      });
      const uploadResponse = await fetch(signed.signed_url, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
      if (!uploadResponse.ok) throw new Error("The file upload failed.");
      await api<Material>(`/materials`, {
        method: "POST",
        body: JSON.stringify({ course_id: course.id, title: file.name, position: materials.length, material_type: "file", storage_path: signed.storage_path, file_name: file.name, mime_type: file.type, file_size_bytes: file.size }),
      });
      setMaterials(await api<Material[]>(`/courses/${course.id}/materials`));
      toast.success("Material uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not upload material.");
    }
  };

  const addLink = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await api<Material>(`/materials`, { method: "POST", body: JSON.stringify({ course_id: course.id, title: link.title, position: materials.length, material_type: "link", external_url: link.url }) });
      setMaterials(await api<Material[]>(`/courses/${course.id}/materials`));
      setLink({ title: "", url: "" });
      toast.success("Link added");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not add link.");
    }
  };

  const removeMaterial = async (material: Material) => {
    try {
      await api(`/materials/${material.id}`, { method: "DELETE" });
      setMaterials((current) => current.filter((item) => item.id !== material.id));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete material.");
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Course" title={course.title} description="Edit course details and course materials." actions={<><StatusBadge status={course.status} /><Button variant="outline" onClick={publish}>{course.status === "published" ? "Unpublish" : "Publish"}</Button></>} />
      <form onSubmit={save} className="grid gap-5 lg:grid-cols-2">
        <Card className="space-y-4 p-5">
          <div><Label htmlFor="title">Title</Label><Input id="title" className="mt-1.5" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></div>
          <div><Label htmlFor="description">Description</Label><Textarea id="description" rows={6} className="mt-1.5" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></div>
          <div><Label htmlFor="price">Price (kobo)</Label><Input id="price" type="number" min={0} className="mt-1.5" value={form.price_minor} onChange={(event) => setForm({ ...form, price_minor: Number(event.target.value) })} /></div>
          <Button type="submit" disabled={saving}>{saving ? <Loader2 className="animate-spin" /> : null} Save course</Button>
        </Card>
      </form>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold">Upload file</h2>
          <p className="mt-1 text-sm text-muted-foreground">PDF, Word, PowerPoint, text, images or audio. Maximum 25 MB.</p>
          <Label htmlFor="file" className="mt-4 flex cursor-pointer items-center justify-center rounded-xl border border-dashed p-6"><Upload className="mr-2 h-4 w-4" /> Choose file</Label>
          <Input id="file" type="file" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); event.target.value = ""; }} />
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Add external link</h2>
          <form onSubmit={addLink} className="mt-4 space-y-3">
            <div><Label htmlFor="link-title">Title</Label><Input id="link-title" className="mt-1.5" value={link.title} onChange={(event) => setLink({ ...link, title: event.target.value })} /></div>
            <div><Label htmlFor="link-url">URL</Label><Input id="link-url" type="url" className="mt-1.5" value={link.url} onChange={(event) => setLink({ ...link, url: event.target.value })} /></div>
            <Button type="submit">Add link</Button>
          </form>
        </Card>
      </div>
      <Card className="mt-5 p-5">
        <h2 className="font-semibold">Materials</h2>
        {materials.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No materials yet.</p> : (
          <ul className="mt-3 divide-y">
            {materials.map((material) => (
              <li key={material.id} className="flex items-center justify-between gap-3 py-3">
                <div><p className="text-sm font-medium">{material.title}</p><p className="text-xs text-muted-foreground">{material.material_type}</p></div>
                <Button size="icon-sm" variant="ghost" aria-label={`Delete ${material.title}`} onClick={() => removeMaterial(material)}><Trash2 /></Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
