"use client";

import { useEffect, useRef, useState } from "react";

import { DefensiveMatchupsList } from "@/modules/mainline/shared/components/defensive-matchups-list";
import { DefensiveMatchupsTable } from "@/modules/mainline/shared/components/defensive-matchups-table";
import { TypeCoverageChip } from "@/modules/mainline/shared/components/type-coverage-chip";
import { TypeMatchupLegend } from "@/modules/mainline/shared/components/type-matchup-cell";

import {
  getPlanVerdict,
  type PlanIssue,
  type PlanIssueSeverity,
} from "@/modules/mainline/features/plans/planner/data/plan-build-check";
import {
  describeUncovered,
  getPlanMatchupMemberId,
  type PlanCoverage,
  type PlanMatchupRow,
} from "@/modules/mainline/features/plans/planner/data/plan-team-analysis";
import type { PlanBattleCheckInput } from "@/modules/mainline/features/plans/planner/client/plan-battle-check-query";
import { usePlanBattleCheck } from "@/modules/mainline/features/plans/planner/client/use-plan-battle-check";
import { PlannerStoryBattles } from "@/modules/mainline/features/plans/planner/sections/planner-story-battles";
import {
  getStoryBattleRowId,
  StoryBattleReport,
  type StoryMatchupBattle,
} from "@/modules/mainline/public-story-battles";
import type { PlannerPokemon } from "@/modules/mainline/features/plans/types";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { FallbackImage } from "@/shared/components/labels/fallback-image";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { StatTile } from "@/shared/components/surfaces/stat-tile";
import {
  StatusBadge,
  type StatusBadgeTone,
} from "@/shared/components/labels/status-badge";
import { Button } from "@/shared/components/ui/button";
import { PokemonTip } from "@/modules/reference/features/pokemon/components/pokemon-tip";

type PlannerTeamCheckProps = {
  coverage: PlanCoverage[];
  issues: PlanIssue[];
  matchups: PlanMatchupRow[];
  onIncludeExpansion: (versionGroupId: number) => void;
  team: PlannerPokemon[];
};

type PlannerTeamCheckSheetProps = PlannerTeamCheckProps & {
  /* What the Story battles are read for. */
  battles: PlanBattleCheckInput;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  planName: string;
};

const groups: { severity: PlanIssueSeverity; title: string }[] = [
  { severity: "block", title: "Won't fit in one save" },
  { severity: "hard", title: "Can't be caught in the game" },
  { severity: "step", title: "Needs something extra" },
  { severity: "info", title: "Good to know" },
];

const verdictTones: Record<
  ReturnType<typeof getPlanVerdict>["level"],
  StatusBadgeTone
> = {
  block: "danger",
  good: "ok",
  hard: "danger",
  step: "warn",
};

/*
 * v3's Team check: whether the team can be built in one save, how it holds
 * up and its defensive matchups, read from each Pokémon's own types since
 * moves aren't planned yet. Its matchups and coverage are the same pieces as
 * a Play's Team analysis. Its parts stack in the sheet.
 */
export const PlannerTeamCheck = ({
  coverage,
  issues,
  matchups,
  onIncludeExpansion,
  team,
}: PlannerTeamCheckProps) => {
  const verdict = getPlanVerdict(issues);
  const byId = new Map(team.map((pokemon) => [pokemon.formId, pokemon]));
  const pressure = matchups.filter((row) => row.isPressure);
  const covered = coverage.filter((entry) => entry.coveredByFormIds.length);
  const matchupMembers = team.map((pokemon, index) => ({
    id: getPlanMatchupMemberId(pokemon, index),
    name: pokemon.name,
    pokemon: {
      imageUrl: pokemon.imageUrl,
      name: pokemon.name,
      typeSlugs: pokemon.types.map((type) => type.slug),
    },
  }));

  return (
    <>
      <SheetSection
        title="Can you build it?"
        action={
          <StatusBadge size="md" dot={false} tone={verdictTones[verdict.level]}>
            <AppIcon
              icon={
                verdict.level === "good"
                  ? appIcons.status.active
                  : appIcons.status.warning
              }
            />
            {verdict.label}
          </StatusBadge>
        }
      >
        {issues.length ? (
          groups.map((group) => {
            const list = issues.filter(
              (issue) => issue.severity === group.severity,
            );

            return list.length ? (
              <div key={group.severity} className="flex flex-col gap-2">
                <p className="text-ink-3 copy-label">{group.title}</p>
                <ul className="flex flex-col gap-2">
                  {list.map((issue) => (
                    <li
                      key={`${issue.kind}-${issue.formIds.join("-")}`}
                      className="tile flex flex-wrap items-start gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <b className="text-ink copy-strong block">
                          {issue.title}
                        </b>
                        <span className="text-ink-2 copy-note">
                          {issue.body}
                        </span>
                        {issue.includeExpansionId ? (
                          <div className="mt-2">
                            <Button
                              type="button"
                              variant="secondary"
                              onClick={() =>
                                onIncludeExpansion(
                                  issue.includeExpansionId as number,
                                )
                              }
                            >
                              Include it
                            </Button>
                          </div>
                        ) : null}
                      </div>
                      <span className="flex -space-x-2">
                        {issue.formIds.map((formId, index) => {
                          const pokemon = byId.get(formId);

                          return pokemon ? (
                            <PokemonTip
                              /* A pair of one Pokémon shows it twice. */
                              key={`${formId}-${index}`}
                              pokemon={{
                                imageUrl: pokemon.imageUrl,
                                name: pokemon.name,
                                typeSlugs: pokemon.types.map(
                                  (type) => type.slug,
                                ),
                              }}
                              trigger={
                                <span className="inline-flex">
                                  <FallbackImage
                                    src={pokemon.imageUrl}
                                    name={pokemon.name}
                                    alt={pokemon.name}
                                    fallback="badge"
                                    className="size-9"
                                  />
                                </span>
                              }
                            />
                          ) : null;
                        })}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null;
          })
        ) : (
          <p className="text-ink-2 copy-body">
            Every Pokémon here can be caught in one save.
          </p>
        )}
      </SheetSection>

      <SheetSection title="How it holds up">
        <div className="grid gap-3 sm:grid-cols-2">
          <StatTile label="Shared weaknesses" value={pressure.length}>
            {pressure.length
              ? `Watch ${pressure.map((row) => row.attackingType.name).join(", ")}.`
              : "No type hits most of the team."}
          </StatTile>
          <StatTile
            label="Coverage from their types"
            value={`${covered.length} of ${coverage.length}`}
          >
            {covered.length === coverage.length
              ? "Every type has something super effective."
              : `Nothing super effective against ${describeUncovered(coverage)}.`}
          </StatTile>
        </div>
      </SheetSection>

      <SheetSection title="Defensive matchups" action={<TypeMatchupLegend />}>
        <DefensiveMatchupsTable
          caption="How much damage each attacking type does to each Pokémon"
          className="hidden md:block"
          counts={false}
          members={matchupMembers}
          rows={matchups}
        />
        <DefensiveMatchupsList
          className="md:hidden"
          members={matchupMembers}
          rows={matchups}
        />
      </SheetSection>

      <SheetSection title="Coverage from their own types">
        <ul aria-label="Coverage by type" className="flex flex-wrap gap-2">
          {coverage.map((entry) => {
            const names = entry.coveredByFormIds
              .map((formId) => byId.get(formId)?.name)
              .filter(Boolean)
              .join(", ");

            return (
              <li key={entry.type.slug}>
                <TypeCoverageChip
                  type={entry.type}
                  covered={entry.coveredByFormIds.length > 0}
                  spoken={names ? `hit by ${names}` : "not covered"}
                />
              </li>
            );
          })}
        </ul>
      </SheetSection>
    </>
  );
};

type CheckView = "battles" | "team";

const viewDescriptions: Record<CheckView, string> = {
  battles: "An estimate of every battle in the main story.",
  team: "Whether it can be built, and how it holds up. Moves aren't planned yet, so coverage uses each Pokémon's own types.",
};

const reportTitleId = "planner-battle-report-title";

/*
 * Team check's sheet, in two views: the team on its own (can you build it,
 * how it holds up), and the team against its game's Story battles, read the
 * first time that view opens. A battle opens its report in the same sheet,
 * with a way back to the battle's row.
 */
const OpenTeamCheckSheet = ({
  battles: battleInput,
  coverage,
  issues,
  matchups,
  onIncludeExpansion,
  onOpenChange,
  planName,
  team,
}: Omit<PlannerTeamCheckSheetProps, "open">) => {
  const [view, setView] = useState<CheckView>("team");
  const [gap, setGap] = useState(0);
  const [openBattle, setOpenBattle] = useState<StoryMatchupBattle | null>(null);
  const { retry, state } = usePlanBattleCheck({
    enabled: view === "battles" && team.length > 0,
    gap,
    input: battleInput,
  });
  /* Where focus goes once the sheet has swapped its body. */
  const focusTarget = useRef<string | null>(null);

  useEffect(() => {
    const id = focusTarget.current;

    if (id) {
      focusTarget.current = null;
      document.getElementById(id)?.focus();
    }
  });

  const showReport = (battle: StoryMatchupBattle) => {
    focusTarget.current = reportTitleId;
    setOpenBattle(battle);
  };

  const showBattles = () => {
    focusTarget.current = openBattle
      ? getStoryBattleRowId(openBattle.id)
      : null;
    setOpenBattle(null);
  };

  const teamBySlot = battleInput.members.flatMap((member) => {
    const pokemon = team.find((entry) => entry.formId === member.formId);

    return pokemon ? [{ pokemon, slot: member.slot }] : [];
  });

  return (
    <OverlaySheet
      open
      tall
      size="lg"
      onOpenChange={onOpenChange}
      title={openBattle?.name ?? "Team check"}
      /* The report carries the visible title; the sheet is named all the same. */
      titleHidden={Boolean(openBattle)}
      meta={openBattle ? undefined : planName}
      description={openBattle ? undefined : viewDescriptions[view]}
      headPinned
      head={
        openBattle
          ? () => (
              /* Clear of the corner close. */
              <div className="flex min-w-0 pr-14">
                <Button type="button" variant="secondary" onClick={showBattles}>
                  <AppIcon icon={appIcons.actions.back} inline="start" />
                  Back to the battles
                </Button>
              </div>
            )
          : undefined
      }
      toolbar={
        openBattle || !team.length ? undefined : (
          <SegmentedControl<CheckView>
            ariaLabel="What to check"
            variant="segment"
            size="sm"
            options={[
              { label: "The team", value: "team" },
              { label: "Story battles", value: "battles" },
            ]}
            value={view}
            onValueChange={setView}
          />
        )
      }
      bodyClassName="grid content-start gap-6"
    >
      {!team.length ? (
        <p className="text-ink-2 copy-body">
          Add Pokémon to see how they match up.
        </p>
      ) : openBattle ? (
        <section aria-labelledby={reportTitleId}>
          <StoryBattleReport
            battle={openBattle}
            isPlan
            titleId={reportTitleId}
          />
        </section>
      ) : view === "team" ? (
        <PlannerTeamCheck
          coverage={coverage}
          issues={issues}
          matchups={matchups}
          onIncludeExpansion={onIncludeExpansion}
          team={team}
        />
      ) : (
        <PlannerStoryBattles
          gap={gap}
          onGapChange={setGap}
          onRetry={retry}
          onSelect={showReport}
          state={state}
          team={teamBySlot}
        />
      )}
    </OverlaySheet>
  );
};

/* Each opening starts on the team, so the sheet is made anew. */
export const PlannerTeamCheckSheet = ({
  open,
  ...sheet
}: PlannerTeamCheckSheetProps) =>
  open ? <OpenTeamCheckSheet {...sheet} /> : null;
