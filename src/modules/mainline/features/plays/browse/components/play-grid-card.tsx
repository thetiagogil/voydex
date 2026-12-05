import { Link } from "@/shared/components/link";

import { appRoutes } from "@/config/routes";
import { PlayCardHeading } from "@/modules/mainline/features/plays/shared/components/play-card-heading";
import { PlayCardStatus } from "@/modules/mainline/features/plays/shared/components/play-card-status";
import { PlayToken } from "@/modules/mainline/features/plays/shared/components/play-token";
import { PlayCardProgress } from "@/modules/mainline/features/plays/shared/components/play-card-progress";
import type { PlayBrowseItem } from "@/modules/mainline/features/plays/shared/types";
import { Card } from "@/shared/components/ui/card";

type PlayGridCardProps = {
  play: PlayBrowseItem;
};

/*
 * One Play in the grid: the cover, the Play's and game's names, its status
 * and one bar for how far along it is. No team; the list has that.
 */
export const PlayGridCard = ({ play }: PlayGridCardProps) => {
  const gameName = play.game_name ?? "Unknown game";
  const content = (
    <Card
      size="sm"
      variant={play.play_id ? "interactive" : "default"}
      className="h-full gap-3 sm:gap-4"
    >
      <PlayToken coverImageUrl={play.coverImageUrl} gameName={gameName} />

      <PlayCardHeading play={play} title={play.play_name ?? "Untitled Play"}>
        {play.status_name ? <PlayCardStatus play={play} /> : null}
      </PlayCardHeading>

      <PlayCardProgress
        form="bar"
        progress={play.progress}
        className="mt-auto"
      />
    </Card>
  );

  return (
    <li>
      {play.play_id ? (
        <Link
          href={appRoutes.mainlinePlay(play.play_id)}
          className="group/card-link block h-full rounded-lg outline-none"
        >
          {content}
        </Link>
      ) : (
        content
      )}
    </li>
  );
};
