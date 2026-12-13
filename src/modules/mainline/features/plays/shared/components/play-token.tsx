import { GameCover } from "@/modules/reference/features/games/components/game-cover";

type PlayTokenProps = {
  coverImageUrl: string | null;
  gameName: string;
  /* `sm` on a Play's card: 64px tall. `md` on the Archived list: 80px, 96px from `sm`. */
  size?: "md" | "sm";
};

/*
 * A Play's cover on its card, as the Play header shows it: the box itself
 * in a white frame, no tile behind it. Every cover stands the same height,
 * so the cards line up whatever the platform's box shape.
 */
export const PlayToken = ({
  coverImageUrl,
  gameName,
  size = "md",
}: PlayTokenProps) => (
  <div className="grid place-items-center">
    <GameCover
      alt={`${gameName} cover art`}
      coverImageUrl={coverImageUrl}
      gameName={gameName}
      size={size === "sm" ? "slim" : "token"}
    />
  </div>
);
