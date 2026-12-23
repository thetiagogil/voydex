"use client";

import { useId } from "react";

import { MomentList } from "@/modules/mainline/features/plays/shared/components/moment-card";
import { PlayMomentCard } from "@/modules/mainline/features/plays/shared/components/play-moment-card";
import { PlayMomentTime } from "@/modules/mainline/features/plays/shared/components/play-moment-time";
import type { PlayMomentContext } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";
import { getPlayMomentInstant } from "@/modules/mainline/features/plays/shared/utils/play-moment-date";
import { SectionHead } from "@/shared/components/page/section-head";
import { Card } from "@/shared/components/ui/card";
import { useItemsThatFit } from "@/shared/hooks/use-items-that-fit";
import { cn } from "@/shared/utils/cn";

type RecentHistorySectionProps = {
  context: PlayMomentContext;
  events: MainlinePlayTimelineEvent[];
  historyHref: string;
};

/* How many moments show where nothing beside them sets the height. */
const recentMomentLimit = 3;

/*
 * From 1024px, beside the Pokédex card, the moments' card ends on that
 * card's bottom line instead of setting the row's height: as many rows as
 * fit whole, the space between them a little wider than the list's own so
 * they use the height. Alone in its row, or on smaller screens, it shows
 * the newest three.
 */
const fitsBesideCard = (list: HTMLElement) =>
  window.matchMedia("(min-width: 1024px)").matches &&
  (list.closest("section")?.parentElement?.childElementCount ?? 0) > 1;

/* The space between rows beside the card: from 4px to 20px. */
const momentGaps = { max: 20, min: 4 };

/*
 * Latest moments: the Play's newest records as rows of one card, each the
 * moment History draws, under a heading on the wall (as Home's are), with the way
 * on to History once there are any. A short list has no line: History alone
 * draws it. With none yet it says so in its card, the same size as ever.
 */
export const RecentHistorySection = ({
  context,
  events,
  historyHref,
}: RecentHistorySectionProps) => {
  const headingId = useId();
  const [fit, listRef] = useItemsThatFit<HTMLUListElement>(
    fitsBesideCard,
    momentGaps,
  );
  /* Beside the card every moment is drawn, so each can be measured. */
  const moments = fit ? events : events.slice(0, recentMomentLimit);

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
        /*
         * One card, the moments its rows. Beside the Pokédex the card takes
         * that card's height and the list stands in it without adding to it:
         * the moments that don't fit whole stay drawn but hidden, so they
         * can be measured again, and the card clips them.
         */
        <MomentList
          joined
          ref={listRef}
          labelledBy={headingId}
          cardClassName={cn(fit && "flex-1")}
          className={cn(fit && "absolute inset-x-2 top-2")}
          style={fit ? { rowGap: fit.gap } : undefined}
        >
          {moments.map((event, index) => {
            const happenedAt = getPlayMomentInstant(event);

            return (
              <li
                key={event.event_id ?? `${event.title}-${index}`}
                className={cn(
                  "min-w-0",
                  fit && index >= fit.count && "invisible",
                )}
              >
                <PlayMomentCard
                  context={context}
                  event={event}
                  row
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
