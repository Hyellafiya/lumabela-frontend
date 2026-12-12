import { Building2, School, UserRound } from "lucide-react";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Solutions" };

export default function SolutionsPage() {
  const solutions = [
    [UserRound, "Independent educators", "Create a branded public page, manage courses and review enrolments."],
    [Building2, "Small academies", "Run multiple courses and keep course materials in a private academy catalogue."],
    [School, "Coaching organisations", "Publish course programmes and handle student access through documented enrolment states."],
  ] as const;
  return (
    <main className="container py-14">
      <p className="eyebrow">Solutions</p>
      <h1 className="mt-2 text-4xl font-semibold">Built for educators</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {solutions.map(([Icon, title, description]) => (
          <Card key={title} className="p-5"><Icon className="h-5 w-5 text-primary" /><h2 className="mt-3 font-semibold">{title}</h2><p className="mt-2 text-sm text-muted-foreground">{description}</p></Card>
        ))}
      </div>
    </main>
  );
}
