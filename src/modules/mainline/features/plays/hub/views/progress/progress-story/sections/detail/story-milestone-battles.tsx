import { OpponentAvatar } from "@/modules/reference/features/trainers/components/opponent-avatar";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { PendingData } from "@/shared/components/pending-data";
import { SheetSection } from "@/shared/components/sheet-section";
import { StatusBadge } from "@/shared/components/status-badge";

import type { MatchupState } from "../../data/story-battle-reading";
import type { StoryMatchupBattle } from "../../data/story-matchups-model";
import { matchupStates } from "../battles/story-matchup-state";

/* The row's button id, so focus can come back to it from the battle's report. */
export const getStoryBattleRowId = (battleId: string) =>
  `story-battle-row-${battleId.replace("/", "-")}`;

/* Best first, so a range reads from the best case to the worst. */
const stateOrder: MatchupState[] = ["strong", "balanced", "challenging"];

/*
 * The verdicts across the teams they could bring, best to worst, while the
 * choice that picks it is open; null when they all agree (or there's one).
 */
const getVerdictRange = (battle: StoryMatchupBattle) => {
  const states = new Set(
    battle.versions.flatMap((version) =>
      version.reading?.state ? [version.reading.state] : [],
    ),
  );
  const range = stateOrder.filter((state) => states.has(state));

  return range.length > 1
    ? { best: range[0], worst: range[range.length - 1] }
    : null;
};

/* Where a battle stands, as one chip: won, done or the verdict on it. */
const BattleState = ({ battle }: { battle: StoryMatchupBattle }) => {
  if (battle.state === "won") {
    return (
      <StatusBadge tone="ok" dot={false}>
        <AppIcon icon={appIcons.status.active} />
        {battle.opponentKind === "legendary" ? "Done" : "Won"}
      </StatusBadge>
    );
  }

  const range = getVerdictRange(battle);

  if (range) {
    return (
      <StatusBadge tone="neutral" dot={false}>
        {battle.state === "next" ? (
          <span className="sr-only">Next, </span>
        ) : null}
        <span className="sr-only">Depends on their team: </span>
        {matchupStates[range.best].label} to{" "}
        {matchupStates[range.worst].label.toLowerCase()}
      </StatusBadge>
    );
  }

  const state = battle.reading?.state;

  if (state) {
    return (
      <StatusBadge tone={matchupStates[state].tone} dot={false}>
        <AppIcon icon={matchupStates[state].icon} />
        {battle.state === "next" ? (
          <span className="sr-only">Next, </span>
        ) : null}
        {matchupStates[state].label}
      </StatusBadge>
    );
  }

  return battle.state === "next" ? (
    <StatusBadge tone="neutral">Next</StatusBadge>
  ) : battle.party ? null : (
    /* TODO(v3-data): games without opponent teams in Voydex read no verdict. */
    <PendingData variant="inline" label="No reading" />
  );
};

/*
 * The battles at a milestone, one line each in its sheet: who you face,
 * their kind and levels, and where it stands against your team. Each opens
 * its report in the sheet, where their team and how yours reads against it
 * live.
 */
export const StoryMilestoneBattles = ({
  battles,
  inCard = false,
  onSelect,
}: {
  battles: StoryMatchupBattle[];
  /* Beside the route the stop is a card, so its parts take small labels. */
  inCard?: boolean;
  onSelect: (battle: StoryMatchupBattle) => void;
}) =>
  battles.length ? (
    <SheetSection
      heading={inCard ? "label" : "title"}
      title={battles.length === 1 ? "The battle here" : "Battles here"}
    >
      <ul className="grid gap-2">
        {battles.map((battle) => {
          const lead = battle.party?.pokemon.at(-1) ?? null;

          return (
            <li key={battle.id}>
              <button
                id={getStoryBattleRowId(battle.id)}
                type="button"
                onClick={() => onSelect(battle)}
                className="focus-ring tile-link flex w-full items-center gap-4 text-left"
              >
                <OpponentAvatar
                  ace={
                    lead
                      ? {
                          imageUrl: lead.imageUrl,
                          name: lead.name,
                          typeSlugs: lead.types.map((type) => type.slug),
                        }
                      : null
                  }
                  className="size-10"
                  decorative
                  isTrainer={battle.isTrainer}
                  markClassName="size-5"
                  name={battle.name}
                  portraitUrl={battle.portraitUrl}
                  typeSlug={
                    battle.specialtyTypes[0]?.slug ??
                    lead?.types[0]?.slug ??
                    null
                  }
                />
                <span className="grid min-w-0 flex-1">
                  <b className="text-ink copy-strong truncate">{battle.name}</b>
                  {/* Its kind from a fixed list is a badge; its levels stay words. */}
                  <span className="flex min-w-0 items-center gap-2">
                    {battle.kind ? (
                      <StatusBadge dot={false} className="shrink-0">
                        {battle.kind}
                      </StatusBadge>
                    ) : null}
                    <span className="text-ink-3 copy-meta truncate">
                      {battle.partyLevels}
                    </span>
                  </span>
                </span>
                <BattleState battle={battle} />
                <AppIcon
                  icon={appIcons.actions.next}
                  size="sm"
                  className="text-ink-3 shrink-0"
                />
              </button>
            </li>
          );
        })}
      </ul>
    </SheetSection>
  ) : null;
