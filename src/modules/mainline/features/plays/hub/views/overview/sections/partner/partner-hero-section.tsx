"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import {
  formatChapterProgress,
  formatJourneyPosition,
  type ChapterProgress,
} from "@/modules/mainline/features/plays/shared/data/play-milestones";
import { PlayRecordButton } from "@/modules/mainline/features/plays/hub/client/play-recording";
import {
  getOverviewMilestoneWhere,
  type OverviewMilestone,
} from "@/modules/mainline/features/plays/hub/views/overview/data/overview-milestones-mapper";
import type {
  OverviewPartnerChoice,
  OverviewPartnerOption,
} from "@/modules/mainline/features/plays/hub/views/overview/data/partner-choice-mapper";
import {
  choosePlayPartnerAction,
  undoPlayPartnerAction,
} from "@/modules/mainline/features/plays/shared/client/play-partner-action";
import {
  ObjectiveCard,
  ObjectiveEyebrow,
  objectiveTitleClassNames,
} from "@/modules/mainline/features/plays/shared/components/objective-card";
import { PokemonCard } from "@/modules/reference/features/pokemon/components/pokemon-card";
import { PokemonCollectorCard } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { appIcons } from "@/shared/components/app-icon";
import { Button } from "@/shared/components/ui/button";
import { Spinner } from "@/shared/components/ui/spinner";
import { cn } from "@/shared/utils/cn";
import { FactRow } from "@/shared/components/fact-row";

const titleId = "partner-hero-title";

const getOptionTypes = (option: OverviewPartnerOption) =>
  [option.primaryType, option.secondaryType].filter((type) => type !== null);

const getOptionTypeSlug = (option: OverviewPartnerOption) =>
  option.primaryType && isPokemonTypeSlug(option.primaryType.slug)
    ? option.primaryType.slug
    : null;

/*
 * A brand-new Play's hero (v3 `.fresh-hero`): which partner you chose. The
 * options are plain cards; tapping one picks it (its type and a ring), and
 * "Choose {name}" in the footer records it, as on Home and Start a Play.
 * The recorded partner becomes your card and pops once, the others step
 * back, and the toast offers Undo.
 * Once chosen, the next milestone waits under the rule with Record.
 */
export const PartnerHeroSection = ({
  nextChapter,
  nextMilestone,
  partner,
  playId,
}: {
  /* The next milestone's chapter and how far through it, as Story heads it. */
  nextChapter: ChapterProgress | null;
  nextMilestone: OverviewMilestone | null;
  partner: OverviewPartnerChoice;
  playId: string;
}) => {
  const [isPending, startTransition] = useTransition();
  const [pickedOptionId, setPickedOptionId] = useState<number | null>(null);
  const [poppingOptionId, setPoppingOptionId] = useState<number | null>(null);
  const chosen = partner.isRecorded
    ? (partner.options.find(
        (option) => option.decisionOptionId === partner.chosenOptionId,
      ) ?? null)
    : null;
  const picked =
    partner.options.find(
      (option) => option.decisionOptionId === pickedOptionId,
    ) ?? null;
  const position = formatJourneyPosition(partner.position);

  const undo = (addedPlayPokemonId: string | null) => {
    void undoPlayPartnerAction({ addedPlayPokemonId, playId }).then(
      (result) => {
        if (result.status === "error") {
          toast.error(result.message);
          return;
        }

        toast.success(result.message);
      },
    );
  };

  const record = (option: OverviewPartnerOption) => {
    startTransition(async () => {
      const result = await choosePlayPartnerAction({
        decisionOptionId: option.decisionOptionId,
        playId,
      });

      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      setPickedOptionId(null);
      setPoppingOptionId(option.decisionOptionId);
      toast.success(`${result.partnerName} is your partner`, {
        action: {
          label: "Undo",
          onClick: () => undo(result.addedPlayPokemonId),
        },
      });
    });
  };

  return (
    <ObjectiveCard
      titleId={titleId}
      footer={
        chosen ? (
          nextMilestone?.milestone_id != null ? (
            <>
              <span className="grid min-w-0 gap-0.5">
                <FactRow
                  className="text-ink-3 copy-label"
                  facts={[
                    "Next",
                    nextChapter ? formatChapterProgress(nextChapter) : null,
                  ]}
                />
                <b className="text-ink truncate font-extrabold">
                  {nextMilestone.milestone_name}
                </b>
                {getOverviewMilestoneWhere(nextMilestone) ? (
                  <span className="truncate">
                    {getOverviewMilestoneWhere(nextMilestone)}
                  </span>
                ) : null}
              </span>
              <PlayRecordButton
                className="ml-auto shrink-0"
                label="Record"
                milestoneId={nextMilestone.milestone_id}
                milestoneName={nextMilestone.milestone_name ?? "Milestone"}
              />
            </>
          ) : (
            <span>Every milestone recorded.</span>
          )
        ) : (
          <>
            <span>
              <b className="text-ink font-extrabold">Not sure yet?</b> You can
              record your partner later, from Story.
            </span>
            {picked ? (
              <Button
                type="button"
                className="ml-auto shrink-0"
                disabled={isPending}
                aria-busy={isPending}
                onClick={() => record(picked)}
              >
                {isPending ? <Spinner /> : null}
                Choose {picked.name}
              </Button>
            ) : null}
          </>
        )
      }
    >
      <ObjectiveEyebrow
        icon={chosen ? appIcons.status.active : appIcons.milestones.story}
      >
        <FactRow facts={[position, chosen ? "Recorded" : "Decision"]} />
      </ObjectiveEyebrow>
      <h2 id={titleId} className={objectiveTitleClassNames.lg}>
        {chosen
          ? `${chosen.name} is your partner`
          : "Which Pokémon did you choose?"}
      </h2>
      <p className="text-ink-2 font-semibold">
        {chosen
          ? "Your journey starts here."
          : "Every journey starts with a partner. Tap the one you picked, then choose it."}
      </p>

      <ul
        aria-label="Partner choices"
        className="mt-5 grid grid-cols-3 gap-2 sm:gap-4"
      >
        {partner.options.map((option) => {
          const isChosen = chosen?.decisionOptionId === option.decisionOptionId;
          const isPicked = pickedOptionId === option.decisionOptionId;

          return (
            <li key={option.decisionOptionId} className="min-w-0">
              {isChosen ? (
                <PokemonCollectorCard
                  size="sm"
                  className={cn(
                    poppingOptionId === option.decisionOptionId &&
                      "animate-pop",
                  )}
                  imageUrl={option.imageUrl}
                  name={option.name}
                  count="Your partner"
                  types={getOptionTypes(option)}
                />
              ) : chosen ? (
                <PokemonCard
                  size="fluid"
                  /* The ones not picked step back: their art fades, their names stay readable. */
                  className="step-back hover:translate-y-0"
                  imageAlt=""
                  imageUrl={option.imageUrl}
                  name={option.name}
                  number=""
                  types={getOptionTypes(option)}
                />
              ) : (
                <button
                  type="button"
                  disabled={isPending}
                  aria-pressed={isPicked}
                  aria-label={`${option.name} is my partner`}
                  onClick={() =>
                    setPickedOptionId(isPicked ? null : option.decisionOptionId)
                  }
                  style={getPokemonTypeCssVariables(getOptionTypeSlug(option))}
                  className="focus-ring relative block w-full rounded-lg outline-offset-2 disabled:cursor-wait"
                >
                  <PokemonCard
                    size="fluid"
                    imageAlt=""
                    imageUrl={option.imageUrl}
                    name={option.name}
                    number=""
                    types={getOptionTypes(option)}
                    picked={isPicked}
                  />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </ObjectiveCard>
  );
};
