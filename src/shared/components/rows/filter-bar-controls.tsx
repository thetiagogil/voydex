"use client";

import { createContext, useContext, type ReactNode } from "react";

const FilterBarContext = createContext(false);

/*
 * A filter bar's controls: the search, the selects and the segment
 * switches inside are 36px, level with the buttons, pills and chips beside
 * them. Outside one (a form, a sheet's own search) a field keeps 48px. Every
 * `FilterToolbar` is one, its Filters sheet included; a list's own filter row
 * that isn't a toolbar card (a learnset's search and switch) wraps itself in it.
 * A control given a size keeps it.
 */
export const FilterBarControls = ({ children }: { children: ReactNode }) => (
  <FilterBarContext value>{children}</FilterBarContext>
);

/* Whether a control sits in a filter bar, so it takes the 36px size. */
export const useInFilterBar = () => useContext(FilterBarContext);
