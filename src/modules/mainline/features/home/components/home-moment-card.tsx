"use client";

import { appRoutes } from "@/config/routes";
import { formatHomeMomentAge } from "@/modules/mainline/features/home/data/home-activity-model";
import type { HomeMoment } from "@/modules/mainline/features/home/types";
import { useViewerClock } from "@/modules/mainline/features/plays/shared/client/use-viewer-clock";
import { PlayMomentTime } from "@/modules/mainline/features/plays/shared/components/play-moment-time";
import { RecordRow } from "@/modules/mainline/features/plays/shared/components/record-row";
import { getPlayMomentRecord } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import { getPlayMomentInstant } from "@/modules/mainline/features/plays/shared/utils/play-moment-date";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";

/*
 * One of Home's moments, as the moment card every page draws (`RecordRow`),
 * with two things only Home needs: the moments come from every Play, so the
 * Play's cover stands where the medallion would and its name follows the
 * kind; and the card opens the moment in its Play's History. Home's latest
 * moments say how long ago. A day of the activity history (`inDay`) lists
 * them under their Play's name, so the kind stands alone and the card says
 * the time.
 */
export const HomeMomentCard = ({
  inDay = false,
  moment,
}: {
  inDay?: boolean;
  moment: HomeMoment;
}) => {
  const { timeZone } = useViewerClock();
  const record = getPlayMomentRecord(moment.event);
  const happenedAt = getPlayMomentInstant(moment.event);
  const age = formatHomeMomentAge(happenedAt, timeZone);

  return (
    <RecordRow
      variant="card"
      preview
      href={appRoutes.mainlinePlayHistoryMoment(
        moment.event.play_id ?? "",
        moment.event.event_id ?? "",
      )}
      picture={
        <GameCover
          alt=""
          coverImageUrl={moment.coverImageUrl}
          gameName={moment.gameName}
          gameSlug={moment.gameSlug ?? undefined}
          size="slim"
        />
      }
      /* Drawn in the tip only, where the cover would say less. */
      medallion={record.medallion}
      medallionFaded={record.faded}
      kicker={
        inDay ? (
          record.label
        ) : (
          <>
            {record.label ? `${record.label} · ` : null}
            <span className="text-select-ink">{moment.playName}</span>
          </>
        )
      }
      when={
        inDay ? (
          happenedAt ? (
            <PlayMomentTime value={happenedAt} format="time" />
          ) : null
        ) : age ? (
          /* "Today", "A year ago": capitalised like every moment's date. */
          age.charAt(0).toUpperCase() + age.slice(1)
        ) : null
      }
      tipWhen={
        happenedAt ? (
          <PlayMomentTime value={happenedAt} format="dayTime" />
        ) : undefined
      }
      headline={record.headline.map((part) => part.text).join("")}
      description={record.description}
    />
  );
};
