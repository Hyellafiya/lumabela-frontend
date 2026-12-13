"use client";

import * as React from "react";
import { produce, type Draft } from "immer";
import type { AppState } from "@/types";
import { seedState } from "@/data/seed";
import { storage } from "@/lib/storage";

type Mutator = (draft: Draft<AppState>) => void;

interface StoreValue {
  state: AppState;
  hydrated: boolean;
  mutate: (fn: Mutator) => void;
  reset: () => void;
}

const StoreContext = React.createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<AppState>(() => seedState());
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    const saved = storage.load<AppState>();
    if (saved && saved.version === 1) {
      // Merge so newly added keys in future versions fall back to seed values.
      setState({ ...seedState(), ...saved });
    }
    setHydrated(true);
  }, []);

  React.useEffect(() => {
    if (hydrated) storage.save(state);
  }, [state, hydrated]);

  const mutate = React.useCallback((fn: Mutator) => setState((s) => produce(s, fn)), []);
  const reset = React.useCallback(() => {
    storage.clear();
    setState((s) => ({ ...seedState(), session: s.session }));
  }, []);

  const value = React.useMemo(() => ({ state, hydrated, mutate, reset }), [state, hydrated, mutate, reset]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = React.useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
