import { useState } from "react";

import { StatusBadge } from "@/shared/components/labels/status-badge";
import { objectiveTitleClassNames } from "@/modules/mainline/features/plays/shared/components/objective-card";
import { PlayMomentTime } from "@/modules/mainline/features/plays/shared/components/play-moment-time";
import { TypeName } from "@/modules/mainline/shared/components/type-name";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { getTrainerInitials } from "@/modules/reference/features/trainers/data/trainer-initials";
import type { Type } from "@/modules/reference/types";
import { AppIcon } from "@/shared/components/labels/app-icon";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { PendingData } from "@/shared/components/surfaces/pending-data";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { CutList } from "@/shared/components/surfaces/cut-list";
import { Button } from "@/shared/components/ui/button";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/shared/components/ui/alert";

import {
  countOpponentsWithMoves,
  formatLevelRange,
  getTeamLimitWords,
  type StoryFight,
  type StoryOpponentKind,
  type StoryOpponentPokemon,
} from "../../data/story-battle-reading";
import type { StoryMatchupBattle } from "../../data/story-matchups-model";
import { LoneMoves, LoneWeaknesses } from "./story-battle-lone";
import { BattleTeam, BesideYou } from "./story-battle-opponents";
import { StoryBattleReplay, WatchBattleButton } from "./story-battle-replay";
import { StoryBattleTeam } from "./story-battle-team";
import { matchupStates } from "./story-matchup-state";

export const getWatchButtonId = (battleId: string) =>
  `story-watch-battle-${battleId}`;

/* A list of types in a sentence: "Ice, Ground, Fire or Fighting". */
/* How many types a sentence names before "or 3 more", which opens the rest. */
const shownTypeNames = 4;

export const TypeNames = ({ types }: { types: Type[] }) => (
  <CutList
    items={types.map((type) => ({
      key: type.slug,
      node: <TypeName size="sm" type={type} className="align-[-1px]" />,
    }))}
    join="or"
    noun="types"
    shown={shownTypeNames}
  />
);

/* Why a battle you don't fight with your team has no reading. */
const playerSideNotes = {
  "lent-pokemon":
    "You battle with a Pokémon lent for this fight, not your team, so there's no reading.",
  "not-a-battle":
    "This is mostly dodging and throwing balms, not a battle with your team, so there's no reading.",
  "one-own-pokemon":
    "Only one of your Pokémon can fight here, not your team, so there's no reading.",
} as const;

/* The words that change when the opponent is one legendary, not a team. */
const reportWording = {
  legendary: {
    doneLabel: "Done",
    doneNote:
      "Voydex keeps who you met as part of your journey. It reads matchups only for encounters still ahead: the team you travel with now isn't the one you had then.",
    moves: {
      none: "Its moves aren't in Voydex, so this reads its types against your moves.",
      /* One Pokémon: its moves are known or they aren't. */
      some: () => null,
    },
    opponentTitle: "The Pokémon",
    weakness: "It's weak to",
  },
  trainer: {
    doneLabel: "Won",
    doneNote:
      "Voydex keeps who you faced as part of your journey. It reads matchups only for battles still ahead: the team you travel with now isn't the one that won this.",
    moves: {
      none: "Their moves aren't in Voydex, so this reads their types against your moves.",
      some: (known: number, count: number) =>
        `Voydex has the moves of ${known} of their ${count} Pokémon and reads the others by their types.`,
    },
    opponentTitle: "Their team",
    weakness: "Some of them are weak to",
  },
} as const;

const getMovesNote = (
  notes: (typeof reportWording)[StoryOpponentKind]["moves"],
  their: StoryOpponentPokemon[],
) => {
  const known = countOpponentsWithMoves(their);

  /* Said only where the reading falls back on types; their moves are the norm. */
  return known === 0
    ? notes.none
    : known === their.length
      ? null
      : notes.some(known, their.length);
};

/*
 * The sheet's top: who you face (a trainer's portrait, or the Pokémon
 * itself where you meet one alone), its name, with the Pokémon's level
 * beside it, then what kind of battle it is and its types as badges, and
 * where it happens in full. A battle won says when.
 */
const ReportTop = ({
  battle,
  lone,
  titleId,
}: {
  battle: StoryMatchupBattle;
  lone: StoryOpponentPokemon | null;
  titleId: string;
}) => {
  const wording = reportWording[battle.opponentKind];
  const types = lone ? lone.types : battle.specialtyTypes;

  return (
    <div className="grid gap-3">
      <div className="flex items-start gap-4">
        {battle.isTrainer ? (
          <PokemonAvatar
            art="portrait"
            className="size-16 shrink-0"
            decorative
            imageUrl={battle.portraitUrl}
            letters={getTrainerInitials(battle.name)}
            name={battle.name}
            tint={battle.specialtyTypes[0]?.slug ?? null}
            typeSlugs={[]}
          />
        ) : lone ? (
          <PokemonAvatar
            className="size-16 shrink-0"
            decorative
            imageUrl={lone.imageUrl}
            name={lone.name}
            typeSlugs={lone.types.map((type) => type.slug)}
          />
        ) : null}
        <div className="min-w-0">
          {/* A Pokémon met alone has its level beside its name, as its card would. */}
          <div className="flex flex-wrap items-baseline gap-x-2">
            <h2
              id={titleId}
              tabIndex={-1}
              className={objectiveTitleClassNames.md}
            >
              {battle.name}
            </h2>
            {lone ? (
              <span className="text-ink-3 copy-strong tabular-nums">
                Lv. {lone.level}
              </span>
            ) : null}
          </div>
          {/* What kind of battle and its types, as badges. */}
          <div className="flex flex-wrap items-center gap-2">
            {battle.state === "won" ? (
              <StatusBadge tone="ok">
                {wording.doneLabel}
                {battle.completedAt ? (
                  <>
                    {" "}
                    <PlayMomentTime value={battle.completedAt} format="date" />
                  </>
                ) : null}
              </StatusBadge>
            ) : null}
            {battle.kind ? (
              <StatusBadge dot={false}>{battle.kind}</StatusBadge>
            ) : null}
            {battle.isOptional ? (
              <StatusBadge dot={false}>Optional</StatusBadge>
            ) : null}
            {types.length ? (
              <PokemonTypeList
                types={types}
                badgeDisplay="icon-label"
                badgeSize="sm"
                className="contents"
              />
            ) : null}
          </div>
        </div>
      </div>
      {battle.where ? (
        <p className="text-ink-2 copy-note">{battle.where}</p>
      ) : null}
    </div>
  );
};

/*
 * One battle's report (v3 `.enc-report`). A battle won keeps who you faced,
 * their team and the team you had then, and no reading. A battle ahead
 * reads your active team against their team: the verdict with both teams'
 * levels, and each of your Pokémon's role, best hit and weakness. Where you
 * meet one Pokémon alone, its moves and every type it is weak to stand in
 * for a team's cards. Where Voydex doesn't have their team, it reads the
 * opponent's specialty only.
 */
export const StoryBattleReport = ({
  battle: source,
  isPlan = false,
  onWatch,
  titleId,
}: {
  battle: StoryMatchupBattle;
  /* The team is a Plan's, not a Play's: nothing is recorded, and nobody may have joined yet. */
  isPlan?: boolean;
  /* Shows the battle turn by turn in place; without it, in a dialog. */
  onWatch?: (fight: StoryFight) => void;
  titleId: string;
}) => {
  /*
   * While the choice that picks their team isn't recorded, the team picked
   * here (the first until you pick another) is the one the report reads.
   */
  const [versionPick, setVersionPick] = useState<{
    battleId: string;
    key: string;
  } | null>(null);
  const version =
    source.versions.find(
      (candidate) =>
        versionPick?.battleId === source.id &&
        candidate.key === versionPick.key,
    ) ??
    source.versions[0] ??
    null;
  const battle: StoryMatchupBattle = version
    ? {
        ...source,
        allies: version.allies,
        members: version.members,
        party: version.party,
        partyLevels: version.partyLevels,
        reading: version.reading,
      }
    : source;
  const isWon = battle.state === "won";
  const { opponentKind, party, reading } = battle;
  const wording = reportWording[opponentKind];
  /* A Pokémon met alone: its moves and weaknesses stand in for a team's cards. */
  const lone =
    !battle.isTrainer && party?.pokemon.length === 1 ? party.pokemon[0] : null;
  /* What the reading reads them by, where that isn't simply their moves. */
  const footnote = party
    ? getMovesNote(wording.moves, party.pokemon)
    : "\u201cWeak to\u201d reads their specialty against each Pokémon's own types.";
  /* Which battle's cards are turned to their moves, so another battle opens on its faces. */
  const [movesShownFor, setMovesShownFor] = useState<string | null>(null);
  const showMoves = movesShownFor === battle.id;
  const hasMoves = party ? countOpponentsWithMoves(party.pokemon) > 0 : false;
  /* Where you bring only some of your team: the pick the verdict reads first, then the rest. */
  const picked = reading?.picked ?? null;
  const bestLead =
    reading && reading.lead !== null
      ? (battle.members[reading.lead]?.member.species_name ?? null)
      : null;
  const limitWords =
    battle.teamSizeLimit && picked
      ? getTeamLimitWords(battle.teamSizeLimit)
      : null;
  const teamGroups =
    limitWords && picked
      ? [
          {
            label: limitWords.pick,
            rows: picked.flatMap((index) => battle.members[index] ?? []),
          },
          {
            label: "The rest of your team",
            rows: battle.members.filter((_, index) => !picked.includes(index)),
          },
        ]
      : [{ label: "Your team", rows: battle.members }];
  const versionPicker = version ? (
    <div className="mb-2 grid gap-2">
      <p className="text-ink-2 copy-note">{source.versionsNote}</p>
      <SegmentedControl
        ariaLabel="Their team"
        size="sm"
        variant="pills"
        selectedTone="strong"
        options={source.versions.map((candidate) => ({
          label: candidate.label,
          value: candidate.key,
        }))}
        value={version.key}
        onValueChange={(key) => setVersionPick({ battleId: source.id, key })}
      />
    </div>
  ) : null;

  return (
    <div className="min-w-0">
      <ReportTop battle={battle} lone={lone} titleId={titleId} />

      {isWon ? null : battle.playerSide !== "own-team" ? (
        <p className="text-ink-2 copy-note mt-5">
          {playerSideNotes[battle.playerSide]}
        </p>
      ) : reading?.state ? (
        <Alert
          role="status"
          variant={matchupStates[reading.state].alert}
          className="mt-5"
        >
          {/* In its title's size, so it sits on the title's line. */}
          <AppIcon
            icon={matchupStates[reading.state].icon}
            className="text-15"
          />
          <AlertTitle className="text-15">
            {matchupStates[reading.state].label}
          </AlertTitle>
          <AlertDescription className="text-ink-2 copy-note">
            {reading.summary}
            {bestLead ? ` Best with ${bestLead} first.` : null}
            {/* A phone keeps the verdict to its one sentence. */}
            {reading.missing.length && !isPlan ? (
              <span className="max-md:hidden">
                {` A rough read: record your team's ${reading.missing.join(" and ")} for a closer one.`}
              </span>
            ) : null}
            {reading.realTime ? (
              <span className="max-md:hidden">
                {
                  " A rough estimate, as dodging and Plus Moves can turn a Z-A battle."
                }
              </span>
            ) : null}
            {reading.levels ? (
              <FactRow
                as="div"
                className="text-ink copy-label mt-1.5"
                facts={[
                  `Your team ${formatLevelRange(reading.levels.team)}`,
                  `${battle.name} ${formatLevelRange(reading.levels.their)}`,
                ]}
              />
            ) : null}
          </AlertDescription>
        </Alert>
      ) : party ? null : (
        <PendingData
          className="mt-4"
          label="No reading yet"
          note="How you'd fare needs their team, which isn't in Voydex yet."
        />
      )}

      {isWon ||
      battle.playerSide !== "own-team" ||
      !reading?.fight ? null : onWatch ? (
        <WatchBattleButton
          id={getWatchButtonId(battle.id)}
          className="mt-3"
          onClick={() => {
            if (reading.fight) onWatch(reading.fight);
          }}
        />
      ) : (
        <StoryBattleReplay
          /* Another battle, or another of its teams, starts from its own beginning. */
          key={`${battle.id}:${version?.key ?? ""}`}
          className="mt-3"
          fight={reading.fight}
          opponentName={battle.name}
        />
      )}

      {lone ? (
        <>
          {versionPicker}
          <LoneMoves pokemon={lone} />
          {isWon || battle.playerSide !== "own-team" ? null : (
            <LoneWeaknesses
              members={battle.members}
              weaknesses={reading?.weaknesses ?? []}
            />
          )}
        </>
      ) : (
        <SheetSection
          className="mt-9 gap-3"
          title={wording.opponentTitle}
          action={
            hasMoves ? (
              <Button
                variant="secondary"
                aria-pressed={showMoves}
                onClick={() => setMovesShownFor(showMoves ? null : battle.id)}
              >
                Show moves
              </Button>
            ) : null
          }
        >
          {versionPicker}
          {party ? (
            <BattleTeam party={party} showMoves={showMoves} />
          ) : (
            <PendingData
              label="Their Pokémon aren't in Voydex yet"
              note="Voydex knows who you face, not their team."
            />
          )}
          {reading?.uncoveredTypes.length ? (
            <p className="text-ink-2 copy-note max-md:hidden">
              {wording.weakness} <TypeNames types={reading.uncoveredTypes} />,
              and none of your moves is one of those types.
            </p>
          ) : null}
        </SheetSection>
      )}

      {battle.allies.length && battle.playerSide === "own-team" ? (
        <BesideYou allies={battle.allies} isWon={isWon} />
      ) : null}

      {isWon ? (
        <>
          {battle.teamThen.length ? (
            <SheetSection className="mt-9 gap-3" title="Your team then">
              <ul className="flex flex-wrap gap-2">
                {battle.teamThen.map((member) => (
                  <li key={member.position}>
                    <PokemonAvatar
                      className="size-12 shrink-0"
                      imageUrl={member.imageUrl}
                      name={member.formName ?? member.speciesName}
                      typeSlugs={member.typeSlugs}
                    />
                  </li>
                ))}
              </ul>
            </SheetSection>
          ) : null}
          <p className="text-ink-3 copy-meta mt-5">{wording.doneNote}</p>
        </>
      ) : battle.playerSide !== "own-team" ? null : (
        <>
          <SheetSection className="mt-9 gap-3" title="Your team">
            {limitWords ? (
              <p className="text-ink-2 copy-note">{limitWords.note}</p>
            ) : null}
            {battle.members.length ? (
              <StoryBattleTeam
                groups={teamGroups}
                hasGroups={Boolean(limitWords)}
                hasParty={Boolean(party)}
                onlyName={lone ? lone.name : null}
              />
            ) : (
              <p className="text-ink-2 copy-note">
                {isPlan
                  ? "Nobody on this team has joined by this battle."
                  : "Add Pokémon to your active team to read this battle."}
              </p>
            )}
          </SheetSection>
          {footnote ? (
            <p className="text-ink-3 copy-meta mt-5 max-md:hidden">
              {footnote}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
};
