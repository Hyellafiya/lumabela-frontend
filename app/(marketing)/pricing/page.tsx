import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Pricing" };

export default function PricingPage() {
  return (
    <main className="container max-w-3xl py-14">
      <p className="eyebrow">Pricing</p>
      <h1 className="mt-2 text-4xl font-semibold">Academy courses</h1>
      <Card className="mt-8 p-6">
        <p className="text-muted-foreground">Educator subscription prices and pilot plan limits are not yet configured in the Lumabela backend.</p>
        <p className="mt-3 text-sm text-muted-foreground">Course prices are set by each educator in minor units (kobo for NGN). Lumabela does not process or hold course payments.</p>
        <Button asChild className="mt-6"><Link href="/get-started">Create an academy</Link></Button>
      </Card>
    </main>
  );
}
