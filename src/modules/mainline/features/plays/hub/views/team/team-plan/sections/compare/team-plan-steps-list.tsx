import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import { StepNumber } from "@/shared/components/step-number";
import { cn } from "@/shared/utils/cn";

import type { TeamPlanStep, TeamPlanStepSpot } from "../../team-plan-steps";

/* A catch step shows this many places for a stage, then a count of the rest. */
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

/* One place: its name, then how and at what level ("Gift, Lv. 5"). */
const Places = ({ spots }: { spots: TeamPlanStepSpot[] }) => {
  const rest = spots.length - shownPlaces;

  return (
    <ul className="copy-note text-ink-2 flex flex-col gap-0.5">
      {spots.slice(0, shownPlaces).map((spot) => (
        <li key={spot.place}>
          <span className="text-ink">{spot.place}</span>
          {`, ${[spot.ways, spot.levels].filter(Boolean).join(", ")}`}
        </li>
      ))}
      {rest > 0 ? (
        <li>{rest === 1 ? "And 1 more place" : `And ${rest} more places`}</li>
      ) : null}
    </ul>
  );
};

/*
 * The road to a Plan's target as numbered steps: catch it (where this game
 * has it), evolve it (at what level or with what), then each thing the Plan
 * sets. A step that is done wears a tick, one done otherwise than the Plan
 * asks keeps its number on the amber, and the rest stay pale. A catch or
 * an evolution shows its Pokémon small at the end, as every small Pokémon,
 * with its tip.
 */
export const TeamPlanStepsList = ({ steps }: { steps: TeamPlanStep[] }) => {
  if (!steps.length) return null;

  return (
    <ol aria-label="Steps to the Plan" className="flex flex-col gap-4">
      {steps.map((step, index) => {
        /* One stage to catch: its picture at the end, as an evolution's. */
        const [onlyStage] = step.places.length === 1 ? step.places : [];
        const form = onlyStage?.form ?? step.form;

        return (
          <li key={step.key} className="flex items-start gap-3">
            <StepNumber
              number={index + 1}
              quiet
              mark={
                step.state === "done"
                  ? "done"
                  : step.state === "differs"
                    ? "warn"
                    : undefined
              }
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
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
                      <div className="flex min-w-0 flex-col gap-0.5">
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
