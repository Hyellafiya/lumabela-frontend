import Link from "next/link";
import { ArrowRight, Banknote, BookOpen, Building2, FileText, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Product" };

export default function ProductPage() {
  const features = [
    [Building2, "Academy builder", "Name, slug, description, brand colour and published state."],
    [BookOpen, "Course management", "Create, edit, archive and publish courses with integer minor-unit prices."],
    [FileText, "Course materials", "Private file uploads and scheduled or external learning links."],
    [Users, "Enrolments", "Free enrolments and pending, active or rejected paid enrolments."],
    [Banknote, "Bank transfer verification", "Direct bank details and unique payment references; no intermediary."],
  ] as const;
  return (
    <main className="container py-14">
      <p className="eyebrow">Product</p>
      <h1 className="mt-2 max-w-2xl text-4xl font-semibold">Everything in the Lumabela Pilot</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">The platform is focused on the multi-tenant academy workflows included in Pilot v1.0.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {features.map(([Icon, title, description]) => (
          <Card key={title} className="p-5"><Icon className="h-5 w-5 text-primary" /><h2 className="mt-3 font-semibold">{title}</h2><p className="mt-2 text-sm text-muted-foreground">{description}</p></Card>
        ))}
      </div>
      <Button asChild className="mt-8"><Link href="/get-started">Create your academy <ArrowRight /></Link></Button>
    </main>
  );
}
