"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LoadingScreen } from "@/components/shared/ui-bits";
import { AcademyNotFound } from "@/components/academy/academy-gate";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/utils";
import type { Academy, Course } from "@/types";

export default function PublicCoursePage() {
  const params = useParams<{ slug: string; courseId: string }>();
  const [academy, setAcademy] = React.useState<Academy | null>(null);
  const [course, setCourse] = React.useState<Course | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    api<Academy>(`/academies/${params.slug}`, {}, false)
      .then((result) => {
        setAcademy(result);
        setCourse(result.courses?.find((item) => item.id === params.courseId) ?? null);
      })
      .catch(() => setAcademy(null))
      .finally(() => setLoading(false));
  }, [params.slug, params.courseId]);

  if (loading) return <LoadingScreen />;
  if (!academy) return <AcademyNotFound slug={params.slug} />;
  if (!course) return <main className="container py-12"><h1 className="text-2xl font-semibold">Course not found</h1></main>;

  return (
    <main className="min-h-dvh">
      <div className="container py-12">
        <p className="text-sm text-muted-foreground">{academy.name}</p>
        <h1 className="mt-2 text-3xl font-semibold">{course.title}</h1>
        {course.description && <p className="mt-4 max-w-2xl text-muted-foreground">{course.description}</p>}
        <Card className="mt-6 flex max-w-md items-center justify-between p-5">
          <span className="font-semibold">{course.price_minor === 0 ? "Free" : formatMoney(course.price_minor, course.currency)}</span>
          <Button asChild><Link href={`/academy/${params.slug}/checkout/${course.id}`}>Enrol</Link></Button>
        </Card>
      </div>
    </main>
  );
}
