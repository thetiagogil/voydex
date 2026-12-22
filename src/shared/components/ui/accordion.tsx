"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { createContext, useContext } from "react";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { cn } from "@/shared/utils/cn";

type AccordionHeadingLevel = 2 | 3 | 4 | 5 | 6;

const AccordionHeadingLevelContext = createContext<
  AccordionHeadingLevel | undefined
>(undefined);

/*
 * `headingLevel` makes every row's header a heading of that level, unless a
 * row says its own: rows under a section's title on the wall are one level
 * under it.
 */
const Accordion = ({
  className,
  headingLevel,
  ...props
}: AccordionPrimitive.Root.Props & {
  headingLevel?: AccordionHeadingLevel;
}) => {
  return (
    <AccordionHeadingLevelContext value={headingLevel}>
      <AccordionPrimitive.Root
        data-slot="accordion"
        className={cn("flex w-full flex-col", className)}
        {...props}
      />
    </AccordionHeadingLevelContext>
  );
};

const AccordionItem = ({
  className,
  ...props
}: AccordionPrimitive.Item.Props) => {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("border-line not-last:border-b", className)}
      {...props}
    />
  );
};

const headingTags = {
  2: "h2",
  3: "h3",
  4: "h4",
  5: "h5",
  6: "h6",
} as const;

/*
 * A row that opens in place (v3 `.mx-row`): Nunito 800, a quiet chevron that
 * turns when open. Its header is a plain div unless `headingLevel` makes it a
 * heading that fits the page's outline; the trigger stays Nunito either way.
 */
const AccordionTrigger = ({
  className,
  children,
  headingLevel,
  ...props
}: AccordionPrimitive.Trigger.Props & {
  headingLevel?: AccordionHeadingLevel;
}) => {
  const rootHeadingLevel = useContext(AccordionHeadingLevelContext);
  const level = headingLevel ?? rootHeadingLevel;
  const HeadingTag = level ? headingTags[level] : "div";

  return (
    <AccordionPrimitive.Header render={<HeadingTag />} className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion-trigger copy-strong text-ink focus-ring relative flex min-h-11 flex-1 items-center justify-between gap-3 rounded-sm py-2.5 text-left font-sans tracking-normal transition-colors aria-disabled:pointer-events-none aria-disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {children}
        <AppIcon
          icon={appIcons.actions.expand}
          data-slot="accordion-trigger-icon"
          className="text-ink-3 pointer-events-none ml-auto size-4 shrink-0 transition-transform duration-200 group-aria-expanded/accordion-trigger:rotate-180"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
};

/*
 * What a row opens: by default a few quiet lines of words, their links
 * underlined. `plain` holds a whole section instead (a table, cards, its own
 * controls), which keeps its own text and links.
 */
const AccordionContent = ({
  className,
  children,
  plain = false,
  ...props
}: AccordionPrimitive.Panel.Props & { plain?: boolean }) => {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className={cn(
        "data-open:animate-accordion-down data-closed:animate-accordion-up overflow-hidden",
        !plain && "text-13 text-ink-2",
      )}
      {...props}
    >
      <div
        className={cn(
          "h-(--accordion-panel-height) pt-0 data-ending-style:h-0 data-starting-style:h-0",
          plain
            ? "pb-4"
            : "[&_a]:text-link pb-3 [&_a]:font-extrabold [&_a]:underline [&_a]:underline-offset-3 [&_p:not(:last-child)]:mb-3",
          className,
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  );
};

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
