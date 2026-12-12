import Link from "next/link";
import { ArrowRight, Banknote, BookOpen, Building2, FileText, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function MarketingPage() {
  return (
    <main>
      <section className="container py-16 text-center sm:py-24">
        <p className="eyebrow">For independent educators</p>
        <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">Run your own online academy</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">Create your public academy, publish courses, share learning materials and manage student enrolments.</p>
        <div className="mt-7 flex justify-center gap-3">
          <Button asChild size="lg"><Link href="/get-started">Create academy <ArrowRight /></Link></Button>
          <Button asChild size="lg" variant="outline"><Link href="/sign-in">Sign in</Link></Button>
        </div>
      </section>
      <section className="container pb-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Building2, "Branded academy", "Publish a public academy page with your name, description and colours."],
            [BookOpen, "Course catalogue", "Create free or paid courses and control draft and published states."],
            [FileText, "Course materials", "Upload documents and media or attach external learning links."],
            [Users, "Enrolments", "Approve paid enrolment requests or confirm free course enrolments."],
          ].map(([Icon, title, description]) => (
            <Card key={String(title)} className="p-5">
              <Icon className="h-5 w-5 text-primary" />
              <h2 className="mt-3 font-semibold">{String(title)}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{String(description)}</p>
            </Card>
          ))}
        </div>
      </section>
      <section className="container pb-16">
        <Card className="p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <Banknote className="mt-1 h-6 w-6 text-primary" />
            <div><h2 className="text-xl font-semibold">Direct bank transfer enrolments</h2><p className="mt-2 max-w-2xl text-sm text-muted-foreground">Lumabela does not hold funds or process card payments. Students receive the educator's configured bank details and payment reference, then the educator approves or rejects the enrolment.</p></div>
          </div>
        </Card>
      </section>
    </main>
  );
}
