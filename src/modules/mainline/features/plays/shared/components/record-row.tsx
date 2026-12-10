import type { ReactNode } from "react";

import { ExplanatoryTip } from "@/shared/components/explanatory-tip";
import { Link } from "@/shared/components/link";
import { TipScope } from "@/shared/components/tip-scope";
import { Card } from "@/shared/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { cn } from "@/shared/utils/cn";

import { Medallion, type MedallionContent } from "./medallion";
import { MomentTip } from "./moment-tip";

type RecordRowProps = {
  className?: string;
  /*
   * The text that explains the moment (the player's note, or the game's own
   * words for a milestone). It opens whole in a tip card (`MomentTip`) from
   * anywhere on the card, and only a `preview` prints it.
   */
  description?: string | null;
  headline: ReactNode;
  /*
   * The moment card opens this page (Home's, its moment in History): it
   * takes the edge and the lift. A click follows the link, so its tip
   * opens on hover and focus only.
   */
  href?: string;
  kicker: ReactNode;
  /*
   * The moment's medallion. With a `picture` it is drawn only in the tip,
   * which it tints.
   */
  medallion?: MedallionContent;
  /* A Pokémon that left the team wears a washed-out medallion. */
  medallionFaded?: boolean;
  /*
   * A picture in the medallion's place, where the moments shown come from
   * several Plays and each one's cover says which (Home).
   */
  picture?: ReactNode;
  /*
   * `card` is the moment card, the one way a moment is drawn: its picture
   * inside a small card, the kind and when on the top line, then what
   * happened in bold. `timeline` is the same card on a `PlayTimeline`:
   * below 1024px its medallion sits on the line beside the card; from
   * 1024px it comes inside, as in `card`. `row` sits between rules inside a
   * card, with no card of its own (the front page's example).
   */
  variant?: "card" | "row" | "timeline";
  /*
   * When it happened, at the right edge of the card's top line, smaller and
   * lighter than the kind.
   */
  when?: ReactNode;
  /*
   * When it happened, day and time, on the tip's head. The card's press
   * covers its own `when`, so a time that showed on hovering it shows here.
   */
  tipWhen?: ReactNode;
  /*
   * A short list of the latest moments (Overview, Home, a Pokémon's own)
   * prints the text too, cut at two lines. A long list (History) keeps to
   * the quick facts.
   */
  preview?: boolean;
  /* Let what happened wrap in full instead of truncating. */
  wrap?: boolean;
};

/*
 * One moment, drawn one way everywhere (History, a Play's Overview, a
 * Pokémon's own moments, Home): its picture, a small kicker (what kind),
 * when, and what happened in bold. Only those quick facts sit on the card:
 * the text that explains the moment opens in a tip card from it, on hover,
 * focus or a tap, on a phone too. Where the card is a link (Home), a click
 * follows it, and the tip opens on hover and focus. On the wall the card is
 * white; inside another card it takes the inset fill, as every card does.
 */
export const RecordRow = ({
  className,
  description,
  headline,
  href,
  kicker,
  medallion,
  medallionFaded = false,
  picture,
  preview = false,
  tipWhen,
  variant = "row",
  when,
  wrap = false,
}: RecordRowProps) => {
  const isCard = variant !== "row";
  const tip = description ? (
    <MomentTip
      description={description}
      headline={headline}
      medallion={medallion}
      medallionFaded={medallionFaded}
      when={tipWhen}
    />
  ) : null;
  /* Text in a button is phrasing content: lines are spans shown as blocks. */
  const words = (
    <>
      <span
        className={cn(
          "text-ink-3 copy-label block",
          isCard && "flex items-baseline justify-between gap-3",
        )}
      >
        <span className={cn(isCard && "min-w-0 truncate")}>{kicker}</span>
        {isCard && when ? (
          /* Smaller and lighter than the kind, so it stays out of the way. */
          <span className="text-12 shrink-0 font-medium tabular-nums">
            {when}
          </span>
        ) : null}
      </span>
      <span className={cn("text-ink copy-strong block", !wrap && "truncate")}>
        {headline}
      </span>
      {preview && description ? (
        <span className="text-ink-2 copy-note line-clamp-2">{description}</span>
      ) : null}
    </>
  );
  /* A screen reader hears the tip's text with the card, unless it prints. */
  const tipDescription = preview ? undefined : (description ?? undefined);
  /*
   * The words open the tip, their press stretched over the whole card (or
   * row); a medallion keeps its own tip above it. A link card's words stay
   * plain: the link is the control.
   */
  const body =
    tip && !href ? (
      <ExplanatoryTip
        content={tip}
        trigger={
          <button
            type="button"
            data-slot="moment-tip-trigger"
            aria-description={tipDescription}
            className="focus-ring block w-full min-w-0 cursor-help rounded-xs text-left after:absolute after:inset-0"
          />
        }
      >
        {words}
      </ExplanatoryTip>
    ) : (
      <div className="min-w-0">{words}</div>
    );
  const mark = (markClassName?: string) =>
    medallion ? (
      <Medallion
        /* Above the words' stretched press, so its own tip still opens. */
        className={cn("z-1", markClassName)}
        content={medallion}
        faded={medallionFaded}
      />
    ) : null;

  if (variant === "timeline" || variant === "card") {
    const onLine = variant === "timeline";
    /*
     * A link card is the link alone: an article inside a link hides its
     * words from the link's name.
     */
    const Frame = href ? "div" : "article";
    const card = (
      <Frame
        className={cn(
          "min-w-0",
          /* On a line, the medallion sits level with the middle of its card. */
          onLine
            ? "grid grid-cols-[56px_minmax(0,1fr)] items-center gap-3 sm:gap-4 lg:block lg:h-full"
            : "h-full",
          className,
        )}
      >
        {onLine ? mark("lg:hidden") : null}
        <Card
          size="sm"
          variant={href ? "interactive" : "default"}
          className={cn(
            "relative min-w-0 gap-0",
            onLine ? "lg:h-full" : "h-full",
          )}
        >
          <div
            className={cn(
              "min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-4",
              onLine ? "lg:grid" : "grid",
            )}
          >
            {picture ? (
              /* A fixed column, so every card's words start in one place. */
              <span className="grid w-14 place-items-center">{picture}</span>
            ) : (
              mark(onLine ? "hidden lg:grid" : undefined)
            )}
            {body}
          </div>
        </Card>
      </Frame>
    );

    if (!href) {
      return card;
    }

    const linkClassName =
      "group/card-link block h-full rounded-lg outline-none";

    /*
     * The whole link opens the moment's tip, so a Pokémon medallion on it
     * opens none of its own: two tips would open at once.
     */
    return tip ? (
      <TipScope>
        <Tooltip>
          <TooltipTrigger
            render={
              <Link
                href={href}
                aria-description={tipDescription}
                className={linkClassName}
              />
            }
          >
            {card}
          </TooltipTrigger>
          <TooltipContent variant="card">{tip}</TooltipContent>
        </Tooltip>
      </TipScope>
    ) : (
      <Link href={href} className={linkClassName}>
        {card}
      </Link>
    );
  }

  return (
    <article
      className={cn(
        "relative grid min-w-0 grid-cols-[52px_minmax(0,1fr)] items-center gap-4 py-3.5",
        className,
      )}
    >
      {mark()}
      {body}
    </article>
  );
};
