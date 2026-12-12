"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState, PageHeader, StatusBadge } from "@/components/shared/ui-bits";
import { useStore } from "@/lib/store";

export default function StudentCoursesPage() {
  const { enrolments } = useStore();
  return (
    <div>
      <PageHeader eyebrow="Learning" title="My courses" description="Courses you have enrolled in." />
      {enrolments.length === 0 ? (
        <EmptyState icon={BookOpen} title="No courses yet" description="Browse a published academy to enrol in a course." action={<ButtonLink />} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {enrolments.map((enrolment) => (
            <Card key={enrolment.id} className="p-5">
              <div className="flex items-start justify-between gap-3"><h2 className="font-semibold">Course {enrolment.course_id}</h2><StatusBadge status={enrolment.status} /></div>
              {enrolment.payment_reference && <p className="mt-2 text-sm text-muted-foreground">Payment reference: <span className="font-mono">{enrolment.payment_reference}</span></p>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function ButtonLink() {
  return <Link href="/" className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Browse academies</Link>;
}
