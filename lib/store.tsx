"use client";

import * as React from "react";
import type { Academy, Course, Enrolment, Profile } from "@/types";
import { api } from "@/lib/api";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

interface StoreValue {
  user: User | null;
  profile: Profile | null;
  academy: Academy | null;
  courses: Course[];
  enrolments: Enrolment[];
  hydrated: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const StoreContext = React.createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [profile, setProfile] = React.useState<Profile | null>(null);
  const [academy, setAcademy] = React.useState<Academy | null>(null);
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [enrolments, setEnrolments] = React.useState<Enrolment[]>([]);
  const [hydrated, setHydrated] = React.useState(false);

  const refresh = React.useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();
    const sessionUser = data.session?.user ?? null;
    setUser(sessionUser);
    setProfile(sessionUser ? {
      id: sessionUser.id,
      email: sessionUser.email,
      full_name: String(sessionUser.user_metadata?.full_name ?? ""),
      avatar_url: sessionUser.user_metadata?.avatar_url ?? null,
    } : null);
    if (!sessionUser) {
      setAcademy(null);
      setCourses([]);
      setEnrolments([]);
      return;
    }
    try {
      const [ownedAcademy, ownedCourses, myEnrolments] = await Promise.all([
        api<Academy>("/academies/me").catch((error) => error.status === 404 ? null : Promise.reject(error)),
        api<Course[]>("/courses/mine").catch((error) => error.status === 404 ? [] : Promise.reject(error)),
        api<Enrolment[]>("/enrolments/me").catch(() => []),
      ]);
      setAcademy(ownedAcademy);
      setCourses(ownedCourses);
      setEnrolments(myEnrolments);
    } catch {
      setAcademy(null);
      setCourses([]);
      setEnrolments([]);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    refresh().finally(() => { if (active) setHydrated(true); });
    const supabase = getSupabaseBrowserClient();
    const subscription = supabase?.auth.onAuthStateChange(() => {
      refresh();
    }).data.subscription;
    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, [refresh]);

  const signOut = React.useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    await supabase?.auth.signOut();
    setUser(null);
    setProfile(null);
    setAcademy(null);
    setCourses([]);
    setEnrolments([]);
  }, []);

  const value = React.useMemo(
    () => ({ user, profile, academy, courses, enrolments, hydrated, refresh, signOut }),
    [user, profile, academy, courses, enrolments, hydrated, refresh, signOut],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = React.useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
