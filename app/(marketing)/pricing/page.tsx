import { PageHero, PricingTable, FAQ, FinalCTA } from "@/components/marketing/sections";

export const metadata = { title: "Pricing" };

const rows: [string, string, string, string][] = [
  ["Published courses", "3", "Unlimited", "Unlimited"],
  ["Students", "50", "500", "Unlimited"],
  ["Teachers", "1", "5", "Unlimited"],
  ["Public academy page", "✓", "✓", "✓"],
  ["Assignments & quizzes", "✓", "✓", "✓"],
  ["Course payments", "—", "✓", "✓"],
  ["AI credits / month", "50", "500", "2,000"],
  ["Advanced analytics", "—", "—", "✓"],
  ["Priority support", "—", "—", "✓"],
];

export default function PricingPage() {
  return (
    <>
      <PageHero eyebrow="Pricing" title="Pricing that respects a growing academy" description="Start free. Upgrade when you have more students, more teachers or need payments." />
      <section className="container py-16"><PricingTable /></section>
      <section className="container pb-16">
        <h2 className="display mb-6 text-[2rem]">Compare plans</h2>
        <div className="overflow-x-auto rounded-2xl border bg-card shadow-xs">
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="border-b bg-surface/60 text-left"><th className="p-4 font-medium">Feature</th><th className="p-4 font-medium">Starter</th><th className="p-4 font-medium">Growth</th><th className="p-4 font-medium">Academy</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r[0]} className="border-b last:border-0">{r.map((c, i) => <td key={i} className={i ? "p-4 tabular text-muted-foreground" : "p-4"}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="container max-w-3xl pb-8"><FAQ /></section>
      <FinalCTA />
    </>
  );
}
