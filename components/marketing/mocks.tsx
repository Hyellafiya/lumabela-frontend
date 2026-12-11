import { Check, GripVertical, PlayCircle, FileText, Sparkles, Search, Wand2 } from "lucide-react";
import { CoverArt } from "@/components/shared/cover-art";
import { PersonAvatar } from "@/components/shared/avatar";
import { cn } from "@/lib/utils";

const frame = "rounded-2xl border bg-card p-4 shadow-soft sm:p-5";

export function BuilderMock() {
  return (
    <div className={cn(frame, "relative")}>
      <div className="mb-3 flex items-center gap-2 text-xs">
        {["Information", "Branding", "Settings", "Publish"].map((s, i) => (
          <span key={s} className={cn("flex items-center gap-1.5", i > 1 && "text-muted-foreground")}>
            <span className={cn("grid h-5 w-5 place-items-center rounded-full text-[0.6rem] font-semibold", i < 1 ? "bg-primary text-primary-foreground" : i === 1 ? "bg-foreground text-background" : "bg-muted")}>{i < 1 ? <Check className="h-3 w-3" /> : i + 1}</span>
            <span className="hidden sm:inline">{s}</span>
          </span>
        ))}
      </div>
      <div className="overflow-hidden rounded-xl border">
        <div className="h-24"><CoverArt preset="aurora" /></div>
        <div className="flex items-end gap-3 px-4 pb-4">
          <div className="-mt-6 grid h-12 w-12 place-items-center rounded-xl border-4 border-card bg-[#0f6b55] text-sm font-semibold text-white">B</div>
          <div className="pb-0.5">
            <div className="text-sm font-semibold">Brightpath Academy</div>
            <div className="text-[0.7rem] text-muted-foreground">brightpath.lumabela.app</div>
          </div>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-6 gap-2">
        {["#0f6b55", "#1d4ed8", "#7c3aed", "#be123c", "#c2410c", "#0f172a"].map((c, i) => (
          <span key={c} className={cn("h-7 rounded-md ring-offset-2 ring-offset-card", i === 0 && "ring-2 ring-foreground")} style={{ background: c }} />
        ))}
      </div>
    </div>
  );
}

export function CourseBuilderMock() {
  const lessons = [["Indices, surds and logarithms", FileText, "18m"], ["Quadratic equations", PlayCircle, "24m"], ["Simultaneous equations", FileText, "20m"]] as const;
  return (
    <div className={frame}>
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold">WAEC Mathematics Mastery</div>
        <span className="rounded-full bg-success-soft px-2 py-0.5 text-[0.65rem] font-medium text-success">Published</span>
      </div>
      <div className="mt-3 rounded-xl border bg-surface/60 p-3">
        <div className="mb-2 text-xs font-medium">Section 1 · Number and Algebra</div>
        {lessons.map(([t, Icon, d], i) => (
          <div key={t} className={cn("mb-1.5 flex items-center gap-2 rounded-lg border bg-card px-2.5 py-2 text-xs", i === 1 && "shadow-lift ring-1 ring-primary/30")}>
            <GripVertical className="h-3.5 w-3.5 text-muted-foreground" />
            <Icon className="h-3.5 w-3.5 text-primary" />
            <span className="flex-1 truncate">{t}</span>
            <span className="text-muted-foreground">{d}</span>
          </div>
        ))}
        <div className="mt-2 rounded-lg border border-dashed px-2.5 py-2 text-center text-[0.7rem] text-muted-foreground">+ Add lesson</div>
      </div>
    </div>
  );
}

export function StudentsMock() {
  const rows = [["Chidinma Eze", "WAEC Maths", 71], ["Kofi Asante", "Python", 100], ["Zainab Bello", "Physics", 67], ["Aisha Mohammed", "IELTS Writing", 80]] as const;
  return (
    <div className={frame}>
      <div className="mb-3 flex items-center gap-2 rounded-lg border bg-surface/60 px-3 py-2 text-xs text-muted-foreground"><Search className="h-3.5 w-3.5" /> Search students…</div>
      {rows.map(([n, c, p]) => (
        <div key={n} className="flex items-center gap-3 border-t py-2.5 first:border-0">
          <PersonAvatar name={n} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-medium">{n}</div>
            <div className="text-[0.65rem] text-muted-foreground">{c}</div>
          </div>
          <div className="w-24">
            <div className="h-1.5 rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${p}%` }} /></div>
            <div className="mt-1 text-right text-[0.6rem] text-muted-foreground tabular">{p}%</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function AiMock() {
  return (
    <div className={frame}>
      <div className="flex items-center gap-2 text-xs font-medium"><span className="grid h-6 w-6 place-items-center rounded-md bg-primary-soft text-primary"><Wand2 className="h-3.5 w-3.5" /></span> Quiz generator</div>
      <div className="mt-3 rounded-lg border bg-surface/60 p-3 text-[0.72rem] leading-relaxed text-muted-foreground">
        “Newton&apos;s second law states that the resultant force on an object equals its mass multiplied by its acceleration…”
      </div>
      <div className="mt-3 space-y-2">
        {["A 2 kg mass accelerates at 3 m/s². What is the resultant force?", "Which quantity is measured in newtons?"].map((q, i) => (
          <div key={q} className="rounded-lg border p-2.5 text-[0.72rem]">
            <div className="font-medium">Q{i + 1}. {q}</div>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5 text-[0.65rem] text-muted-foreground">
              {(i === 0 ? ["1.5 N", "5 N", "6 N ✓", "9 N"] : ["Mass", "Force ✓", "Speed", "Energy"]).map((o) => <span key={o} className={cn("rounded-md bg-surface px-2 py-1", o.includes("✓") && "bg-primary-soft text-primary")}>{o}</span>)}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-[0.65rem] text-muted-foreground"><Sparkles className="h-3 w-3 text-lumen" /> Draft for educator review — nothing is published automatically.</div>
    </div>
  );
}

export function PaymentsMock() {
  return (
    <div className={frame}>
      <div className="flex items-end justify-between">
        <div>
          <div className="text-[0.7rem] text-muted-foreground">Course revenue · last 30 days</div>
          <div className="mt-1 text-2xl font-semibold tabular">₦285,000</div>
        </div>
        <span className="rounded-full border border-dashed border-warning/50 bg-warning-soft px-2 py-0.5 text-[0.6rem] font-medium text-warning">Sample</span>
      </div>
      <svg viewBox="0 0 300 80" className="mt-3 h-20 w-full" aria-hidden="true">
        <defs><linearGradient id="pm" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="hsl(var(--primary))" stopOpacity=".3" /><stop offset="1" stopColor="hsl(var(--primary))" stopOpacity="0" /></linearGradient></defs>
        <path d="M0 62 L30 58 L60 60 L90 46 L120 50 L150 36 L180 40 L210 26 L240 30 L270 16 L300 12 L300 80 L0 80Z" fill="url(#pm)" />
        <path d="M0 62 L30 58 L60 60 L90 46 L120 50 L150 36 L180 40 L210 26 L240 30 L270 16 L300 12" fill="none" stroke="hsl(var(--primary))" strokeWidth="2" />
      </svg>
      {[["Ngozi Uche", "WAEC Maths", "₦25,000", "Paid"], ["Grace Akpan", "Physics", "₦20,000", "Failed"], ["Samuel Etim", "Excel", "₦15,000", "Paid"]].map(([n, c, a, s]) => (
        <div key={n} className="flex items-center justify-between border-t py-2 text-xs">
          <div><div className="font-medium">{n}</div><div className="text-[0.65rem] text-muted-foreground">{c}</div></div>
          <div className="text-right"><div className="tabular">{a}</div><div className={cn("text-[0.62rem]", s === "Paid" ? "text-success" : "text-destructive")}>{s}</div></div>
        </div>
      ))}
    </div>
  );
}
