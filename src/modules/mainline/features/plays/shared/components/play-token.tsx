import { GameCover } from "@/modules/reference/features/games/components/game-cover";

type PlayTokenProps = {
  coverImageUrl: string | null;
  gameName: string;
  /*
   * `sm` on Home's Continue card: 64px tall. `row` on a phone's short row:
   * 40px tall, centred in the slot every cover shares.
   */
  size?: "md" | "row" | "sm";
};

/*
 * A Play's cover on the Plays list, as the Play header shows it: the box
 * itself in a white frame, no tile behind it. Every cover stands the same
 * height, centred in the card's cover column, so the text beside it lines up
 * whatever the platform's box shape.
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
      size={size === "sm" ? "slim" : size === "row" ? "row" : "token"}
    />
  </div>
);
