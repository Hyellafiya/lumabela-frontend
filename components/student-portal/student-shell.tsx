"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, Home, LogOut, Menu, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PersonAvatar } from "@/components/shared/avatar";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LoadingScreen } from "@/components/shared/ui-bits";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const studentNav = [
  { href: "/learn", label: "Home", icon: Home },
  { href: "/learn/courses", label: "My Courses", icon: BookOpen },
  { href: "/learn/profile", label: "Profile", icon: User },
];

export function StudentShell({ children }: { children: React.ReactNode }) {
  const { profile, hydrated, user, signOut } = useStore();
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => setMobileOpen(false), [pathname]);
  React.useEffect(() => {
    if (hydrated && !user) router.push("/sign-in");
  }, [hydrated, user, router]);

  return (
    <div className="flex min-h-dvh bg-surface/60">
      <aside className="sticky top-0 hidden h-dvh w-[232px] shrink-0 flex-col border-r bg-surface/80 p-3 lg:flex">
        <div className="p-1.5">
          <Link href="/learn" className="flex items-center gap-2.5"><span className="font-semibold">Lumabela</span></Link>
        </div>
        <div className="my-3 h-px bg-border" />
        <nav aria-label="Student" className="flex flex-1 flex-col gap-0.5">
          {studentNav.map((item) => {
            const active = item.href === "/learn" ? pathname === "/learn" : pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn("flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[0.85rem]", active ? "bg-card font-medium text-foreground shadow-xs ring-1 ring-border" : "text-muted-foreground hover:bg-card/60 hover:text-foreground")}>
                <item.icon className="h-[1.05rem] w-[1.05rem]" /><span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur-xl sm:px-6">
          <Button variant="ghost" size="icon-sm" className="lg:hidden" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu /></Button>
          <div className="flex-1" />
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="rounded-full" aria-label="Account menu"><PersonAvatar name={profile?.full_name || "Student"} size="sm" /></button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="font-normal">
                <div className="text-sm font-medium">{profile?.full_name || "Student"}</div>
                <div className="truncate text-xs text-muted-foreground">{profile?.email}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/learn/profile")}><User className="mr-2 h-4 w-4" /> Profile</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={async () => { await signOut(); router.push("/"); }}><LogOut className="mr-2 h-4 w-4" /> Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main id="main" className="mx-auto w-full max-w-[1180px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {hydrated ? children : <LoadingScreen />}
        </main>
      </div>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[84vw] max-w-[300px] p-3">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <div className="mt-2 flex flex-col gap-1">
            {studentNav.map((item) => (
              <Link key={item.href} href={item.href} className="flex h-10 items-center gap-2 rounded-lg px-3 text-sm" onClick={() => setMobileOpen(false)}>
                <item.icon className="h-4 w-4" />{item.label}
              </Link>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
