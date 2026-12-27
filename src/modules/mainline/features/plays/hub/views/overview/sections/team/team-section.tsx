"use client";

import type { RefCallback } from "react";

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
  /*
   * `cards` the collector cards, one row of six (tablets and the computer);
   * `row` one row of six small Pokémon with their levels, so the team fits
   * a phone's first screen.
   */
  layout?: "cards" | "row";
  /* Opens Add Pokémon over the page. */
  onAdd: () => void;
  /* Opens one of the team over the page. */
  onOpen: (playPokemonId: string) => void;
  /* The partner is still to choose: an open first slot waits for it. */
  partnerPending?: boolean;
  /* The element that holds the six places (`useTeamFocus`). */
  placesRef?: RefCallback<HTMLElement>;
  playId: string;
  reserveCount: number | null;
  team: MainlinePlayTeamPreviewMember[];
};

/*
 * A grid of cards keeps its heading on the page: your team, as its cards,
 * each under its nickname (or its species when it has none). Each opens its
 * own sheet right here, and the first open slot opens Add Pokémon, so
 * neither leaves the page. "Open team" is the way to the Roster.
 */
export const TeamSection = ({
  layout = "cards",
  onAdd,
  onOpen,
  partnerPending = false,
  placesRef,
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
          layout === "row"
            ? undefined
            : { href: appRoutes.mainlinePlayTeam(playId), label: "Open team" }
        }
      />
      {layout === "row" ? (
        <TeamRow
          onAdd={onAdd}
          onOpen={onOpen}
          openSlots={openSlots}
          placesRef={placesRef}
          slots={slots}
        />
      ) : (
        /*
         * One row of six from 768px, where this layout starts: on a tablet
         * the cards take their small form (the picture, the name, the
         * types as marks), so the next objective under them is on the
         * first screen.
         */
        <div ref={placesRef} className="grid grid-cols-6 gap-2 lg:gap-4">
          {slots.map(({ member, position }) => {
            if (!member) {
              const open = openSlots.get(position);

              return open === "add" ? (
                <PokemonEmptySlot
                  key={position}
                  onClick={onAdd}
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

            const id = member.play_pokemon_id;

            return (
              <PokemonCollectorCard
                key={position}
                size="lg"
                onClick={id ? () => onOpen(id) : undefined}
                imageUrl={getPlayTeamMemberImageUrl(member)}
                level={member.level}
                name={getPlayTeamMemberName(member)}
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
 * each with its level under it, opening that Pokémon's sheet. Open slots are dashed
 * rings: the first adds a Pokémon, or waits for the partner while it is
 * still to choose.
 */
const TeamRow = ({
  onAdd,
  onOpen,
  openSlots,
  placesRef,
  slots,
}: Pick<TeamSectionProps, "onAdd" | "onOpen" | "placesRef"> & {
  openSlots: Map<number, OverviewOpenSlot>;
  slots: PlayTeamSlot<MainlinePlayTeamPreviewMember>[];
}) => (
  <ul ref={placesRef} className="grid grid-cols-6 gap-2">
    {slots.map(({ member, position }) => {
      if (!member) {
        const open = openSlots.get(position);

        return (
          <li key={position}>
            <PokemonAvatarSlot
              onClick={open === "add" ? onAdd : undefined}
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
            imageUrl={getPlayTeamMemberImageUrl(member)}
            level={member.level}
            name={getPlayTeamMemberName(member)}
            onClick={() => onOpen(member.play_pokemon_id ?? "")}
            tipName={getPlayTeamMemberPokemonName(member)}
            typeSlugs={[member.primaryType?.slug, member.secondaryType?.slug]}
          />
        </li>
      );
    })}
  </ul>
);
