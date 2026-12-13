import type { AppState, Course, ID } from "@/types";

export const lessonCount = (c: Course) => c.sections.reduce((n, s) => n + s.lessons.length, 0);
export const courseMinutes = (c: Course) => c.sections.reduce((n, s) => n + s.lessons.reduce((m, l) => m + (l.durationMin || 0), 0), 0);
export const formatMinutes = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60 ? `${m % 60}m` : ""}`.trim() : `${m}m`);

export const byId = <T extends { id: ID }>(list: T[], id: ID | undefined) => list.find((x) => x.id === id);

export const courseEnrolments = (s: AppState, courseId: ID) => s.enrolments.filter((e) => e.courseId === courseId);
export const studentEnrolments = (s: AppState, studentId: ID) => s.enrolments.filter((e) => e.studentId === studentId);

export function progressOf(s: AppState, enrolmentId: ID) {
  const e = s.enrolments.find((x) => x.id === enrolmentId);
  if (!e) return 0;
  const c = s.courses.find((x) => x.id === e.courseId);
  if (!c) return 0;
  const total = lessonCount(c);
  return total ? Math.round((e.completedLessonIds.filter((id) => c.sections.some((sec) => sec.lessons.some((l) => l.id === id))).length / total) * 100) : 0;
}

export function studentAverageGrade(s: AppState, studentId: ID) {
  const graded = s.submissions.filter((x) => x.studentId === studentId && x.status === "graded" && x.grade != null);
  if (!graded.length) return null;
  const pct = graded.map((g) => {
    const a = s.assignments.find((x) => x.id === g.assignmentId);
    return a ? (g.grade! / a.maxPoints) * 100 : 0;
  });
  return Math.round(pct.reduce((a, b) => a + b, 0) / pct.length);
}

export const revenue = (s: AppState) => s.transactions.filter((t) => t.status === "paid").reduce((n, t) => n + t.amount, 0);
