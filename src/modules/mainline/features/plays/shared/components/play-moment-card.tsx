import { Fragment, type ReactNode } from "react";

import { MomentCard } from "@/modules/mainline/features/plays/shared/components/moment-card";
import { MilestoneMomentTip } from "@/modules/mainline/features/plays/shared/components/moment-tip";
import {
  getPlayMomentRecord,
  type PlayMomentContext,
} from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";

type PlayMomentCardProps = {
  context?: PlayMomentContext;
  event: MainlinePlayTimelineEvent;
  /* The card opens this page (the moment in History). */
  href?: string;
  /* Which Play, where the moments come from several (Home). */
  play?: ReactNode;
  /* A row of a list that is one card (`MomentList` `joined`). */
  row?: boolean;
  /* When it happened, on the card's quiet line. */
  when?: ReactNode;
};

/* One recorded moment as the moment card, the same wherever moments show. */
export const PlayMomentCard = ({
  context,
  event,
  href,
  play,
  row,
  when,
}: PlayMomentCardProps) => {
  const record = getPlayMomentRecord(event, context);
  const title = record.headline.map((part) => part.text).join("");

  return (
    <MomentCard
      description={record.description}
      href={href}
      medallion={record.medallion}
      medallionFaded={record.faded}
      play={play}
      row={row}
      tip={
        record.milestone ? (
          <MilestoneMomentTip
            facts={record.milestone}
            medallion={record.medallion}
            title={title}
          />
        ) : undefined
      }
      when={when}
      headline={record.headline.map((part, index) =>
        part.emphasized ? (
          <b key={`${part.text}-${index}`}>{part.text}</b>
        ) : (
          <Fragment key={`${part.text}-${index}`}>{part.text}</Fragment>
        ),
      )}
    />
  );
};
