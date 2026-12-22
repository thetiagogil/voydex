"use client";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { playTeamSize } from "@/modules/mainline/features/plays/shared/utils/play-team-slots";
import { PokemonCollectorCard } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { PokemonEmptySlot } from "@/modules/reference/features/pokemon/components/pokemon-empty-slot";
import {
  slotDragSourceClassName,
  useSlotDrag,
} from "@/shared/hooks/use-slot-drag";
import { SectionHead } from "@/shared/components/page/section-head";
import { cn } from "@/shared/utils/cn";

import { getRosterMove } from "@/modules/mainline/features/plays/shared/utils/roster-moves";

import { getTeamRosterLayout, type TeamRosterGroup } from "./team-roster-model";

/*
 * The active team's name and count come from the page's
 * `TeamRosterGroupHead group="active"`: draw it beside this section (as the
 * `head` of `ListWithPanel`), or the team's region has no name.
 */
type TeamRosterSectionProps = {
  /* The names of the Play's rules each Pokémon breaks, by its id. */
  brokenRulesById: Record<string, string[]>;
  /* A move is saving: dragging waits until it lands. */
  isMoving: boolean;
  /* Opens Add Pokémon, on the team while it has room. */
  onAdd: () => void;
  /* Opens Add Pokémon on the reserve. */
  onAddToReserve: () => void;
  /* Drops a Pokémon on a stored slot, 1 to 12; a taken slot swaps. */
  onMove: (playPokemonId: string, toSlot: number) => void;
  onSelect: (member: MainlinePlayTeamMember) => void;
  roster: MainlinePlayTeamMember[];
  selectedMemberId: string | null;
};

const groupTitles: Record<TeamRosterGroup, string> = {
  active: "Active team",
  reserve: "Reserve",
};

type TeamRosterCardProps = {
  brokenRules: string[];
  dropTarget: boolean;
  member: MainlinePlayTeamMember;
  onSelect: (member: MainlinePlayTeamMember) => void;
  selected: boolean;
  slotName: string;
};

/* One drag shared by both groups: a Pokémon's id onto a stored slot. */
type RosterDrag = ReturnType<typeof useSlotDrag<string, number>>;

/*
 * A roster Pokémon as its card, which opens its detail: one name (the
 * nickname, or the species without one), its level beside it, and a warning
 * mark when it breaks the Play's rules.
 */
const TeamRosterCard = ({
  brokenRules,
  dropTarget,
  member,
  onSelect,
  selected,
  slotName,
}: TeamRosterCardProps) => {
  const name = getPlayTeamMemberName(member);

  return (
    <PokemonCollectorCard
      size="lg"
      target={dropTarget}
      imageUrl={getPlayTeamMemberImageUrl(member)}
      name={name}
      level={member.level}
      types={[member.primaryType, member.secondaryType].filter(
        (type) => type !== null,
      )}
      shiny={member.is_shiny === true}
      selected={selected}
      onClick={() => onSelect(member)}
      detail={slotName}
      warning={
        brokenRules.length
          ? `Breaks this Play's rules: ${brokenRules.join(", ")}`
          : undefined
      }
    />
  );
};

/* One place in a group's grid: where a Pokémon is dragged from and dropped. */
const RosterPlace = ({
  children,
  drag,
  isMoving,
  memberId = null,
  storedSlot,
}: {
  children: React.ReactNode;
  drag: RosterDrag;
  isMoving: boolean;
  /* The Pokémon standing there, which can be dragged away. */
  memberId?: string | null;
  /* The stored slot, 1 to 12, a drop lands on. */
  storedSlot: number;
}) => (
  <li
    {...(memberId ? drag.sourceProps(memberId, { disabled: isMoving }) : {})}
    {...drag.targetProps(storedSlot, { item: memberId })}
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
  className,
  count,
  group,
}: {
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
      className={className}
    />
  );
};

const RosterGroup = ({
  children,
  count,
  group,
  showsHead,
}: {
  children: React.ReactNode;
  count: number;
  group: TeamRosterGroup;
  /* False when the page draws the head elsewhere (the active team's). */
  showsHead: boolean;
}) => {
  const { countId, headingId } = getGroupIds(group);

  return (
    <section aria-labelledby={headingId} aria-describedby={countId}>
      {showsHead ? (
        <TeamRosterGroupHead className="mb-4" count={count} group={group} />
      ) : null}
      {/* Overview's team grid's gaps, so a card is the same size on both. */}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {children}
      </ul>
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
 * same without dragging. The active team's head is the page's, drawn
 * above the roster with `TeamRosterGroupHead`.
 */
export const TeamRosterSection = ({
  brokenRulesById,
  isMoving,
  onAdd,
  onAddToReserve,
  onMove,
  onSelect,
  roster,
  selectedMemberId,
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
  const renderCard = (member: MainlinePlayTeamMember, storedSlot: number) => (
    <TeamRosterCard
      brokenRules={brokenRulesById[member.play_pokemon_id ?? ""] ?? []}
      dropTarget={drag.isOver(storedSlot)}
      member={member}
      onSelect={onSelect}
      selected={member.play_pokemon_id === selectedMemberId}
      slotName={
        storedSlot > playTeamSize
          ? `Reserve slot ${storedSlot - playTeamSize}`
          : `Active slot ${storedSlot}`
      }
    />
  );

  return (
    <div className="grid min-w-0 content-start gap-6">
      <RosterGroup
        count={active.filter((slot) => slot.member).length}
        group="active"
        showsHead={false}
      >
        {active.map(({ member, position }) => (
          <RosterPlace
            key={position}
            drag={drag}
            isMoving={isMoving}
            memberId={member?.play_pokemon_id}
            storedSlot={position}
          >
            {member ? (
              renderCard(member, position)
            ) : position === addPosition ? (
              <PokemonEmptySlot
                label="Add Pokémon"
                text="Add Pokémon"
                ring
                onClick={onAdd}
                target={drag.isOver(position)}
              />
            ) : (
              <PokemonEmptySlot
                label={`Empty active slot ${position}`}
                target={drag.isOver(position)}
              />
            )}
          </RosterPlace>
        ))}
      </RosterGroup>

      {reserve ? (
        <RosterGroup count={reserve.filled.length} group="reserve" showsHead>
          {reserve.filled.map(({ member, position }) => (
            <RosterPlace
              key={position}
              drag={drag}
              isMoving={isMoving}
              memberId={member.play_pokemon_id}
              storedSlot={position + playTeamSize}
            >
              {renderCard(member, position + playTeamSize)}
            </RosterPlace>
          ))}
          {reserve.addPosition === null ? null : (
            <RosterPlace
              drag={drag}
              isMoving={isMoving}
              storedSlot={reserve.addPosition + playTeamSize}
            >
              <PokemonEmptySlot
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
