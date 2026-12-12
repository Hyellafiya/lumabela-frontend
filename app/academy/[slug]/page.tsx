"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { LoadingScreen } from "@/components/shared/ui-bits";
import { AcademyNotFound } from "@/components/academy/academy-gate";
import { api, ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/utils";
import type { Academy } from "@/types";

export default function PublicAcademyPage() {
  const params = useParams<{ slug: string }>();
  const [academy, setAcademy] = React.useState<Academy | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    api<Academy>(`/academies/${params.slug}`, {}, false)
      .then(setAcademy)
      .catch((error) => {
        if (!(error instanceof ApiError) || error.status !== 404) setAcademy(null);
      })
      .finally(() => setLoading(false));
  }, [params.slug]);

  if (loading) return <LoadingScreen />;
  if (!academy) return <AcademyNotFound slug={params.slug} />;

  return (
    <main className="min-h-dvh">
      <div className="border-b bg-surface/60">
        <div className="container py-12">
          <h1 className="text-3xl font-semibold">{academy.name}</h1>
          {academy.description && <p className="mt-3 max-w-2xl text-muted-foreground">{academy.description}</p>}
        </div>
      </div>
      <div className="container py-8">
        <h2 className="text-xl font-semibold">Courses</h2>
        {!academy.courses?.length ? (
          <p className="mt-4 text-sm text-muted-foreground">No published courses yet.</p>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {academy.courses.map((course) => (
              <Card key={course.id} className="p-5">
                <h3 className="font-semibold">{course.title}</h3>
                {course.description && <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{course.description}</p>}
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm font-medium">{course.price_minor === 0 ? "Free" : formatMoney(course.price_minor, course.currency)}</span>
                  <Link href={`/academy/${params.slug}/courses/${course.id}`} className="text-sm font-medium text-primary hover:underline">View course</Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
