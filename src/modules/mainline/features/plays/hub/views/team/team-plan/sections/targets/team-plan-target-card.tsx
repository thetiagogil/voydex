import type { MainlinePlayTeamPlanMemberComparison } from "@/modules/mainline/features/plays/hub/types";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { PokemonCollectorCard } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { toFormNameTip } from "@/modules/reference/features/pokemon/data/pokemon-tip-facts";
import { cn } from "@/shared/utils/cn";

import { getTeamPlanPlannedImageUrl } from "../../components/team-plan-pokemon";
import { getTeamPlanVerdict } from "../../team-plan-display";
import { getTeamPlanStanding } from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-standing";
import {
  getTeamPlanPlannedFormLabel,
  getTeamPlanTradeNote,
  getTeamPlanStandingLine,
  hasTeamPlanBuildDifference,
} from "../../team-plan-model";

type TeamPlanTargetCardProps = {
  comparison: MainlinePlayTeamPlanMemberComparison;
  mechanics: GameMechanicsProfile;
  onSelect: (comparison: MainlinePlayTeamPlanMemberComparison) => void;
  /*
   * The other game that has this Pokémon to itself ("Shield"), when this
   * Play's game can't catch it; null otherwise.
   */
  otherVersionName: string | null;
};

type CardType = { name: string; slug: string };

const typesOf = (
  primary: CardType | null | undefined,
  secondary: CardType | null | undefined,
) => [primary, secondary].filter((type): type is CardType => Boolean(type));

/* The card's words for a screen reader, as sentences: none ends twice. */
const sentences = (parts: (string | null)[]) =>
  parts
    .filter((part): part is string => Boolean(part))
    .map((part) => part.replace(/\.$/, ""))
    .join(". ");

/*
 * One planned target: always the Pokémon the Plan asks for, so the cards
 * read as the Plan, with one plain line under it on where you stand.
 * Done, it is in its type's colour ("Done", or "Build differs" beside the
 * amber mark). Yours in part (an earlier stage, another form or branch, or
 * one evolved past it), it is the same card in white with "Yours:
 * Charmander". Retired or replaced, white too, saying which. Not caught
 * yet, its dashed silhouette with "Not caught". The card opens the compare
 * dialog, and its button reads the line with the rest.
 */
export const TeamPlanTargetCard = ({
  comparison,
  mechanics,
  onSelect,
  otherVersionName,
}: TeamPlanTargetCardProps) => {
  const standing = getTeamPlanStanding(comparison);
  const member = comparison.playMember;
  const formLabel = getTeamPlanPlannedFormLabel(comparison);
  const line = getTeamPlanStandingLine(comparison);
  const tradeNote =
    otherVersionName && !member ? getTeamPlanTradeNote(otherVersionName) : null;
  const warning = hasTeamPlanBuildDifference(comparison, mechanics)
    ? "Differs from the Plan"
    : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <PokemonCollectorCard
        size="lg"
        absent={
          standing === "done"
            ? undefined
            : standing === "missing"
              ? "missing"
              : standing === "yours"
                ? "pending"
                : "past"
        }
        imageUrl={getTeamPlanPlannedImageUrl(comparison)}
        /* The species' name; a form's own shows on hover, as in the Planner. */
        name={comparison.plannedName}
        tip={toFormNameTip(formLabel)}
        types={typesOf(
          comparison.plannedPrimaryType,
          comparison.plannedSecondaryType,
        )}
        detail={sentences([
          formLabel,
          `target ${comparison.slot}`,
          line,
          getTeamPlanVerdict(comparison),
          tradeNote,
        ])}
        onClick={() => onSelect(comparison)}
        warning={warning}
      />
      {/* Read in the card's own words, so not twice. */}
      <p
        aria-hidden
        className={cn(
          "copy-meta text-center",
          standing === "done" ? "text-ink" : "text-ink-2",
        )}
      >
        {line}
      </p>
    </div>
  );
};
