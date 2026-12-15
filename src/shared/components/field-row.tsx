import type { ReactNode } from "react";

/*
 * Fields side by side that share a row: each fills its share, wraps when
 * narrower than 15rem, and one alone takes the whole width. A sheet's
 * Nickname and Level, a build's Ability and Nature.
 */
export const FieldRow = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap gap-4 *:min-w-[min(100%,15rem)] *:flex-1">
    {children}
  </div>
);
