import { EducatorShell } from "@/components/dashboard/educator-shell";

export const metadata = { title: "Studio" };

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <EducatorShell>{children}</EducatorShell>;
}
