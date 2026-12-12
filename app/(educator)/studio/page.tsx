"use client";

import Link from "next/link";
import { BookOpen, LayoutTemplate, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/ui-bits";
import { useStore } from "@/lib/store";

export default function StudioPage() {
  const { academy, courses, enrolments } = useStore();
  return (
    <div>
      <PageHeader eyebrow="Educator workspace" title={academy?.name || "My academy"} description="Manage your academy, courses, materials and student enrolments." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <LayoutTemplate className="h-5 w-5 text-primary" />
          <h2 className="mt-3 font-semibold">Academy</h2>
          <p className="mt-1 text-sm text-muted-foreground">{academy?.status === "published" ? "Published" : "Draft"}</p>
          <Link href="/studio/academy" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">Manage academy</Link>
        </Card>
        <Card className="p-5">
          <BookOpen className="h-5 w-5 text-primary" />
          <h2 className="mt-3 font-semibold">Courses</h2>
          <p className="mt-1 text-sm text-muted-foreground">{courses.length} courses</p>
          <Link href="/studio/courses" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">Manage courses</Link>
        </Card>
        <Card className="p-5">
          <Users className="h-5 w-5 text-primary" />
          <h2 className="mt-3 font-semibold">Enrolments</h2>
          <p className="mt-1 text-sm text-muted-foreground">{enrolments.length} requests</p>
          <Link href="/studio/enrolments" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">Review enrolments</Link>
        </Card>
      </div>
    </div>
  );
}
