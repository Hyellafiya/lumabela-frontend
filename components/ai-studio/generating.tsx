"use client";

import { motion } from "framer-motion";
import { Sparkles, Square } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Generating({ label = "Drafting", onCancel }: { label?: string; onCancel?: () => void }) {
  return (
    <div className="p-5" role="status" aria-live="polite">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium">
          <motion.span animate={{ rotate: [0, 20, -10, 0], scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} className="grid h-7 w-7 place-items-center rounded-full bg-lumen-soft text-lumen-foreground"><Sparkles className="h-3.5 w-3.5" /></motion.span>
          {label}
          <span className="flex gap-0.5">{[0, 1, 2].map((i) => <motion.span key={i} className="h-1 w-1 rounded-full bg-current" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} />)}</span>
        </div>
        {onCancel && <Button size="sm" variant="ghost" onClick={onCancel}><Square /> Stop</Button>}
      </div>
      <div className="mt-5 space-y-2.5">
        {[92, 78, 85, 60, 88, 70, 45].map((w, i) => <div key={i} className="skeleton h-3" style={{ width: `${w}%`, animationDelay: `${i * 80}ms` }} />)}
      </div>
    </div>
  );
}
