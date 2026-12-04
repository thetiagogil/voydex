import { TextLink } from "@/shared/components/text-link";
import type { ReactNode } from "react";

/*
 * A last step that opens a picker (the Pokémon's or the game's name): the
 * page's name in ink, a quiet pill under the pointer, its chevron after it.
 * 36px like every small control. The height is forced so a select
 * trigger's own field heights never win.
 */
/*
 * A picker at the end of the path reads as the link beside it with a
 * chevron, never as a button: no fill, no line, the path's own size. On
 * phones its tap reaches 12px past its words above and below, counted from
 * inside its outline, so the reach is a whole 44px.
 */
export const codexHeadPickerTriggerClassName =
  "copy-label! text-ink-2 hover:text-ink h-auto! max-w-full gap-1 rounded-xs border-transparent! bg-transparent! px-1 py-0.5 underline-offset-3 hover:bg-transparent! hover:underline aria-expanded:bg-transparent! max-md:after:absolute max-md:after:-inset-y-3 max-md:after:content-['']";

export type CodexCrumb = {
  /* Omitted on the last step, the page you're on. */
  href?: string;
  label: string;
};

type CodexHeadProps = {
  /* The path from the Codex page, as in "Games / Sword and Shield / Galar Pokédex". */
  trail: readonly CodexCrumb[];
  /* A last step that is more than a label, such as the Pokémon or game picker. */
  trailEnd?: ReactNode;
};

/*
 * The path at the top of a Codex page inside Pokémon or Games, back to its
 * list. The lists open on their own title: the bar's Codex menu moves
 * between them.
 */
export const CodexHead = ({ trail, trailEnd }: CodexHeadProps) => {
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
        {trailEnd ? (
          <li className="inline-flex min-w-0 items-center gap-0.5">
            <span aria-hidden>/</span>
            {trailEnd}
          </li>
        ) : null}
      </ol>
    </nav>
  );
};
