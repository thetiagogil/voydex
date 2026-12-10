import { useState } from "react";

import {
  ObjectiveEyebrow,
  ObjectiveWhere,
  objectiveTitleClassNames,
} from "@/modules/mainline/features/plays/shared/components/objective-card";
import { PlayMomentTime } from "@/modules/mainline/features/plays/shared/components/play-moment-time";
import {
  getPlayTeamMemberName,
  getPlayTeamMemberTip,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { TypeName } from "@/modules/mainline/shared/components/type-name";
import { PokemonCard } from "@/modules/reference/features/pokemon/components/pokemon-card";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { getTrainerInitials } from "@/modules/reference/features/trainers/data/trainer-initials";
import {
  PokemonTypeBadge,
  PokemonTypeIcon,
} from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { getItemImageUrl } from "@/modules/reference/features/items/data/item-images";
import type { Type } from "@/modules/reference/types";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { CornerBubble } from "@/shared/components/corner-bubble";
import { ItemIcon } from "@/shared/components/item-icon";
import { PendingData } from "@/shared/components/pending-data";
import { SegmentedControl } from "@/shared/components/segmented-control";
import { SheetSection } from "@/shared/components/sheet-section";
import { StatTile } from "@/shared/components/stat-tile";
import { MoreTip } from "@/shared/components/more-tip";
import {
  TipBody,
  TipCard,
  TipChip,
  TipHead,
  TipMarks,
  TipRow,
  TipRows,
} from "@/shared/components/tip-parts";
import { Button } from "@/shared/components/ui/button";
import { IconTip } from "@/shared/components/icon-tip";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { cn } from "@/shared/utils/cn";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/shared/components/ui/alert";

import {
  countOpponentsWithMoves,
  formatLevelRange,
  getLevelsSentence,
  getPowerUpSentence,
  getTeamLimitWords,
  type StoryBestHit,
  type StoryHitDetail,
  type StoryOpponentKind,
  type StoryOpponentPokemon,
} from "../../data/story-battle-reading";
import type {
  StoryMatchupAlly,
  StoryMatchupBattle,
  StoryMatchupParty,
} from "../../data/story-matchups-model";
import { MatchupStateLabel, matchupStates } from "./story-matchup-state";

/* A small owned Pokémon (v3 `.dh-mon`): its art on the type-tinted sticker. */
const SmallSticker = ({
  decorative = false,
  detail,
  imageUrl,
  name,
  typeSlugs,
}: {
  decorative?: boolean;
  detail?: string | null;
  imageUrl: string | null;
  name: string;
  typeSlugs: readonly (string | null | undefined)[];
}) => (
  <PokemonAvatar
    decorative={decorative}
    detail={detail}
    name={name}
    className="size-12 shrink-0"
    imageUrl={imageUrl}
    typeSlugs={typeSlugs}
  />
);

const formatMultiplier = (multiplier: number) => `${multiplier}×`;

/* Type names as words: "Fire type", "Water and Ground types". */
const formatTypeWords = (names: string[]) =>
  `${names.join(" and ")} type${names.length > 1 ? "s" : ""}`;

/*
 * A matchup tooltip: a head, then a row for each of theirs: its art, name and
 * what it hits with ("Seed Bomb", or "its Dark type" where the moves aren't
 * known), the multiplier on a chip. Red for theirs hitting yours, green for
 * yours landing.
 */
const HitLines = ({
  head,
  hits,
  tone,
}: {
  head: string;
  hits: StoryHitDetail[];
  tone: "danger" | "ok";
}) => (
  <TipCard tone={tone} width="sm">
    <TipHead name={head} />
    <TipBody>
      <TipRows>
        {hits.map((hit) => (
          <TipRow
            key={hit.pokemon.key}
            chip={formatMultiplier(hit.multiplier)}
            detail={
              hit.byType
                ? `${tone === "danger" ? "its " : ""}${formatTypeWords(hit.via)}`
                : hit.via.join(", ")
            }
            leading={
              <PokemonAvatar
                decorative
                name={hit.pokemon.name}
                className="size-8 shrink-0"
                imageUrl={hit.pokemon.imageUrl}
                typeSlugs={hit.pokemon.types.map((type) => type.slug)}
              />
            }
            name={hit.pokemon.name}
            tone={tone}
          />
        ))}
      </TipRows>
    </TipBody>
  </TipCard>
);

/*
 * One of their Pokémon in a matchup cell: its art with how hard the hit is
 * on a small mark, green for yours landing and red for theirs.
 */
const HitMark = ({
  label,
  multiplier,
  pokemon,
  tone,
}: {
  label: string;
  multiplier: number;
  pokemon: StoryOpponentPokemon;
  tone: "danger" | "ok";
}) => (
  <>
    {/* The hit's own tip, round it, names the Pokémon and says more. */}
    <PokemonAvatar
      decorative
      name={pokemon.name}
      noTip="covered"
      className="size-10 shrink-0"
      imageUrl={pokemon.imageUrl}
      typeSlugs={pokemon.types.map((type) => type.slug)}
    />
    <CornerBubble corner="bottom">
      <span
        aria-hidden
        className={cn(
          "bubble copy-mark rounded-full px-1.5 leading-5 text-white tabular-nums",
          tone === "ok" ? "bg-ok-deep" : "bg-danger-deep",
        )}
      >
        {formatMultiplier(multiplier)}
      </span>
    </CornerBubble>
    <span className="sr-only">{label}</span>
  </>
);

/*
 * Best hit (v3): the opponent it lands on hardest (type, move power and the
 * same-type bonus), with how hard on a green mark. Its tooltip lists every
 * one of theirs this Pokémon hits for more than 1×, and with which move, or
 * its type while its moves aren't recorded.
 */
const BestHit = ({
  hit,
  lands,
}: {
  hit: StoryBestHit;
  lands: StoryHitDetail[];
}) => {
  const via = hit.byType ? formatTypeWords([hit.moveName]) : hit.moveName;
  const label = `${via}, ${formatMultiplier(hit.multiplier)} on ${hit.target.name}`;

  return (
    <Tooltip>
      <TooltipTrigger render={<span className="relative inline-flex" />}>
        <HitMark
          label={label}
          multiplier={hit.multiplier}
          pokemon={hit.target}
          tone="ok"
        />
      </TooltipTrigger>
      <TooltipContent variant={lands.length > 1 ? "card" : "tag"}>
        {lands.length > 1 ? (
          <HitLines
            head={`Lands on ${lands.length} of theirs`}
            hits={lands}
            tone="ok"
          />
        ) : (
          label
        )}
      </TooltipContent>
    </Tooltip>
  );
};

/*
 * Weak to: the one of theirs that hits this Pokémon hardest for 2× or more,
 * by its moves (or its types without them), on a red mark; its tooltip names
 * each of theirs that does and with what. Where Voydex doesn't have their
 * team, the types of their specialty that hit it.
 */
const WeakTo = ({
  takes,
  weakTo,
}: {
  takes: StoryHitDetail[];
  weakTo: Type[];
}) => {
  const [hardest] = takes;

  if (!hardest) {
    return (
      <PokemonTypeList
        types={weakTo}
        badgeDisplay="icon"
        badgeSize="sm"
        className="flex flex-wrap gap-1"
      />
    );
  }

  const via = hardest.byType
    ? `its ${formatTypeWords(hardest.via)}`
    : hardest.via.join(", ");
  const label = `${hardest.pokemon.name}: ${via}, ${formatMultiplier(hardest.multiplier)}`;

  return (
    <Tooltip>
      <TooltipTrigger render={<span className="relative inline-flex" />}>
        <HitMark
          label={label}
          multiplier={hardest.multiplier}
          pokemon={hardest.pokemon}
          tone="danger"
        />
      </TooltipTrigger>
      <TooltipContent variant="card">
        <HitLines
          head={`Weak to ${takes.length === 1 ? "one" : takes.length} of theirs`}
          hits={takes}
          tone="danger"
        />
      </TooltipContent>
    </Tooltip>
  );
};

/* A list of types in a sentence: "Ice, Ground, Fire or Fighting". */
/* How many types a sentence names before "or 3 more", which opens the rest. */
const shownTypeNames = 4;

export const TypeNames = ({ types }: { types: Type[] }) => {
  const shown = types.slice(0, shownTypeNames);
  const rest = types.slice(shownTypeNames);

  return (
    <>
      {shown.map((type, index) => (
        <span key={type.slug}>
          {index === 0
            ? null
            : index === shown.length - 1 && !rest.length
              ? " or "
              : ", "}
          <TypeName size="sm" type={type} className="align-[-1px]" />
        </span>
      ))}
      {rest.length ? (
        <>
          {" or "}
          <MoreTip
            count={rest.length}
            label={`${rest.length} more ${rest.length === 1 ? "type" : "types"}`}
            content={
              <TipCard width="sm">
                <TipHead name="Also weak to" />
                <TipBody>
                  <TipMarks>
                    {rest.map((type) =>
                      isPokemonTypeSlug(type.slug) ? (
                        <PokemonTypeBadge
                          key={type.slug}
                          type={type.slug}
                          label={type.name}
                          size="sm"
                        />
                      ) : (
                        <TipChip key={type.slug}>{type.name}</TipChip>
                      ),
                    )}
                  </TipMarks>
                </TipBody>
              </TipCard>
            }
          />
        </>
      ) : null}
    </>
  );
};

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
    levels: (range: string | null) =>
      `It's ${range}. Your team's levels aren't recorded yet.`,
    moves: {
      none: "Its moves aren't in Voydex, so this reads its types against your recorded moves.",
      /* One Pokémon: its moves are known or they aren't. */
      some: () => null,
    },
    opponentTitle: "The Pokémon",
    specialty: ["Type", "Types"],
    weakness: "It's weak to",
  },
  trainer: {
    doneLabel: "Won",
    doneNote:
      "Voydex keeps who you faced as part of your journey. It reads matchups only for battles still ahead: the team you travel with now isn't the one that won this.",
    levels: (range: string | null) =>
      `Their team is ${range}. Your team's levels aren't recorded yet.`,
    moves: {
      none: "Their moves aren't in Voydex, so this reads their types against your recorded moves.",
      some: (known: number, count: number) =>
        `Voydex has the moves of ${known} of their ${count} Pokémon and reads the others by their types.`,
    },
    opponentTitle: "Their team",
    specialty: ["Specialty", "Specialties"],
    weakness: "Some of them are weak to",
  },
} as const;

/*
 * Marks on a card's level line for how one of their Pokémon powers up: its
 * Tera Type as a Tera jewel (the type's icon on a diamond in its colour, so
 * it never reads as one of its own round type dots), and the item it holds
 * as its sprite, a Z-Crystal's bigger. The sentence under the team says the
 * same in words.
 */
const OpponentMarks = ({ pokemon }: { pokemon: StoryOpponentPokemon }) => {
  const teraSlug =
    pokemon.teraType && isPokemonTypeSlug(pokemon.teraType.slug)
      ? pokemon.teraType.slug
      : null;

  return (
    <>
      {teraSlug && pokemon.mechanic ? (
        <span
          role="img"
          aria-label={pokemon.mechanic.label}
          style={getPokemonTypeCssVariables(teraSlug)}
          className="relative grid size-5 place-items-center"
        >
          <span
            aria-hidden
            className="absolute size-3.5 rotate-45 rounded-[3px] bg-(--t)"
          />
          <PokemonTypeIcon
            type={teraSlug}
            className="relative size-2.5 text-white"
          />
        </span>
      ) : null}
      {pokemon.heldItem ? (
        <span role="img" aria-label={`Holds ${pokemon.heldItem.name}`}>
          <ItemIcon
            kind="held"
            name={pokemon.heldItem.name}
            src={getItemImageUrl(pokemon.heldItem.slug)}
            /* A Z-Crystal's art is thin, so it needs the bigger box to read. */
            className={
              pokemon.mechanic?.kind === "z-move" ? "-my-1" : "my-0 size-5"
            }
          />
        </span>
      ) : null}
    </>
  );
};

/*
 * The back of one of their cards: what it knows, each move on its type's
 * icon, at the card's own size so flipping never moves the row. A move its
 * Z-Crystal turns into a Z-Move carries the crystal's sprite.
 */
const OpponentMoves = ({ pokemon }: { pokemon: StoryOpponentPokemon }) => (
  <div className="plain-card flex h-full min-w-0 flex-col gap-1 rounded-lg px-2 pt-2 pb-2 text-left">
    {/* Its level stays on the front; the back names whose moves these are. */}
    <p className="text-ink-3 copy-mark truncate px-1">{pokemon.name}</p>
    {pokemon.moves.length ? (
      <ul className="grid gap-0.5">
        {pokemon.moves.map((move) => {
          const typeSlug =
            move.type && isPokemonTypeSlug(move.type.slug)
              ? move.type.slug
              : null;

          return (
            <li
              key={move.slug}
              style={getPokemonTypeCssVariables(typeSlug)}
              className="copy-mark flex min-w-0 items-center gap-1.5 rounded-sm bg-[color-mix(in_oklab,var(--t)_12%,var(--surface))] px-1.5 py-0.5 leading-tight"
            >
              {typeSlug ? (
                /* On phones the tint carries the type; the icon's name stays for screen readers. */
                <PokemonTypeBadge
                  type={typeSlug}
                  label={move.type?.name}
                  display="icon"
                  size="sm"
                  className="max-sm:sr-only"
                />
              ) : null}
              <span className="min-w-0 wrap-break-word">{move.name}</span>
              {move.zMoveName && pokemon.heldItem ? (
                <IconTip
                  label={move.zMoveName}
                  trigger={
                    <span
                      role="img"
                      aria-label={`Becomes ${move.zMoveName} with ${pokemon.heldItem.name}`}
                      className="-my-1 ml-auto inline-flex shrink-0"
                    >
                      <ItemIcon
                        kind="held"
                        name={pokemon.heldItem.name}
                        src={getItemImageUrl(pokemon.heldItem.slug)}
                        className="my-0 size-6"
                      />
                    </span>
                  }
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    ) : (
      <p className="text-ink-3 copy-meta px-1">
        Its moves aren&apos;t in Voydex.
      </p>
    )}
  </div>
);

/*
 * Their team (v3 `.opp`), or an ally's beside you: the app's Pokémon card
 * with less on it. With `showMoves` each card flips over to what it knows;
 * the face away from you is hidden from screen readers and the keyboard, and
 * the card keeps its place, lifting with both faces.
 */
const BattleTeam = ({
  party,
  showMoves,
}: {
  party: StoryMatchupParty;
  showMoves: boolean;
}) => {
  const powerUps = party.pokemon.flatMap(
    (pokemon) => getPowerUpSentence(pokemon) ?? [],
  );
  /* Without any of their moves there is no back to turn to. */
  const hasBacks = countOpponentsWithMoves(party.pokemon) > 0;

  return (
    <>
      {party.note ? <p className="text-ink-2 copy-meta">{party.note}</p> : null}
      {/*
       * Three across; on a phone one row you swipe, edge to edge in the
       * sheet, a little of the next
       * card showing so the row says it goes on.
       */}
      <ul className="max-md:no-scrollbar grid grid-cols-3 gap-2 max-md:-mx-5 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:scroll-px-5 max-md:overflow-x-auto max-md:px-5 max-md:pb-1">
        {party.pokemon.map((pokemon) => (
          <li
            key={pokemon.key}
            className="min-w-0 transition-transform duration-150 perspective-[60rem] hover:-translate-y-0.75 max-md:w-[30%] max-md:shrink-0 max-md:snap-start"
          >
            <div
              className={cn(
                "grid h-full grid-cols-1 transition-transform duration-500 ease-out transform-3d",
                showMoves && "transform-[rotateY(180deg)]",
              )}
            >
              <div
                aria-hidden={showMoves || undefined}
                inert={showMoves}
                /* An explicit turn keeps the front in the 3D scene, so its back hides. */
                className="min-w-0 transform-[rotateY(0deg)] [grid-area:1/1] backface-hidden"
              >
                <PokemonCard
                  size="sm"
                  imageAlt=""
                  imageUrl={pokemon.imageUrl}
                  name={pokemon.name}
                  number={`Lv. ${pokemon.level}`}
                  types={pokemon.types}
                  marks={
                    pokemon.teraType || pokemon.heldItem ? (
                      <OpponentMarks pokemon={pokemon} />
                    ) : null
                  }
                  /* The card's place lifts instead, carrying both faces. */
                  className="hover:translate-y-0"
                />
              </div>
              {hasBacks ? (
                <div
                  aria-hidden={!showMoves || undefined}
                  inert={!showMoves}
                  className="min-w-0 transform-[rotateY(180deg)] [grid-area:1/1] backface-hidden"
                >
                  <OpponentMoves pokemon={pokemon} />
                </div>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      {powerUps.length ? (
        <p className="text-ink-2 copy-meta">{powerUps.join(" ")}</p>
      ) : null}
    </>
  );
};

/* "Carmine", "Korrina and Taunie / Urbain". */
const joinWords = (words: string[]) =>
  words.length > 1
    ? `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`
    : (words[0] ?? "");

/*
 * Who fights beside you in the battle and with what: each ally's team, as
 * theirs is shown, and a line on how the verdict counts them.
 */
const BesideYou = ({
  allies,
  isWon,
}: {
  allies: StoryMatchupAlly[];
  isWon: boolean;
}) => {
  const whose = joinWords(allies.map((ally) => `${ally.name}'s`));

  return (
    <SheetSection
      className="mt-9 gap-3"
      title="Beside you"
      aside={joinWords(allies.map((ally) => ally.name))}
    >
      <p className="text-ink-2 copy-note">
        {isWon
          ? `${whose} Pokémon fought beside yours.`
          : `${whose} Pokémon fight beside yours, and the verdict counts them with your team.`}
      </p>
      {allies.map((ally) => (
        <div key={ally.name} className="grid min-w-0 gap-2">
          {allies.length > 1 ? (
            <p className="text-ink-3 copy-label">{ally.name}</p>
          ) : null}
          <BattleTeam party={ally} showMoves={false} />
        </div>
      ))}
    </SheetSection>
  );
};

/* The footnote on what the reading reads them by: their moves, their types, or both. */
/* One of yours in "Your team": its role, best hit and what it is weak to. */
const TeamRow = ({
  hasParty,
  reading: { bestHit, lands, member, role, takes, weakTo },
}: {
  /* Their team is in Voydex, so it has a role and a best hit to read. */
  hasParty: boolean;
  reading: StoryMatchupBattle["members"][number];
}) => {
  const name = getPlayTeamMemberName(member);

  return (
    <tr className="align-middle">
      <th scope="row" className="py-2 pr-2 font-normal">
        <span className="flex min-w-0 items-center gap-2">
          <SmallSticker decorative {...getPlayTeamMemberTip(member)} />
          <span className="grid min-w-0">
            <b className="copy-strong truncate">{name}</b>
            {member.level ? (
              <span className="text-ink-3 copy-meta tabular-nums">
                Lv. {member.level}
              </span>
            ) : null}
          </span>
        </span>
      </th>
      {hasParty ? (
        <td className="text-13 py-2">
          {role ? (
            <MatchupStateLabel state={role}>
              {matchupStates[role].role}
            </MatchupStateLabel>
          ) : (
            <span className="text-ink-3 font-bold">Not recorded</span>
          )}
        </td>
      ) : null}
      <td className="py-2">
        {bestHit ? (
          <BestHit hit={bestHit} lands={lands} />
        ) : hasParty ? (
          <span className="text-ink-3 copy-label">None</span>
        ) : (
          /* TODO(v3-data): best hit needs the opponent's team, which Voydex doesn't have for this game. */
          <PendingData variant="inline" label="Not yet" />
        )}
      </td>
      <td className="py-2">
        {takes.length || weakTo.length ? (
          <WeakTo takes={takes} weakTo={weakTo} />
        ) : (
          <span className="text-ink-3 copy-label">None</span>
        )}
      </td>
    </tr>
  );
};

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
 * One battle's report (v3 `.enc-report`). A battle won keeps who you faced,
 * their team and the team you had then, and no reading. A battle ahead
 * reads your active team against their team: the verdict, each of your
 * Pokémon's role and best hit, and the levels. Where Voydex doesn't have
 * their team, it reads the opponent's specialty only.
 */
export const StoryBattleReport = ({
  battle: source,
  titleId,
}: {
  battle: StoryMatchupBattle;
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

  return (
    <div className="min-w-0">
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
        ) : null}
        <div className="min-w-0">
          <ObjectiveEyebrow
            icon={isWon ? appIcons.status.active : appIcons.milestones.story}
          >
            {isWon ? (
              <>
                {wording.doneLabel}
                {battle.completedAt ? (
                  <>
                    {" "}
                    <PlayMomentTime value={battle.completedAt} format="date" />
                  </>
                ) : null}
              </>
            ) : battle.state === "next" ? (
              "Next objective"
            ) : (
              "Still ahead"
            )}{" "}
            · {battle.kind}
            {battle.isOptional && opponentKind === "legendary"
              ? " · Optional"
              : null}
          </ObjectiveEyebrow>
          <h2
            id={titleId}
            tabIndex={-1}
            className={objectiveTitleClassNames.md}
          >
            {battle.name}
          </h2>
          {battle.where ? (
            <ObjectiveWhere>{battle.where}</ObjectiveWhere>
          ) : null}
        </div>
      </div>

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
          <AppIcon icon={matchupStates[reading.state].icon} />
          <AlertTitle className="text-15">
            {matchupStates[reading.state].label}
          </AlertTitle>
          <AlertDescription className="text-ink-2 copy-note">
            {reading.summary}
            {/* A phone keeps the verdict to its one sentence. */}
            {reading.missing.length ? (
              <span className="max-md:hidden">
                {` A rough read: record your team's ${reading.missing.join(" and ")} for a closer one.`}
              </span>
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
        {version ? (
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
              onValueChange={(key) =>
                setVersionPick({ battleId: source.id, key })
              }
            />
          </div>
        ) : null}
        {battle.specialtyTypes.length ? (
          <div className="text-ink-2 copy-note mb-3 flex flex-wrap items-center gap-2">
            {wording.specialty[battle.specialtyTypes.length > 1 ? 1 : 0]}
            <PokemonTypeList
              types={battle.specialtyTypes}
              badgeDisplay="icon-label"
              badgeSize="sm"
              className="contents"
            />
          </div>
        ) : null}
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
            {wording.weakness} <TypeNames types={reading.uncoveredTypes} />, and
            none of your moves is one of those types.
          </p>
        ) : null}
      </SheetSection>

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
                    <SmallSticker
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
              <table className="w-full table-fixed border-collapse text-left">
                <thead>
                  <tr className="text-ink-3 copy-mark">
                    <th scope="col" className="w-[38%] pb-2 font-extrabold">
                      <span className="sr-only">Pokémon</span>
                    </th>
                    {party ? (
                      <th scope="col" className="w-[28%] pb-2 font-extrabold">
                        Role
                      </th>
                    ) : null}
                    <th
                      scope="col"
                      className={cn(
                        "pb-2 font-extrabold",
                        party ? "w-[16%]" : null,
                      )}
                    >
                      Best hit
                    </th>
                    <th scope="col" className="pb-2 font-extrabold">
                      Weak to
                    </th>
                  </tr>
                </thead>
                {teamGroups.map((group) => (
                  <tbody key={group.label} className="divide-line divide-y">
                    {limitWords ? (
                      <tr>
                        <th
                          scope="colgroup"
                          colSpan={party ? 4 : 3}
                          className="text-ink-2 copy-label pt-4 pb-1"
                        >
                          {group.label}
                        </th>
                      </tr>
                    ) : null}
                    {group.rows.map((row) => (
                      <TeamRow
                        key={row.member.play_pokemon_id}
                        hasParty={Boolean(party)}
                        reading={row}
                      />
                    ))}
                  </tbody>
                ))}
              </table>
            ) : (
              <p className="text-ink-2 copy-note">
                Add Pokémon to your active team to read this battle.
              </p>
            )}
          </SheetSection>
          {/* A phone reads the levels in the verdict's sentence. */}
          <SheetSection className="mt-9 gap-3 max-md:hidden" title="Levels">
            {reading?.levels ? (
              <>
                <MatchupStateLabel
                  state={reading.levels.state}
                  className="text-15"
                >
                  {getLevelsSentence(reading.levels, opponentKind)}
                </MatchupStateLabel>
                <div className="grid grid-cols-2 gap-2">
                  <StatTile
                    label="Your team"
                    value={formatLevelRange(reading.levels.team)}
                  />
                  <StatTile
                    label={battle.name}
                    value={formatLevelRange(reading.levels.their)}
                  />
                </div>
              </>
            ) : party ? (
              <p className="text-ink-2 copy-note">
                {wording.levels(battle.partyLevels)}
              </p>
            ) : (
              <PendingData
                label="Their levels aren't in Voydex yet"
                note="Your team's levels show beside each Pokémon above."
              />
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
