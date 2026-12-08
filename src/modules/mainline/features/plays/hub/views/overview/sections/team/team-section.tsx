import { appRoutes } from "@/config/routes";
import type { MainlinePlayTeamPreviewMember } from "@/modules/mainline/features/plays/hub/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
  getPlayTeamMemberPokemonName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { getPlayTeamSlots } from "@/modules/mainline/features/plays/shared/utils/play-team-slots";
import { PokemonCollectorCard } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { PokemonEmptySlot } from "@/modules/reference/features/pokemon/components/pokemon-empty-slot";
import {
  PokemonAvatarSlot,
  PokemonAvatarTile,
} from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { SectionHead } from "@/shared/components/section-head";

type TeamSectionProps = {
  activeCount: number | null;
  /*
   * A brand-new Play (v3 `fresh`): open slots invite you to add Pokémon, and
   * the first waits for your partner until you choose one.
   */
  fresh?: { partnerChosen: boolean } | null;
  href: string;
  /*
   * `cards` the collector cards, one row of six (tablets and the computer);
   * `row` one row of six small Pokémon with their levels, so the team fits
   * a phone's first screen.
   */
  layout?: "cards" | "row";
  playId: string;
  reserveCount: number | null;
  team: MainlinePlayTeamPreviewMember[];
};

const countLabel = (count: number | null, label: string) =>
  count === null ? null : `${count} ${label}`;

/*
 * A grid of cards keeps its heading on the page: your team, as its cards,
 * each under its nickname (or its species when it has none). Each opens the
 * Roster with that Pokémon selected.
 */
export const TeamSection = ({
  activeCount,
  fresh = null,
  href,
  layout = "cards",
  playId,
  reserveCount,
  team,
}: TeamSectionProps) => {
  const aside = fresh
    ? team.length
      ? `${team.length} of 6`
      : "Empty for now"
    : [
        countLabel(activeCount, "active"),
        countLabel(reserveCount, "in reserve"),
      ]
        .filter(Boolean)
        .join(" · ");

  return (
    <section
      aria-labelledby="overview-team-title"
      className={layout === "row" ? "grid gap-3" : "grid gap-4"}
    >
      <SectionHead
        title="Your team"
        titleId="overview-team-title"
        aside={aside || undefined}
        more={
          /* Phones reach the team from the Play's bottom bar. */
          layout === "row" || (fresh && !team.length)
            ? undefined
            : { href, label: "Open team" }
        }
      />
      {layout === "row" ? (
        <TeamRow fresh={fresh} playId={playId} team={team} />
      ) : (
        /*
         * One row of six from 768px, where this layout starts: on a tablet
         * the cards take their small form (the picture, the name, the
         * types as marks), so the next objective under them is on the
         * first screen.
         */
        <div className="grid grid-cols-6 gap-2 lg:gap-4">
          {getPlayTeamSlots(team).map(({ member, position }) => {
            if (!member && fresh) {
              return position === 1 && !fresh.partnerChosen ? (
                <PokemonEmptySlot
                  key={position}
                  label="Your partner"
                  text="Your partner"
                  ring
                />
              ) : (
                <PokemonEmptySlot
                  key={position}
                  href={appRoutes.mainlinePlayTeamAdd(playId)}
                  label="Add Pokémon"
                  text="Add Pokémon"
                  ring
                />
              );
            }

            if (!member) {
              return (
                <PokemonEmptySlot
                  key={position}
                  label={`Open team slot ${position}`}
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
 * rings; in a brand-new Play they add a Pokémon, and the first waits for
 * the partner until one is chosen.
 */
const TeamRow = ({
  fresh,
  playId,
  team,
}: {
  fresh: { partnerChosen: boolean } | null;
  playId: string;
  team: MainlinePlayTeamPreviewMember[];
}) => (
  <ul className="grid grid-cols-6 gap-2">
    {getPlayTeamSlots(team).map(({ member, position }) => {
      if (!member) {
        const isPartnerSlot =
          fresh !== null && position === 1 && !fresh.partnerChosen;

        return (
          <li key={position}>
            <PokemonAvatarSlot
              href={
                fresh && !isPartnerSlot
                  ? appRoutes.mainlinePlayTeamAdd(playId)
                  : undefined
              }
              label={
                isPartnerSlot
                  ? "Your partner"
                  : fresh
                    ? "Add Pokémon"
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
