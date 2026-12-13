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
  team: PlayBrowseTeam;
};

/*
 * The active team as small Pokémon (`PokemonAvatar`, the same as a Plan's
 * strip), each on its type's tint; open slots are dashed rings. Six across
 * the card's width, never larger than 56px (a roomy card spreads them out,
 * so the first and last still meet the bar's ends), and on a card 576px
 * wide or more six of one size (40px) in a line at the card's end.
 */
export const PlayCardTeam = ({ className, team }: PlayCardTeamProps) => {
  if (team.state === "unavailable") {
    return (
      <p className={cn("text-ink-3 copy-meta", className)}>Team unavailable</p>
    );
  }

  return (
    <ul
      aria-label="Active team"
      className={cn(
        "grid grid-cols-[repeat(6,minmax(0,3.5rem))] justify-between gap-1.5 sm:gap-2 @[36rem]/play:grid-cols-[repeat(6,40px)] @[36rem]/play:gap-1.5",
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
