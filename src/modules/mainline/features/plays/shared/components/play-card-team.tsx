import type { PlayBrowseTeam } from "@/modules/mainline/features/plays/shared/types";
import {
  getPlayTeamMemberDetail,
  getPlayTeamMemberImageUrl,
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
   * `md` on the Plays list, as tall as the ring beside it; `sm` on Home's
   * Continue card; `fit` on a phone's Continue card, six across its width.
   */
  size?: "fit" | "md" | "sm";
  team: PlayBrowseTeam;
};

/*
 * The active team as small Pokémon (`PokemonAvatar`, the same as a Plan's
 * strip), each on its type's tint; open slots are dashed rings.
 */
export const PlayCardTeam = ({
  className,
  size = "md",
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
          ? "grid grid-cols-6 gap-1.5"
          : size === "sm"
            ? "grid grid-cols-[repeat(6,48px)] gap-1.5"
            : "grid grid-cols-[repeat(6,64px)] gap-2",
        className,
      )}
    >
      {getPlayTeamSlots(team.members).map(({ member, position }) => (
        <li key={member?.play_pokemon_id ?? `open-${position}`}>
          {member ? (
            <PokemonAvatar
              detail={getPlayTeamMemberDetail(member)}
              imageUrl={getPlayTeamMemberImageUrl(member)}
              /*
               * Its tip looks the Pokémon over, so it names the species,
               * never the Play's nickname for it.
               */
              name={member.species_name}
              typeSlug={
                member.form_id
                  ? (team.typeSlugByFormId[member.form_id] ?? null)
                  : null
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
