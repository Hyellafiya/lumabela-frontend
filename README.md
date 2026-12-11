# Lumabela — Frontend Prototype

Lumabela is a white-label academy platform. Educators can launch a branded academy, sell courses, run classes and teach with AI-assisted tools. This repository is a **frontend-only interactive prototype**, built from scratch.

> **Prototype notice.** There is no backend, database, authentication, payment gateway or AI service. Every academy, student, transaction and AI output is **sample data or a simulation**, stored only in your browser's `localStorage`.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · shadcn/ui (Radix) · Lucide · Recharts · Framer Motion · next-themes · sonner · immer

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build && npm start
```

Deploys to Vercel with zero config. Set `STATIC_EXPORT=1` to build a static `out/` folder.

To reset the demo, open **Settings → Data → Reset sample data** in the studio, or **Profile → Reset sample data** in the student portal. You can also clear the `lumabela:prototype:v1` localStorage key.

## Routes

| Area | Routes |
| --- | --- |
| Marketing | `/`, `/product`, `/solutions`, `/educators`, `/pricing`, `/resources` |
| Access | `/sign-in` (demo educator / student), `/get-started` (onboarding) |
| Educator studio | `/studio`, `/studio/academy`, `/studio/courses`, `/studio/courses/[id]`, `/studio/students`, `/studio/teachers`, `/studio/classes`, `/studio/assignments`, `/studio/quizzes`, `/studio/ai-studio`, `/studio/payments`, `/studio/analytics`, `/studio/messages`, `/studio/settings` |
| Public academy | `/academy/[slug]`, `/academy/[slug]/courses/[courseId]`, `/academy/[slug]/checkout/[courseId]` (simulated) |
| Student portal | `/learn`, `/learn/courses`, `/learn/courses/[id]` (course player), `/learn/assignments`, `/learn/quizzes`, `/learn/schedule`, `/learn/messages`, `/learn/progress`, `/learn/profile` |

The sample academy is **Brightpath Academy** (`/academy/brightpath`). The sample student is **Chidinma Eze**.

## Architecture

```
app/                 Route groups: (marketing) (auth) (educator) (student) academy
components/
  ui/                shadcn primitives
  shared/            PageHeader, StatCard, badges, avatars, cover art, theme toggle
  marketing/         Marketing sections
  dashboard/         Educator shell, notifications, command search
  student-portal/    Student shell (sidebar on desktop, bottom tabs on mobile)
  academy/ courses/ quizzes/ messages/ ai-studio/ analytics/
data/seed.ts         Realistic sample data (clearly fictional)
types/index.ts       Domain model mirroring the blueprint's logical schema
lib/
  store.tsx          App state: React context + immer + localStorage persistence
  selectors.ts       Derived data (progress, revenue, grades)
  student.ts         useStudent() helper for the student portal
  ai/                AI provider abstraction (simulated implementation)
  utils.ts           Money in integer minor units (kobo), dates, formatting
```

### State and persistence
`useStore()` returns `{ state, hydrated, mutate, reset }`. `mutate` takes an immer recipe. The whole `AppState` is saved to `localStorage` under a versioned key. Swapping in a real backend means replacing `lib/store.tsx` mutations with API calls (e.g. Supabase). The types in `types/` already follow the blueprint's tables.

### Money
All amounts are integer minor units (kobo / cents) and are formatted with `formatMoney(amount, currency)`. Checkout and payouts are simulated. Payment references are prefixed `LMB-SAMPLE-`.

### AI Studio
`lib/ai/types.ts` defines an `AiProvider` interface with `generateQuiz`, `generateNotes`, `generateLessonPlan`, `generateFeedback` and `chat`. `lib/ai/simulated.ts` implements it locally with abortable, delayed template output. To integrate a real model, implement the same interface against a server route, for example `app/api/ai/*` calling your LLM provider with keys kept server-side. Then export it from `lib/ai/index.ts`. The UI needs no changes. Every output is shown as an editable **draft** and is labelled "Simulated AI output". Nothing reaches students without educator approval.

## Prototype boundaries
- No video conferencing. Classes store a meeting link such as Zoom or Google Meet.
- Messages and notifications are local only. Nothing is delivered to real people.
- Uploaded logos and covers are downscaled and stored as data URLs in localStorage.
- No real customer testimonials or business statistics are used.
