"use client";

import Link from "next/link";
import { Bell, BookOpen, CalendarClock, CheckCheck, CreditCard, FileCheck2, Info, MessageSquare, UserPlus } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { cn, relativeTime } from "@/lib/utils";
import type { Notification } from "@/types";

const icons: Record<Notification["kind"], React.ElementType> = { enrolment: UserPlus, submission: FileCheck2, payment: CreditCard, message: MessageSquare, system: Info, class: CalendarClock };

export function NotificationsButton({ audience }: { audience: "educator" | "student" }) {
  const { state, mutate } = useStore();
  const list = state.notifications.filter((n) => n.audience === audience).sort((a, b) => +new Date(b.at) - +new Date(a.at));
  const unread = list.filter((n) => !n.read).length;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="relative" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
          <Bell className="h-4 w-4" />
          {unread > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-lumen ring-2 ring-background" />}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(92vw,380px)] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div className="text-sm font-semibold">Notifications {unread > 0 && <span className="ml-1 rounded-full bg-lumen-soft px-1.5 py-0.5 text-[0.65rem] text-lumen-foreground">{unread} new</span>}</div>
          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" disabled={!unread} onClick={() => mutate((d) => { d.notifications.forEach((n) => { if (n.audience === audience) n.read = true; }); })}>
            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
          </Button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto">
          {list.length === 0 && <div className="p-8 text-center text-sm text-muted-foreground"><BookOpen className="mx-auto mb-2 h-5 w-5" />You&apos;re all caught up.</div>}
          {list.map((n) => {
            const I = icons[n.kind];
            return (
              <Link key={n.id} href={n.href} onClick={() => mutate((d) => { const x = d.notifications.find((y) => y.id === n.id); if (x) x.read = true; })} className={cn("flex gap-3 border-b px-4 py-3 text-sm transition-colors last:border-0 hover:bg-accent", !n.read && "bg-primary-soft/30")}>
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface text-muted-foreground"><I className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 font-medium">{n.title}{!n.read && <span className="h-1.5 w-1.5 rounded-full bg-lumen" />}</span>
                  <span className="block text-xs text-muted-foreground">{n.body}</span>
                  <span className="mt-1 block text-[0.68rem] text-muted-foreground">{relativeTime(n.at)}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
