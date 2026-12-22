import { appRoutes } from "@/config/routes";
import type { MainlinePlayTeamPreviewMember } from "@/modules/mainline/features/plays/hub/types";
import {
  getOverviewOpenSlots,
  type OverviewOpenSlot,
} from "@/modules/mainline/features/plays/hub/views/overview/data/team-open-slots";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
  getPlayTeamMemberPokemonName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import {
  getPlayTeamSlots,
  type PlayTeamSlot,
} from "@/modules/mainline/features/plays/shared/utils/play-team-slots";
import { PokemonCollectorCard } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { PokemonEmptySlot } from "@/modules/reference/features/pokemon/components/pokemon-empty-slot";
import {
  PokemonAvatarSlot,
  PokemonAvatarTile,
} from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { SectionHead } from "@/shared/components/page/section-head";

type TeamSectionProps = {
  href: string;
  /*
   * `cards` the collector cards, one row of six (tablets and the computer);
   * `row` one row of six small Pokémon with their levels, so the team fits
   * a phone's first screen.
   */
  layout?: "cards" | "row";
  /* The partner is still to choose: an open first slot waits for it. */
  partnerPending?: boolean;
  playId: string;
  reserveCount: number | null;
  team: MainlinePlayTeamPreviewMember[];
};

/*
 * A grid of cards keeps its heading on the page: your team, as its cards,
 * each under its nickname (or its species when it has none). Each opens the
 * Roster with that Pokémon selected. The first open slot adds a Pokémon.
 */
export const TeamSection = ({
  href,
  layout = "cards",
  partnerPending = false,
  playId,
  reserveCount,
  team,
}: TeamSectionProps) => {
  const slots = getPlayTeamSlots(team);
  const openSlots = getOverviewOpenSlots(slots, partnerPending);

  return (
    <section
      aria-labelledby="overview-team-title"
      className={layout === "row" ? "grid gap-3" : "grid gap-4"}
    >
      <SectionHead
        title="Your team"
        titleId="overview-team-title"
        aside={reserveCount ? `${reserveCount} in reserve` : undefined}
        more={
          /* Phones reach the team from the Play's bottom bar. */
          layout === "row" ? undefined : { href, label: "Open team" }
        }
      />
      {layout === "row" ? (
        <TeamRow openSlots={openSlots} playId={playId} slots={slots} />
      ) : (
        /*
         * One row of six from 768px, where this layout starts: on a tablet
         * the cards take their small form (the picture, the name, the
         * types as marks), so the next objective under them is on the
         * first screen.
         */
        <div className="grid grid-cols-6 gap-2 lg:gap-4">
          {slots.map(({ member, position }) => {
            if (!member) {
              const open = openSlots.get(position);

              return open === "add" ? (
                <PokemonEmptySlot
                  key={position}
                  href={appRoutes.mainlinePlayTeamAdd(playId)}
                  label="Add Pokémon"
                  text="Add Pokémon"
                  ring
                />
              ) : (
                <PokemonEmptySlot
                  key={position}
                  label={
                    open === "partner"
                      ? "Your partner"
                      : `Open team slot ${position}`
                  }
                  text={open === "partner" ? "Your partner" : ""}
                />
              );
            }

            const name = getPlayTeamMemberName(member);

            return (
              <PokemonCollectorCard
                key={position}
                size="lg"
                href={
                  member.play_pokemon_id
                    ? appRoutes.mainlinePlayTeamPokemon(
                        playId,
                        member.play_pokemon_id,
                      )
                    : href
                }
                imageUrl={getPlayTeamMemberImageUrl(member)}
                level={member.level}
                name={name}
                types={[member.primaryType, member.secondaryType].filter(
                  (type) => type !== null,
                )}
              />
            );
          })}
        </div>
      )}
    </section>
  );
};

/*
 * Phones: the team as one row of six small Pokémon (`PokemonAvatarTile`),
 * each with its level under it, opening that Pokémon. Open slots are dashed
 * rings: the first adds a Pokémon, or waits for the partner while it is
 * still to choose.
 */
const TeamRow = ({
  openSlots,
  playId,
  slots,
}: {
  openSlots: Map<number, OverviewOpenSlot>;
  playId: string;
  slots: PlayTeamSlot<MainlinePlayTeamPreviewMember>[];
}) => (
  <ul className="grid grid-cols-6 gap-2">
    {slots.map(({ member, position }) => {
      if (!member) {
        const open = openSlots.get(position);

        return (
          <li key={position}>
            <PokemonAvatarSlot
              href={
                open === "add"
                  ? appRoutes.mainlinePlayTeamAdd(playId)
                  : undefined
              }
              label={
                open === "add"
                  ? "Add Pokémon"
                  : open === "partner"
                    ? "Your partner"
                    : `Open team slot ${position}`
              }
            />
          </li>
        );
      }

      return (
        <li key={position}>
          <PokemonAvatarTile
            href={
              member.play_pokemon_id
                ? appRoutes.mainlinePlayTeamPokemon(
                    playId,
                    member.play_pokemon_id,
                  )
                : appRoutes.mainlinePlayTeam(playId)
            }
            imageUrl={getPlayTeamMemberImageUrl(member)}
            level={member.level}
            name={getPlayTeamMemberName(member)}
            tipName={getPlayTeamMemberPokemonName(member)}
            typeSlugs={[member.primaryType?.slug, member.secondaryType?.slug]}
          />
        </li>
      );
    })}
  </ul>
);
