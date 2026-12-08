import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { getGameCoverImageUrlBySlug } from "@/modules/reference/features/games/data/game-images";
import { cn } from "@/shared/utils/cn";

/* How far each cover steps from the centre, by size: the bigger, the further. */
const pairOffsets = {
  chip: {
    back: "translate-x-1 -translate-y-0.5",
    front: "-translate-x-1 translate-y-0.5",
  },
  option: {
    back: "translate-x-1 -translate-y-0.5",
    front: "-translate-x-1 translate-y-0.5",
  },
  row: {
    back: "translate-x-2 -translate-y-1",
    front: "-translate-x-1 translate-y-1",
  },
  token: {
    back: "translate-x-3 -translate-y-2",
    front: "-translate-x-1.5 translate-y-1.5",
  },
} as const;

type GameCoverPairProps = {
  /* The front cover's alt text; empty when the words beside it name the game. */
  alt?: string;
  /* The back cover greyed: the version a Plan is not for. */
  backDimmed?: boolean;
  /* The other version's slug; without one the front cover stands alone. */
  backSlug?: string | null;
  frontSlug: string;
  gameName: string;
  size: keyof typeof pairOffsets;
};

/*
 * A game's two versions as one picture: the covers stacked, the second
 * behind the first (a Plan's row on Plans, the Planner's version). A Plan
 * for one version puts it in front and greys the other.
 */
export const GameCoverPair = ({
  alt = "",
  backDimmed = false,
  backSlug,
  frontSlug,
  gameName,
  size,
}: GameCoverPairProps) => (
  <span className="grid place-items-center">
    {backSlug ? (
      <span
        aria-hidden
        className={cn(
          "col-start-1 row-start-1",
          pairOffsets[size].back,
          backDimmed && "opacity-55 grayscale",
        )}
      >
        <GameCover
          alt=""
          coverImageUrl={getGameCoverImageUrlBySlug(backSlug)}
          gameName={gameName}
          gameSlug={backSlug}
          size={size}
        />
      </span>
    ) : null}
    <span
      className={cn(
        "col-start-1 row-start-1",
        backSlug && pairOffsets[size].front,
      )}
    >
      <GameCover
        alt={alt}
        coverImageUrl={getGameCoverImageUrlBySlug(frontSlug)}
        gameName={gameName}
        gameSlug={frontSlug}
        size={size}
      />
    </span>
  </span>
);
