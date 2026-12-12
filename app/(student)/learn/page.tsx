"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/ui-bits";
import { useStore } from "@/lib/store";

export default function LearnPage() {
  const { enrolments, profile } = useStore();
  return (
    <div>
      <PageHeader eyebrow="Student portal" title={`Welcome${profile?.full_name ? `, ${profile.full_name}` : ""}`} description="View your course enrolments and payment status." />
      <div className="grid gap-4 sm:grid-cols-3">
        {(["active", "pending", "rejected"] as const).map((status) => (
          <Card key={status} className="p-5">
            <BookOpen className="h-5 w-5 text-primary" />
            <h2 className="mt-3 font-semibold capitalize">{status}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{enrolments.filter((item) => item.status === status).length} enrolments</p>
          </Card>
        ))}
      </div>
      <Link href="/learn/courses" className="mt-5 inline-block text-sm font-medium text-primary hover:underline">View my courses</Link>
    </div>
  );
}
