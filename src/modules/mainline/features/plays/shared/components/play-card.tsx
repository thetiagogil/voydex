"use client";

import { Link } from "@/shared/components/link";
import type { ReactNode } from "react";

import { appRoutes } from "@/config/routes";
import { CardMenuSlot } from "@/modules/mainline/shared/components/card-menu-slot";
import { PlayCardProgress } from "@/modules/mainline/features/plays/shared/components/play-card-progress";
import { PlayCardTeam } from "@/modules/mainline/features/plays/shared/components/play-card-team";
import { PlayCardStatus } from "@/modules/mainline/features/plays/shared/components/play-card-status";
import { PlayToken } from "@/modules/mainline/features/plays/shared/components/play-token";
import { PlayCardHeading } from "@/modules/mainline/features/plays/shared/components/play-card-heading";
import type { PlayBrowseItem } from "@/modules/mainline/features/plays/shared/types";
import { formatPlayMinutes } from "@/modules/mainline/features/plays/shared/utils/play-formatters";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { Card } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";
import { FactRow } from "@/shared/components/fact-row";

type PlayCardProps = {
  /*
   * The card's "⋯" (the Plays page's Rename, Change status, Archive). It
   * sits inside the card, in its top corner, so it lifts with it.
   */
  actions?: ReactNode;
  /* Over the Play's name, such as "Continue". */
  eyebrow?: string;
  /*
   * `card` on the Plays list, one of many. `row` is Home's Continue card:
   * the one Play across the page, its team and bar beside its name.
   */
  form?: "card" | "row";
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
 * One Play to pick: its game's cover beside its name, its status and time,
 * then its team across the card and one flat bar for how far along it is.
 * The team is what makes it a Play you're in; the cover says which game.
 * The whole card opens the Play. On Home (`form="row"`) the one Play you'd
 * continue runs across the page instead, its team and bar beside its name.
 */
export const PlayCard = ({
  actions,
  eyebrow,
  form = "card",
  play,
}: PlayCardProps) => {
  const gameName = play.game_name ?? "Unknown game";
  const cover = (
    <PlayToken
      coverImageUrl={play.coverImageUrl}
      gameName={gameName}
      size="sm"
    />
  );
  const heading = (
    <PlayCardHeading
      eyebrow={eyebrow}
      title={play.play_name ?? "Untitled Play"}
    >
      <PlayCardFacts play={play} />
    </PlayCardHeading>
  );
  const withActions = Boolean(actions && play.play_id);
  const isRow = form === "row";
  const layoutClassName = isRow
    ? "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 sm:gap-6 xl:grid-cols-[auto_minmax(0,1fr)_auto_auto_auto]"
    : "flex h-full flex-col gap-3";
  const content = isRow ? (
    <>
      {cover}
      {heading}
      <PlayCardTeam
        team={play.activeTeam}
        size="sm"
        className="hidden xl:grid"
      />
      <PlayCardProgress progress={play.progress} className="w-28 sm:w-44" />
      {/* The whole row opens the Play, and says so with an arrow. */}
      {play.play_id ? (
        <AppIcon
          icon={appIcons.actions.continue}
          size="lg"
          className="text-ink-3 group-hover/card-link:text-ink hidden transition-colors xl:block"
        />
      ) : null}
    </>
  ) : (
    <>
      <div
        className={cn(
          "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4",
          /* The words make room for the "⋯" in the corner. */
          withActions && "pr-10",
        )}
      >
        {cover}
        {heading}
      </div>
      {/* At the card's foot, so a row of cards lines up whatever the names. */}
      <div className="mt-auto flex flex-col gap-3">
        <PlayCardTeam team={play.activeTeam} />
        <PlayCardProgress progress={play.progress} />
      </div>
    </>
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
    >
      <Card size="sm" variant="interactive" className={layoutClassName}>
        {content}
      </Card>
    </Link>
  );
};
