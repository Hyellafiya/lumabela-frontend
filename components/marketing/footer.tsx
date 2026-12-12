import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const cols = [
  { title: "Product", links: [["Academy builder", "/product#builder"], ["Courses", "/product#courses"], ["AI Studio", "/product#ai"], ["Payments", "/product#payments"], ["Analytics", "/product#analytics"]] },
  { title: "Solutions", links: [["Independent tutors", "/solutions#tutors"], ["Online academies", "/solutions#academies"], ["Coaching centres", "/solutions#centres"], ["Training organisations", "/solutions#training"]] },
  { title: "Resources", links: [["Guides", "/resources"], ["For educators", "/educators"], ["Pricing", "/pricing"], ["Academy", "/academy/brightpath"]] },
  { title: "Get started", links: [["Educator studio", "/get-started"], ["Student portal", "/sign-in?role=student"], ["Sign in", "/sign-in"]] },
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
