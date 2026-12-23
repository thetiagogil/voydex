"use client";

import type { ReactNode } from "react";

import { PageHeadTool } from "@/shared/components/page/page-head-tool";
import { usePhoneBarTitle } from "@/shared/components/page/phone-title-bar";
import { cn } from "@/shared/utils/cn";

type PageHeaderProps = {
  action?: ReactNode;
  /*
   * A small action, such as a select: from `sm` up it keeps its one row and
   * a long line beside it wraps instead.
   */
  actionKeepsRow?: boolean;
  className?: string;
  description?: ReactNode;
  /* For a section or region labelled by this heading. */
  headingId?: string;
  /* `h2` where the page already has its `h1`, such as a Play's tab. */
  headingLevel?: "h1" | "h2";
  /*
   * On phones a tab already names this page (a Play's Plan or Analysis
   * view), so its title steps out of sight there, as one the bar names.
   */
  namedByTab?: boolean;
  /*
   * On phones the head keeps its title and its action: the line under the
   * title steps aside, since the screen is for what the page lists.
   */
  quietOnPhones?: boolean;
  /* A second, optional line under the description, such as a reward. */
  note?: ReactNode;
  title: ReactNode;
};

/*
 * A page head: the Baloo 2 title, one line under it (and an optional note
 * below that), and an optional action that sits at the end of the row from
 * `sm` up (on phones a page may keep the title alone, `quietOnPhones`).
 * A tool handed down by the
 * page (`PageHeadToolProvider`) sits just before the action, so the main
 * action keeps the row's edge. On phones, where the red bar or a tab
 * (`namedByTab`) already names the page, the same title steps out of sight
 * (it stays the page's heading for screen readers).
 */
export const PageHeader = ({
  action,
  actionKeepsRow = false,
  className,
  description,
  headingId,
  headingLevel: Heading = "h1",
  namedByTab = false,
  note,
  quietOnPhones = false,
  title,
}: PageHeaderProps) => {
  const barTitle = usePhoneBarTitle();
  const isOnBar = Heading === "h1" && barTitle !== null && title === barTitle;
  const isNamed = isOnBar || namedByTab;

  return (
    <div
      className={cn(
        "flex flex-col gap-x-6 gap-y-4 pt-4 sm:flex-row sm:items-end sm:justify-between sm:pt-6",
        isOnBar && "max-md:gap-y-3 max-md:pt-1",
        namedByTab && "max-md:gap-y-3",
        /* With the title out of sight and no line, nothing stands over the action. */
        isNamed && quietOnPhones && "max-md:gap-y-0",
        className,
      )}
    >
      <div className="min-w-0">
        <Heading
          id={headingId}
          className={cn("title-page", isNamed && "max-md:sr-only")}
        >
          {title}
        </Heading>
        {description ? (
          <p
            className={cn(
              "text-ink-2 copy-body mt-1.5 max-w-3xl",
              namedByTab && "max-md:mt-0",
              quietOnPhones && "max-md:hidden",
            )}
          >
            {description}
          </p>
        ) : null}
        {note ? (
          <p className="text-ink-2 copy-body mt-1 max-w-3xl">{note}</p>
        ) : null}
      </div>
      <div
        className={cn(
          "flex min-w-0 flex-wrap items-center gap-3 empty:hidden sm:ml-auto",
          actionKeepsRow && "sm:shrink-0",
        )}
      >
        <PageHeadTool />
        {action}
      </div>
    </div>
  );
};
