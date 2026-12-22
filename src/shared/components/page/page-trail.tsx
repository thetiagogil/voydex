import { TextLink } from "@/shared/components/actions/text-link";
import type { ReactNode } from "react";

import { cn } from "@/shared/utils/cn";

/*
 * A last step that opens a picker (a Pokémon, a game, a generation) is a
 * `Button` or a select with the `trail` variant: it reads as the link
 * beside it with a chevron, never as a button.
 */

export type PageCrumb = {
  /* Omitted on the last step, the page you're on. */
  href?: string;
  label: string;
};

type PageTrailProps = {
  /* The path back, as in "Games / Sword and Shield / Galar Pokédex" or "Plans". */
  trail: readonly PageCrumb[];
  /*
   * Last steps that are more than a label, such as the Pokémon or game
   * picker, then a phone's generation menu: each after its own slash.
   */
  trailEnd?: ReactNode | readonly ReactNode[];
};

/*
 * The path at the top of a page a level or more down, back to its list: a
 * Codex page inside Pokémon or Games, and the Team Planner (Plans, then the
 * Plan's game and version as pickers). The lists open on their own title.
 */
export const PageTrail = ({ trail, trailEnd }: PageTrailProps) => {
  const ends = Array.isArray(trailEnd) ? trailEnd : trailEnd ? [trailEnd] : [];

  return (
    <nav aria-label="Breadcrumb" className="copy-note text-ink-3 pt-2.5">
      <ol className="flex min-w-0 flex-wrap items-center gap-2">
        {trail.map((crumb, index) => (
          <li
            key={crumb.href ?? crumb.label}
            className="inline-flex items-center gap-2"
          >
            {index ? <span aria-hidden>/</span> : null}
            {crumb.href ? (
              <TextLink href={crumb.href} tone="quiet">
                {crumb.label}
              </TextLink>
            ) : (
              <span aria-current="page" className="text-ink">
                {crumb.label}
              </span>
            )}
          </li>
        ))}
        {ends.map((end, index) => (
          <li
            key={index}
            className={cn(
              "inline-flex min-w-0 items-center gap-0.5",
              /* A picker's own padding already spaces it from the slash. */
              index > 0 && "-ml-1",
            )}
          >
            {trail.length || index ? <span aria-hidden>/</span> : null}
            {end}
          </li>
        ))}
      </ol>
    </nav>
  );
};
