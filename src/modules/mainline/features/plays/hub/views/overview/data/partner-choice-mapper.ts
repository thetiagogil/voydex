import type { OverviewMilestone } from "@/modules/mainline/features/plays/hub/views/overview/data/overview-milestones-mapper";
import { pickNextMilestoneRow } from "@/modules/mainline/features/plays/shared/data/play-milestones";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import type { Json } from "@/shared/types/database.types";

export type OverviewPartnerType = { id: number; name: string; slug: string };

export type OverviewPartnerOption = {
  decisionOptionId: number;
  formId: number;
  imageUrl: string | null;
  name: string;
  primaryType: OverviewPartnerType | null;
  secondaryType: OverviewPartnerType | null;
  speciesId: number;
};

/*
 * The partner still to choose: the options to tap in the next objective's
 * card, and the milestone they record.
 */
export type OverviewPartnerChoice = {
  milestoneId: number;
  options: OverviewPartnerOption[];
};

export type OverviewPartnerFormRows = {
  attributes: {
    form_id: number;
    generation_start_id: number;
    primary_type_id: number;
    secondary_type_id: number | null;
  }[];
  forms: { id: number; name: string; slug: string | null }[];
  types: OverviewPartnerType[];
};

type DecisionPokemonOption = {
  decisionOptionId: number;
  formId: number;
  label: string;
  speciesId: number;
  speciesName: string | null;
};

const readDecisionPokemonOptions = (
  decisionOptions: Json | null,
): DecisionPokemonOption[] =>
  Array.isArray(decisionOptions)
    ? decisionOptions.flatMap((option): DecisionPokemonOption[] => {
        if (!option || typeof option !== "object" || Array.isArray(option)) {
          return [];
        }

        const {
          decision_option_id: decisionOptionId,
          label,
          pokemon_form_id: formId,
          pokemon_species_id: speciesId,
          pokemon_species_name: speciesName,
        } = option;

        return typeof decisionOptionId === "number" &&
          typeof formId === "number" &&
          typeof speciesId === "number"
          ? [
              {
                decisionOptionId,
                formId,
                label: typeof label === "string" ? label : "",
                speciesId,
                speciesName:
                  typeof speciesName === "string" ? speciesName : null,
              },
            ]
          : [];
      })
    : [];

/*
 * The partner milestone: the first milestone of the Play's own game, in
 * Story's order, when its decision is a choice of Pokémon. A game that hands
 * you your partner (Yellow, the Let's Go games) opens on another milestone
 * and has none: a later choice of Pokémon (a fossil) is never the partner.
 * `gameplay.find_mainline_partner_milestone` applies the same rule to writes.
 */
export const findOverviewPartnerMilestone = (
  orderedMilestones: OverviewMilestone[],
  baseVersionGroupId: number | null,
) => {
  const first =
    orderedMilestones.find(
      (milestone) => milestone.version_group_id === baseVersionGroupId,
    ) ?? null;

  return first && readDecisionPokemonOptions(first.decision_options).length > 0
    ? first
    : null;
};

/*
 * The partner milestone while the partner is still to choose: it is the
 * Play's next objective. Null once it is recorded, with a partner or
 * without (recording a later milestone records it too).
 */
export const findPendingPartnerMilestone = (
  orderedMilestones: OverviewMilestone[],
  baseVersionGroupId: number | null,
) => {
  const partnerMilestone = findOverviewPartnerMilestone(
    orderedMilestones,
    baseVersionGroupId,
  );

  return partnerMilestone &&
    !partnerMilestone.is_completed &&
    pickNextMilestoneRow(orderedMilestones)?.milestone_id ===
      partnerMilestone.milestone_id
    ? partnerMilestone
    : null;
};

export const getOverviewPartnerFormIds = (milestone: OverviewMilestone) =>
  readDecisionPokemonOptions(milestone.decision_options).map(
    (option) => option.formId,
  );

export const buildOverviewPartnerChoice = ({
  formRows,
  milestone,
}: {
  formRows: OverviewPartnerFormRows;
  milestone: OverviewMilestone;
}): OverviewPartnerChoice | null => {
  if (milestone.milestone_id === null) {
    return null;
  }

  const formById = new Map(formRows.forms.map((form) => [form.id, form]));
  const typeById = new Map(formRows.types.map((type) => [type.id, type]));
  /* Newest generation first, so each form keeps the first row it meets. */
  const attributeByFormId = new Map<
    number,
    OverviewPartnerFormRows["attributes"][number]
  >();

  for (const attribute of formRows.attributes.toSorted(
    (left, right) => right.generation_start_id - left.generation_start_id,
  )) {
    if (!attributeByFormId.has(attribute.form_id)) {
      attributeByFormId.set(attribute.form_id, attribute);
    }
  }

  return {
    milestoneId: milestone.milestone_id,
    options: readDecisionPokemonOptions(milestone.decision_options).map(
      (option) => {
        const form = formById.get(option.formId) ?? null;
        const attribute = attributeByFormId.get(option.formId);
        const name = option.speciesName ?? option.label;

        return {
          decisionOptionId: option.decisionOptionId,
          formId: option.formId,
          imageUrl: form
            ? getPokemonFormImageUrl({
                name: form.name,
                slug: form.slug,
              })
            : null,
          name,
          primaryType: attribute
            ? (typeById.get(attribute.primary_type_id) ?? null)
            : null,
          secondaryType:
            attribute?.secondary_type_id != null
              ? (typeById.get(attribute.secondary_type_id) ?? null)
              : null,
          speciesId: option.speciesId,
        };
      },
    ),
  };
};
