"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LoadingScreen } from "@/components/shared/ui-bits";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/utils";
import type { Academy, BankDetails, Enrolment, Course } from "@/types";

export default function CheckoutPage() {
  const params = useParams<{ slug: string; courseId: string }>();
  const [academy, setAcademy] = React.useState<Academy | null>(null);
  const [course, setCourse] = React.useState<Course | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [result, setResult] = React.useState<{ enrolment: Enrolment; bank_details: BankDetails | null } | null>(null);

  React.useEffect(() => {
    api<Academy>(`/academies/${params.slug}`, {}, false)
      .then((result) => {
        setAcademy(result);
        setCourse(result.courses?.find((item) => item.id === params.courseId) ?? null);
      })
      .catch(() => setAcademy(null))
      .finally(() => setLoading(false));
  }, [params.slug, params.courseId]);

  const enrol = async () => {
    if (!course) return;
    setSubmitting(true);
    try {
      const response = await api<{ enrolment: Enrolment; bank_details: BankDetails | null }>(`/courses/${course.id}/enrol`, { method: "POST" });
      setResult(response);
      toast.success(response.enrolment.status === "active" ? "Enrolment confirmed" : "Enrolment request created");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not enrol.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingScreen />;
  if (!academy || !course) return <main className="container py-12"><h1 className="text-2xl font-semibold">Course not found</h1></main>;

  return (
    <main className="container max-w-2xl py-12">
      <h1 className="text-2xl font-semibold">{course.title}</h1>
      {result ? (
        <Card className="mt-6 p-6">
          {result.enrolment.status === "active" ? (
            <>
              <h2 className="font-semibold">Enrolment confirmed</h2>
              <p className="mt-2 text-sm text-muted-foreground">This course is now active in your account.</p>
            </>
          ) : (
            <>
              <h2 className="font-semibold">Pending bank transfer</h2>
              {result.bank_details ? (
                <dl className="mt-4 divide-y rounded-lg border text-sm">
                  <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted-foreground">Bank</dt><dd>{result.bank_details.bank_name}</dd></div>
                  <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted-foreground">Account number</dt><dd className="font-mono">{result.bank_details.account_number}</dd></div>
                  <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted-foreground">Account name</dt><dd>{result.bank_details.account_name}</dd></div>
                  <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted-foreground">Amount</dt><dd>{formatMoney(course.price_minor, course.currency)}</dd></div>
                  <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted-foreground">Reference</dt><dd className="font-mono">{result.enrolment.payment_reference}</dd></div>
                </dl>
              ) : <p className="mt-3 text-sm text-muted-foreground">The educator has not configured bank details yet.</p>}
              <Button className="mt-5" variant="outline" onClick={async () => { try { await api(`/enrolments/${result.enrolment.id}/claim-payment`, { method: "POST" }); toast.success("Payment marked for verification"); } catch (error) { toast.error(error instanceof Error ? error.message : "Could not update payment claim."); } }}>I made the transfer</Button>
            </>
          )}
        </Card>
      ) : (
        <Card className="mt-6 flex items-center justify-between p-6">
          <div><p className="text-sm text-muted-foreground">Price</p><p className="mt-1 font-semibold">{course.price_minor === 0 ? "Free" : formatMoney(course.price_minor, course.currency)}</p></div>
          <Button onClick={enrol} disabled={submitting}>{submitting ? <Loader2 className="animate-spin" /> : null} Enrol</Button>
        </Card>
      )}
      <Link href={`/academy/${params.slug}/courses/${course.id}`} className="mt-5 inline-block text-sm text-muted-foreground hover:text-foreground">Back to course</Link>
    </main>
  );
}
