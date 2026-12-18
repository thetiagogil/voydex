import { Link } from "@/shared/components/link";
import { ScrollReveal } from "@/shared/components/scroll-reveal";
import { memo, type ReactNode } from "react";

import {
  PokemonCard,
  type PokemonCardSize,
} from "@/modules/reference/features/pokemon/components/pokemon-card";
import { cn } from "@/shared/utils/cn";
import { PokemonTip } from "@/modules/reference/features/pokemon/components/pokemon-tip";
import type { PokemonCardTip } from "@/modules/reference/features/pokemon/data/pokemon-tip-facts";

type PokemonCardLinkType = { name: string; slug: string };

type PokemonCardLinkProps = {
  /*
   * What the link adds after the card's own words, read but not seen, such
   * as "in Sword and Shield": its name always starts with what it shows.
   */
  detail?: string;
  href: string;
  imageUrl: string | null;
  name: string;
  number: string;
  /* `md` in a list; `sm` where three share a narrow column. */
  size?: PokemonCardSize;
  /* A line under the name, such as "Not on a team yet". */
  subtitle?: string;
  /*
   * Its Pokémon tip, where the card's words leave something out (its other
   * number): the card's picture and types fill in the rest.
   */
  tip?: PokemonCardTip | null;
  types: (PokemonCardLinkType | null)[];
};

/*
 * A Pokémon you don't own in a list, such as the Codex's: the one Pokémon
 * card, plain, opening the Pokémon's entry. The card's text names the link, so the
 * art is decorative. Cards off screen skip rendering until reached.
 */
export const PokemonCardLink = memo(
  ({
    detail,
    href,
    imageUrl,
    name,
    number,
    size = "md",
    subtitle,
    tip,
    types,
  }: PokemonCardLinkProps) => {
    return (
      <PokemonTip
        pokemon={
          tip
            ? {
                ...tip,
                imageUrl,
                typeSlugs: types.map((type) => type?.slug),
              }
            : null
        }
        trigger={
          <Link href={href} className="block h-full min-w-0 rounded-lg">
            <PokemonCard
              className={cn(
                "[content-visibility:auto]",
                size === "sm"
                  ? "[contain-intrinsic-size:auto_112px_auto_140px]"
                  : "[contain-intrinsic-size:auto_128px_auto_172px]",
              )}
              imageAlt=""
              imageUrl={imageUrl}
              name={name}
              number={number}
              size={size}
              subtitle={subtitle}
              types={types.filter((type) => type !== null)}
            />
            {detail ? <span className="sr-only">, {detail}</span> : null}
          </Link>
        }
      />
    );
  },
);

PokemonCardLink.displayName = "PokemonCardLink";

/*
 * Three cards across on phones; on wider screens as many 128px columns as
 * fit. Cards fade in as they scroll into view (`ScrollReveal`).
 */
export const PokemonCardGrid = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => {
  return (
    <ScrollReveal
      className={cn(
        "grid min-w-0 grid-cols-3 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(128px,1fr))] sm:gap-3",
        className,
      )}
    >
      {children}
    </ScrollReveal>
  );
};
