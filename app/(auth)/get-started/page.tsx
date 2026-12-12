"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/shared/ui-bits";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { api } from "@/lib/api";

export default function GetStartedPage() {
  const router = useRouter();
  const [form, setForm] = React.useState({ name: "", email: "", password: "", academyName: "", slug: "" });
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [loading, setLoading] = React.useState(false);

  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (form.name.trim().length < 2) nextErrors.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = "Enter a valid email address.";
    if (form.password.length < 8) nextErrors.password = "Use at least 8 characters.";
    if (form.academyName.trim().length < 2) nextErrors.academyName = "Enter an academy name.";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) nextErrors.slug = "Use lowercase letters, numbers and hyphens.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      toast.error("Authentication is not configured.");
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { full_name: form.name.trim() } },
    });
    if (error) {
      setLoading(false);
      toast.error(error.message);
      return;
    }
    if (!data.session) {
      setLoading(false);
      toast.success("Account created", { description: "Confirm your email, then sign in." });
      router.push("/sign-in");
      return;
    }
    try {
      await api("/academies", {
        method: "POST",
        body: JSON.stringify({ name: form.academyName.trim(), slug: form.slug }),
      });
      toast.success("Academy created");
      router.push("/studio/academy");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The account was created, but the academy could not be created.");
      router.push("/studio");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl">
      <div className="rounded-2xl border bg-card p-6 shadow-lift sm:p-8">
        <h1 className="text-xl font-semibold tracking-tight">Create your Lumabela account</h1>
        <form onSubmit={submit} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={form.name} onChange={(event) => set("name", event.target.value)} className="mt-1.5" autoComplete="name" />
            <FieldError message={errors.name} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={form.email} onChange={(event) => set("email", event.target.value)} className="mt-1.5" autoComplete="email" />
            <FieldError message={errors.email} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={form.password} onChange={(event) => set("password", event.target.value)} className="mt-1.5" autoComplete="new-password" />
            <FieldError message={errors.password} />
          </div>
          <div>
            <Label htmlFor="academyName">Academy name</Label>
            <Input id="academyName" value={form.academyName} onChange={(event) => set("academyName", event.target.value)} className="mt-1.5" />
            <FieldError message={errors.academyName} />
          </div>
          <div>
            <Label htmlFor="slug">Public slug</Label>
            <Input id="slug" value={form.slug} onChange={(event) => set("slug", event.target.value.toLowerCase())} className="mt-1.5" />
            <FieldError message={errors.slug} />
          </div>
          <Button type="submit" className="sm:col-span-2" size="lg" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : null} Create account
          </Button>
        </form>
      </div>
    </div>
  );
}
