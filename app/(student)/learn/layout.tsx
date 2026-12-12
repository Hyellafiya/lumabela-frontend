import { StudentShell } from "@/components/student-portal/student-shell";


export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return <StudentShell>{children}</StudentShell>;
}
