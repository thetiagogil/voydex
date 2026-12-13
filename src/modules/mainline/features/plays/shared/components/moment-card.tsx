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
   * words for a milestone). The card says its start, on one line, and what
   * happened opens all of it in a tip card (`MomentTip`), with the tip's
   * dots under it. A card that opens a page (Home, a day's moments) has no
   * tip, as its press opens the page, so it says two lines.
   */
  description?: string | null;
  headline: ReactNode;
  /*
   * The card opens this page (its moment in History, from Home and a day's
   * moments): it takes the edge and the lift.
   */
  href?: string;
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
  /* When it happened, quiet, on the right in line with what happened. */
  when?: ReactNode;
};

/*
 * One moment, drawn one way at every size and everywhere (History, a Play's
 * Overview, a Pokémon's own moments, Home, a day's moments, the front page):
 * its medallion inside a small card, what happened in bold with when on the
 * right in line with it, as a line in a list, then the start of the text
 * that explains it and, on Home, which Play. The medallion says the kind,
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
  play,
  tip: tipContent,
  when,
}: MomentCardProps) => {
  const content =
    tipContent ??
    (description ? (
      <MomentTip description={description} medallion={medallion} />
    ) : null);
  const tip =
    content && !href ? (
      <ExplanatoryTip content={content}>{headline}</ExplanatoryTip>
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
          <div className="flex min-w-0 items-baseline justify-between gap-3">
            <p className="text-ink copy-strong min-w-0">{tip ?? headline}</p>
            {when ? (
              <p className="text-ink-3 copy-label shrink-0 whitespace-nowrap">
                {when}
              </p>
            ) : null}
          </div>
          {description ? (
            <p
              className={cn(
                "text-ink-2 copy-note",
                href ? "line-clamp-2" : "truncate",
              )}
            >
              {description}
            </p>
          ) : null}
          <FactRow
            as="p"
            className="text-ink-3 copy-label"
            facts={[play]}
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
