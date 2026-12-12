"use client";

import { SearchX } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function AcademyNotFound({ slug }: { slug: string }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-background p-6 text-center">
      <div className="max-w-md">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-muted"><SearchX className="h-5 w-5" /></span>
        <h1 className="mt-4 text-xl font-semibold">Academy not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">No published academy exists at /academy/{slug}.</p>
        <Button asChild className="mt-6"><Link href="/">Lumabela home</Link></Button>
      </div>
    </main>
  );
}
