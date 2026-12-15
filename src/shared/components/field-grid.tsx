import type { ReactNode } from "react";

/*
 * A form's fields in two columns from `sm` up, one column on a phone, 16px
 * apart both ways: a field, a select or a switch takes one column, so a
 * third sits beside the fourth, never alone across the row. Every sheet
 * form lays its fields out with it (Add Pokémon, a Plan's build, Edit).
 */
export const FieldGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid min-w-0 gap-4 sm:grid-cols-2">{children}</div>
);
