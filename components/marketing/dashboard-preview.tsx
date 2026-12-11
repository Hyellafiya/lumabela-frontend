import { BarChart3, BookOpen, CalendarDays, CreditCard, GraduationCap, Home, LayoutTemplate, MessageSquare, Sparkles, Users } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

/** Visual, non-interactive rendering of the real educator workspace for marketing pages. */
export function DashboardPreview({ className }: { className?: string }) {
  const nav = [Home, LayoutTemplate, BookOpen, Users, GraduationCap, CalendarDays, Sparkles, CreditCard, BarChart3, MessageSquare];
  const bars = [38, 52, 44, 61, 58, 72, 66, 80, 76, 88, 84, 96];
  return (
    <div className={cn("overflow-hidden rounded-2xl border bg-card shadow-lift", className)} aria-label="Preview of the Lumabela educator dashboard" role="img">
      <div className="flex items-center gap-1.5 border-b bg-surface/70 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
        <span className="ml-3 hidden rounded-md bg-background px-3 py-0.5 text-[0.65rem] text-muted-foreground sm:block">app.lumabela.com/studio</span>
      </div>
      <div className="flex">
        <aside className="hidden w-44 shrink-0 border-r bg-surface/50 p-3 md:block">
          <div className="mb-4 flex items-center gap-2 px-1">
            <LogoMark className="h-6 w-6" />
            <span className="text-xs font-semibold">Brightpath</span>
          </div>
          {["Overview", "My Academy", "Courses", "Students", "Teachers", "Classes", "AI Studio", "Payments", "Analytics", "Messages"].map((l, i) => {
            const Icon = nav[i];
            return (
              <div key={l} className={cn("mb-0.5 flex items-center gap-2 rounded-md px-2 py-1.5 text-[0.7rem]", i === 0 ? "bg-card font-medium shadow-xs" : "text-muted-foreground")}>
                <Icon className="h-3.5 w-3.5" /> {l}
              </div>
            );
          })}
        </aside>
        <div className="min-w-0 flex-1 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[0.65rem] text-muted-foreground">Good afternoon</div>
              <div className="text-sm font-semibold">Welcome back, Amara</div>
            </div>
            <div className="rounded-md bg-foreground px-2.5 py-1 text-[0.65rem] font-medium text-background">New course</div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {[["Students", "16", "+4 this month"], ["Active courses", "5", "1 draft"], ["Teachers", "5", "1 invited"], ["Revenue", "₦642k", "Sample data"]].map(([l, v, h]) => (
              <div key={l} className="rounded-lg border bg-background/60 p-2.5">
                <div className="text-[0.6rem] text-muted-foreground">{l}</div>
                <div className="mt-1 text-base font-semibold tabular">{v}</div>
                <div className="text-[0.58rem] text-muted-foreground">{h}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 grid gap-2.5 lg:grid-cols-[1.6fr_1fr]">
            <div className="rounded-lg border bg-background/60 p-3">
              <div className="mb-2 flex items-center justify-between text-[0.65rem]"><span className="font-medium">Enrolments</span><span className="text-muted-foreground">Last 12 weeks</span></div>
              <div className="flex h-24 items-end gap-1.5">
                {bars.map((b, i) => (
                  <div key={i} className="flex-1 rounded-sm bg-primary/80" style={{ height: `${b}%`, opacity: 0.35 + (i / bars.length) * 0.65 }} />
                ))}
              </div>
            </div>
            <div className="rounded-lg border bg-background/60 p-3">
              <div className="mb-2 text-[0.65rem] font-medium">Upcoming classes</div>
              {[["Circle theorems masterclass", "Today · 16:00"], ["Pivot tables in practice", "Tomorrow · 18:00"], ["Newton's laws practical", "Sat · 15:00"]].map(([t, w]) => (
                <div key={t} className="flex items-center gap-2 border-t py-1.5 first:border-0">
                  <span className="h-6 w-1 rounded-full bg-lumen" />
                  <div className="min-w-0">
                    <div className="truncate text-[0.65rem] font-medium">{t}</div>
                    <div className="text-[0.58rem] text-muted-foreground">{w}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
