"use client";

import { useState } from "react";

import type { PlanBattleMember } from "@/modules/mainline/features/plans/planner/data/plan-battle-summary";
import type { PlanBattleCheck } from "@/modules/mainline/features/plans/planner/client/plan-battle-check-query";
import type { PlanBattleCheckState } from "@/modules/mainline/features/plans/planner/client/use-plan-battle-check";
import type { PlannerPokemon } from "@/modules/mainline/features/plans/types";
import {
  matchupStates,
  MatchupStateLabel,
  StoryBattleList,
  type MatchupState,
  type StoryMatchupBattle,
} from "@/modules/mainline/public-story-battles";
import { TypeCoverageChip } from "@/modules/mainline/shared/components/type-coverage-chip";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { OpponentAvatar } from "@/modules/reference/features/trainers/components/opponent-avatar";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { StatusBadge } from "@/shared/components/labels/status-badge";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { InternetNote } from "@/shared/components/page/needs-internet";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import {
  TipBody,
  TipCard,
  TipHead,
  TipRow,
  TipRows,
  TipScroll,
  type TipTone,
} from "@/shared/components/tips/tip-parts";
import { Button } from "@/shared/components/ui/button";
import { Spinner } from "@/shared/components/ui/spinner";

/* How far your levels can be from the average of the team you face. */
const levelGaps = [
  { label: "Same as theirs", value: "0" },
  { label: "2 above", value: "2" },
  { label: "5 above", value: "5" },
] as const;

type BattleFilter = MatchupState | "all";

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

/*
 * What to know about when you get it, where Voydex can tell: too late for
 * the whole story, or for half of it, or too strong for the first battles.
 */
const getLateWords = (
  { fights, join, tooStrongAt, unplaced }: PlanBattleMember,
  battleCount: number,
): { badge: string | null; note: string | null } => {
  if (!join || (!fights && unplaced)) {
    return { badge: null, note: "Voydex can't tell when you get it." };
  }

  const badge =
    join.isSure && !unplaced && fights * 2 <= battleCount ? "Late" : null;

  if (tooStrongAt !== null) {
    return fights
      ? {
          badge,
          note: `You catch it at Lv. ${tooStrongAt}, so it waits until your team is close to that.`,
        }
      : {
          badge: null,
          note: `You catch it at Lv. ${tooStrongAt}, too far above every battle.`,
        };
  }

  if (!fights) {
    return { badge: "Only after the Story", note: "It misses every battle." };
  }

  return join.isSure
    ? { badge, note: null }
    : { badge: null, note: "You may get it later than this counts." };
};

/* How it can do in a battle, best first, and the tone of its tip. */
const roles: { state: MatchupState; tone?: TipTone }[] = [
  { state: "strong", tone: "ok" },
  { state: "balanced" },
  { state: "challenging", tone: "danger" },
];

/* The battles behind a count: who you face, where, and if it's your best there. */
const RoleTip = ({
  battles,
  best,
  places,
  state,
  tone,
}: {
  battles: StoryMatchupBattle[];
  best: StoryMatchupBattle[];
  places: PlanBattleCheck["places"];
  state: MatchupState;
  tone?: TipTone;
}) => (
  <TipCard tone={tone} width="lg">
    <TipHead
      name={`${matchupStates[state].role} in ${plural(battles.length, "battle")}`}
    />
    <TipBody>
      <TipScroll>
        <TipRows>
          {battles.map((battle) => (
            <TipRow
              key={battle.id}
              leading={
                <OpponentAvatar
                  ace={null}
                  className="size-7"
                  isTrainer={battle.isTrainer}
                  name={battle.name}
                  portraitUrl={battle.portraitUrl}
                  typeSlug={
                    battle.specialtyTypes[0]?.slug ??
                    battle.party?.pokemon.at(-1)?.types[0]?.slug ??
                    null
                  }
                />
              }
              name={battle.name}
              detail={places.get(battle.id) ?? battle.kind}
              chip={best.includes(battle) ? "Best pick" : undefined}
              tone="plain"
            />
          ))}
        </TipRows>
      </TipScroll>
    </TipBody>
  </TipCard>
);

/* One planned Pokémon: how many battles it fights and how it does in them. */
const MemberRow = ({
  battleCount,
  best,
  member,
  places,
  pokemon,
}: {
  battleCount: number;
  best: StoryMatchupBattle[];
  member: PlanBattleMember;
  places: PlanBattleCheck["places"];
  pokemon: PlannerPokemon;
}) => {
  const { byRole, fights } = member;
  const { badge, note } = getLateWords(member, battleCount);

  return (
    <li className="flex items-center gap-3 py-3">
      <PokemonAvatar
        className="size-12 shrink-0"
        imageUrl={pokemon.imageUrl}
        name={pokemon.name}
        typeSlugs={pokemon.types.map((type) => type.slug)}
      />
      <div className="grid min-w-0 flex-1 gap-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <b className="text-ink copy-strong">{pokemon.name}</b>
          {badge ? (
            <StatusBadge tone="warn" dot={false}>
              {badge}
            </StatusBadge>
          ) : null}
        </div>
        {fights ? (
          <>
            <p className="text-ink-2 copy-meta">
              {fights === battleCount
                ? `Fights all ${battleCount} battles`
                : `Fights ${fights} of ${battleCount} battles`}
              {best.length
                ? `, best pick in ${best.length}`
                : ", never the best pick"}
            </p>
            <div className="copy-note flex flex-wrap items-center gap-x-4 gap-y-1">
              {roles
                .filter(({ state }) => byRole[state].length > 0)
                .map(({ state, tone }) => (
                  <MatchupStateLabel key={state} state={state}>
                    <ExplanatoryTip
                      align="start"
                      content={
                        <RoleTip
                          battles={byRole[state]}
                          best={best}
                          places={places}
                          state={state}
                          tone={tone}
                        />
                      }
                    >
                      {byRole[state].length} {matchupStates[state].role}
                    </ExplanatoryTip>
                  </MatchupStateLabel>
                ))}
            </div>
          </>
        ) : null}
        {note ? <p className="text-ink-3 copy-meta">{note}</p> : null}
      </div>
    </li>
  );
};

const CheckResult = ({
  check,
  onSelect,
  team,
}: {
  check: PlanBattleCheck;
  onSelect: (battle: StoryMatchupBattle) => void;
  team: { pokemon: PlannerPokemon; slot: number }[];
}) => {
  const { battles, counts, gaps, members } = check;
  const [picked, setPicked] = useState<BattleFilter | null>(null);
  /* It opens on the battles to worry about, while there are any. */
  const filter: BattleFilter =
    picked && (picked === "all" || counts[picked])
      ? picked
      : counts.challenging
        ? "challenging"
        : "all";
  const shown = battles.filter(
    (entry) => filter === "all" || entry.state === filter,
  );
  const alone = battles.filter((entry) => entry.state === null).length;
  const pokemonBySlot = new Map(
    team.map(({ pokemon, slot }) => [slot, pokemon]),
  );
  const ordered = members
    .map((member) => ({
      best: battles.flatMap(({ battle, best }) =>
        best === member.slot ? [battle] : [],
      ),
      member,
    }))
    .toSorted(
      (left, right) =>
        right.member.byRole.strong.length - left.member.byRole.strong.length ||
        right.best.length - left.best.length ||
        right.member.fights - left.member.fights ||
        left.member.slot - right.member.slot,
    );

  return (
    <>
      {check.movesOnDevice ? null : (
        <InternetNote
          offline="This game's moves aren't on this device yet, so attacks are read by type. They download when you're online."
          online="This game's moves are on their way. Until then attacks are read by type."
        />
      )}
      {alone ? (
        <p className="text-ink-2 copy-note">
          {alone === 1
            ? "One battle comes before anyone on this team joins."
            : `${alone} battles come before anyone on this team joins.`}
        </p>
      ) : null}

      <SheetSection title="Battles">
        <SegmentedControl<BattleFilter>
          ariaLabel="Which battles to show"
          options={[
            { count: battles.length, label: "All", value: "all" },
            ...(["challenging", "balanced", "strong"] as const)
              .filter((state) => counts[state] > 0)
              .map((state) => ({
                count: counts[state],
                label: matchupStates[state].label,
                value: state,
              })),
          ]}
          value={filter}
          onValueChange={setPicked}
        />
        <StoryBattleList
          battles={shown.map((entry) => entry.battle)}
          onSelect={onSelect}
          getPlace={(battle) => check.places.get(battle.id) ?? null}
        />
      </SheetSection>

      <SheetSection title="Who does best where">
        {check.isOpenWorld ? (
          <p className="text-ink-2 copy-note">
            This game has no set order, so this follows Voydex&apos;s. You can
            try to catch any of them earlier.
          </p>
        ) : null}
        <ul className="divide-line grid divide-y">
          {ordered.map(({ best, member }) => {
            const pokemon = pokemonBySlot.get(member.slot);

            return pokemon ? (
              <MemberRow
                key={member.slot}
                battleCount={battles.length}
                best={best}
                member={member}
                places={check.places}
                pokemon={pokemon}
              />
            ) : null;
          })}
        </ul>
      </SheetSection>

      {gaps.length ? (
        <SheetSection title="Attacks nobody has">
          <p className="text-ink-2 copy-note">
            Types that hit hard in the battles that aren&apos;t Strong, and in
            how many of them.
          </p>
          <ul aria-label="Attacks nobody has" className="flex flex-wrap gap-2">
            {gaps.map((gap) => (
              <li key={gap.type.slug}>
                <TypeCoverageChip
                  covered={false}
                  count={gap.battles}
                  spoken={`would help in ${plural(gap.battles, "battle")}`}
                  type={gap.type}
                />
              </li>
            ))}
          </ul>
        </SheetSection>
      ) : null}
    </>
  );
};

/*
 * The planned team against every battle of its game's main story, without a
 * Play: where it struggles, who does best where and what nobody has an
 * attack for. Each Pokémon is there from the first place you can get it,
 * as evolved as the levels allow, and the levels follow the battle's.
 */
export const PlannerStoryBattles = ({
  gap,
  onGapChange,
  onRetry,
  onSelect,
  state,
  team,
}: {
  gap: number;
  onGapChange: (gap: number) => void;
  onRetry: () => void;
  onSelect: (battle: StoryMatchupBattle) => void;
  state: PlanBattleCheckState;
  team: { pokemon: PlannerPokemon; slot: number }[];
}) => (
  <>
    <SheetSection
      title="Your levels"
      aside={
        state.status === "ready" && state.isUpdating ? (
          <span role="status" className="flex items-center gap-2">
            <Spinner />
            Reading the battles
          </span>
        ) : (
          "Next to their team's average"
        )
      }
    >
      <SegmentedControl
        ariaLabel="Your levels, next to their team's average"
        options={levelGaps}
        value={String(gap)}
        onValueChange={(value) => onGapChange(Number(value))}
      />
    </SheetSection>
    {state.status === "ready" ? (
      <CheckResult check={state.check} onSelect={onSelect} team={team} />
    ) : state.status === "loading" ? (
      <p role="status" className="text-ink-2 copy-note flex items-center gap-2">
        <Spinner />
        Reading the battles
      </p>
    ) : state.status === "offline" ? (
      <InternetNote
        offline="This game isn't on this device yet. Its battles come when you're online."
        online="This game is on its way to this device."
      />
    ) : (
      <EmptyState
        variant="bare"
        title="The battles couldn't be read"
        action={
          <Button type="button" variant="secondary" onClick={onRetry}>
            Try again
          </Button>
        }
      />
    )}
  </>
);
