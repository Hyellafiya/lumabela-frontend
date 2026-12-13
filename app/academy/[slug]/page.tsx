"use client";

import { AcademySite } from "@/components/academy/academy-site";
import { AcademyNotFound, PrototypeRibbon, useAcademyFromSlug } from "@/components/academy/academy-gate";
import { LoadingScreen } from "@/components/shared/ui-bits";

export default function PublicAcademyPage() {
  const { state, hydrated, match, slug } = useAcademyFromSlug();
  if (!hydrated) return <LoadingScreen />;
  if (!match) return <AcademyNotFound slug={slug} state={state} />;
  return (
    <>
      <PrototypeRibbon />
      {!state.academy.published && <div className="bg-warning-soft px-4 py-2 text-center text-xs text-warning">This academy is not published yet — only you can see this preview.</div>}
      <AcademySite academy={state.academy} courses={state.courses} teachers={state.teachers} studentCount={state.settings.privacy.showStudentCount ? state.students.length : undefined} />
    </>
  );
}
