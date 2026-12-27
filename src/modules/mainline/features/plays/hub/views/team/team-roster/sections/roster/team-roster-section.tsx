"use client";

import { tourTarget } from "@/config/tour";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { playTeamSize } from "@/modules/mainline/features/plays/shared/utils/play-team-slots";
import type { TeamView } from "@/modules/mainline/shared/components/team-view-switch";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { PokemonEmptySlot } from "@/modules/reference/features/pokemon/components/pokemon-empty-slot";
import {
  slotDragSourceClassName,
  useSlotDrag,
} from "@/shared/hooks/use-slot-drag";
import { SectionHead } from "@/shared/components/page/section-head";
import { cn } from "@/shared/utils/cn";

import { getRosterMove } from "@/modules/mainline/features/plays/shared/utils/roster-moves";

import { TeamRosterCard, TeamRosterGrid } from "./team-roster-card";
import { TeamRosterCompactCard } from "./team-roster-compact-card";
import { getTeamRosterLayout, type TeamRosterGroup } from "./team-roster-model";

/*
 * The active team's name and count come from the page's
 * `TeamRosterGroupHead group="active"`: draw it beside this section (as the
 * `head` of `ListWithPanel`), or the team's region has no name.
 */
type TeamRosterSectionProps = {
  /* False on a phone, where a Pokémon's sheet moves it instead. */
  canDrag: boolean;
  /* The names of the Play's rules each Pokémon breaks, by its id. */
  brokenRulesById: Record<string, string[]>;
  /* A move is saving: dragging waits until it lands. */
  isMoving: boolean;
  /* What its game has, for the facts a compact card shows. */
  mechanics: GameMechanicsProfile;
  /* Opens Add Pokémon, on the team while it has room. */
  onAdd: () => void;
  /* Opens Add Pokémon on the reserve. */
  onAddToReserve: () => void;
  /* Drops a Pokémon on a stored slot, 1 to 12; a taken slot swaps. */
  onMove: (playPokemonId: string, toSlot: number) => void;
  onSelect: (member: MainlinePlayTeamMember) => void;
  roster: MainlinePlayTeamMember[];
  /* The Pokémon the panel beside the roster shows; null where none stands. */
  selectedMemberId: string | null;
  view: TeamView;
};

const groupTitles: Record<TeamRosterGroup, string> = {
  active: "Active team",
  reserve: "Reserve",
};

/* One drag shared by both groups: a Pokémon's id onto a stored slot. */
type RosterDrag = ReturnType<typeof useSlotDrag<string, number>>;

/* One place in a group's grid: where a Pokémon is dragged from and dropped. */
const RosterPlace = ({
  children,
  canDrag,
  drag,
  memberId = null,
  storedSlot,
}: {
  children: React.ReactNode;
  /* False on a phone, and while a move is saving. */
  canDrag: boolean;
  drag: RosterDrag;
  /* The Pokémon standing there, which can be dragged away. */
  memberId?: string | null;
  /* The stored slot, 1 to 12, a drop lands on. */
  storedSlot: number;
}) => (
  <li
    {...(memberId ? drag.sourceProps(memberId, { disabled: !canDrag }) : {})}
    {...drag.targetProps(storedSlot, { item: memberId })}
    {...(memberId ? tourTarget("team-card") : null)}
    className={cn(
      "min-w-0",
      slotDragSourceClassName,
      drag.dragging !== null && drag.dragging === memberId && "opacity-60",
    )}
  >
    {children}
  </li>
);

const getGroupIds = (group: TeamRosterGroup) => ({
  countId: `team-${group}-count`,
  headingId: `team-${group}-heading`,
});

/*
 * A group's title and how full it is, such as "Active team 2 / 6". The
 * active team's stands above the roster beside the detail panel (see
 * `ListWithPanel`), so the panel starts level with the first card; its
 * group still takes its name and count from it.
 */
export const TeamRosterGroupHead = ({
  action,
  className,
  count,
  group,
}: {
  /* What the whole group can do, such as Share. */
  action?: React.ReactNode;
  className?: string;
  count: number;
  group: TeamRosterGroup;
}) => {
  const { countId, headingId } = getGroupIds(group);

  return (
    <SectionHead
      headingLevel={3}
      titleId={headingId}
      title={groupTitles[group]}
      aside={`${count} / ${playTeamSize}`}
      asideId={countId}
      action={action}
      className={className}
    />
  );
};

const RosterGroup = ({
  children,
  count,
  group,
  showsHead,
  view,
}: {
  children: React.ReactNode;
  count: number;
  group: TeamRosterGroup;
  /* False when the page draws the head elsewhere (the active team's). */
  showsHead: boolean;
  view: TeamView;
}) => {
  const { countId, headingId } = getGroupIds(group);

  return (
    <section aria-labelledby={headingId} aria-describedby={countId}>
      {showsHead ? (
        <TeamRosterGroupHead
          className="mb-3 md:mb-4"
          count={count}
          group={group}
        />
      ) : null}
      {view === "compact" ? (
        /* One across on a tablet, where a card needs the width, then two. */
        <ul className="grid gap-4 lg:grid-cols-2">{children}</ul>
      ) : (
        <TeamRosterGrid>{children}</TeamRosterGrid>
      )}
    </section>
  );
};

/*
 * Your team and reserve as cards: the loud part of the page. The team
 * always shows its six places, the first open one as the card that adds a
 * Pokémon. The reserve shows its Pokémon and one card that adds to it, and
 * nothing until the Play has a Pokémon. Drag a Pokémon onto another place,
 * in either group, to move it there or swap with the one there (the
 * reserve's add card is its first open slot); the editor's Where does the
 * same without dragging, as a phone's sheet does. `view` changes the cards,
 * never the places. The active team's head is the page's, drawn
 * above the roster with `TeamRosterGroupHead`.
 */
export const TeamRosterSection = ({
  brokenRulesById,
  canDrag,
  isMoving,
  mechanics,
  onAdd,
  onAddToReserve,
  onMove,
  onSelect,
  roster,
  selectedMemberId,
  view,
}: TeamRosterSectionProps) => {
  /*
   * A refused drop, such as the team's last Pokémon onto an empty reserve
   * slot, shows no ring; dropped anyway, it snaps back and the toast says why.
   */
  const drag = useSlotDrag<string, number>({
    accepts: (playPokemonId, slot) =>
      getRosterMove(roster, playPokemonId, slot).kind !== "blocked",
    onDrop: onMove,
  });
  const { active, addPosition, reserve } = getTeamRosterLayout(roster);
  const slotSize = view === "compact" ? "wide" : "lg";
  const renderCard = (member: MainlinePlayTeamMember, storedSlot: number) => {
    const card = {
      brokenRules: brokenRulesById[member.play_pokemon_id ?? ""] ?? [],
      detail:
        storedSlot > playTeamSize
          ? `Reserve slot ${storedSlot - playTeamSize}`
          : `Active slot ${storedSlot}`,
      dropTarget: drag.isOver(storedSlot),
      member,
      onSelect,
      selected: member.play_pokemon_id === selectedMemberId,
    };

    return view === "compact" ? (
      <TeamRosterCompactCard {...card} mechanics={mechanics} />
    ) : (
      <TeamRosterCard {...card} />
    );
  };

  return (
    <div className="grid min-w-0 content-start gap-6">
      <RosterGroup
        count={active.filter((slot) => slot.member).length}
        group="active"
        showsHead={false}
        view={view}
      >
        {active.map(({ member, position }) => (
          <RosterPlace
            key={position}
            drag={drag}
            canDrag={canDrag && !isMoving}
            memberId={member?.play_pokemon_id}
            storedSlot={position}
          >
            {member ? (
              renderCard(member, position)
            ) : position === addPosition ? (
              <PokemonEmptySlot
                size={slotSize}
                label="Add Pokémon"
                text="Add Pokémon"
                ring
                onClick={onAdd}
                /* A phone has no Add button above the team: the slot is it. */
                {...tourTarget("team-add")}
                target={drag.isOver(position)}
              />
            ) : (
              <PokemonEmptySlot
                size={slotSize}
                label={`Empty active slot ${position}`}
                target={drag.isOver(position)}
              />
            )}
          </RosterPlace>
        ))}
      </RosterGroup>

      {reserve ? (
        <RosterGroup
          count={reserve.filled.length}
          group="reserve"
          showsHead
          view={view}
        >
          {reserve.filled.map(({ member, position }) => (
            <RosterPlace
              key={position}
              drag={drag}
              canDrag={canDrag && !isMoving}
              memberId={member.play_pokemon_id}
              storedSlot={position + playTeamSize}
            >
              {renderCard(member, position + playTeamSize)}
            </RosterPlace>
          ))}
          {reserve.addPosition === null ? null : (
            <RosterPlace
              drag={drag}
              canDrag={canDrag && !isMoving}
              storedSlot={reserve.addPosition + playTeamSize}
            >
              <PokemonEmptySlot
                size={slotSize}
                label="Add to reserve"
                text="Add to reserve"
                ring
                onClick={onAddToReserve}
                target={drag.isOver(reserve.addPosition + playTeamSize)}
              />
            </RosterPlace>
          )}
        </RosterGroup>
      ) : null}
    </div>
  );
};
