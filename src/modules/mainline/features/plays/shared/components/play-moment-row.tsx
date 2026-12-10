import { Fragment, type ReactNode } from "react";

import { PlayMomentTime } from "@/modules/mainline/features/plays/shared/components/play-moment-time";
import { RecordRow } from "@/modules/mainline/features/plays/shared/components/record-row";
import {
  getPlayMomentRecord,
  type PlayMomentContext,
} from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";
import { getPlayMomentInstant } from "@/modules/mainline/features/plays/shared/utils/play-moment-date";

type PlayMomentRowProps = {
  context?: PlayMomentContext;
  event: MainlinePlayTimelineEvent;
  /*
   * `timeline`: on a timeline's line, its words in a card of their own.
   * `card`: the same card on its own, in a plain list (a day's moments).
   */
  variant?: "card" | "row" | "timeline";
  /* When it happened, after the kind in the kicker. */
  when?: ReactNode;
  /* A short list's card prints the text too, cut at two lines. */
  preview?: boolean;
  /* Let what happened wrap in full. */
  wrap?: boolean;
};

/* One recorded moment as a record row, the same wherever moments show. */
export const PlayMomentRow = ({
  context,
  event,
  preview,
  variant,
  when,
  wrap,
}: PlayMomentRowProps) => {
  const record = getPlayMomentRecord(event, context);
  /* A card shows when at the end of its top line, a row after the kind. */
  const isCard = variant === "card" || variant === "timeline";
  const happenedAt = getPlayMomentInstant(event);

  return (
    <RecordRow
      medallionFaded={record.faded}
      preview={preview}
      tipWhen={
        happenedAt ? (
          <PlayMomentTime value={happenedAt} format="dayTime" />
        ) : undefined
      }
      variant={variant}
      when={isCard ? when : undefined}
      wrap={wrap}
      kicker={
        when && !isCard ? (
          <>
            {record.label} · {when}
          </>
        ) : (
          record.label
        )
      }
      headline={record.headline.map((part, index) =>
        part.emphasized ? (
          <b key={`${part.text}-${index}`}>{part.text}</b>
        ) : (
          <Fragment key={`${part.text}-${index}`}>{part.text}</Fragment>
        ),
      )}
      description={record.description}
      medallion={record.medallion}
    />
  );
};
