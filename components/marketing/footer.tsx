import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const cols = [
  { title: "Product", links: [["Academy", "/product"], ["Courses", "/product"], ["Materials", "/product"], ["Enrolments", "/product"]] },
  { title: "Solutions", links: [["Independent tutors", "/solutions"], ["Online academies", "/solutions"], ["Coaching organisations", "/solutions"]] },
  { title: "Account", links: [["Create academy", "/get-started"], ["Sign in", "/sign-in"], ["Pricing", "/pricing"]] },
];

export function MarketingFooter() {
  return (
    <footer className="border-t bg-surface/60">
      <div className="container py-14">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm text-muted-foreground">The operating system for independent educators and online academies.</p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <h3 className="text-sm font-semibold">{c.title}</h3>
              <ul className="mt-3 space-y-2.5">
                {c.links.map(([label, href]) => (
                  <li key={label}><Link href={href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Lumabela.</span>
          <span>Made for educators everywhere.</span>
        </div>
      </div>
    </footer>
  );
}
