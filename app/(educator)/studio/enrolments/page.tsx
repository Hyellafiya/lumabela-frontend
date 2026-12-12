"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, StatusBadge } from "@/components/shared/ui-bits";
import { api } from "@/lib/api";
import type { Enrolment } from "@/types";

export default function EnrolmentsPage() {
  const [status, setStatus] = React.useState("all");
  const [enrolments, setEnrolments] = React.useState<Enrolment[]>([]);

  const load = React.useCallback(async () => {
    try {
      const query = status === "all" ? "" : `?status=${status}`;
      setEnrolments(await api<Enrolment[]>(`/enrolments/academy${query}`));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load enrolments.");
    }
  }, [status]);

  React.useEffect(() => { void load(); }, [load]);

  const decide = async (enrolment: Enrolment, nextStatus: "active" | "rejected") => {
    try {
      await api<Enrolment>(`/enrolments/${enrolment.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      await load();
      toast.success(nextStatus === "active" ? "Enrolment approved" : "Enrolment rejected");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update enrolment.");
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Students" title="Enrolments" description="Review direct bank-transfer requests and free-course enrolments." />
      <div className="mb-5">
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-44" aria-label="Filter enrolment status"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {enrolments.length === 0 ? (
        <Card className="p-5 text-sm text-muted-foreground">No enrolments match this filter.</Card>
      ) : (
        <Card className="divide-y">
          {enrolments.map((enrolment) => (
            <div key={enrolment.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">Student {enrolment.student_id}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {enrolment.payment_reference ? `Reference ${enrolment.payment_reference}` : "Free enrolment"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={enrolment.status} />
                {enrolment.status === "pending" && (
                  <>
                    <Button size="sm" onClick={() => decide(enrolment, "active")}>Approve</Button>
                    <Button size="sm" variant="outline" onClick={() => decide(enrolment, "rejected")}>Reject</Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
