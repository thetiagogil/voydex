import type { MainlinePlayTeamPlanMemberComparison } from "@/modules/mainline/features/plays/hub/types";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonCollectorCard } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { toFormNameTip } from "@/modules/reference/features/pokemon/data/pokemon-tip-facts";
import { cn } from "@/shared/utils/cn";

import { TeamPlanMark } from "../../components/team-plan-mark";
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
 * The plain line under a target's card, led by a mark: your Pokémon's own
 * small picture while you have one of its family ("Charmander" under
 * Charizard), else the Plan's tick ("Done"), amber ("Build differs") or
 * empty ring ("Not caught", "Retired"). Read after the card.
 */
const StandingLine = ({
  comparison,
}: {
  comparison: MainlinePlayTeamPlanMemberComparison;
}) => {
  const standing = getTeamPlanStanding(comparison);
  const member = comparison.playMember;

  return (
    <p className="copy-meta text-ink-2 flex min-w-0 items-center justify-center gap-1">
      {standing === "yours" && member ? (
        <>
          <PokemonAvatar
            className="size-5 shrink-0"
            imageUrl={getPlayTeamMemberImageUrl(member)}
            name={getPlayTeamMemberName(member)}
            typeSlugs={[
              member.primaryType?.slug,
              member.secondaryType?.slug,
            ].filter((slug) => slug != null)}
          />
          <span className="truncate">
            <span className="sr-only">Yours: </span>
            {getPlayTeamMemberName(member)}
          </span>
        </>
      ) : (
        <>
          <TeamPlanMark
            size="sm"
            state={
              standing === "done"
                ? comparison.status === "build-differs"
                  ? "differs"
                  : "done"
                : "todo"
            }
          />
          <span className={cn("truncate", standing === "done" && "text-ink")}>
            {getTeamPlanStandingLine(comparison)}
          </span>
        </>
      )}
    </p>
  );
};

/*
 * One planned target: always the Pokémon the Plan asks for, so the cards
 * read as the Plan, with one plain line under it on where you stand.
 * Done, it is in its type's colour ("Done", or "Build differs" beside the
 * amber mark). Yours in part (an earlier stage, another form or branch, or
 * one evolved past it), it is the same card in white with "Yours:
 * Charmander" with yours small. Retired or replaced, white too, saying which. Not caught
 * yet, its dashed silhouette with "Not caught". The card opens the compare
 * dialog, and its button reads how it stands in the dialog's words.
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
          getTeamPlanVerdict(comparison),
          tradeNote,
        ])}
        onClick={() => onSelect(comparison)}
        warning={warning}
      />
      <StandingLine comparison={comparison} />
    </div>
  );
};
