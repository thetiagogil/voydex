import type { PlayBrowseTeam } from "@/modules/mainline/features/plays/shared/types";
import {
  getPlayTeamMemberDetail,
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberPokemonName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { getPlayTeamSlots } from "@/modules/mainline/features/plays/shared/utils/play-team-slots";
import {
  PokemonAvatar,
  PokemonAvatarSlot,
} from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { cn } from "@/shared/utils/cn";

type PlayCardTeamProps = {
  className?: string;
  /*
   * `fit` on a Play's card, six across its width; `sm` on Home's Continue
   * card, six of one size beside its name.
   */
  size?: "fit" | "sm";
  team: PlayBrowseTeam;
};

/*
 * The active team as small Pokémon (`PokemonAvatar`, the same as a Plan's
 * strip), each on its type's tint; open slots are dashed rings.
 */
export const PlayCardTeam = ({
  className,
  size = "fit",
  team,
}: PlayCardTeamProps) => {
  if (team.state === "unavailable") {
    return (
      <p className={cn("text-ink-3 copy-meta", className)}>Team unavailable</p>
    );
  }

  return (
    <ul
      aria-label="Active team"
      className={cn(
        size === "fit"
          ? "grid grid-cols-6 gap-1.5 sm:gap-2"
          : "grid grid-cols-[repeat(6,48px)] gap-1.5",
        className,
      )}
    >
      {getPlayTeamSlots(team.members).map(({ member, position }) => (
        <li key={member?.play_pokemon_id ?? `open-${position}`}>
          {member ? (
            <PokemonAvatar
              detail={getPlayTeamMemberDetail(member)}
              imageUrl={getPlayTeamMemberImageUrl(member)}
              name={getPlayTeamMemberPokemonName(member)}
              typeSlugs={
                member.form_id
                  ? (team.typeSlugsByFormId[member.form_id] ?? [])
                  : []
              }
            />
          ) : (
            <PokemonAvatarSlot label={`Open slot ${position}`} />
          )}
        </li>
      ))}
    </ul>
  );
};
