import {
  PlayTimelineMoment,
  PlayTimelineMonth,
} from "@/modules/mainline/features/plays/hub/components/play-timeline";
import { PlayMomentCard } from "@/modules/mainline/features/plays/shared/components/play-moment-card";
import { PlayMomentTime } from "@/modules/mainline/features/plays/shared/components/play-moment-time";
import type { PlayMomentContext } from "@/modules/mainline/features/plays/shared/data/play-moment-record";

import {
  getPlayHistoryEventKey,
  type PlayHistoryMonth,
} from "../../data/play-history-model";

/*
 * A month on History's line: its mark, then its moment cards beside the
 * line, in a grid from 1024px. A card says the day, its time on hover, as
 * the month is already said above it.
 */
export const PlayHistoryMonthItems = ({
  context,
  month,
}: {
  context: PlayMomentContext;
  month: PlayHistoryMonth;
}) => (
  <PlayTimelineMonth
    count={month.entries.length}
    label={month.label}
    titleId={`play-history-${month.key}`}
  >
    {month.entries.map(({ date, event }, index) => (
      <PlayTimelineMoment
        key={getPlayHistoryEventKey(event, index)}
        // A link to one moment (a Collection "Before" row) lands here.
        id={event.event_id ? `moment-${event.event_id}` : undefined}
        className="target:**:data-[slot=card]:bg-select-soft scroll-mt-[calc(var(--play-dock-offset,0px)+5rem)]"
      >
        <PlayMomentCard
          context={context}
          event={event}
          when={
            date.moment ? (
              <PlayMomentTime value={date.moment.dateTime} />
            ) : undefined
          }
        />
      </PlayTimelineMoment>
    ))}
  </PlayTimelineMonth>
);
