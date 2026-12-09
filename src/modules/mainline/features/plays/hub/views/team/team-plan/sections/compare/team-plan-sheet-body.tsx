"use client";

import { useState } from "react";

import { getEncounterWayIcon } from "@/modules/reference/features/games/utils/encounter-way-icons";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { SheetSection } from "@/shared/components/sheet-section";
import { TextLink } from "@/shared/components/text-link";
import { cn } from "@/shared/utils/cn";

import type {
  TeamPlanChainLink,
  TeamPlanCheck,
  TeamPlanSheet,
  TeamPlanSheetPokemon,
  TeamPlanSpot,
} from "../../team-plan-sheet";

/* A way shows this many places, then opens the rest. */
const shownPlaces = 3;

/* A small Pokémon with its tip, as every small Pokémon. */
const SmallPokemon = ({ pokemon }: { pokemon: TeamPlanSheetPokemon }) => (
  <PokemonAvatar
    className="size-8 shrink-0"
    imageUrl={pokemon.imageUrl}
    name={pokemon.name}
    typeSlugs={pokemon.typeSlugs}
  />
);

/*
 * An evolution's chain on one line: each stage's picture, and before each
 * later one what it takes ("Level 7"), wrapping on a narrow screen. The
 * stage it starts at is the way's own picture, so every stage listed comes
 * after what it takes.
 */
const EvolutionChain = ({ chain }: { chain: TeamPlanChainLink[] }) => (
  <ol
    aria-label="Evolutions"
    className="flex flex-wrap items-center gap-x-2 gap-y-1"
  >
    {chain.map(({ condition, pokemon }, index) => (
      <li key={`${pokemon.name}-${index}`} className="flex items-center gap-2">
        {condition ? (
          <span className="copy-note text-ink-2">{condition}</span>
        ) : null}
        <AppIcon
          icon={appIcons.actions.continue}
          size="sm"
          aria-hidden
          className="text-ink-3"
        />
        <SmallPokemon pokemon={pokemon} />
        <span className="sr-only">{pokemon.name}</span>
      </li>
    ))}
  </ol>
);

/*
 * A stage's places, each led by its way's icon (the grass, a rod, a gift),
 * then its name, how and at what level ("Tall grass, Lv. 3"). Past three,
 * the rest open on a tap.
 */
const Places = ({ spots }: { spots: TeamPlanSpot[] }) => {
  const [open, setOpen] = useState(false);
  const shown = open ? spots : spots.slice(0, shownPlaces);
  const rest = spots.length - shown.length;

  return (
    <ul className="copy-note text-ink-2 flex flex-col gap-1">
      {shown.map((spot) => (
        <li key={spot.place} className="flex items-start gap-1.5">
          <AppIcon
            icon={getEncounterWayIcon(spot.waySlug)}
            size="sm"
            aria-hidden
            className="text-ink-3 mt-0.5 shrink-0"
          />
          <span className="min-w-0">
            <span className="text-ink">{spot.place}</span>
            {`, ${[spot.ways, spot.levels].filter(Boolean).join(", ")}`}
          </span>
        </li>
      ))}
      {rest > 0 ? (
        <li className="pl-5">
          <TextLink tone="quiet" onClick={() => setOpen(true)}>
            {rest === 1 ? "Show 1 more place" : `Show ${rest} more places`}
          </TextLink>
        </li>
      ) : null}
    </ul>
  );
};

const checkMarks: Record<
  TeamPlanCheck["state"],
  {
    className: string;
    icon: (typeof appIcons)["product"]["collected"];
    words: string;
  }
> = {
  differs: {
    className: "text-warn-ink",
    icon: appIcons.status.warning,
    words: "differs from the Plan",
  },
  done: {
    className: "text-calm",
    icon: appIcons.product.collected,
    words: "matches",
  },
  todo: {
    className: "text-ink-3",
    icon: appIcons.product.uncollected,
    words: "to do",
  },
};

/*
 * The sheet under the two Pokémon, in two parts, each only when it has
 * something to say. How to get it: one tile per way, the same however many
 * there are (its picture, name and places, then the evolutions it still
 * needs, "Then Level 7, Metapod, Level 10, Butterfree"). What the Plan
 * sets: a plain checklist, a tick for what matches, a ring for what is still
 * to do, amber with yours beside it when it differs.
 */
export const TeamPlanSheetBody = ({ sheet }: { sheet: TeamPlanSheet }) => {
  const { checks, ways, waysNote } = sheet;

  if (!ways.length && !waysNote && !checks.length) return null;

  return (
    <div className="flex flex-col gap-6">
      {ways.length || waysNote ? (
        <SheetSection title="How to get it">
          {waysNote ? <p className="copy-note text-ink-2">{waysNote}</p> : null}
          {ways.length ? (
            <ul className="flex flex-col gap-2">
              {ways.map(({ chain, places, pokemon }) => (
                <li key={pokemon.name} className="tile flex items-start gap-3">
                  <SmallPokemon pokemon={pokemon} />
                  <div className="flex min-w-0 flex-col gap-2 pt-1">
                    <div className="flex flex-col gap-1">
                      <p className="copy-strong text-ink">{pokemon.name}</p>
                      {places.length ? <Places spots={places} /> : null}
                    </div>
                    {chain.length ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="copy-note text-ink-2">Then</span>
                        <EvolutionChain chain={chain} />
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
        </SheetSection>
      ) : null}
      {checks.length ? (
        <SheetSection title="What the Plan sets">
          <ul className="flex flex-col gap-2">
            {checks.map((check) => {
              const mark = checkMarks[check.state];

              return (
                <li key={check.key} className="flex items-start gap-2">
                  <AppIcon
                    icon={mark.icon}
                    size="md"
                    aria-hidden
                    className={cn("mt-0.5 shrink-0", mark.className)}
                  />
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <p className="copy-body text-ink">
                      {check.title}
                      <span className="sr-only">{`, ${mark.words}`}</span>
                    </p>
                    {check.note ? (
                      <p
                        className={cn(
                          "copy-note",
                          check.state === "differs"
                            ? "text-warn-ink"
                            : "text-ink-2",
                        )}
                      >
                        {check.note}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </SheetSection>
      ) : null}
    </div>
  );
};
