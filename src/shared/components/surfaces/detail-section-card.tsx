import { useId, type CSSProperties, type ReactNode } from "react";

import { cn } from "@/shared/utils/cn";
import { type AppIconComponent } from "@/shared/components/labels/app-icon";
import {
  SectionHead,
  type SectionHeadProps,
} from "@/shared/components/page/section-head";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/components/ui/accordion";
import { Card } from "@/shared/components/ui/card";

/* A section as its own card, or as a row of a page's list of sections. */
export type DetailSectionLayout = "card" | "row";

type DetailSectionCardProps = {
  action?: ReactNode;
  /*
   * A short note beside the title (v3 `.sec-head .aside`), such as what the
   * section is read at. Hidden on narrow screens.
   */
  aside?: ReactNode;
  /* Keep the aside on narrow screens, where nothing else says it. */
  asideStays?: boolean;
  /* Left out, a card section is its head alone, such as an empty list whose head says so. */
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  /* The name the tour points at it by (the `card` layout). */
  "data-tour"?: string;
  description?: ReactNode;
  headerClassName?: string;
  /* `3` when the section sits under a page or tab heading at level 2. */
  headingLevel?: 2 | 3;
  icon?: AppIconComponent;
  id?: string;
  /*
   * `row` where a page lists its sections as rows that open (a phone's
   * Pokémon entry, inside `DetailSectionRows`): the title is the row, the
   * `summary` its answer while closed, and the content opens under it with
   * no card of its own. Needs `id`, which names the row.
   */
  layout?: DetailSectionLayout;
  /* The trailing link onward (v3 `.more`), before `action`. */
  more?: SectionHeadProps["more"];
  /* Variables the content reads, such as a type colour as `--t`. */
  style?: CSSProperties;
  /* A row's answer in one line, shown while it is closed. */
  summary?: ReactNode;
  /* What the `summary` is, in brackets after the title while the row is closed. */
  summaryLabel?: string;
  title: ReactNode;
  titleClassName?: string;
};

/*
 * A section of content: its `SectionHead` on the wall, then one quiet card
 * under it. The title is never inside the card, on any page. It is a
 * `<section>` labelled by that heading; `className` places the section,
 * `contentClassName` lays out the card.
 */
export const DetailSectionCard = ({
  action,
  aside,
  asideStays,
  children,
  className,
  contentClassName,
  "data-tour": tour,
  description,
  headerClassName,
  headingLevel,
  icon,
  id,
  layout = "card",
  more,
  style,
  summary,
  summaryLabel,
  title,
  titleClassName,
}: DetailSectionCardProps) => {
  const headingId = useId();

  if (layout === "row") {
    return (
      /* Each section its own card: a list of separate things, not one block. */
      <Card className="gap-0 p-0">
        <AccordionItem id={id} value={id} style={style}>
          {/*
           * The ring sits inside the card, which clips what is outside, and
           * follows its corners. The heading level, left out, is the list's.
           * The words keep well clear of the card's 32px corners: 20px in
           * from the side and 14px from the top and bottom.
           */}
          <AccordionTrigger
            headingLevel={headingLevel}
            className="focus-ring-inset min-h-16 min-w-0 rounded-2xl px-5 py-3.5 aria-expanded:rounded-b-none"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span>
                {title}
                {summaryLabel ? (
                  <span className="copy-note text-ink-2 group-aria-expanded/accordion-trigger:hidden">
                    {" "}
                    ({summaryLabel})
                  </span>
                ) : null}
              </span>
              {summary ? (
                <span className="copy-note text-ink-2 truncate group-aria-expanded/accordion-trigger:hidden">
                  {summary}
                </span>
              ) : null}
            </span>
          </AccordionTrigger>
          <AccordionContent plain className={cn("px-5 pb-5", contentClassName)}>
            {description || action ? (
              <div className="mb-3 flex min-w-0 flex-col gap-2">
                {description ? (
                  <div className="copy-note text-ink-2">{description}</div>
                ) : null}
                {action}
              </div>
            ) : null}
            {children}
          </AccordionContent>
        </AccordionItem>
      </Card>
    );
  }

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      data-tour={tour}
      style={style}
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
    >
      <SectionHead
        title={title}
        titleId={headingId}
        titleClassName={titleClassName}
        headingLevel={headingLevel ?? 2}
        icon={icon}
        aside={aside}
        asideStays={asideStays}
        description={description}
        more={more}
        action={action}
        className={headerClassName}
      />

      {children ? (
        <Card className={cn("block min-w-0 flex-1", contentClassName)}>
          {children}
        </Card>
      ) : null}
    </section>
  );
};
