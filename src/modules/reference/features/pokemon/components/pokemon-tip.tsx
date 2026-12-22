"use client";

import type { ReactElement } from "react";

import type { PokemonTipFacts } from "@/modules/reference/features/pokemon/data/pokemon-tip-facts";
import { PokemonPicture } from "@/modules/reference/features/pokemon/components/pokemon-picture";
import { PokemonTypeBadge } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { getPokemonTypeColour } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import {
  TipBody,
  TipCard,
  TipHead,
  TipMarks,
  TipRow,
  TipRows,
} from "@/shared/components/tips/tip-parts";
import { TipScope, useInsideTip } from "@/shared/components/tips/tip-scope";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";

/*
 * What a Pokémon says under the pointer, all on the frame in its first
 * type's colour: its picture on a white disc, then its name with its number
 * or level quiet beside it ("Flapple #841"), and every type it has under
 * them. Where it is drawn can add rows of its own under that (where a place
 * has it and at what levels).
 */
export const PokemonTipCard = ({
  pokemon: { detail, imageUrl, name, rows, typeSlugs },
}: {
  pokemon: PokemonTipFacts;
}) => {
  const types = typeSlugs.filter(
    (slug): slug is PokemonTypeSlug => !!slug && isPokemonTypeSlug(slug),
  );

  return (
    <TipCard tint={getPokemonTypeColour(types[0] ?? null)} width="fit">
      <div data-pokemon-tip="" className="contents">
        <TipHead
          leading={
            <PokemonPicture
              alt=""
              className="size-16 shrink-0"
              ground="white"
              imageUrl={imageUrl}
              name={name}
            />
          }
          marks={
            types.length ? (
              <TipMarks>
                {types.map((type) => (
                  <PokemonTypeBadge key={type} type={type} size="sm" />
                ))}
              </TipMarks>
            ) : null
          }
          name={
            detail ? (
              <>
                {name}{" "}
                <span className="text-ink-tint copy-number">{detail}</span>
              </>
            ) : (
              name
            )
          }
        />
      </div>
      {rows?.length ? (
        <TipBody>
          <TipRows>
            {rows.map((row) => (
              <TipRow
                key={row.name}
                chip={row.chip}
                name={row.name}
                tone="plain"
              />
            ))}
          </TipRows>
        </TipBody>
      ) : null}
    </TipCard>
  );
};

/*
 * The one rule for Pokémon: hovering one, anywhere, shows its tip. Wrap the
 * thing that stands for it (its picture, or a card whose words leave
 * something out, such as its form or its other number) and it opens
 * `PokemonTipCard`. Inside another tip, or inside the trigger of a Pokémon
 * tip already, it is only the trigger: a tip never opens over one that
 * already says who it is. Without a name there is nothing to say.
 */
export const PokemonTip = ({
  pokemon,
  trigger,
}: {
  pokemon: PokemonTipFacts | null | undefined;
  /* An element that takes the trigger's props: a link, a button, a span. */
  trigger: ReactElement;
}) => {
  const insideTip = useInsideTip();

  if (!pokemon?.name || insideTip) {
    return trigger;
  }

  return (
    <TipScope>
      <Tooltip>
        <TooltipTrigger render={trigger} />
        <TooltipContent variant="card">
          <PokemonTipCard pokemon={pokemon} />
        </TooltipContent>
      </Tooltip>
    </TipScope>
  );
};
