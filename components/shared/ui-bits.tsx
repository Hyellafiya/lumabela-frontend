"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { FlaskConical, Sparkles, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: string; actions?: React.ReactNode; eyebrow?: string }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="eyebrow mb-1.5">{eyebrow}</div>}
        <h1 className="text-xl font-semibold tracking-[-0.02em] sm:text-[1.4rem]">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, delta, icon: Icon, hint, tone = "default" }: { label: string; value: React.ReactNode; delta?: string; icon?: LucideIcon; hint?: string; tone?: "default" | "up" | "down" }) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[0.8rem] text-muted-foreground">{label}</div>
        {Icon && (
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-surface text-muted-foreground">
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <div className="mt-2 text-[1.6rem] font-semibold leading-none tracking-[-0.03em] tabular">{value}</div>
      {(delta || hint) && (
        <div className="mt-2 flex items-center gap-2 text-xs">
          {delta && <span className={cn("font-medium", tone === "up" && "text-success", tone === "down" && "text-destructive")}>{delta}</span>}
          {hint && <span className="text-muted-foreground">{hint}</span>}
        </div>
      )}
    </Card>
  );
}

export function EmptyState({ icon: Icon, title, description, action, className }: { icon: LucideIcon; title: string; description?: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center", className)}>
      <span className="mb-3 grid h-11 w-11 place-items-center rounded-full bg-surface text-muted-foreground">
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="text-sm font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SampleBadge({ label = "Sample data", className }: { label?: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border border-dashed border-warning/50 bg-warning-soft px-2 py-0.5 text-[0.68rem] font-medium text-warning", className)}>
      <FlaskConical className="h-3 w-3" />
      {label}
    </span>
  );
}

export function SimulatedAiBadge({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border border-dashed border-primary/40 bg-primary-soft px-2 py-0.5 text-[0.68rem] font-medium text-primary", className)}>
      <Sparkles className="h-3 w-3" />
      Simulated AI output
    </span>
  );
}

export function FadeIn({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay, ease: [0.16, 1, 0.3, 1] }} className={className}>
      {children}
    </motion.div>
  );
}

export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p role="alert" className="mt-1 text-xs text-destructive">{message}</p>;
}

export function ProgressBar({ value, className, tone = "primary" }: { value: number; className?: string; tone?: "primary" | "lumen" }) {
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn("h-full rounded-full transition-[width] duration-500", tone === "primary" ? "bg-primary" : "bg-lumen")} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function LoadingScreen() {
  return (
    <div className="space-y-4 p-6">
      <div className="skeleton h-7 w-56" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-28" />)}
      </div>
      <div className="skeleton h-64" />
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    published: "bg-success-soft text-success", active: "bg-success-soft text-success", paid: "bg-success-soft text-success", graded: "bg-success-soft text-success", completed: "bg-success-soft text-success", present: "bg-success-soft text-success",
    draft: "bg-secondary text-secondary-foreground", invited: "bg-info-soft text-info", submitted: "bg-info-soft text-info",
    pending: "bg-warning-soft text-warning", pending_payment: "bg-warning-soft text-warning", late: "bg-warning-soft text-warning",
    failed: "bg-destructive/10 text-destructive", suspended: "bg-destructive/10 text-destructive", deactivated: "bg-secondary text-muted-foreground", absent: "bg-destructive/10 text-destructive", refunded: "bg-secondary text-muted-foreground", missing: "bg-destructive/10 text-destructive",
  };
  const label = status.replace("_", " ");
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[0.7rem] font-medium capitalize", map[status] ?? "bg-secondary text-secondary-foreground")}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {label}
    </span>
  );
}
