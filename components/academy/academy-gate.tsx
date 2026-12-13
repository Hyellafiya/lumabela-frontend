"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { SearchX } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import type { AppState } from "@/types";

/** Resolves the academy from the URL slug. In this prototype there is one local academy. */
export function useAcademyFromSlug() {
  const { state, hydrated, mutate } = useStore();
  const params = useParams<{ slug: string; courseId?: string }>();
  const match = state.academy.slug === params.slug;
  return { state, hydrated, mutate, match, slug: params.slug, courseId: params.courseId };
}

export function AcademyNotFound({ slug, state }: { slug: string; state: AppState }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-background p-6 text-center">
      <div className="max-w-md">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-muted"><SearchX className="h-5 w-5" /></span>
        <h1 className="mt-4 text-xl font-semibold">We couldn&apos;t find “{slug}”</h1>
        <p className="mt-2 text-sm text-muted-foreground">This academy address doesn&apos;t exist in this prototype. The demo academy lives at <span className="font-mono">/academy/{state.academy.slug}</span>.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Button asChild variant="outline"><Link href="/">Lumabela home</Link></Button>
          <Button asChild><Link href={`/academy/${state.academy.slug}`}>Open {state.academy.name}</Link></Button>
        </div>
      </div>
    </main>
  );
}

export function PrototypeRibbon() {
  return (
    <div className="bg-foreground px-4 py-1.5 text-center text-[0.72rem] text-background">
      Prototype academy page · content and purchases are simulated · <Link href="/studio/academy" className="underline underline-offset-2">Edit in Studio</Link>
    </div>
  );
}
