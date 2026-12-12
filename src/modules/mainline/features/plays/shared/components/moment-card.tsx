import type { ReactNode } from "react";

import { ExplanatoryTip } from "@/shared/components/explanatory-tip";
import { FactRow } from "@/shared/components/fact-row";
import { Link } from "@/shared/components/link";
import { TipScope } from "@/shared/components/tip-scope";
import { Card } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";

import { Medallion, type MedallionContent } from "./medallion";
import { MomentTip } from "./moment-tip";

type MomentCardProps = {
  className?: string;
  /*
   * The text that explains the moment (the player's note, or the game's own
   * words for a milestone). What happened opens it in a tip card
   * (`MomentTip`), with the tip's dots under it. A card that opens a page
   * (Home, a day's moments) has no tip, as its press opens the page: it
   * says the text itself, in two lines at most, and History has the rest.
   */
  description?: string | null;
  headline: ReactNode;
  /*
   * The card opens this page (its moment in History, from Home and a day's
   * moments): it takes the edge and the lift.
   */
  href?: string;
  medallion: MedallionContent;
  /* A Pokémon that left the team wears a washed-out medallion. */
  medallionFaded?: boolean;
  /* Which Play, where the moments shown come from several (Home). */
  play?: ReactNode;
  /* When it happened, on the quiet line under what happened. */
  when?: ReactNode;
};

/*
 * One moment, drawn one way at every size and everywhere (History, a Play's
 * Overview, a Pokémon's own moments, Home, a day's moments, the front page):
 * its medallion inside a small card, what happened in bold, then when (and
 * on Home which Play) on one quiet line. The medallion says the kind, so no
 * word repeats it. On the wall the card is white, inside another card it
 * takes the inset fill, as every card does.
 */
export const MomentCard = ({
  className,
  description,
  headline,
  href,
  medallion,
  medallionFaded = false,
  play,
  when,
}: MomentCardProps) => {
  const tip =
    description && !href ? (
      <ExplanatoryTip
        content={<MomentTip description={description} medallion={medallion} />}
      >
        {headline}
      </ExplanatoryTip>
    ) : null;
  /* A link card is the link alone: an article inside it hides its words. */
  const Frame = href ? "div" : "article";
  const card = (
    <Card
      size="sm"
      variant={href ? "interactive" : "default"}
      className={cn("h-full min-w-0 gap-0", className)}
    >
      <Frame className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <Medallion content={medallion} faded={medallionFaded} />
        <div className="grid min-w-0 gap-0.5">
          <p className="text-ink copy-strong">{tip ?? headline}</p>
          {description && href ? (
            <p className="text-ink-2 copy-note line-clamp-2">{description}</p>
          ) : null}
          <FactRow
            as="p"
            className="text-ink-3 copy-label"
            facts={[
              when,
              play ? <span className="text-select-ink">{play}</span> : null,
            ]}
            wrap={false}
          />
        </div>
      </Frame>
    </Card>
  );

  if (!href) {
    return card;
  }

  /* A Pokémon medallion on a link opens no tip of its own. */
  return (
    <TipScope>
      <Link
        href={href}
        className="group/card-link block h-full rounded-lg outline-none"
      >
        {card}
      </Link>
    </TipScope>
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
}: {
  children: ReactNode;
  className?: string;
  labelledBy?: string;
}) => (
  <ul
    aria-labelledby={labelledBy}
    className={cn("grid min-w-0 gap-3", className)}
  >
    {children}
  </ul>
);
