"use client";

import { useState } from "react";

import { getEncounterWayIcon } from "@/modules/reference/features/games/utils/encounter-way-icons";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { StepNumber } from "@/shared/components/step-number";
import { TextLink } from "@/shared/components/text-link";
import { cn } from "@/shared/utils/cn";

import type {
  TeamPlanStep,
  TeamPlanStepPokemon,
  TeamPlanStepSpot,
} from "../../team-plan-steps";

/* A catch step shows this many places for a stage, then opens the rest. */
const shownPlaces = 3;

const stateWords: Record<TeamPlanStep["state"], string> = {
  differs: "done differently from the Plan",
  done: "done",
  todo: "to do",
};

/* A step's Pokémon, small and with its tip, as every small Pokémon. */
const SmallPokemon = ({ pokemon }: { pokemon: TeamPlanStepPokemon }) => (
  <PokemonAvatar
    className="size-8 shrink-0"
    imageUrl={pokemon.imageUrl}
    name={pokemon.name}
    typeSlugs={pokemon.typeSlugs}
  />
);

/*
 * The stages to catch, earliest first, each a tile: its picture beside its
 * name and places, then the evolutions it still needs ("Then Level 7,
 * Metapod, Level 10, Butterfree"), none for the target itself. Every way to
 * get there is spelled out on its own.
 */
const CatchOptions = ({
  options,
}: {
  options: TeamPlanStep["catchOptions"];
}) => (
  <ul aria-label="Ways to catch it" className="flex flex-col gap-2">
    {options.map(({ chain, places, pokemon }) => (
      <li key={pokemon.name} className="tile flex items-start gap-3">
        <SmallPokemon pokemon={pokemon} />
        <div className="flex min-w-0 flex-col gap-2 pt-1">
          <div className="flex flex-col gap-1">
            <p className="copy-strong text-ink">{pokemon.name}</p>
            <Places spots={places} />
          </div>
          {chain.length ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="copy-note text-ink-2">Then</span>
              <EvolutionChain chain={chain} lead />
            </div>
          ) : null}
        </div>
      </li>
    ))}
  </ul>
);

/*
 * An evolution's chain on one line: each stage's picture, and before each
 * later one what it takes ("Level 7"), wrapping on a narrow screen. `lead`
 * when the stage it starts at is drawn elsewhere (a catch option's own
 * picture): then every stage listed comes after what it takes.
 */
const EvolutionChain = ({
  chain,
  lead = false,
}: {
  chain: TeamPlanStep["chain"];
  lead?: boolean;
}) => (
  <ol
    aria-label="Evolutions"
    className="flex flex-wrap items-center gap-x-2 gap-y-1"
  >
    {chain.map(({ condition, pokemon }, index) => (
      <li key={`${pokemon.name}-${index}`} className="flex items-center gap-2">
        {lead || index > 0 ? (
          <>
            {condition ? (
              <span className="copy-note text-ink-2">{condition}</span>
            ) : null}
            <AppIcon
              icon={appIcons.actions.continue}
              size="sm"
              aria-hidden
              className="text-ink-3"
            />
          </>
        ) : null}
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
const Places = ({ spots }: { spots: TeamPlanStepSpot[] }) => {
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

/*
 * The road to a Plan's target as numbered steps on one line: catch one
 * (each stage this game has, with where and the evolutions it needs), or
 * once caught, evolve yours (the chain left), then each thing the Plan
 * sets. Every step is one you take, whichever stage you catch. A step that is done wears a tick, one
 * done otherwise than the Plan asks keeps its number on the amber, the next
 * one to do is in the blue and the rest stay pale. The line between two
 * steps is blue once the first is done, so the road shows how far you are.
 */
export const TeamPlanStepsList = ({ steps }: { steps: TeamPlanStep[] }) => {
  if (!steps.length) return null;

  const next = steps.findIndex((step) => step.state === "todo");

  return (
    <ol aria-label="Steps to the Plan" className="flex flex-col">
      {steps.map((step, index) => {
        const last = index === steps.length - 1;

        return (
          <li key={step.key} className="flex gap-3">
            <span className="flex flex-col items-center gap-1">
              <StepNumber
                number={index + 1}
                quiet={index !== next}
                mark={
                  step.state === "done"
                    ? "done"
                    : step.state === "differs"
                      ? "warn"
                      : undefined
                }
              />
              {last ? null : (
                <span
                  aria-hidden
                  data-slot="step-line"
                  className={cn(
                    "mb-1 w-0.5 flex-1 rounded-full",
                    step.state === "todo" ? "bg-line" : "bg-calm",
                  )}
                />
              )}
            </span>
            <div
              className={cn(
                "flex min-w-0 flex-1 flex-col gap-2 pt-0.5",
                !last && "pb-4",
              )}
            >
              <div className="flex flex-col gap-1">
                <p className="copy-strong text-ink">
                  {step.title}
                  <span className="sr-only">{`, ${stateWords[step.state]}`}</span>
                </p>
                {step.note ? (
                  <p
                    className={cn(
                      "copy-note",
                      step.state === "differs" ? "text-warn-ink" : "text-ink-2",
                    )}
                  >
                    {step.note}
                  </p>
                ) : null}
              </div>
              {step.catchOptions.length ? (
                <CatchOptions options={step.catchOptions} />
              ) : null}
              {step.chain.length ? <EvolutionChain chain={step.chain} /> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
};
