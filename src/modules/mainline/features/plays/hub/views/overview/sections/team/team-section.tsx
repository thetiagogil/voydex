import { appRoutes } from "@/config/routes";
import type { MainlinePlayTeamPreviewMember } from "@/modules/mainline/features/plays/hub/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { getPlayTeamSlots } from "@/modules/mainline/features/plays/shared/utils/play-team-slots";
import { PokemonCollectorCard } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { PokemonEmptySlot } from "@/modules/reference/features/pokemon/components/pokemon-empty-slot";
import {
  PokemonAvatar,
  PokemonAvatarSlot,
} from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { Link } from "@/shared/components/link";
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
   * `cards` the collector cards (the computer); `row` one row of six small
   * Pokémon with their levels, so the team fits a phone's first screen.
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
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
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

/* A whole tap round each small Pokémon, its level under it. */
const rowSlotClassName =
  "focus-ring flex min-w-0 flex-col items-center gap-1 rounded-2xl";

/*
 * Phones: the team as one row of six small Pokémon (`PokemonAvatar`), each
 * with its level under it, opening that Pokémon. Open slots are dashed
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

      const name = getPlayTeamMemberName(member);

      return (
        <li key={position}>
          <Link
            href={
              member.play_pokemon_id
                ? appRoutes.mainlinePlayTeamPokemon(
                    playId,
                    member.play_pokemon_id,
                  )
                : appRoutes.mainlinePlayTeam(playId)
            }
            className={rowSlotClassName}
          >
            <PokemonAvatar
              decorative
              className="w-full"
              imageUrl={getPlayTeamMemberImageUrl(member)}
              name={name}
              typeSlug={member.primaryType?.slug ?? null}
            />
            <span className="sr-only">{name} </span>
            {member.level === null ? null : (
              <span className="text-ink-2 copy-mark tabular-nums">
                Lv. {member.level}
              </span>
            )}
          </Link>
        </li>
      );
    })}
  </ul>
);
