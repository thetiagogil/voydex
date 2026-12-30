"use client";

import { Link } from "@/shared/components/actions/link";
import type { ReactNode } from "react";

import { appRoutes } from "@/config/routes";
import { CardMenuSlot } from "@/modules/mainline/shared/components/card-menu-slot";
import { PlayCardProgress } from "@/modules/mainline/features/plays/shared/components/play-card-progress";
import { PlayCardTeam } from "@/modules/mainline/features/plays/shared/components/play-card-team";
import { PlayCardStatus } from "@/modules/mainline/features/plays/shared/components/play-card-status";
import { PlayToken } from "@/modules/mainline/features/plays/shared/components/play-token";
import { usePlayReadAhead } from "@/modules/mainline/features/plays/shared/client/use-play-read-ahead";
import { PlayCardHeading } from "@/modules/mainline/features/plays/shared/components/play-card-heading";
import type { PlayBrowseItem } from "@/modules/mainline/features/plays/shared/types";
import { formatPlayMinutes } from "@/modules/mainline/features/plays/shared/utils/play-formatters";
import { Card } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";
import { FactRow } from "@/shared/components/surfaces/fact-row";

type PlayCardProps = {
  /*
   * The card's "⋯" (the Plays page's Rename, Change status, Archive). It
   * sits inside the card, in its top corner, so it lifts with it.
   */
  actions?: ReactNode;
  /* Over the Play's name, such as "Continue". */
  eyebrow?: string;
  play: PlayBrowseItem;
};

/*
 * The line under the name: the status as its badge, then the time played.
 * Spaced apart as the Play's own header is, never strung on dots.
 */
const PlayCardFacts = ({ play }: Pick<PlayCardProps, "play">) => (
  <FactRow
    facts={[
      play.status_name ? <PlayCardStatus play={play} /> : null,
      typeof play.playtime_minutes === "number" ? (
        <span className="tabular-nums">
          {formatPlayMinutes(play.playtime_minutes)} played
        </span>
      ) : null,
    ]}
  />
);

/*
 * One Play to pick, the same on the Plays list and under Home's Continue:
 * its game's cover beside its name (one line, cut when long, so every card
 * is the same height), its status and time, then its team across the card
 * and one thin bar for how far along it is. The team is what makes it a
 * Play you're in; the cover says which game.
 *
 * A card 576px wide inside or more (Home's Continue, wider than any card
 * of the Plays list) is one row, as short as its cover: the cover, the
 * name over the status, then the six Pokémon in a line with the bar right
 * under them, as wide as they are. The whole card opens the Play.
 */
export const PlayCard = ({ actions, eyebrow, play }: PlayCardProps) => {
  const gameName = play.game_name ?? "Unknown game";
  const withActions = Boolean(actions && play.play_id);
  const readAhead = usePlayReadAhead(play.play_id);
  /*
   * The box that holds the padding is the measure, so a card with a "⋯"
   * and one without change form at the same width.
   */
  const layoutClassName = "@container/play flex h-full flex-col";
  const content = (
    <div
      className={cn(
        "grid flex-1 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 @[36rem]/play:grid-cols-[auto_minmax(0,1fr)_auto]",
        /* On a wide card the team stands clear of the "⋯" in the corner. */
        withActions && "@[36rem]/play:pr-10",
      )}
    >
      <PlayToken
        coverImageUrl={play.coverImageUrl}
        gameName={gameName}
        size="sm"
      />
      <PlayCardHeading
        /* The words make room for the "⋯" in the corner. */
        className={withActions ? "pr-10 @[36rem]/play:pr-0" : undefined}
        eyebrow={eyebrow}
        title={play.play_name ?? "Untitled Play"}
      >
        <PlayCardFacts play={play} />
      </PlayCardHeading>
      <div className="col-span-2 flex flex-col gap-3 @[36rem]/play:col-span-1 @[36rem]/play:ml-2 @[36rem]/play:gap-2">
        <PlayCardTeam team={play.activeTeam} />
        <PlayCardProgress progress={play.progress} />
      </div>
    </div>
  );

  if (!play.play_id) {
    return (
      <Card size="sm" className={layoutClassName}>
        {content}
      </Card>
    );
  }

  /*
   * With a "⋯", the link fills the card and the button sits beside it in
   * the corner, never inside it: both lift with the card. Without, the link
   * goes round the card.
   */
  return withActions ? (
    <Card size="sm" variant="interactive" className="relative h-full p-0">
      <Link
        href={appRoutes.mainlinePlay(play.play_id)}
        data-slot="card-open"
        onPointerDown={readAhead}
        className={cn(
          layoutClassName,
          "rounded-[inherit] p-(--card-spacing) outline-none",
        )}
      >
        {content}
      </Link>
      <CardMenuSlot at="top">{actions}</CardMenuSlot>
    </Card>
  ) : (
    <Link
      href={appRoutes.mainlinePlay(play.play_id)}
      className="group/card-link block h-full rounded-lg outline-none"
      onPointerDown={readAhead}
    >
      <Card size="sm" variant="interactive" className={layoutClassName}>
        {content}
      </Card>
    </Link>
  );
};
