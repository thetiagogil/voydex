"use client";

import { createContext, useContext, type ReactNode } from "react";

const InsideTip = createContext(false);

/*
 * Marks what it holds as already inside a tip: a tip's card, or the trigger
 * and card of a tip about a Pokémon. A Pokémon in there opens no tip of its
 * own, so a tip never opens over a tip that already says who it is.
 */
export const TipScope = ({ children }: { children: ReactNode }) => (
  <InsideTip.Provider value>{children}</InsideTip.Provider>
);

export const useInsideTip = () => useContext(InsideTip);
