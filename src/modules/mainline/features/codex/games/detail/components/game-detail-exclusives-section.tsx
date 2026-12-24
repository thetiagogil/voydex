"use client";

import { tourTarget } from "@/config/tour";
import { TextLink } from "@/shared/components/actions/text-link";
import { useState } from "react";

import type { CodexGameVersionExclusives } from "@/modules/mainline/features/codex/games/detail/types";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { getGameColourStyle } from "@/modules/reference/features/games/utils/game-color-styles";
import { getGameShortName } from "@/modules/reference/features/games/utils/game-display";
import { PokemonTile } from "@/modules/reference/features/pokemon/components/pokemon-tile";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { DetailSectionCard } from "@/shared/components/surfaces/detail-section-card";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { cn } from "@/shared/utils/cn";

/* Each column shows this many until Show all. */
const EXCLUSIVES_PREVIEW_COUNT = 12;

type GameDetailExclusivesSectionProps = {
  /* One column per game, the picked game's first. */
  exclusives: CodexGameVersionExclusives[];
};

/*
 * One game's exclusives: its box, its name, how many, then the Pokémon. The
 * section's title already says they are exclusives, so the column only
 * names its game. Under a phone's switch the switch names it, and the
 * column keeps the one line the switch can't say: that you would trade for
 * the other game's.
 */
const ExclusivesColumn = ({
  column,
  isNamedBySwitch,
  isOther,
  showAll,
  stepsBack,
}: {
  column: CodexGameVersionExclusives;
  /* A phone's switch above already names the game and counts its Pokémon. */
  isNamedBySwitch: boolean;
  /* Not the game the page is on: you would trade for these. */
  isOther: boolean;
  showAll: boolean;
  stepsBack: boolean;
}) => {
  const shortName = getGameShortName(column.version.game.name);
  const titleId = `exclusives-${column.version.game.slug}`;
  const pokemon = showAll
    ? column.pokemon
    : column.pokemon.slice(0, EXCLUSIVES_PREVIEW_COUNT);

  return (
    <section
      aria-labelledby={isNamedBySwitch ? undefined : titleId}
      aria-label={isNamedBySwitch ? `${shortName} exclusives` : undefined}
      className={cn("min-w-0", stepsBack && "step-back")}
    >
      {isNamedBySwitch ? (
        isOther ? (
          <p className="copy-meta text-ink-2 mb-3">Trade for these</p>
        ) : null
      ) : (
        <div className="mb-3 flex min-h-10 flex-wrap items-center gap-x-2 gap-y-1">
          <GameCover
            alt=""
            coverImageUrl={column.version.coverImageUrl}
            gameName={column.version.game.name}
            gameSlug={column.version.game.slug}
            size="row"
          />
          <h3 id={titleId} className="copy-strong font-sans tracking-normal">
            {shortName}
          </h3>
          <span className="copy-label text-ink-3 tabular-nums">
            {column.pokemon.length}
          </span>
          {isOther ? (
            <span className="copy-meta text-ink-2 ml-auto">
              Trade for these
            </span>
          ) : null}
        </div>
      )}
      {pokemon.length ? (
        <ul
          aria-label={`${shortName} exclusives`}
          className="grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-2"
        >
          {pokemon.map((entry) => (
            <li key={entry.key} className="min-w-0">
              <PokemonTile
                href={entry.href}
                imageUrl={entry.imageUrl}
                name={entry.speciesName}
                nameReadAs={entry.name}
                number={entry.nationalNumber}
                typeSlugs={entry.types.map((type) => type.slug)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="copy-note text-ink-2">{shortName} has no exclusives.</p>
      )}
    </section>
  );
};

/*
 * v3's Version exclusives: one column per game of the pair, the picked game
 * first, then the other's, which you would trade for. Each column shows its
 * first twelve; Show all opens both. A phone has room for one column, so a
 * switch between the two games picks which one shows, the page's game first,
 * and the column under it has no heading of its own.
 */
export const GameDetailExclusivesSection = ({
  exclusives,
}: GameDetailExclusivesSectionProps) => {
  const isPhone = useIsMobile();
  const [showAll, setShowAll] = useState(false);
  const [pickedSlug, setPickedSlug] = useState<string | null>(null);
  const total = exclusives.reduce(
    (sum, column) => sum + column.pokemon.length,
    0,
  );

  if (!total) {
    return null;
  }

  const picked =
    exclusives.find((column) => column.version.game.slug === pickedSlug) ??
    exclusives[0];
  const isSwitching = isPhone && exclusives.length > 1 && picked !== undefined;
  const shownColumns = isSwitching ? [picked] : exclusives;
  const shownTotal = shownColumns.reduce(
    (sum, column) => sum + column.pokemon.length,
    0,
  );
  const hasMore = shownColumns.some(
    (column) => column.pokemon.length > EXCLUSIVES_PREVIEW_COUNT,
  );

  return (
    <DetailSectionCard
      className="mt-8 sm:mt-10"
      title="Version exclusives"
      {...tourTarget("codex-game-exclusives")}
      aside="Only catchable in one of the pair"
    >
      {isSwitching ? (
        <SegmentedControl
          ariaLabel="Exclusives of"
          className="mb-3"
          fullWidth
          size="sm"
          variant="segment"
          value={picked.version.game.slug}
          onValueChange={setPickedSlug}
          options={exclusives.map(({ pokemon, version }) => ({
            count: pokemon.length,
            dot: getGameColourStyle(version.game.slug),
            label: getGameShortName(version.game.name),
            value: version.game.slug,
          }))}
        />
      ) : null}
      <div className="grid items-start gap-6 md:grid-cols-2">
        {shownColumns.map((column) => {
          const isOther = column !== exclusives[0];

          return (
            <ExclusivesColumn
              key={column.version.game.slug}
              column={column}
              isNamedBySwitch={isSwitching}
              isOther={isOther}
              showAll={showAll}
              /* v3: the other game's column steps back, until you reach for it. */
              stepsBack={isOther && !isSwitching}
            />
          );
        })}
      </div>

      {hasMore ? (
        <TextLink
          standalone
          className="mt-4"
          aria-expanded={showAll}
          onClick={() => {
            setShowAll((current) => !current);
          }}
        >
          {showAll ? "Show fewer" : `Show all ${shownTotal} exclusives`}
          <AppIcon
            icon={appIcons.actions.expand}
            size="sm"
            className={cn(
              "transition-transform motion-reduce:transition-none",
              showAll && "rotate-180",
            )}
          />
        </TextLink>
      ) : null}
    </DetailSectionCard>
  );
};
