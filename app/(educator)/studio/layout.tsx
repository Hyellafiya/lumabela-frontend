import { EducatorShell } from "@/components/dashboard/educator-shell";


export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <EducatorShell>{children}</EducatorShell>;
}
