"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { ArrowDownRight, Banknote, Check, CreditCard, Download, Landmark, Receipt, RotateCcw, Search, Smartphone, TrendingUp, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { EmptyState, PageHeader, SampleBadge, StatCard, StatusBadge } from "@/components/shared/ui-bits";
import { PersonAvatar } from "@/components/shared/avatar";
import { CoverArt } from "@/components/shared/cover-art";
import { AreaTrend } from "@/components/analytics/charts";
import { plans } from "@/components/marketing/sections";
import { useStore } from "@/lib/store";
import { revenue } from "@/lib/selectors";
import { cn, compactNumber, formatDate, formatMoney, formatTime } from "@/lib/utils";
import type { PlanId, Transaction } from "@/types";

const methodIcon = { card: CreditCard, bank_transfer: Landmark, ussd: Smartphone };
const methodLabel = { card: "Card", bank_transfer: "Bank transfer", ussd: "USSD" };

function PaymentsInner() {
  const { state, mutate } = useStore();
  const params = useSearchParams();
  const [tab, setTab] = React.useState(params.get("tab") ?? "transactions");
  const [q, setQ] = React.useState(""); const [status, setStatus] = React.useState("all"); const [method, setMethod] = React.useState("all"); const [range, setRange] = React.useState("all");
  const [openId, setOpenId] = React.useState<string | null>(null); const [refund, setRefund] = React.useState<Transaction | null>(null);
  const [planTo, setPlanTo] = React.useState<PlanId | null>(null);
  const [prices, setPrices] = React.useState<Record<string, string>>({});
  const [pay, setPay] = React.useState(state.settings.payment);
  const cur = state.academy.currency;

  const days = range === "all" ? Infinity : Number(range);
  const list = state.transactions.filter((t) => {
    const s = state.students.find((x) => x.id === t.studentId)?.name ?? ""; const c = state.courses.find((x) => x.id === t.courseId)?.title ?? "";
    return (status === "all" || t.status === status) && (method === "all" || t.method === method) && Date.now() - new Date(t.createdAt).getTime() <= days * 864e5 && (s + c + t.reference).toLowerCase().includes(q.toLowerCase());
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const tx = state.transactions.find((t) => t.id === openId) ?? null;

  const gross = revenue(state);
  const month = state.transactions.filter((t) => t.status === "paid" && Date.now() - new Date(t.createdAt).getTime() < 30 * 864e5).reduce((n, t) => n + t.amount, 0);
  const pending = state.transactions.filter((t) => t.status === "pending").reduce((n, t) => n + t.amount, 0);
  const fees = Math.round(gross * 0.015);
  const monthly = React.useMemo(() => {
    const m: { label: string; value: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
      const v = state.transactions.filter((t) => { const x = new Date(t.createdAt); return t.status === "paid" && x.getMonth() === d.getMonth() && x.getFullYear() === d.getFullYear(); }).reduce((n, t) => n + t.amount, 0);
      m.push({ label: d.toLocaleDateString(undefined, { month: "short" }), value: v / 100 });
    }
    return m;
  }, [state.transactions]);

  const exportCsv = () => {
    const rows = [["Reference", "Date", "Student", "Course", "Amount", "Currency", "Method", "Status"], ...list.map((t) => [t.reference, t.createdAt, state.students.find((x) => x.id === t.studentId)?.name ?? "", state.courses.find((x) => x.id === t.courseId)?.title ?? "", (t.amount / 100).toFixed(2), t.currency, t.method, t.status])];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" })); a.download = "sample-transactions.csv"; a.click();
    toast.success(`Exported ${list.length} sample transactions`);
  };

  return (
    <div>
      <PageHeader eyebrow="Business" title="Payments" description="Course pricing, sample transactions, your Lumabela plan and payout settings." actions={<SampleBadge label="Simulated payments — no real money" />} />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-5 w-full justify-start overflow-x-auto scrollbar-none sm:w-auto">
          <TabsTrigger value="transactions">Transactions</TabsTrigger><TabsTrigger value="pricing">Course pricing</TabsTrigger><TabsTrigger value="billing">Plan & billing</TabsTrigger><TabsTrigger value="settings">Payment settings</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions">
          <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Gross revenue (sample)" value={formatMoney(gross, cur)} icon={Wallet} />
            <StatCard label="Last 30 days" value={formatMoney(month, cur)} icon={TrendingUp} />
            <StatCard label="Pending" value={formatMoney(pending, cur)} icon={Banknote} />
            <StatCard label="Est. processing fees" value={formatMoney(fees, cur)} icon={ArrowDownRight} hint="Illustrative 1.5%" />
          </div>
          <Card className="mb-5 p-5"><div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-semibold">Sample revenue, last 6 months</h2><SampleBadge /></div><AreaTrend data={monthly} x="label" series={[{ key: "value", name: "Revenue" }]} height={210} format={(v: number) => formatMoney(v * 100, cur)} yFormat={(v: number) => compactNumber(v)} /></Card>
          <div className="mb-4 flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search student, course or reference" className="pl-9" aria-label="Search transactions" /></div>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <Select value={status} onValueChange={setStatus}><SelectTrigger className="sm:w-32" aria-label="Status"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem>{["paid", "pending", "failed", "refunded"].map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}</SelectContent></Select>
              <Select value={method} onValueChange={setMethod}><SelectTrigger className="sm:w-36" aria-label="Method"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All methods</SelectItem>{Object.entries(methodLabel).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select>
              <Select value={range} onValueChange={setRange}><SelectTrigger className="sm:w-36" aria-label="Date range"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="7">Last 7 days</SelectItem><SelectItem value="30">Last 30 days</SelectItem><SelectItem value="90">Last 90 days</SelectItem><SelectItem value="all">All time</SelectItem></SelectContent></Select>
              <Button variant="outline" onClick={exportCsv}><Download /> Export</Button>
            </div>
          </div>
          {list.length === 0 ? <EmptyState icon={Receipt} title="No transactions match" description="Adjust the filters to see more sample transactions." /> : (
            <Card className="overflow-hidden">
              <div className="hidden grid-cols-[minmax(0,1.6fr)_minmax(0,1.6fr)_120px_110px_100px_90px] gap-4 border-b bg-surface/60 px-4 py-2.5 text-xs font-medium text-muted-foreground md:grid"><span>Student</span><span>Course</span><span>Date</span><span>Method</span><span className="text-right">Amount</span><span>Status</span></div>
              <ul className="divide-y">
                {list.map((t) => { const s = state.students.find((x) => x.id === t.studentId); const c = state.courses.find((x) => x.id === t.courseId); const M = methodIcon[t.method]; return (
                  <li key={t.id}><button onClick={() => setOpenId(t.id)} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-3 text-left hover:bg-muted/40 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1.6fr)_120px_110px_100px_90px]">
                    <span className="flex min-w-0 items-center gap-2.5"><PersonAvatar name={s?.name ?? "?"} size="sm" /><span className="min-w-0"><span className="block truncate text-sm font-medium">{s?.name ?? "Removed student"}</span><span className="block truncate font-mono text-[0.7rem] text-muted-foreground">{t.reference}</span></span></span>
                    <span className="text-right text-sm font-semibold tabular md:hidden">{formatMoney(t.amount, t.currency)}</span>
                    <span className="hidden truncate text-sm md:block">{c?.title ?? "Removed course"}</span>
                    <span className="text-xs text-muted-foreground md:text-sm">{formatDate(t.createdAt)}</span>
                    <span className="hidden items-center gap-1.5 text-sm text-muted-foreground md:flex"><M className="h-3.5 w-3.5" />{methodLabel[t.method]}</span>
                    <span className="hidden text-right text-sm font-semibold tabular md:block">{formatMoney(t.amount, t.currency)}</span>
                    <span className="justify-self-end md:justify-self-start"><StatusBadge status={t.status} /></span>
                  </button></li>); })}
              </ul>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="pricing">
          <Card className="divide-y">
            {state.courses.map((c) => {
              const v = prices[c.id] ?? String(c.price / 100); const sales = state.transactions.filter((t) => t.courseId === c.id && t.status === "paid");
              return (
                <div key={c.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3"><div className="h-10 w-16 shrink-0 overflow-hidden rounded-md"><CoverArt preset={c.coverPreset} image={c.cover} /></div><div className="min-w-0"><div className="truncate font-medium">{c.title}</div><div className="text-xs text-muted-foreground">{sales.length} sample sales · {formatMoney(sales.reduce((n, t) => n + t.amount, 0), cur)}</div></div></div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center overflow-hidden rounded-lg border"><span className="border-r bg-surface px-2.5 py-2 text-xs text-muted-foreground">{cur}</span><input inputMode="decimal" value={v} onChange={(e) => setPrices({ ...prices, [c.id]: e.target.value.replace(/[^0-9.]/g, "") })} className="h-9 w-28 bg-transparent px-2.5 text-sm tabular outline-none" aria-label={`Price for ${c.title}`} /></div>
                    <Button size="sm" variant={prices[c.id] != null && prices[c.id] !== String(c.price / 100) ? "default" : "outline"} disabled={prices[c.id] == null || prices[c.id] === String(c.price / 100)} onClick={() => { mutate((d) => { const x = d.courses.find((y) => y.id === c.id); if (x) x.price = Math.round((Number(v) || 0) * 100); }); const { [c.id]: _, ...rest } = prices; setPrices(rest); toast.success(`Price updated to ${Number(v) ? formatMoney(Math.round(Number(v) * 100), cur) : "Free"}`); }}>Save</Button>
                  </div>
                </div>
              );
            })}
          </Card>
          <p className="mt-3 text-xs text-muted-foreground">Prices are stored as integers in minor units (e.g. kobo) to avoid rounding errors. Set 0 for free courses.</p>
        </TabsContent>

        <TabsContent value="billing">
          <div className="grid gap-4 md:grid-cols-3">
            {plans.map((p) => { const current = state.settings.plan === p.id; return (
              <Card key={p.id} className={cn("flex flex-col p-5", current && "border-primary ring-1 ring-primary")}>
                <div className="flex items-center justify-between"><h3 className="font-semibold">{p.name}</h3>{current && <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[0.7rem] font-medium text-primary">Current plan</span>}</div>
                <div className="mt-2 text-2xl font-semibold tabular">{p.ngn ? `₦${p.ngn.toLocaleString()}` : "Free"}<span className="text-sm font-normal text-muted-foreground">{p.ngn ? " / month" : ""}</span></div>
                <p className="mt-1 text-sm text-muted-foreground">{p.blurb}</p>
                <ul className="mt-4 flex-1 space-y-1.5 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{f}</li>)}</ul>
                <Button className="mt-5" variant={current ? "outline" : "default"} disabled={current} onClick={() => setPlanTo(p.id as PlanId)}>{current ? "Your plan" : `Switch to ${p.name}`}</Button>
              </Card>); })}
          </div>
          <Card className="mt-5 overflow-hidden">
            <div className="flex items-center justify-between border-b px-4 py-3"><h3 className="text-sm font-semibold">Billing history</h3><SampleBadge /></div>
            <ul className="divide-y text-sm">
              {[0, 1, 2, 3].map((i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); const p = plans.find((x) => x.id === state.settings.plan)!; return (
                <li key={i} className="flex items-center justify-between gap-3 px-4 py-3"><span>{p.name} plan · {d.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</span><span className="flex items-center gap-3"><span className="tabular">{p.ngn ? `₦${p.ngn.toLocaleString()}` : "Free"}</span><StatusBadge status="paid" /><Button size="icon-sm" variant="ghost" aria-label="Download invoice" onClick={() => toast("Invoices aren't generated in this prototype")}><Download /></Button></span></li>); })}
            </ul>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="space-y-4 p-5">
              <h3 className="font-semibold">Payment provider</h3>
              <div className="flex items-center gap-3 rounded-xl border bg-surface/60 p-4"><span className="grid h-10 w-10 place-items-center rounded-lg bg-muted"><CreditCard className="h-5 w-5" /></span><div className="min-w-0 flex-1"><div className="text-sm font-medium">Paystack</div><div className="text-xs text-muted-foreground">Planned Nigeria-first provider · not connected in this prototype</div></div><Button size="sm" variant="outline" onClick={() => toast("Provider connection isn't available in the frontend prototype", { description: "In production this would open the provider's secure onboarding." })}>Connect</Button></div>
              <label className="flex items-center justify-between gap-3 rounded-xl border p-4"><span><span className="block text-sm font-medium">Test mode</span><span className="text-xs text-muted-foreground">All payments are simulated</span></span><Switch checked={pay.testMode} disabled aria-label="Test mode (always on)" /></label>
              <label className="flex items-center justify-between gap-3 rounded-xl border p-4"><span><span className="block text-sm font-medium">Show VAT on checkout</span><span className="text-xs text-muted-foreground">Display tax lines to students</span></span><Switch checked={pay.collectTax} onCheckedChange={(v) => setPay({ ...pay, collectTax: v })} aria-label="Show VAT" /></label>
            </Card>
            <Card className="space-y-4 p-5">
              <h3 className="font-semibold">Payout account</h3>
              <div><Label htmlFor="bank">Bank</Label><Select value={pay.payoutBank} onValueChange={(v) => setPay({ ...pay, payoutBank: v })}><SelectTrigger id="bank" className="mt-1.5"><SelectValue /></SelectTrigger><SelectContent>{["Sample Bank", "Example Bank Plc", "Demo Microfinance Bank"].map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent></Select></div>
              <div><Label htmlFor="acct">Account number</Label><Input id="acct" inputMode="numeric" maxLength={10} className="mt-1.5 font-mono" value={pay.payoutAccount} onChange={(e) => setPay({ ...pay, payoutAccount: e.target.value.replace(/\D/g, "") })} />{pay.payoutAccount.length !== 10 && <p className="mt-1 text-xs text-destructive">Account numbers have 10 digits.</p>}</div>
              <p className="text-xs text-muted-foreground">Use placeholder details only. Nothing is verified or sent anywhere.</p>
              <Button disabled={pay.payoutAccount.length !== 10} onClick={() => { mutate((d) => { d.settings.payment = pay; }); toast.success("Payment settings saved locally"); }}>Save settings</Button>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Sheet open={!!tx} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {tx && (() => { const s = state.students.find((x) => x.id === tx.studentId); const c = state.courses.find((x) => x.id === tx.courseId); return (
            <>
              <SheetHeader className="text-left"><SheetTitle>Sample transaction</SheetTitle><SheetDescription className="font-mono">{tx.reference}</SheetDescription></SheetHeader>
              <div className="mt-6 text-center"><div className="text-3xl font-semibold tabular">{formatMoney(tx.amount, tx.currency)}</div><div className="mt-2"><StatusBadge status={tx.status} /></div></div>
              <dl className="mt-6 divide-y rounded-xl border text-sm">
                {[["Student", s?.name ?? "—"], ["Course", c?.title ?? "—"], ["Date", `${formatDate(tx.createdAt)} · ${formatTime(tx.createdAt)}`], ["Method", methodLabel[tx.method]], ["Currency", tx.currency], ["Amount (minor units)", String(tx.amount)]].map(([k, v]) => <div key={k} className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted-foreground">{k}</dt><dd className="text-right">{v}</dd></div>)}
              </dl>
              <div className="mt-5 flex gap-2">
                {tx.status === "paid" && <Button variant="outline" onClick={() => setRefund(tx)}><RotateCcw /> Simulate refund</Button>}
                {tx.status === "pending" && <Button onClick={() => { mutate((d) => { const x = d.transactions.find((y) => y.id === tx.id); if (x) x.status = "paid"; }); toast.success("Marked as paid (simulated)"); }}>Mark as paid</Button>}
              </div>
              <p className="mt-4 text-xs text-muted-foreground">This is sample data. No payment provider processed this transaction.</p>
            </>); })()}
        </SheetContent>
      </Sheet>
      <AlertDialog open={!!refund} onOpenChange={(o) => !o && setRefund(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Simulate a refund?</AlertDialogTitle><AlertDialogDescription>This marks the sample transaction {refund?.reference} as refunded. No money moves.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => { mutate((d) => { const x = d.transactions.find((y) => y.id === refund?.id); if (x) x.status = "refunded"; }); toast.success("Sample refund recorded"); setRefund(null); }}>Refund</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={!!planTo} onOpenChange={(o) => !o && setPlanTo(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Switch to the {plans.find((p) => p.id === planTo)?.name} plan?</AlertDialogTitle><AlertDialogDescription>This prototype changes your plan instantly and doesn&apos;t charge anything.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => { if (!planTo) return; const p = plans.find((x) => x.id === planTo)!; mutate((d) => { d.settings.plan = planTo; d.settings.ai.monthlyCredits = p.id === "starter" ? 50 : p.id === "growth" ? 500 : 2000; }); toast.success(`You're now on ${p.name} (prototype)`); setPlanTo(null); }}>Switch plan</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function PaymentsPage() { return <React.Suspense><PaymentsInner /></React.Suspense>; }
