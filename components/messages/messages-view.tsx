"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Bell, BellOff, Check, CheckCheck, MessageSquare, PenSquare, Search, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/ui-bits";
import { PersonAvatar } from "@/components/shared/avatar";
import { useStore } from "@/lib/store";
import { cn, formatTime, relativeTime, uid } from "@/lib/utils";
import type { Conversation } from "@/types";

const OWNER_ID = "t_amara";

export function MessagesView({ perspective }: { perspective: "educator" | "student" }) {
  const { state, mutate } = useStore();
  const params = useSearchParams(); const router = useRouter();
  const base = perspective === "educator" ? "/studio/messages" : "/learn/messages";
  const me = perspective === "educator" ? OWNER_ID : state.session.studentId;
  const [tab, setTab] = React.useState<"messages" | "notifications">(params.get("tab") === "notifications" ? "notifications" : "messages");
  const [q, setQ] = React.useState(""); const [activeId, setActiveId] = React.useState<string | null>(params.get("c"));
  const [body, setBody] = React.useState(""); const [newOpen, setNewOpen] = React.useState(false); const [newQ, setNewQ] = React.useState("");
  const [unreadOnly, setUnreadOnly] = React.useState(false);
  const endRef = React.useRef<HTMLDivElement>(null);

  const convos = state.conversations.filter((c) => perspective === "educator" || c.participant.id === me)
    .map((c) => ({ c, last: c.messages[c.messages.length - 1] }))
    .sort((a, b) => (b.last?.at ?? "").localeCompare(a.last?.at ?? ""));
  const unreadOf = (c: Conversation) => (perspective === "educator" ? c.unread : c.studentUnread);
  const titleOf = (c: Conversation) => (perspective === "educator" ? c.participant.name : state.academy.name);
  const subOf = (c: Conversation) => (perspective === "educator" ? c.participant.role : state.settings.profile.name);
  const shown = convos.filter(({ c, last }) => (titleOf(c) + (last?.body ?? "")).toLowerCase().includes(q.toLowerCase()));
  const active = state.conversations.find((c) => c.id === activeId) ?? null;

  // Open a conversation from ?to=<personId>, creating it if needed (educator only).
  React.useEffect(() => {
    const to = params.get("to");
    if (!to || perspective !== "educator") return;
    const existing = state.conversations.find((c) => c.participant.id === to);
    if (existing) setActiveId(existing.id);
    else {
      const s = state.students.find((x) => x.id === to); const t = state.teachers.find((x) => x.id === to);
      const p = s ? { id: s.id, name: s.name, role: "student" as const } : t ? { id: t.id, name: t.name, role: "teacher" as const } : null;
      if (p) { const id = uid("cv"); mutate((d) => { d.conversations.unshift({ id, participant: p, messages: [], unread: 0, studentUnread: 0 }); }); setActiveId(id); }
    }
    router.replace(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  React.useEffect(() => {
    if (!active || unreadOf(active) === 0) return;
    mutate((d) => { const x = d.conversations.find((y) => y.id === active.id); if (x) { if (perspective === "educator") x.unread = 0; else x.studentUnread = 0; } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.id]);
  React.useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [active?.id, active?.messages.length]);

  const send = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = body.trim(); if (!text || !active) return;
    if (perspective === "student" && !state.settings.privacy.allowStudentMessages) { toast.error("This academy has turned off student messages."); return; }
    mutate((d) => { const x = d.conversations.find((y) => y.id === active.id); if (!x) return; x.messages.push({ id: uid("mg"), senderId: me, body: text, at: new Date().toISOString() }); if (perspective === "educator") x.studentUnread += 1; else x.unread += 1; });
    setBody("");
  };

  const startWith = (p: { id: string; name: string; role: "student" | "teacher" }) => {
    const existing = state.conversations.find((c) => c.participant.id === p.id);
    if (existing) setActiveId(existing.id);
    else { const id = uid("cv"); mutate((d) => { d.conversations.unshift({ id, participant: p, messages: [], unread: 0, studentUnread: 0 }); }); setActiveId(id); }
    setNewOpen(false); setNewQ("");
  };
  const startStudentConvo = () => {
    const s = state.students.find((x) => x.id === me); if (!s) return;
    const existing = state.conversations.find((c) => c.participant.id === s.id);
    if (existing) { setActiveId(existing.id); return; }
    const id = uid("cv"); mutate((d) => { d.conversations.unshift({ id, participant: { id: s.id, name: s.name, role: "student" }, messages: [], unread: 0, studentUnread: 0 }); }); setActiveId(id);
  };

  const notifs = state.notifications.filter((n) => n.audience === perspective && (!unreadOnly || !n.read));
  const unreadNotifs = state.notifications.filter((n) => n.audience === perspective && !n.read).length;
  const unreadMsgs = convos.reduce((n, { c }) => n + unreadOf(c), 0);

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><div className="eyebrow">Inbox</div><h1 className="mt-1 text-2xl font-semibold tracking-tight">Messages</h1><p className="mt-1 text-sm text-muted-foreground">{perspective === "educator" ? "Conversations with students and teachers, plus your notifications." : `Talk to your teachers at ${state.academy.name}.`}</p></div>
        <div className="flex rounded-lg border bg-surface p-1">
          {([["messages", "Messages", unreadMsgs], ["notifications", "Notifications", unreadNotifs]] as const).map(([v, l, n]) => <button key={v} onClick={() => setTab(v)} aria-pressed={tab === v} className={cn("flex h-8 items-center gap-1.5 rounded-md px-3 text-sm", tab === v && "bg-card shadow-xs")}>{l}{n > 0 && <span className="rounded-full bg-lumen px-1.5 text-[0.65rem] font-semibold text-lumen-foreground tabular">{n}</span>}</button>)}
        </div>
      </div>

      {tab === "notifications" ? (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} className="h-4 w-4 accent-[hsl(var(--primary))]" /> Unread only</label>
            <Button size="sm" variant="ghost" disabled={!unreadNotifs} onClick={() => { mutate((d) => { d.notifications.forEach((n) => { if (n.audience === perspective) n.read = true; }); }); toast.success("All notifications marked as read"); }}><CheckCheck /> Mark all read</Button>
          </div>
          {notifs.length === 0 ? <EmptyState icon={BellOff} title="You're all caught up" description="New notifications will show up here." className="border-0" /> : (
            <ul className="divide-y">
              {notifs.map((n) => (
                <li key={n.id} className={cn("flex items-start gap-3 px-4 py-3", !n.read && "bg-primary-soft/25")}>
                  <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-lumen")} aria-label={n.read ? undefined : "Unread"} />
                  <Link href={n.href} onClick={() => mutate((d) => { const x = d.notifications.find((y) => y.id === n.id); if (x) x.read = true; })} className="min-w-0 flex-1"><div className="text-sm font-medium">{n.title}</div><div className="text-sm text-muted-foreground">{n.body}</div><div className="mt-0.5 text-xs text-muted-foreground">{relativeTime(n.at)}</div></Link>
                  <Button size="icon-sm" variant="ghost" aria-label={n.read ? "Mark as unread" : "Mark as read"} onClick={() => mutate((d) => { const x = d.notifications.find((y) => y.id === n.id); if (x) x.read = !x.read; })}>{n.read ? <Bell /> : <Check />}</Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      ) : (
        <Card className="grid h-[calc(100dvh-15rem)] min-h-[480px] overflow-hidden md:grid-cols-[320px_1fr]">
          <div className={cn("flex min-h-0 flex-col border-r", active && "hidden md:flex")}>
            <div className="flex gap-2 border-b p-3">
              <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search messages" className="pl-9" aria-label="Search conversations" /></div>
              {perspective === "educator" ? <Button size="icon" variant="outline" aria-label="New message" onClick={() => setNewOpen(true)}><PenSquare /></Button> : <Button size="icon" variant="outline" aria-label="Message the academy" onClick={startStudentConvo}><PenSquare /></Button>}
            </div>
            <ul className="min-h-0 flex-1 overflow-y-auto">
              {shown.map(({ c, last }) => { const u = unreadOf(c); return (
                <li key={c.id}><button onClick={() => setActiveId(c.id)} className={cn("flex w-full items-start gap-3 border-b px-3 py-3 text-left hover:bg-muted/40", activeId === c.id && "bg-muted/60")}>
                  <PersonAvatar name={titleOf(c)} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2"><span className={cn("truncate text-sm", u ? "font-semibold" : "font-medium")}>{titleOf(c)}</span>{last && <span className="shrink-0 text-[0.7rem] text-muted-foreground">{relativeTime(last.at)}</span>}</div>
                    <div className="flex items-center gap-2"><span className={cn("truncate text-xs", u ? "text-foreground" : "text-muted-foreground")}>{last ? `${last.senderId === me ? "You: " : ""}${last.body}` : "No messages yet"}</span>{u > 0 && <span className="ml-auto grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-primary px-1 text-[0.65rem] font-semibold text-primary-foreground tabular">{u}</span>}</div>
                  </div>
                </button></li>); })}
              {!shown.length && <li className="p-8 text-center text-sm text-muted-foreground">{convos.length ? "No conversations match." : perspective === "student" ? <>No messages yet. <button className="text-primary hover:underline" onClick={startStudentConvo}>Message your academy</button></> : "No conversations yet."}</li>}
            </ul>
          </div>
          <div className={cn("flex min-h-0 flex-col", !active && "hidden md:flex")}>
            {active ? (
              <>
                <div className="flex items-center gap-3 border-b px-3 py-2.5">
                  <Button size="icon-sm" variant="ghost" className="md:hidden" aria-label="Back to conversations" onClick={() => setActiveId(null)}><ArrowLeft /></Button>
                  <PersonAvatar name={titleOf(active)} size="sm" /><div className="min-w-0"><div className="truncate text-sm font-semibold">{titleOf(active)}</div><div className="text-xs capitalize text-muted-foreground">{subOf(active)}</div></div>
                  {perspective === "educator" && active.participant.role === "student" && <Button size="sm" variant="ghost" className="ml-auto" asChild><Link href={`/studio/students?id=${active.participant.id}`}>View profile</Link></Button>}
                </div>
                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-surface/40 p-4">
                  {active.messages.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">Say hello — this is the start of your conversation.</p>}
                  {active.messages.map((m, i) => { const mine = m.senderId === me; const prev = active.messages[i - 1]; const newDay = !prev || new Date(prev.at).toDateString() !== new Date(m.at).toDateString(); return (
                    <React.Fragment key={m.id}>
                      {newDay && <div className="py-1 text-center text-[0.7rem] text-muted-foreground">{new Date(m.at).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" })}</div>}
                      <div className={cn("flex", mine ? "justify-end" : "justify-start")}><div className={cn("max-w-[80%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed", mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md border bg-card")}><p className="whitespace-pre-line">{m.body}</p><div className={cn("mt-1 text-right text-[0.65rem]", mine ? "text-primary-foreground/70" : "text-muted-foreground")}>{formatTime(m.at)}</div></div></div>
                    </React.Fragment>); })}
                  <div ref={endRef} />
                </div>
                <form onSubmit={send} className="flex items-end gap-2 border-t p-3">
                  <Textarea rows={1} value={body} onChange={(e) => setBody(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder="Write a message…" className="max-h-32 min-h-10 resize-none" aria-label="Message" />
                  <Button type="submit" size="icon" aria-label="Send message" disabled={!body.trim()}><Send /></Button>
                </form>
              </>
            ) : <div className="grid flex-1 place-items-center p-6"><div className="text-center"><MessageSquare className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-2 text-sm text-muted-foreground">Select a conversation to read it.</p></div></div>}
          </div>
        </Card>
      )}
      <p className="mt-3 text-center text-xs text-muted-foreground">Messages are stored only in this browser — nothing is delivered to real people.</p>

      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>New message</DialogTitle><DialogDescription>Choose a student or teacher.</DialogDescription></DialogHeader>
          <Input value={newQ} onChange={(e) => setNewQ(e.target.value)} placeholder="Search people" aria-label="Search people" autoFocus />
          <ul className="max-h-72 space-y-1 overflow-y-auto">
            {[...state.students.map((s) => ({ id: s.id, name: s.name, role: "student" as const })), ...state.teachers.filter((t) => t.id !== OWNER_ID).map((t) => ({ id: t.id, name: t.name, role: "teacher" as const }))].filter((p) => p.name.toLowerCase().includes(newQ.toLowerCase())).map((p) => (
              <li key={p.id}><button onClick={() => startWith(p)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-muted"><PersonAvatar name={p.name} size="sm" /><span className="flex-1 text-sm">{p.name}</span><span className="text-xs capitalize text-muted-foreground">{p.role}</span></button></li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}
