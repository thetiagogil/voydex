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
 * From 1024px, beside the Pokédex card, the moments fill that card's height
 * instead of setting the row's: as many as fit whole, the space between
 * them a little narrower or wider than the list's 12px so the last ends on
 * the card's bottom line. No card stretches.
 * Alone in its row, or on smaller screens, it shows the newest three.
 */
const fitsBesideCard = (list: HTMLElement) =>
  window.matchMedia("(min-width: 1024px)").matches &&
  (list.closest("section")?.parentElement?.childElementCount ?? 0) > 1;

/* The space between moments beside the card: from 8px to 28px. */
const momentGaps = { max: 28, min: 8 };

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
         * The room the list fits in. Beside the Pokédex the list stands in
         * it without adding to its height, and the moments that don't fit
         * whole stay drawn but hidden, so they can be measured again. It
         * clips them, so they never make the page longer. It reaches 12px
         * past the list on every side (padding pulled back by a negative
         * margin), so the clip never cuts a card's shadow, lift or focus
         * ring, in every browser.
         */
        <div
          className={cn(
            "min-w-0",
            fit && "relative -m-3 flex-1 overflow-clip p-3",
          )}
        >
          <MomentList
            ref={listRef}
            labelledBy={headingId}
            className={cn(fit && "absolute inset-x-3 top-3")}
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
                    when={
                      happenedAt ? <PlayMomentTime value={happenedAt} /> : null
                    }
                  />
                </li>
              );
            })}
          </MomentList>
        </div>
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
