import { TextLink } from "@/shared/components/actions/text-link";
import type { ReactNode } from "react";

import {
  AppIcon,
  type AppIconComponent,
} from "@/shared/components/labels/app-icon";
import { PageHeadTool } from "@/shared/components/page/page-head-tool";
import { cn } from "@/shared/utils/cn";
import { IconDisc } from "@/shared/components/labels/icon-disc";

type SectionMoreLinkProps = {
  className?: string;
  href: string;
  label: string;
};

/* v3 `.more`: the link onward from a section, such as "Open team". */
export const SectionMoreLink = ({
  className,
  href,
  label,
}: SectionMoreLinkProps) => {
  return (
    <TextLink
      href={href}
      arrow="forward"
      className={cn("whitespace-nowrap", className)}
    >
      {label}
    </TextLink>
  );
};

export type SectionHeadProps = {
  /* Trailing control, such as a button or a menu. Sits after `more`. */
  action?: ReactNode;
  /*
   * A short note beside the title (v3 `.sec-head .aside`), such as a count or
   * what the section is read at. Hidden on narrow screens.
   */
  aside?: ReactNode;
  /* An id for the aside, so a section can say it as its description. */
  asideId?: string;
  className?: string;
  /* One line under the title. */
  description?: ReactNode;
  /* `3` when the section sits under a page or tab heading at level 2. */
  headingLevel?: 2 | 3;
  icon?: AppIconComponent;
  /* The trailing link onward (v3 `.more`). */
  more?: SectionMoreLinkProps;
  /*
   * `lg` for a page read from top to bottom, such as the front page: a
   * page's title size, over a paragraph instead of a note.
   */
  size?: "default" | "lg";
  title: ReactNode;
  titleClassName?: string;
  /* Give the section `aria-labelledby={titleId}`. */
  titleId?: string;
};

/*
 * A section's head (v3 `.sec-head`): a Baloo 2 title, an inline aside and a
 * trailing "more" link or action. Used on the page ground above a grid, and
 * inside `DetailSectionCard`.
 */
export const SectionHead = ({
  action,
  aside,
  asideId,
  className,
  description,
  headingLevel = 2,
  icon,
  more,
  size = "default",
  title,
  titleClassName,
  titleId,
}: SectionHeadProps) => {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  const isLarge = size === "lg";

  return (
    <div
      data-slot="section-head"
      data-size={size}
      className={cn(
        /*
         * Actions too wide to share the title's line drop under it. A
         * section's title sits on the wall, so its tools hover to white.
         */
        "pale-ground flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2",
        className,
      )}
    >
      <div className="flex min-w-0 gap-2">
        {icon ? (
          <IconDisc>
            <AppIcon icon={icon} size="sm" />
          </IconDisc>
        ) : null}

        <div
          className={cn("flex min-w-0 flex-col", isLarge ? "gap-2" : "gap-1")}
        >
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <Heading
              id={titleId}
              className={cn(
                "text-ink",
                isLarge ? "title-page" : "title-section",
                titleClassName,
              )}
            >
              {title}
            </Heading>
            {aside ? (
              <span
                id={asideId}
                className="text-ink-3 copy-note max-[559px]:hidden"
              >
                {aside}
              </span>
            ) : null}
          </div>

          {description ? (
            <div
              className={cn(
                "text-ink-2",
                isLarge
                  ? "copy-body sm:text-17 max-w-[38em] leading-relaxed"
                  : "copy-note",
              )}
            >
              {description}
            </div>
          ) : null}
        </div>
      </div>

      {/* A tool handed down by the page (the list's search button) leads. */}
      <div className="flex shrink-0 items-center gap-2 self-center empty:hidden">
        <PageHeadTool />
        {more ? <SectionMoreLink {...more} /> : null}
        {action}
      </div>
    </div>
  );
};
