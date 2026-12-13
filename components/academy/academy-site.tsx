"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Globe, Mail, MapPin, Phone, Users } from "lucide-react";
import type { Academy, Course, Teacher } from "@/types";
import { CoverArt } from "@/components/shared/cover-art";
import { PersonAvatar } from "@/components/shared/avatar";
import { courseMinutes, formatMinutes, lessonCount } from "@/lib/selectors";
import { cn, formatMoney } from "@/lib/utils";

/** Renders an academy's public website. Used both for the live public page and the builder preview. */
export function AcademySite({ academy, courses, teachers, studentCount, preview = false, onEnrol }: { academy: Academy; courses: Course[]; teachers: Teacher[]; studentCount?: number; preview?: boolean; onEnrol?: (c: Course) => void }) {
  const published = courses.filter((c) => c.status === "published");
  const brand = academy.primaryColor;
  const accent = academy.accentColor;
  const heading = academy.fontStyle === "serif" ? "font-display font-normal tracking-[-0.01em]" : "font-semibold tracking-[-0.03em]";
  const cta = (c?: Course) => {
    const href = c ? `/academy/${academy.slug}/checkout/${c.id}` : `#courses`;
    const label = academy.enrolment === "invite" ? "Request an invitation" : academy.enrolment === "approval" ? "Apply to enrol" : c ? "Enrol now" : "Browse courses";
    if (preview || !c) return <a href={href} onClick={(e) => preview && e.preventDefault()} className="inline-flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-medium text-white shadow-xs transition-opacity hover:opacity-90" style={{ background: brand }}>{label} <ArrowRight className="h-4 w-4" /></a>;
    return <Link href={href} onClick={() => onEnrol?.(c)} className="inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium text-white transition-opacity hover:opacity-90" style={{ background: brand }}>{label}</Link>;
  };

  return (
    <div className="bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            {academy.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={academy.logo} alt={`${academy.name} logo`} className="h-9 w-9 rounded-lg object-cover" />
            ) : (
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sm font-semibold text-white" style={{ background: brand }}>{academy.name[0] ?? "A"}</span>
            )}
            <span className="truncate font-semibold">{academy.name}</span>
          </div>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground sm:flex">
            <a href="#about" className="hover:text-foreground">About</a>
            <a href="#courses" className="hover:text-foreground">Courses</a>
            {academy.showTeachers && <a href="#teachers" className="hover:text-foreground">Teachers</a>}
            <a href="#contact" className="hover:text-foreground">Contact</a>
          </nav>
          {preview ? <span className="rounded-lg px-3 py-2 text-sm font-medium text-white" style={{ background: brand }}>Student sign in</span> : <Link href="/sign-in?role=student" className="rounded-lg px-3 py-2 text-sm font-medium text-white" style={{ background: brand }}>Student sign in</Link>}
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0"><CoverArt preset={academy.coverPreset} image={academy.cover} title={academy.name} /></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/10" />
        <div className="relative mx-auto max-w-6xl px-5 py-20 text-white sm:py-28">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs backdrop-blur"><span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />{academy.category}</span>
          <h1 className={cn("mt-5 max-w-2xl text-[2.6rem] leading-[1.05] sm:text-[3.6rem]", heading)}>{academy.name}</h1>
          <p className="mt-4 max-w-xl text-lg text-white/85">{academy.tagline}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {cta()}
            <span className="flex items-center gap-4 text-sm text-white/80">
              <span className="flex items-center gap-1.5"><BookOpen className="h-4 w-4" /> {published.length} courses</span>
              {studentCount != null && <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {studentCount} learners</span>}
            </span>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-[1fr_1.4fr]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: brand }}>About us</div>
          <h2 className={cn("mt-3 text-[2rem] leading-tight", heading)}>Learning designed around you</h2>
        </div>
        <div className="space-y-4 text-[1.02rem] leading-relaxed text-muted-foreground">
          <p>{academy.description}</p>
          <div className="flex flex-wrap gap-2 pt-2 text-sm">
            <span className="flex items-center gap-1.5 rounded-full border px-3 py-1"><MapPin className="h-3.5 w-3.5" /> {academy.location || "Online"}</span>
            <span className="flex items-center gap-1.5 rounded-full border px-3 py-1 capitalize">{academy.enrolment === "open" ? "Open enrolment" : academy.enrolment === "approval" ? "Enrolment by approval" : "Invite-only"}</span>
          </div>
        </div>
      </section>

      {/* Courses */}
      <section id="courses" className="border-y bg-surface/50">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: brand }}>Course catalogue</div>
              <h2 className={cn("mt-3 text-[2rem] leading-tight", heading)}>Start learning today</h2>
            </div>
          </div>
          {published.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">Courses will appear here once they are published.</div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {published.map((c) => {
                const t = teachers.find((x) => x.id === c.instructorId);
                return (
                  <article key={c.id} className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-xs transition-shadow hover:shadow-soft">
                    <div className="aspect-[16/9]"><CoverArt preset={c.coverPreset} image={c.cover} title={c.title} /></div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground"><span>{c.category}</span>·<span>{c.level}</span></div>
                      <h3 className="mt-2 font-semibold leading-snug">{preview ? c.title : <Link href={`/academy/${academy.slug}/courses/${c.id}`} className="hover:underline">{c.title}</Link>}</h3>
                      <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{c.subtitle}</p>
                      <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" /> {lessonCount(c)} lessons</span>
                        <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {formatMinutes(courseMinutes(c))}</span>
                      </div>
                      {t && <div className="mt-3 flex items-center gap-2 text-xs"><PersonAvatar name={t.name} size="xs" /> {t.name}</div>}
                      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                        <span className="text-lg font-semibold tabular">{c.price === 0 ? "Free" : formatMoney(c.price, academy.currency)}</span>
                        {cta(c)}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Teachers */}
      {academy.showTeachers && (
        <section id="teachers" className="mx-auto max-w-6xl px-5 py-16">
          <div className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: brand }}>Our teachers</div>
          <h2 className={cn("mt-3 text-[2rem] leading-tight", heading)}>Learn from experienced educators</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {teachers.filter((t) => t.status === "active").map((t) => (
              <div key={t.id} className="rounded-2xl border bg-card p-5 shadow-xs">
                <PersonAvatar name={t.name} size="lg" />
                <h3 className="mt-4 font-semibold">{t.name}</h3>
                <p className="text-xs" style={{ color: brand }}>{t.title}</p>
                <p className="mt-2 line-clamp-4 text-sm text-muted-foreground">{t.bio}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Contact */}
      <section id="contact" className="border-t">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-2">
          <div>
            <h2 className={cn("text-[2rem] leading-tight", heading)}>Get in touch</h2>
            <p className="mt-3 text-muted-foreground">Questions about a course or enrolment? We&apos;re happy to help.</p>
          </div>
          <ul className="space-y-3 text-sm">
            {academy.email && <li className="flex items-center gap-3 rounded-xl border bg-card p-4"><Mail className="h-4 w-4" style={{ color: brand }} /> {academy.email}</li>}
            {academy.phone && <li className="flex items-center gap-3 rounded-xl border bg-card p-4"><Phone className="h-4 w-4" style={{ color: brand }} /> {academy.phone}</li>}
            {academy.website && <li className="flex items-center gap-3 rounded-xl border bg-card p-4"><Globe className="h-4 w-4" style={{ color: brand }} /> {academy.website}</li>}
            {academy.location && <li className="flex items-center gap-3 rounded-xl border bg-card p-4"><MapPin className="h-4 w-4" style={{ color: brand }} /> {academy.location}</li>}
          </ul>
        </div>
      </section>
      <footer className="border-t py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {academy.name} · Powered by <Link href="/" className="font-medium text-foreground">Lumabela</Link> · Prototype academy page
      </footer>
    </div>
  );
}
