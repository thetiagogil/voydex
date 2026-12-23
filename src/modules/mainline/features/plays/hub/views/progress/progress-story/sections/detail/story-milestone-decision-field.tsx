import { useState } from "react";

import { RadioCard } from "@/shared/components/choices/radio-card";
import { FieldLegend, FieldSet } from "@/shared/components/ui/field";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { RadioGroup } from "@/shared/components/ui/radio-group";
import { cn } from "@/shared/utils/cn";

import type { StoryMilestone } from "../../types";
import { getStoryDecisionOptionSpanClassName } from "../../utils/story-decision-layout";
import { StoryPokemonEvidence } from "./story-pokemon-evidence";

/*
 * The decision as a card for each choice. Pokémon stand with their art above
 * the name, side by side even on phones.
 */
const StoryMilestoneDecisionRadioGroup = ({
  initialValue,
  milestone,
}: {
  initialValue: string;
  milestone: StoryMilestone;
}) => {
  const [decisionValue, setDecisionValue] = useState(initialValue);
  /* A choice between Pokémon (first partners, fossils) reads as cards, art above the name. */
  const isPokemonDecision = milestone.decisionOptions.every((option) =>
    Boolean(option.speciesName),
  );

  return (
    <FieldSet>
      <FieldLegend variant="label">Decision</FieldLegend>
      <RadioGroup
        aria-label={`Decision for ${milestone.name}`}
        className={
          isPokemonDecision
            ? milestone.decisionOptions.length % 3 === 0
              ? "grid-cols-3"
              : "grid-cols-2"
            : "grid-cols-1 sm:grid-cols-6"
        }
        name="decisionOptionId"
        onValueChange={setDecisionValue}
        value={decisionValue}
      >
        {milestone.decisionOptions.map((option, optionIndex) =>
          isPokemonDecision && option.speciesName ? (
            <RadioCard
              key={option.id}
              value={String(option.id)}
              className="h-full"
              picture={
                <PokemonAvatar
                  className="mt-3 size-14 sm:mt-2 sm:size-18"
                  decorative
                  imageUrl={option.imageUrl}
                  name={option.speciesName}
                  typeSlugs={option.typeSlugs}
                />
              }
              title={option.speciesName}
            />
          ) : (
            <RadioCard
              key={option.id}
              value={String(option.id)}
              size="lg"
              className={cn(
                "h-full",
                getStoryDecisionOptionSpanClassName(
                  milestone.decisionOptions.length,
                  optionIndex,
                ),
              )}
              title={
                option.speciesName ? (
                  <StoryPokemonEvidence
                    imageUrl={option.imageUrl}
                    name={option.speciesName}
                    typeSlugs={option.typeSlugs}
                  />
                ) : (
                  option.label
                )
              }
            />
          ),
        )}

        <RadioCard
          value=""
          className="col-span-full"
          title="Not recorded"
          description="Keep the milestone without choosing an option."
        />
      </RadioGroup>
    </FieldSet>
  );
};

export const StoryMilestoneDecisionField = ({
  milestone,
}: {
  milestone: StoryMilestone;
}) => {
  const selectedDecisionValue = milestone.selectedDecisionId
    ? String(milestone.selectedDecisionId)
    : "";

  return (
    <StoryMilestoneDecisionRadioGroup
      key={`${milestone.id}:${selectedDecisionValue}`}
      initialValue={selectedDecisionValue}
      milestone={milestone}
    />
  );
};
