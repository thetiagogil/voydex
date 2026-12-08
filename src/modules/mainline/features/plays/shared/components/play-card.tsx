"use client";

import { Link } from "@/shared/components/link";
import type { ReactNode } from "react";

import { appRoutes } from "@/config/routes";
import { PlayCardProgress } from "@/modules/mainline/features/plays/shared/components/play-card-progress";
import { PlayCardTeam } from "@/modules/mainline/features/plays/shared/components/play-card-team";
import { PlayCardStatus } from "@/modules/mainline/features/plays/shared/components/play-card-status";
import { PlayToken } from "@/modules/mainline/features/plays/shared/components/play-token";
import { PlayCardHeading } from "@/modules/mainline/features/plays/shared/components/play-card-heading";
import { formatPlayUpdatedDate } from "@/modules/mainline/features/plays/shared/utils/play-browse-display";
import type { PlayBrowseItem } from "@/modules/mainline/features/plays/shared/types";
import { formatPlayMinutes } from "@/modules/mainline/features/plays/shared/utils/play-formatters";
import { getPlayCombinedPercent } from "@/modules/mainline/features/plays/shared/utils/play-overall-progress";
import { useViewerClock } from "@/modules/mainline/features/plays/shared/client/use-viewer-clock";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { Card } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";

type PlayCardProps = {
  /*
   * A list row's "⋯" (the Plays page's Rename, Change status, Archive). It
   * sits inside the card, at its end, so it lifts with it.
   */
  actions?: ReactNode;
  /* In place of the game and region over the name, such as Home's "Continue". */
  eyebrow?: string;
  /*
   * A phone's forms (below 768px). `md` is a short row, so a screen holds
   * about eight: the cover, the name on one line, the status and the bar.
   * `sm` is the Continue card: its words, the team six across, then the bar.
   */
  phone?: boolean;
  play: PlayBrowseItem;
  /* `sm` is Home's Continue card: a smaller cover and ring, and not a list item. */
  size?: "md" | "sm";
};

/*
 * The server renders the day in UTC; right after hydration it switches to the
 * viewer's time zone.
 */
const PlayCardMeta = ({
  brief = false,
  play,
}: Pick<PlayCardProps, "play"> & {
  /* The status and the time alone, for a phone's one line. */
  brief?: boolean;
}) => {
  const { timeZone } = useViewerClock();
  const updatedLabel = brief
    ? null
    : formatPlayUpdatedDate(play.updated_at, timeZone);
  const parts: ReactNode[] = [
    typeof play.playtime_minutes === "number" ? (
      <span className="tabular-nums">
        {formatPlayMinutes(play.playtime_minutes)} played
      </span>
    ) : null,
    updatedLabel ? (
      <span className="whitespace-nowrap">Updated {updatedLabel}</span>
    ) : null,
  ].filter(Boolean);

  /* The list is one list now, so the status rides on the card. */
  const status = <PlayCardStatus play={play} className="mr-2 align-middle" />;

  if (!parts.length && !play.status_name) {
    return null;
  }

  return (
    <>
      {status}
      {/* Spaced apart, never strung on dots. */}
      {parts.map((part, index) => (
        <span key={index} className="mr-3 inline-block last:mr-0">
          {part}
        </span>
      ))}
    </>
  );
};

/*
 * One Play in the list, and on Home (`size="sm"`, with "Continue" over its
 * name). The card is quiet; the Play's cover tile is the loud part and its
 * team stays lively, beside its ring from 1280px, so who and how far read
 * together.
 */
export const PlayCard = ({
  actions,
  eyebrow,
  phone = false,
  play,
  size = "md",
}: PlayCardProps) => {
  const isSmall = size === "sm";
  const gameName = play.game_name ?? "Unknown game";
  const playName = play.play_name ?? "Untitled Play";
  const variant = play.play_id ? "interactive" : "default";
  /*
   * A list row with a "⋯", and the Plays page's Continue card on a phone
   * (with one Play it is the whole list). Home's Continue card has none.
   */
  const withActions = Boolean(actions && play.play_id) && (!isSmall || phone);
  /*
   * The card around a row's words. With a "⋯", the link fills the card and
   * the button sits beside it at the end, never inside it: both lift with
   * the card. Without, the link goes round the card.
   */
  const shell = (
    cardSize: "row" | "sm",
    layoutClassName: string,
    children: ReactNode,
    /* A tall card keeps its "⋯" in the top corner; its words make room. */
    actionsAt: "middle" | "top" = "middle",
  ) =>
    withActions && play.play_id ? (
      <Card size={cardSize} variant="interactive" className="relative p-0">
        <Link
          href={appRoutes.mainlinePlay(play.play_id)}
          data-slot="card-open"
          className={cn(
            layoutClassName,
            "rounded-[inherit] p-(--card-spacing) outline-none",
            actionsAt === "top"
              ? undefined
              : cardSize === "row"
                ? "pr-12"
                : "pr-14",
          )}
        >
          {children}
        </Link>
        <div
          className={
            actionsAt === "top"
              ? "absolute top-2 right-2"
              : "absolute top-1/2 right-2 -translate-y-1/2"
          }
        >
          {actions}
        </div>
      </Card>
    ) : (
      <Card size={cardSize} variant={variant} className={layoutClassName}>
        {children}
      </Card>
    );
  const content = !phone
    ? shell(
        "sm",
        isSmall
          ? "grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 sm:gap-6 xl:grid-cols-[64px_minmax(0,1fr)_auto_auto_24px]"
          : "grid grid-cols-[80px_minmax(0,1fr)_auto] items-center gap-3 sm:grid-cols-[100px_minmax(0,1fr)_auto] sm:gap-6 xl:grid-cols-[100px_minmax(0,1fr)_auto_auto]",
        <>
          <PlayToken
            coverImageUrl={play.coverImageUrl}
            gameName={gameName}
            size={size}
          />

          <PlayCardHeading
            eyebrow={eyebrow}
            play={play}
            size={size}
            title={playName}
          >
            <PlayCardMeta play={play} />
          </PlayCardHeading>

          <PlayCardTeam
            team={play.activeTeam}
            size={size}
            className="hidden xl:grid"
          />

          <PlayCardProgress
            progress={play.progress}
            size={size}
            className={isSmall ? "w-12 sm:w-14" : undefined}
          />

          {/* The whole row opens the Play; Home's Continue card says so with an arrow. */}
          {isSmall && play.play_id ? (
            <AppIcon
              icon={appIcons.actions.continue}
              size="lg"
              className="text-ink-3 group-hover/card-link:text-ink hidden transition-colors xl:block"
            />
          ) : null}
        </>,
      )
    : isSmall
      ? shell(
          "sm",
          "flex flex-col gap-3",
          <>
            <div
              className={cn(
                "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3",
                withActions && "pr-8",
              )}
            >
              <PlayToken
                coverImageUrl={play.coverImageUrl}
                gameName={gameName}
                size="sm"
              />
              <PlayCardHeading
                eyebrow={eyebrow}
                play={play}
                size="sm"
                title={playName}
              >
                <PlayCardMeta brief play={play} />
              </PlayCardHeading>
            </div>
            <PlayCardTeam team={play.activeTeam} size="fit" />
            <PlayCardProgress form="bar" progress={play.progress} />
          </>,
          "top",
        )
      : shell(
          "row",
          "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3",
          <>
            <PlayToken
              coverImageUrl={play.coverImageUrl}
              gameName={gameName}
              size="row"
            />
            <div className="flex min-w-0 flex-col gap-1">
              <h3 className="title-bar descender-room truncate">{playName}</h3>
              <div className="flex min-w-0 items-center justify-between gap-2">
                <PlayCardStatus play={play} />
                {/*
                 * One width down the list, a step narrower on the smallest phones.
                 * A Play with no figure says so in words, as wide as they are.
                 */}
                <PlayCardProgress
                  form="bar"
                  progress={play.progress}
                  className={
                    getPlayCombinedPercent(play.progress) === null
                      ? "min-w-0 text-right"
                      : "w-28 shrink-0 max-[359px]:w-24"
                  }
                />
              </div>
            </div>
          </>,
        );

  const card = withActions ? (
    content
  ) : play.play_id ? (
    <Link
      href={appRoutes.mainlinePlay(play.play_id)}
      className="group/card-link block rounded-lg outline-none"
    >
      {content}
    </Link>
  ) : (
    content
  );

  return isSmall ? card : <li>{card}</li>;
};
