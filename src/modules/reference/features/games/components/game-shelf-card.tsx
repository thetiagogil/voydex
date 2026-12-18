import { Link } from "@/shared/components/link";
import { ScrollReveal } from "@/shared/components/scroll-reveal";
import type { CSSProperties, ReactNode } from "react";

import { getGameShortName } from "@/modules/reference/features/games/utils/game-display";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import type {
  GameShelfCardGame,
  GameShelfGame,
} from "@/modules/reference/types";
import { getGameCardColour } from "@/modules/reference/features/games/utils/game-color-styles";
import {
  CollectorCardFace,
  CollectorCardGlint,
  CollectorCardName,
  CollectorCardRoot,
} from "@/modules/reference/features/pokemon/components/collector-card-face";
import { collectorCardGridClassName } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { cn } from "@/shared/utils/cn";
import { FactRow } from "@/shared/components/fact-row";

/* A game you've played also says its generation, as a Pokémon its number. */
type GameShelfPlayedGame = GameShelfCardGame &
  Pick<GameShelfGame, "generation">;

type GameShelfCardProps = {
  eager?: boolean;
} & (
  | { count?: never; game: GameShelfCardGame }
  | {
      /*
       * A game you've played (Collection): its count in words, such as "2
       * Plays". The card is then a collector card, framed in the game's own
       * colour as the Collection's Pokémon are in their type's. Without one
       * the card is a reference card.
       */
      count: string;
      game: GameShelfPlayedGame;
    }
) &
  (
    | { href: string; onClick?: never }
    | {
        href?: never;
        /* Opens the game in place (its Collection sheet) instead of a page. */
        onClick: () => void;
      }
  );

const stageClassName =
  "grid h-30 place-items-center overflow-hidden rounded-sm sm:h-37";

/*
 * The cover in its fixed-height stage. It never moves by itself: the card
 * moves as one (it rises in the Codex, turns in the Collection).
 */
const GameShelfCover = ({
  eager,
  game,
}: {
  eager: boolean;
  game: GameShelfCardGame;
}) => (
  <span className={stageClassName}>
    <GameCover
      alt=""
      coverImageUrl={game.coverImageUrl}
      eager={eager}
      gameName={game.name}
      gameSlug={game.slug}
      size="shelf"
    />
  </span>
);

/* The game's short name, read in full ("Pokémon Sword") by assistive tech. */
/* A game's short name, its "Pokémon " still read. */
const GameNameWords = ({ game }: { game: GameShelfCardGame }) => (
  <>
    {game.name.startsWith("Pokémon ") ? (
      <span className="sr-only">Pokémon </span>
    ) : null}
    {getGameShortName(game.name)}
  </>
);

const GameShelfName = ({
  className = "copy-strong",
  game,
}: {
  className?: string;
  game: GameShelfCardGame;
}) => (
  <b className={cn("truncate leading-tight", className)}>
    <GameNameWords game={game} />
  </b>
);

/* When and where it is set: "2019" and "Galar", apart by space. */
const GameShelfFacts = ({
  className,
  game,
}: {
  className: string;
  game: GameShelfCardGame;
}) => (
  <FactRow
    wrap={false}
    className={cn("max-w-full justify-center", className)}
    facts={[
      <span key="year" className="tabular-nums">
        {game.releaseYear}
      </span>,
      game.regionName,
    ]}
  />
);

/*
 * A game you've played, as the Collection's Pokémon are: the collector
 * card's face (`CollectorCardFace`) in the game's card colour, its
 * generation where a Pokémon has its number and its Plays where a Pokémon
 * has its own, the cover where a Pokémon's art stands, the name centred
 * under it and when and where it is set where a Pokémon's types are. The
 * generation reads in full ("Generation VIII"); a card under 7.5rem shows
 * its numeral alone, so the count beside it stays whole.
 */
const PlayedGameFace = ({
  count,
  eager,
  game,
}: {
  count: string;
  eager: boolean;
  game: GameShelfPlayedGame;
}) => {
  return (
    <CollectorCardFace
      size="md"
      name={
        /* Room for the display face's descenders, as a Pokémon's name has. */
        <CollectorCardName size="md" className="truncate">
          <GameNameWords game={game} />
        </CollectorCardName>
      }
      topLine={
        <>
          <span className="shrink-0">
            <span aria-hidden>
              <span className="@max-[7.5rem]/collector:hidden">Gen </span>
              {game.generation.numeral}
            </span>
            <span className="sr-only">{game.generation.name}</span>
          </span>
          <span className="ml-auto truncate">{count}</span>
        </>
      }
      foot={<GameShelfFacts className="copy-meta text-ink-tint" game={game} />}
      art={
        /*
         * The cover stands below the top line and fits what the box
         * leaves, its own shape kept (a tall Switch box, a square Game Boy
         * one), as a Pokémon's art does.
         */
        <span className="absolute inset-x-0 top-6 bottom-0 flex items-center justify-center">
          <GameCover
            alt=""
            coverImageUrl={game.coverImageUrl}
            eager={eager}
            gameName={game.name}
            gameSlug={game.slug}
            size="card"
          />
        </span>
      }
    />
  );
};

/*
 * v3's game card, the one card for a game (the Codex's Games list and Related
 * games, Collection's Games). In the Codex it is a reference card
 * (`plain-card`, as a Codex Pokémon card): the framed cover in a
 * fixed-height stage (so a tall Game Boy box and a square DS box keep the
 * cards level), the short name and when and where it is set, centred as a
 * Codex Pokémon card's name is, and it never marks the games you have Plays
 * of (a game's page has "Your Plays (N)"); hover lifts it as one, the cover
 * still in it. With `count`, a game you've played, it is the Collection's
 * collector card (`PlayedGameFace`), turning toward the pointer under the
 * same glint as a Pokémon one. A link opens a page; with `onClick` it is a
 * button.
 */
export const GameShelfCard = (props: GameShelfCardProps) => {
  const { eager = false, game, href, onClick } = props;
  const played = props.count === undefined ? null : props;
  const className =
    "plain-card relative flex min-w-0 flex-col gap-3 rounded-lg p-2 pb-3.5 text-left transition-transform duration-150 motion-safe:hover:-translate-y-0.75";
  const content = played ? (
    <>
      <PlayedGameFace count={played.count} eager={eager} game={played.game} />
      <CollectorCardGlint />
    </>
  ) : (
    <>
      <GameShelfCover eager={eager} game={game} />
      <span className="flex min-w-0 flex-col items-center gap-0.5 px-2 text-center">
        <GameShelfName className="copy-strong max-w-full" game={game} />
        <GameShelfFacts className="copy-meta text-ink-2" game={game} />
      </span>
    </>
  );
  /*
   * The frame takes the game's card colour through `--t`, as a type does:
   * as lively as a type's, so a game card sits beside a Pokémon one.
   */
  const style = played
    ? ({ "--t": getGameCardColour(game.slug) } as CSSProperties)
    : undefined;

  if (played) {
    return (
      <CollectorCardRoot
        tilt
        href={onClick ? undefined : href}
        onClick={onClick}
        style={style}
      >
        {content}
      </CollectorCardRoot>
    );
  }

  return onClick ? (
    <button type="button" onClick={onClick} className={cn(className, "w-full")}>
      {content}
    </button>
  ) : (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
};

/*
 * Two covers across on phones; on wider screens as many 150px columns as
 * fit. `collection` lays played games out as the Collection's Pokémon are
 * (`collectorCardGridClassName`), so the two views keep one grid. Covers
 * fade in as they scroll into view (`ScrollReveal`).
 */
export const GameShelfGrid = ({
  children,
  className,
  layout = "shelf",
}: {
  children: ReactNode;
  className?: string;
  layout?: "collection" | "shelf";
}) => {
  return (
    <ScrollReveal
      className={cn(
        layout === "collection"
          ? collectorCardGridClassName
          : "grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))] sm:gap-4",
        className,
      )}
    >
      {children}
    </ScrollReveal>
  );
};
