"use client";

import { useStore } from "@/lib/store";
import { progressOf } from "@/lib/selectors";

/** Convenience hook: everything the signed-in sample student can see. */
export function useStudent() {
  const { state, mutate } = useStore();
  const sid = state.session.studentId;
  const student = state.students.find((s) => s.id === sid);
  const enrolments = state.enrolments.filter((e) => e.studentId === sid);
  const courseIds = enrolments.map((e) => e.courseId);
  const courses = enrolments.map((e) => ({ enrolment: e, course: state.courses.find((c) => c.id === e.courseId)!, progress: progressOf(state, e.id) })).filter((x) => x.course);
  const assignments = state.assignments.filter((a) => a.status === "published" && courseIds.includes(a.courseId));
  const submissionFor = (assignmentId: string) => state.submissions.find((s) => s.assignmentId === assignmentId && s.studentId === sid);
  const quizzes = state.quizzes.filter((q) => q.status === "published" && courseIds.includes(q.courseId));
  const attemptsFor = (quizId: string) => state.attempts.filter((a) => a.quizId === quizId && a.studentId === sid).sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  const classes = state.classes.filter((k) => k.studentIds.includes(sid) || courseIds.includes(k.courseId)).sort((a, b) => a.start.localeCompare(b.start));
  return { state, mutate, sid, student, enrolments, courses, assignments, submissionFor, quizzes, attemptsFor, classes };
}
