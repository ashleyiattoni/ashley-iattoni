"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type PreviewContext = {
  activeId: string | null;
  setActiveId: (id: string | null) => void;
};

const Ctx = createContext<PreviewContext | null>(null);

/** Guarantees that only one project preview plays at a time. */
export function PreviewProvider({ children }: { children: ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  return <Ctx.Provider value={{ activeId, setActiveId }}>{children}</Ctx.Provider>;
}

export function usePreview() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePreview must be used inside <PreviewProvider>");
  return ctx;
}
