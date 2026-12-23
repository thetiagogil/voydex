import type { ReactNode } from "react";

import {
  CollectorCardGlint,
  CollectorCardRoot,
} from "@/modules/reference/features/pokemon/components/collector-card-face";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { ShinyMark } from "@/shared/components/labels/corner-bubble";
import { FallbackImage } from "@/shared/components/labels/fallback-image";
import { cn } from "@/shared/utils/cn";

/*
 * A Pokémon of yours laid on its side, with all it has written out, as the
 * games show a team before a battle: who it is and its facts, then its
 * moves beside them. In the collector card's own frame and colour, so it
 * reads as the same card. The whole card opens it (`openLabel` names that
 * button) and what sits on it (a fact, a move, a mark) keeps its own tip
 * above. A game with no facts to show gets a larger picture instead of a gap.
 * Where the card is under 480px wide the moves stand under the facts.
 */
export const PokemonWideCard = ({
  ball,
  facts,
  imageUrl,
  item,
  line,
  marks,
  moves,
  name,
  onOpen,
  openLabel,
  selected = false,
  shiny = false,
  target = false,
  types,
}: {
  /* The ball it was caught in, before its name. */
  ball?: ReactNode;
  /* What it is set up with, under its name. */
  facts?: ReactNode;
  imageUrl: string | null;
  /* The item it holds, on its picture's corner. */
  item?: ReactNode;
  /* The quiet line under its name: its level, its gender, its form. */
  line: ReactNode;
  /* Small marks at the end of its types: a warning. */
  marks?: ReactNode;
  moves: ReactNode;
  name: string;
  onOpen: () => void;
  openLabel: string;
  /* Its sheet is open. */
  selected?: boolean;
  shiny?: boolean;
  /* Where a dragged Pokémon would land. */
  target?: boolean;
  types: { name: string; slug: string }[];
}) => {
  const primaryType = types.find((type) => isPokemonTypeSlug(type.slug))?.slug;

  return (
    <CollectorCardRoot
      data-pokemon-wide-card
      frame={selected ? "picked" : "frame"}
      style={getPokemonTypeCssVariables(
        primaryType && isPokemonTypeSlug(primaryType) ? primaryType : null,
      )}
      target={target}
    >
      <CollectorCardGlint />
      <button
        type="button"
        data-slot="card-open"
        aria-label={openLabel}
        onClick={onOpen}
        className="focus-ring-inset absolute inset-0 z-10 rounded-[inherit]"
      />
      <div className="card-panel grid min-w-0 flex-1 content-start gap-x-4 gap-y-3 rounded-[1.125rem] p-3 @min-[30rem]/collector:grid-cols-2">
        <div className={cn("min-w-0", !facts && "self-center")}>
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative shrink-0">
              <FallbackImage
                /* The card prints its name, level and types. */
                data-no-pokemon-tip="shown"
                src={imageUrl}
                name={name}
                /* With no facts under it the picture takes their room. */
                className={facts ? "size-16" : "size-24"}
              />
              {item ? (
                <span className="absolute -right-1.5 -bottom-1.5 z-20 flex">
                  {item}
                </span>
              ) : null}
            </div>
            <div className="grid min-w-0 flex-1 gap-1">
              <p className="flex min-w-0 items-center gap-1.5">
                {ball ? (
                  <span className="relative z-20 -ml-1 flex shrink-0">
                    {ball}
                  </span>
                ) : null}
                <span className="title-bar descender-room truncate">
                  {name}
                </span>
                {shiny ? <ShinyMark /> : null}
              </p>
              <div className="text-ink-tint copy-meta min-w-0">{line}</div>
              <div className="flex min-h-6 min-w-0 items-center gap-2">
                <PokemonTypeList
                  types={types}
                  badgeDisplay="icon"
                  badgeSize="md"
                  className="gap-1"
                />
                {marks ? (
                  <div className="relative z-20 ml-auto flex items-center gap-1.5">
                    {marks}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
          {facts}
        </div>
        <div className="min-w-0">{moves}</div>
      </div>
    </CollectorCardRoot>
  );
};
