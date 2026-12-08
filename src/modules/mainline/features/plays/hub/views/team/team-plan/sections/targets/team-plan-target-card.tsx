import type { MainlinePlayTeamPlanMemberComparison } from "@/modules/mainline/features/plays/hub/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { PokemonCollectorCard } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { toFormNameTip } from "@/modules/reference/features/pokemon/data/pokemon-tip-facts";

import { getTeamPlanPlannedImageUrl } from "../../components/team-plan-pokemon";
import { getTeamPlanVerdict } from "../../team-plan-display";
import {
  getTeamPlanPlannedFormLabel,
  getTeamPlanTradeNote,
  hasTeamPlanBuildDifference,
  isTeamPlanTargetOnItsWay,
  isTeamPlanTargetOwned,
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
 * One planned target, as the card alone: nothing under it, on a computer as
 * on a phone. Not caught yet, it is the planned Pokémon's dashed
 * silhouette. Yours, it is in its type's colour: the planned Pokémon when
 * you have it, else the one you have (an earlier stage, another form or
 * branch) with the planned one small after an arrow. An amber mark says
 * its build differs from the Plan's. One found but since retired or
 * replaced is the planned card in white. The words open in the compare
 * dialog, and its button reads them.
 */
export const TeamPlanTargetCard = ({
  comparison,
  mechanics,
  onSelect,
  otherVersionName,
}: TeamPlanTargetCardProps) => {
  const owned = isTeamPlanTargetOwned(comparison);
  const member = comparison.playMember;
  const formLabel = getTeamPlanPlannedFormLabel(comparison);
  const plannedTypes = typesOf(
    comparison.plannedPrimaryType,
    comparison.plannedSecondaryType,
  );
  const tradeNote =
    otherVersionName && !member ? getTeamPlanTradeNote(otherVersionName) : null;
  const warning = hasTeamPlanBuildDifference(comparison, mechanics)
    ? "Differs from the Plan"
    : undefined;

  if (member && isTeamPlanTargetOnItsWay(comparison)) {
    return (
      <PokemonCollectorCard
        size="lg"
        imageUrl={getPlayTeamMemberImageUrl(member)}
        name={getPlayTeamMemberName(member)}
        types={typesOf(member.primaryType, member.secondaryType)}
        goal={{
          imageUrl: getTeamPlanPlannedImageUrl(comparison),
          name: comparison.plannedName,
          typeSlugs: plannedTypes.map((type) => type.slug),
        }}
        detail={sentences([
          `target ${comparison.slot}, ${[comparison.plannedName, formLabel].filter(Boolean).join(", ")}`,
          getTeamPlanVerdict(comparison),
        ])}
        onClick={() => onSelect(comparison)}
        warning={warning}
      />
    );
  }

  return (
    <PokemonCollectorCard
      size="lg"
      absent={owned ? undefined : member ? "past" : "missing"}
      imageUrl={getTeamPlanPlannedImageUrl(comparison)}
      /* The species' name; a form's own shows on hover, as in the Planner. */
      name={comparison.plannedName}
      tip={toFormNameTip(formLabel)}
      types={plannedTypes}
      detail={sentences([
        formLabel,
        `target ${comparison.slot}`,
        getTeamPlanVerdict(comparison),
        tradeNote,
      ])}
      onClick={() => onSelect(comparison)}
      warning={warning}
    />
  );
};
