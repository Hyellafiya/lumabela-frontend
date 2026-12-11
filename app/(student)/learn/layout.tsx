import { StudentShell } from "@/components/student-portal/student-shell";

export const metadata = { title: "Student portal" };

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return <StudentShell>{children}</StudentShell>;
}
