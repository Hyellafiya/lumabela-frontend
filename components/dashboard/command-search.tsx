"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, CornerDownLeft } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type Item = { label: string; hint: string; href: string };

export function CommandSearch({ pages }: { pages: { label: string; href: string }[] }) {
  const { state } = useStore();
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  const [idx, setIdx] = React.useState(0);

  React.useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  const items: Item[] = React.useMemo(() => {
    const all: Item[] = [
      ...pages.map((p) => ({ label: p.label, hint: "Page", href: p.href })),
      ...state.courses.map((c) => ({ label: c.title, hint: "Course", href: `/studio/courses/${c.id}` })),
      ...state.students.map((s) => ({ label: s.name, hint: "Student", href: `/studio/students?id=${s.id}` })),
      ...state.teachers.map((t) => ({ label: t.name, hint: "Teacher", href: `/studio/teachers?id=${t.id}` })),
    ];
    const t = q.trim().toLowerCase();
    return (t ? all.filter((i) => i.label.toLowerCase().includes(t)) : all.slice(0, 8)).slice(0, 10);
  }, [q, state, pages]);

  React.useEffect(() => setIdx(0), [q]);
  const go = (i: Item) => { setOpen(false); setQ(""); router.push(i.href); };

  return (
    <>
      <button onClick={() => setOpen(true)} className="flex h-9 w-full max-w-sm items-center gap-2 rounded-lg border bg-card px-3 text-sm text-muted-foreground shadow-xs transition-colors hover:text-foreground" aria-label="Search">
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">Search courses, students…</span>
        <kbd className="hidden rounded border bg-surface px-1.5 font-mono text-[0.65rem] sm:inline">⌘K</kbd>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="top-[20%] max-w-lg translate-y-0 gap-0 overflow-hidden p-0">
          <DialogTitle className="sr-only">Search</DialogTitle>
          <div className="flex items-center gap-2 border-b px-4">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Jump to a page, course, student or teacher…"
              className="h-12 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-sm"
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, items.length - 1)); }
                if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
                if (e.key === "Enter" && items[idx]) go(items[idx]);
              }}
            />
          </div>
          <div className="max-h-80 overflow-y-auto p-2">
            {items.length === 0 && <div className="p-6 text-center text-sm text-muted-foreground">No results for “{q}”.</div>}
            {items.map((i, n) => (
              <button key={i.hint + i.href} onMouseEnter={() => setIdx(n)} onClick={() => go(i)} className={cn("flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm", n === idx && "bg-accent")}>
                <span className="flex-1 truncate">{i.label}</span>
                <span className="text-xs text-muted-foreground">{i.hint}</span>
                {n === idx && <CornerDownLeft className="h-3.5 w-3.5 text-muted-foreground" />}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
