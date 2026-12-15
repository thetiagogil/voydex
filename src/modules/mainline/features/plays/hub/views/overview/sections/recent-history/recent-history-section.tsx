import { useId } from "react";

import { MomentList } from "@/modules/mainline/features/plays/shared/components/moment-card";
import { PlayMomentCard } from "@/modules/mainline/features/plays/shared/components/play-moment-card";
import { PlayMomentTime } from "@/modules/mainline/features/plays/shared/components/play-moment-time";
import type { PlayMomentContext } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";
import { getPlayMomentInstant } from "@/modules/mainline/features/plays/shared/utils/play-moment-date";
import { SectionHead } from "@/shared/components/section-head";
import { Card } from "@/shared/components/ui/card";

type RecentHistorySectionProps = {
  context: PlayMomentContext;
  events: MainlinePlayTimelineEvent[];
  historyHref: string;
};

const recentMomentLimit = 3;

/*
 * Latest moments: the Play's newest records as moment cards, the same ones
 * History draws, under a heading on the wall (as Home's are), with the way
 * on to History once there are any. A short list has no line: History alone
 * draws it. With none yet it says so in its card, the same size as ever.
 */
export const RecentHistorySection = ({
  context,
  events,
  historyHref,
}: RecentHistorySectionProps) => {
  const headingId = useId();
  const moments = events.slice(0, recentMomentLimit);

  return (
    <section
      aria-labelledby={headingId}
      className="flex min-w-0 flex-col gap-3"
    >
      <SectionHead
        /*
         * As tall with no way on as with one, so its title lines up with
         * the Pokédex's beside it (from 1024px) before the first moment.
         */
        className="lg:min-h-9"
        title="Latest moments"
        titleId={headingId}
        more={
          moments.length ? { href: historyHref, label: "History" } : undefined
        }
      />
      {moments.length ? (
        <MomentList labelledBy={headingId}>
          {moments.map((event, index) => {
            const happenedAt = getPlayMomentInstant(event);

            return (
              <li
                key={event.event_id ?? `${event.title}-${index}`}
                className="min-w-0"
              >
                <PlayMomentCard
                  context={context}
                  event={event}
                  when={
                    happenedAt ? <PlayMomentTime value={happenedAt} /> : null
                  }
                />
              </li>
            );
          })}
        </MomentList>
      ) : (
        <Card>
          <p className="text-ink-2 copy-body">
            What happens in this Play shows up here.
          </p>
        </Card>
      )}
    </section>
  );
};
