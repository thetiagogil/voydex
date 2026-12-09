import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { SheetSection } from "@/shared/components/sheet-section";
import { cn } from "@/shared/utils/cn";

import type {
  TeamPlanCheck,
  TeamPlanEvolution,
  TeamPlanFind,
  TeamPlanSheet,
  TeamPlanSheetPokemon,
} from "../../team-plan-sheet";

/* A Pokémon's places show this many, then "and 4 more". */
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

/* "Viridian Forest, Route 25 and 4 more": the first few, then a count. */
const placesLine = (places: readonly string[]) => {
  const shown = places.slice(0, shownPlaces).join(", ");
  const rest = places.length - shownPlaces;

  return rest > 0 ? `${shown} and ${rest} more` : shown;
};

/* One Pokémon to catch: its picture, its name, then where, in plain words. */
const Find = ({ find }: { find: TeamPlanFind }) => (
  <li className="flex items-center gap-3">
    <SmallPokemon pokemon={find.pokemon} />
    <p className="copy-body text-ink-2 min-w-0">
      <span className="copy-strong text-ink">{find.pokemon.name}</span>
      {`: ${placesLine(find.places)}`}
    </p>
  </li>
);

/*
 * The evolution line once, left to right: each stage's picture, with what
 * it takes on the arrow before it ("Lv. 7"). It wraps on a narrow screen.
 */
const EvolutionLine = ({ evolution }: { evolution: TeamPlanEvolution }) => (
  <ol aria-label="Evolution" className="flex flex-wrap items-center gap-2">
    <li className="flex items-center">
      <SmallPokemon pokemon={evolution.start} />
      <span className="sr-only">{evolution.start.name}</span>
    </li>
    {evolution.links.map(({ condition, pokemon }, index) => (
      <li key={`${pokemon.name}-${index}`} className="flex items-center gap-2">
        <AppIcon
          icon={appIcons.actions.continue}
          size="sm"
          aria-hidden
          className="text-ink-3"
        />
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
 * The sheet under the two Pokémon, plain parts, each only when it has
 * something to say. Where to find it: one line per Pokémon this game has,
 * its places in words. Evolution: the line once, from the earliest stage
 * you can catch, or from yours. What the Plan sets: a plain checklist, a
 * tick for what matches, a ring for what is still to do, amber with yours
 * beside it when it differs.
 */
export const TeamPlanSheetBody = ({ sheet }: { sheet: TeamPlanSheet }) => {
  const { checks, evolution, finds, findsNote } = sheet;

  if (!finds.length && !findsNote && !evolution && !checks.length) {
    return null;
  }

  return (
    <div className="flex flex-col gap-6">
      {finds.length || findsNote ? (
        <SheetSection heading="label" title="Where to find it">
          {findsNote ? (
            <p className="copy-note text-ink-2">{findsNote}</p>
          ) : null}
          {finds.length ? (
            <ul className="flex flex-col gap-2">
              {finds.map((find) => (
                <Find key={find.pokemon.name} find={find} />
              ))}
            </ul>
          ) : null}
        </SheetSection>
      ) : null}
      {evolution ? (
        <SheetSection heading="label" title="Evolution">
          <EvolutionLine evolution={evolution} />
        </SheetSection>
      ) : null}
      {checks.length ? (
        <SheetSection heading="label" title="What the Plan sets">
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
