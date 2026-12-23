import { getItemImageUrl } from "@/modules/reference/features/items/data/item-images";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { getPokemonTypeColour } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { OpponentAvatar } from "@/modules/reference/features/trainers/components/opponent-avatar";
import { ItemIcon } from "@/shared/components/labels/item-icon";
import {
  TipBody,
  TipCard,
  TipHead,
  TipMarks,
  TipRow,
  TipRows,
} from "@/shared/components/tips/tip-parts";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { cn } from "@/shared/utils/cn";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { PendingData } from "@/shared/components/surfaces/pending-data";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { StatusBadge } from "@/shared/components/labels/status-badge";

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
 * The same in a line of its own: from a tablet up the chip with its word,
 * and on a phone the verdict's icon alone, so who you face keeps the line.
 * The word is still read out there.
 */
const BattleLineState = ({ battle }: { battle: StoryMatchupBattle }) => {
  const range = getVerdictRange(battle);
  const states =
    battle.state === "won"
      ? []
      : range
        ? [range.best, range.worst]
        : battle.reading?.state
          ? [battle.reading.state]
          : [];
  const icons =
    battle.state === "won"
      ? [{ icon: appIcons.status.active, text: "text-ok-deep" }]
      : states.map((state) => matchupStates[state]);

  return icons.length ? (
    <span className="flex shrink-0 items-center gap-1">
      {icons.map(({ icon, text }) => (
        <AppIcon
          key={text}
          icon={icon}
          aria-hidden
          className={cn("size-5 md:hidden", text)}
        />
      ))}
      <span className="max-md:sr-only">
        <BattleState battle={battle} />
      </span>
    </span>
  ) : (
    <BattleState battle={battle} />
  );
};

/* Their lead in the picture's corner: the Pokémon they send out last, their ace. */
const BattleFace = ({
  battle,
  className,
  markClassName,
}: {
  battle: StoryMatchupBattle;
  className: string;
  markClassName: string;
}) => {
  const lead = battle.party?.pokemon.at(-1) ?? null;

  return (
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
      className={className}
      decorative
      isTrainer={battle.isTrainer}
      markClassName={markClassName}
      name={battle.name}
      portraitUrl={battle.portraitUrl}
      typeSlug={battle.specialtyTypes[0]?.slug ?? lead?.types[0]?.slug ?? null}
    />
  );
};

/*
 * Who you face, under the pointer: their picture, name and specialty, then
 * their team, each with its types, the item it holds and its level. In the
 * colour of their specialty, or of their ace without one.
 */
const BattleTip = ({ battle }: { battle: StoryMatchupBattle }) => {
  const team = battle.party?.pokemon ?? [];
  const tintSlug =
    battle.specialtyTypes[0]?.slug ?? team.at(-1)?.types[0]?.slug ?? null;

  return (
    <TipCard tint={getPokemonTypeColour(tintSlug)} width="sm">
      <TipHead
        leading={
          <BattleFace
            battle={battle}
            className="size-16"
            markClassName="size-6"
          />
        }
        marks={
          battle.specialtyTypes.length ? (
            <TipMarks>
              <PokemonTypeList
                types={battle.specialtyTypes}
                badgeDisplay="icon-label"
                badgeSize="sm"
                className="contents"
              />
            </TipMarks>
          ) : null
        }
        name={battle.name}
      />
      <TipBody>
        <TipRows>
          {team.map((pokemon) => (
            <TipRow
              key={pokemon.key}
              chip={`Lv. ${pokemon.level}`}
              detail={
                <span className="mt-0.5 flex items-center gap-1">
                  <PokemonTypeList
                    types={pokemon.types}
                    badgeDisplay="icon"
                    badgeSize="sm"
                    className="contents"
                  />
                  {pokemon.heldItem ? (
                    <ItemIcon
                      kind="held"
                      name={pokemon.heldItem.name}
                      src={getItemImageUrl(pokemon.heldItem.slug)}
                      className="my-0 size-5"
                    />
                  ) : null}
                </span>
              }
              leading={
                <PokemonAvatar
                  decorative
                  className="size-8 shrink-0"
                  imageUrl={pokemon.imageUrl}
                  name={pokemon.name}
                  noTip="covered"
                  typeSlugs={pokemon.types.map((type) => type.slug)}
                />
              }
              name={pokemon.name}
              tone="plain"
            />
          ))}
        </TipRows>
      </TipBody>
    </TipCard>
  );
};

/*
 * One battle's button: two short lines (who you face and their kind, then
 * their levels and the place) with where it stands, or beside the route a short card with only who you face,
 * their kind and its verdict, so it takes little room. Beside the route
 * their team and levels wait in its tip.
 */
const BattleButton = ({
  battle,
  onSelect,
  place,
  short,
  withTip,
}: {
  battle: StoryMatchupBattle;
  onSelect: (battle: StoryMatchupBattle) => void;
  place: string | null;
  short: boolean;
  withTip: boolean;
}) => {
  const button = (
    <button
      id={getStoryBattleRowId(battle.id)}
      type="button"
      onClick={() => onSelect(battle)}
      className={cn(
        "focus-ring tile-link flex w-full items-center text-left",
        short ? "gap-3" : "gap-4",
      )}
    >
      <BattleFace
        battle={battle}
        className={short ? "size-9" : "size-11"}
        markClassName={short ? "size-4" : "size-5"}
      />
      {short ? (
        <>
          <span className="grid min-w-0 flex-1">
            <b className="text-ink copy-strong truncate">{battle.name}</b>
            {battle.kind ? (
              <span className="text-ink-3 copy-meta truncate">
                {battle.kind}
              </span>
            ) : null}
          </span>
          <BattleState battle={battle} />
        </>
      ) : (
        <>
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span className="flex min-w-0 items-baseline gap-2">
              <b className="text-ink copy-strong min-w-0 truncate">
                {battle.name}
              </b>
              {battle.kind ? (
                <span className="text-ink-2 copy-meta max-w-1/2 shrink-0 truncate">
                  {battle.kind}
                </span>
              ) : null}
            </span>
            <FactRow
              wrap={false}
              className="text-ink-3 copy-meta"
              facts={[battle.partyLevels, place]}
            />
          </span>
          <BattleLineState battle={battle} />
          <AppIcon
            icon={appIcons.actions.next}
            size="sm"
            className="text-ink-3 -ml-2 shrink-0"
          />
        </>
      )}
    </button>
  );

  return withTip && battle.party?.pokemon.length ? (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent variant="card" side="bottom" align="start">
        <BattleTip battle={battle} />
      </TooltipContent>
    </Tooltip>
  ) : (
    button
  );
};

/*
 * Battles one under another, a line each, or beside the route short cards,
 * two across where there is room (`inCard`). Away from their story points
 * each says where it is (`getPlace`). Each opens its report.
 */
export const StoryBattleList = ({
  battles,
  getPlace,
  inCard = false,
  onSelect,
}: {
  battles: StoryMatchupBattle[];
  getPlace?: (battle: StoryMatchupBattle) => string | null;
  inCard?: boolean;
  onSelect: (battle: StoryMatchupBattle) => void;
}) => (
  <ul
    className={cn(
      "grid gap-2",
      inCard && "grid-cols-[repeat(auto-fill,minmax(15rem,1fr))]",
    )}
  >
    {battles.map((battle) => (
      <li key={battle.id} className="min-w-0">
        <BattleButton
          battle={battle}
          onSelect={onSelect}
          place={getPlace?.(battle) ?? null}
          short={inCard}
          withTip={inCard}
        />
      </li>
    ))}
  </ul>
);

/*
 * The battles at a milestone: in its sheet one line each, and beside the
 * route short cards, two across where there is room. Each opens its report,
 * where their team and how yours reads against it live.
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
}) => {
  return battles.length ? (
    <SheetSection
      heading={inCard ? "label" : "title"}
      title={battles.length === 1 ? "The battle here" : "Battles here"}
    >
      <StoryBattleList battles={battles} inCard={inCard} onSelect={onSelect} />
    </SheetSection>
  ) : null;
};
