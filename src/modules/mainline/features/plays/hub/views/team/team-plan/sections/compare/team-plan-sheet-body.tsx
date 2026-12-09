"use client";

import { useState, type ReactNode } from "react";

import { getEncounterWayIcon } from "@/modules/reference/features/games/utils/encounter-way-icons";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { SheetSection } from "@/shared/components/sheet-section";
import { TextLink } from "@/shared/components/text-link";
import { cn } from "@/shared/utils/cn";

import type {
  TeamPlanCheck,
  TeamPlanSheet,
  TeamPlanSheetPokemon,
  TeamPlanSpot,
  TeamPlanWay,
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
 * One row of a way, as a step you take: the Pokémon small, then what to do
 * ("Catch Caterpie", "Evolve into Metapod"), then what it takes or where.
 */
const WayRow = ({
  children,
  pokemon,
  title,
}: {
  children?: ReactNode;
  pokemon: TeamPlanSheetPokemon;
  title: string;
}) => (
  <li className="flex items-start gap-3">
    <SmallPokemon pokemon={pokemon} />
    <div className="flex min-w-0 flex-col gap-1 pt-1">
      <p className="copy-strong text-ink">{title}</p>
      {children}
    </div>
  </li>
);

/*
 * One way to the target, written as the steps you take, top to bottom: catch
 * it (where this game has it), or yours already caught, then each evolution
 * with what it takes. Each way is whole on its own, so none is skipped.
 */
const Way = ({ way }: { way: TeamPlanWay }) => (
  <li className="tile">
    <ol aria-label={`From ${way.pokemon.name}`} className="flex flex-col gap-3">
      <WayRow
        pokemon={way.pokemon}
        title={
          way.yours ? `Your ${way.pokemon.name}` : `Catch ${way.pokemon.name}`
        }
      >
        {way.places.length ? <Places spots={way.places} /> : null}
      </WayRow>
      {way.chain.map(({ condition, pokemon }, index) => (
        <WayRow
          key={`${pokemon.name}-${index}`}
          pokemon={pokemon}
          title={`Evolve into ${pokemon.name}`}
        >
          {condition ? (
            <p className="copy-note text-ink-2">{condition}</p>
          ) : null}
        </WayRow>
      ))}
    </ol>
  </li>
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
 * there are, each the steps you take (catch it and where, then each
 * evolution and what it takes). What the Plan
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
