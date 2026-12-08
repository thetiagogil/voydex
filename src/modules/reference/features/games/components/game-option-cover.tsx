import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { getGameCoverImageUrlBySlug } from "@/modules/reference/features/games/data/game-images";

/*
 * A game's cover as a picker option's picture (`SelectControlOption.icon`),
 * so a list of games reads by its boxes. Decorative: the option names it.
 */
export const GameOptionCover = ({
  gameName,
  gameSlug,
}: {
  gameName: string;
  gameSlug: string;
}) => (
  <GameCover
    alt=""
    coverImageUrl={getGameCoverImageUrlBySlug(gameSlug)}
    gameName={gameName}
    gameSlug={gameSlug}
    size="option"
  />
);

/*
 * A game's two versions as one option's picture ("Both versions"): the
 * covers stacked, the second behind the first, as a Plan's row shows them.
 */
export const GamePairOptionCover = ({
  gameName,
  gameSlugs,
}: {
  gameName: string;
  gameSlugs: string[];
}) => {
  const [front, back] = gameSlugs;

  if (!front) return null;
  if (!back) return <GameOptionCover gameName={gameName} gameSlug={front} />;

  return (
    <span className="grid place-items-center">
      <span className="col-start-1 row-start-1 translate-x-1 -translate-y-0.5">
        <GameOptionCover gameName={gameName} gameSlug={back} />
      </span>
      <span className="col-start-1 row-start-1 -translate-x-1 translate-y-0.5">
        <GameOptionCover gameName={gameName} gameSlug={front} />
      </span>
    </span>
  );
};
