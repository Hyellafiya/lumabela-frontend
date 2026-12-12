"use client";

import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/ui-bits";
import { useStore } from "@/lib/store";

export default function ProfilePage() {
  const { profile } = useStore();
  return (
    <div>
      <PageHeader eyebrow="Account" title="Profile" description="Your Lumabela account details." />
      <Card className="max-w-xl p-5">
        <dl className="divide-y text-sm">
          <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Name</dt><dd>{profile?.full_name || "Not set"}</dd></div>
          <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Email</dt><dd>{profile?.email || "Not set"}</dd></div>
        </dl>
      </Card>
    </div>
  );
}
