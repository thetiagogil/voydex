"use client";

import { useState } from "react";

import { getEncounterWayIcon } from "@/modules/reference/features/games/utils/encounter-way-icons";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { SheetSection } from "@/shared/components/sheet-section";
import { TextLink } from "@/shared/components/text-link";
import { Badge } from "@/shared/components/ui/badge";
import { cn } from "@/shared/utils/cn";

import type {
  TeamPlanCatchGroup,
  TeamPlanCheck,
  TeamPlanSheet,
  TeamPlanSheetPokemon,
  TeamPlanWay,
} from "../../team-plan-sheet";

/* A way of catching shows this many places, then opens the rest. */
const shownPlaces = 4;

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
 * One way of catching it: its icon, the way and the levels ("Tall grass,
 * Lv. 2 to 5"), then its places as labels that wrap. Past four, the rest
 * open on a tap.
 */
const CatchGroup = ({ group }: { group: TeamPlanCatchGroup }) => {
  const [open, setOpen] = useState(false);
  const shown = open ? group.places : group.places.slice(0, shownPlaces);
  const rest = group.places.length - shown.length;
  const title = [group.way, group.levels].filter(Boolean).join(", ");

  return (
    <div className="flex flex-col gap-1.5">
      <p className="copy-note text-ink-2 flex items-center gap-1.5">
        <AppIcon
          icon={getEncounterWayIcon(group.waySlug)}
          size="sm"
          aria-hidden
          className="text-ink-3 shrink-0"
        />
        {title}
      </p>
      <ul aria-label={title} className="flex flex-wrap items-center gap-1.5">
        {shown.map((place) => (
          <li key={place}>
            <Badge size="md">{place}</Badge>
          </li>
        ))}
        {rest > 0 ? (
          <li>
            <TextLink tone="quiet" onClick={() => setOpen(true)}>
              {`${rest} more`}
            </TextLink>
          </li>
        ) : null}
      </ul>
    </div>
  );
};

/*
 * One way to the target, top to bottom: the Pokémon to catch with how and
 * where, then an arrow down to each stage after it with what it takes on
 * the arrow ("Level 7"). Yours, already caught, starts at the arrow: the
 * sheet's head shows it. Each way is whole on its own, so none is skipped.
 */
const Way = ({ way }: { way: TeamPlanWay }) => (
  <li className="tile">
    <ol aria-label={`From ${way.pokemon.name}`} className="flex flex-col gap-1">
      {way.yours ? null : (
        <li className="flex items-start gap-3">
          <SmallPokemon pokemon={way.pokemon} />
          <div className="flex min-w-0 flex-col gap-2 pt-1">
            <p className="copy-strong text-ink">{`Catch ${way.pokemon.name}`}</p>
            {way.catchBy.map((group) => (
              <CatchGroup key={group.way} group={group} />
            ))}
          </div>
        </li>
      )}
      {way.chain.map(({ condition, pokemon }, index) => (
        <li key={`${pokemon.name}-${index}`} className="flex flex-col gap-1">
          <p className="flex items-center gap-3">
            <span className="flex w-8 shrink-0 justify-center">
              <AppIcon
                icon={appIcons.product.evolvesInto}
                size="sm"
                aria-hidden
                className="text-ink-3"
              />
            </span>
            <span className="copy-note text-ink-2">
              {condition ?? "Evolves"}
            </span>
          </p>
          <p className="flex items-center gap-3">
            <SmallPokemon pokemon={pokemon} />
            <span className="copy-strong text-ink">
              <span className="sr-only">Evolve into </span>
              {pokemon.name}
            </span>
          </p>
        </li>
      ))}
    </ol>
  </li>
);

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
 * there are (what to catch, how and where, then an arrow down to each
 * stage after it with what it takes). What the Plan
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
              {ways.map((way) => (
                <Way key={way.pokemon.name} way={way} />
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
