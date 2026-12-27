import type { CSSProperties, MouseEventHandler, ReactNode, Ref } from "react";

import {
  ExplanatoryTip,
  TipWords,
} from "@/shared/components/tips/explanatory-tip";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { Link } from "@/shared/components/actions/link";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Card } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";

import { Medallion, type MedallionContent } from "./medallion";
import { MomentTip } from "./moment-tip";

type MomentCardProps = {
  className?: string;
  /*
   * The text that explains the moment (the player's note, or the game's own
   * words for a milestone). The card says its start, on one line, and what
   * happened opens all of it in a tip card (`MomentTip`), with the tip's
   * dots under it. A card that opens something (Home, a day's moments) has
   * no tip, as its press opens that, so it says two lines.
   */
  description?: string | null;
  /* What happened: two lines at most, then it is cut. */
  headline: ReactNode;
  /*
   * The card goes to this page (its moment in History, from a day's
   * moments): it takes the edge and the lift, and an arrow that says so.
   */
  href?: string;
  /* The card opens something over the page (Home): the edge and the lift alone. */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  medallion: MedallionContent;
  /*
   * The tip what happened opens, where the moment has more to show than its
   * text (a milestone's whole story). Without it, the text alone.
   */
  tip?: ReactNode;
  /* A Pokémon that left the team wears a washed-out medallion. */
  medallionFaded?: boolean;
  /*
   * Which Play, where the moments shown come from several (Home): last and
   * as quiet as the date, so what happened stays the card's one loud line.
   */
  play?: ReactNode;
  /*
   * When it happened, quiet, on the right: in line with what happened, or on
   * a phone in line with the text under it.
   */
  when?: ReactNode;
};

/*
 * One moment, drawn one way at every size and everywhere (History, a Play's
 * Overview, a Pokémon's own moments, Home, a day's moments, the front page):
 * its medallion inside a small card, what happened in bold (two lines at
 * most) with when on the right in line with it, as a line in a list, then
 * the start of the text that explains it and, on Home, which Play. A phone
 * is too narrow for when beside what happened, so there when sits to the
 * right of the text under it. The medallion says the kind,
 * so no word repeats it. On the wall the card is white, inside another card
 * it takes the inset fill, as every card does.
 */
export const MomentCard = ({
  className,
  description,
  headline,
  href,
  medallion,
  medallionFaded = false,
  onClick,
  play,
  tip: tipContent,
  when,
}: MomentCardProps) => {
  const content =
    tipContent ??
    (description ? (
      <MomentTip description={description} medallion={medallion} />
    ) : null);
  const opens = Boolean(href || onClick);
  /* What happened never takes more than two lines, on the smallest phone too. */
  const words = <span className="line-clamp-2">{headline}</span>;
  /*
   * The words that open the tip wrap the cut ones, and are not cut
   * themselves, so a phone's 44px reach round them stays whole.
   */
  const tip =
    content && !opens ? (
      <ExplanatoryTip
        content={content}
        nativeButton={false}
        trigger={<TipWords className="block w-fit max-w-full" />}
      >
        {words}
      </ExplanatoryTip>
    ) : null;
  /* A card you press is that alone: an article inside it hides its words. */
  const Frame = opens ? "div" : "article";
  const card = (
    <Card
      size="sm"
      variant={opens ? "interactive" : "default"}
      className={cn("h-full min-w-0 gap-0", className)}
    >
      <Frame
        className={cn(
          "grid min-w-0 items-center gap-4",
          href
            ? "grid-cols-[auto_minmax(0,1fr)_auto]"
            : "grid-cols-[auto_minmax(0,1fr)]",
        )}
      >
        <Medallion content={medallion} faded={medallionFaded} />
        {/*
         * On a phone what happened takes the whole width, and when drops to
         * the right of the text under it. From a tablet up there is room
         * for when beside what happened.
         */}
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5">
          <p className="text-ink copy-strong col-span-2 min-w-0 md:col-span-1">
            {tip ?? words}
          </p>
          {when ? (
            <p className="text-ink-3 copy-label col-start-2 row-start-2 whitespace-nowrap md:row-start-1">
              {when}
            </p>
          ) : null}
          {description ? (
            <p
              className={cn(
                "text-ink-2 copy-note col-start-1 row-start-2 min-w-0 md:col-span-2",
                opens ? "line-clamp-2" : "truncate",
              )}
            >
              {description}
            </p>
          ) : null}
          <FactRow
            as="p"
            className="text-ink-3 copy-label col-span-2"
            facts={[play]}
            wrap={false}
          />
        </div>
        {href ? (
          <AppIcon
            icon={appIcons.actions.next}
            size="md"
            className="text-ink-3"
          />
        ) : null}
      </Frame>
    </Card>
  );

  /*
   * The moment's own tip stays off (its press opens something), but a
   * Pokémon medallion still opens the Pokémon's tip, as every Pokémon does.
   */
  if (href) {
    return (
      <Link
        href={href}
        className="group/card-link block h-full rounded-lg outline-none"
      >
        {card}
      </Link>
    );
  }

  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      className="group/card-link block h-full w-full rounded-lg text-left outline-none"
    >
      {card}
    </button>
  ) : (
    card
  );
};

/*
 * A list of moment cards with no line (a Play's Overview, a Pokémon's own,
 * Home, a day's moments): History alone draws the line (`PlayTimeline`).
 */
export const MomentList = ({
  children,
  className,
  labelledBy,
  ref,
  style,
}: {
  children: ReactNode;
  className?: string;
  labelledBy?: string;
  ref?: Ref<HTMLUListElement>;
  /* Layout only: the space between moments where a screen fits them. */
  style?: CSSProperties;
}) => (
  <ul
    ref={ref}
    style={style}
    aria-labelledby={labelledBy}
    className={cn("grid min-w-0 gap-3", className)}
  >
    {children}
  </ul>
);
