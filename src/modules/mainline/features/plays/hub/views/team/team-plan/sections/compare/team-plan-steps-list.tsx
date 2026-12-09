"use client";

import { useState } from "react";

import { getEncounterWayIcon } from "@/modules/reference/features/games/utils/encounter-way-icons";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import { AppIcon } from "@/shared/components/app-icon";
import { StepNumber } from "@/shared/components/step-number";
import { TextLink } from "@/shared/components/text-link";
import { cn } from "@/shared/utils/cn";

import type { TeamPlanStep, TeamPlanStepSpot } from "../../team-plan-steps";

/* A catch step shows this many places for a stage, then opens the rest. */
const shownPlaces = 3;

const stateWords: Record<TeamPlanStep["state"], string> = {
  differs: "done differently from the Plan",
  done: "done",
  todo: "to do",
};

const SmallPokemon = ({
  className,
  form,
}: {
  className: string;
  form: NonNullable<TeamPlanStep["form"]>;
}) => (
  <PokemonAvatar
    className={className}
    imageUrl={getPokemonFormImageUrl({ name: form.name, slug: form.slug })}
    name={form.name}
    typeSlugs={form.typeSlugs}
  />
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
 * The road to a Plan's target as numbered steps on one line: catch it
 * (where this game has it), evolve it (at what level or with what), then
 * each thing the Plan sets. A step that is done wears a tick, one done
 * otherwise than the Plan asks keeps its number on the amber, the next one
 * to do is in the blue and the rest stay pale. The line between two steps
 * is blue once the first is done, so the road shows how far you are. A
 * catch or an evolution shows its Pokémon small at the end, as every small
 * Pokémon, with its tip.
 */
export const TeamPlanStepsList = ({ steps }: { steps: TeamPlanStep[] }) => {
  if (!steps.length) return null;

  const next = steps.findIndex((step) => step.state === "todo");

  return (
    <ol aria-label="Steps to the Plan" className="flex flex-col">
      {steps.map((step, index) => {
        /* One stage to catch: its picture at the end, as an evolution's. */
        const [onlyStage] = step.places.length === 1 ? step.places : [];
        const form = onlyStage?.form ?? step.form;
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
                "flex min-w-0 flex-1 flex-col gap-1 pt-0.5",
                !last && "pb-4",
              )}
            >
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
              {onlyStage ? <Places spots={onlyStage.spots} /> : null}
              {step.places.length > 1
                ? step.places.map((stage) => (
                    <div key={stage.form.id} className="flex items-start gap-2">
                      <SmallPokemon className="size-6" form={stage.form} />
                      <div className="flex min-w-0 flex-col gap-1">
                        <p className="copy-label text-ink-2">
                          As {stage.form.name}
                        </p>
                        <Places spots={stage.spots} />
                      </div>
                    </div>
                  ))
                : null}
            </div>
            {form ? <SmallPokemon className="size-10" form={form} /> : null}
          </li>
        );
      })}
    </ol>
  );
};
