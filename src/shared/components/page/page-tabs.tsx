import type { ComponentProps } from "react";

import { getTabChange, Link } from "@/shared/components/actions/link";
import {
  NavigationMenuLink,
  NavigationMenuTrigger,
} from "@/shared/components/ui/navigation-menu";
import { cn } from "@/shared/utils/cn";

/*
 * The one look of a page's tabs, wherever they sit (under a page's title,
 * in a docked bar, at the top of a phone's page): a 36px pill, its tap
 * reaching 44px on phones, white with a thin outline, the current one
 * filled with the blue. It is the same size and weight picked or not, so
 * moving tab never shifts the row, and the pick moves at once: a fade from
 * blue to white passes through a pale blue with unreadable words. The
 * current tab keeps its fill under the pointer and while its menu is open.
 */
const getPageTabClassName = (current: boolean) =>
  cn(
    "text-15 relative inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-full border-[1.5px] px-4 py-0 font-semibold whitespace-nowrap transition-none max-md:after:absolute max-md:after:inset-x-0 max-md:after:-inset-y-1.5 max-md:after:content-['']",
    current
      ? "bg-calm hover:bg-calm focus:bg-calm data-open:bg-calm data-popup-open:bg-calm border-transparent text-white hover:text-white"
      : "border-lip bg-surface text-ink-2 hover:bg-hover hover:text-ink",
  );

type PageTabProps = Omit<
  ComponentProps<typeof Link>,
  "aria-current" | "className" | "href"
> & {
  current: boolean;
  /* A page, or a part of this page (`#moves`). */
  href: string;
  /* It sits in a `NavigationMenuBar`, whose arrow keys move along the row. */
  inMenuBar?: boolean;
};

/*
 * One tab in a row its own part draws (a Play's tabs beside their menus, a
 * Pokémon entry's index), spaced by `gap-2`. A plain row of tabs is a
 * `PageTabs`. A tab for a part of this page is marked `true` instead of
 * `page`.
 */
export const PageTab = ({
  current,
  href,
  inMenuBar = false,
  ...props
}: PageTabProps) => {
  const look = {
    className: getPageTabClassName(current),
    "data-control": "page-tab",
  };

  if (href.startsWith("#")) {
    return (
      <a
        href={href}
        aria-current={current ? "true" : undefined}
        {...look}
        {...(props as ComponentProps<"a">)}
      />
    );
  }

  const ariaCurrent = current ? "page" : undefined;

  return inMenuBar ? (
    <NavigationMenuLink
      aria-current={ariaCurrent}
      render={<Link href={href} {...props} />}
      {...look}
    />
  ) : (
    <Link href={href} aria-current={ariaCurrent} {...look} {...props} />
  );
};

/* A tab that opens a menu of its views (a Play's Team), with a chevron. */
export const PageTabMenu = ({
  current,
  ...props
}: Omit<ComponentProps<typeof NavigationMenuTrigger>, "className"> & {
  current: boolean;
}) => (
  <NavigationMenuTrigger
    data-control="page-tab"
    /* The trigger spaces its own chevron. */
    className={cn(getPageTabClassName(current), "gap-0")}
    {...props}
  />
);

export type PageTabsOption<TValue extends string> = {
  count?: number;
  href: string;
  label: string;
  value: TValue;
};

type PageTabsProps<TValue extends string> = {
  ariaLabel: string;
  /* The name the tour points at it by. */
  "data-tour"?: string;
  /* Where the row sits. */
  className?: string;
  options: readonly PageTabsOption<TValue>[];
  /* `null` when no tab is the page you are on. */
  value: TValue | null;
};

/*
 * A row of tabs that switches what the whole page shows (the Library's, the
 * Collection's, a Play's views on a phone). Each is a link, so it works
 * before the page is ready, and slides the page the way the pick lies. On a
 * phone the tabs share the whole row and never scroll: each is as wide as
 * its words and grows to fill it. The counts step aside under 380px to keep
 * every label whole.
 */
export const PageTabs = <TValue extends string>({
  ariaLabel,
  className,
  "data-tour": tour,
  options,
  value,
}: PageTabsProps<TValue>) => {
  const currentIndex = options.findIndex((option) => option.value === value);

  return (
    <nav
      data-slot="page-tabs"
      data-tour={tour}
      aria-label={ariaLabel}
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-2 max-md:flex-nowrap max-md:gap-1.5",
        className,
      )}
    >
      {options.map(({ count, href, label, value: tab }, index) => {
        const current = index === currentIndex;

        return (
          <Link
            key={tab}
            href={href}
            scroll={false}
            transitionTypes={getTabChange(currentIndex, index)}
            aria-current={current ? "page" : undefined}
            data-control="page-tab"
            className={cn(
              getPageTabClassName(current),
              /* In rem, as `md` is: a px width would lose to it. */
              "max-md:flex-auto max-md:px-2.5 max-[21.25rem]:px-2",
            )}
          >
            {label}
            {count === undefined ? null : (
              <small
                className={cn(
                  "copy-label tabular-nums max-[380px]:hidden",
                  current ? "text-current" : "text-ink-3",
                )}
              >
                {count}
              </small>
            )}
          </Link>
        );
      })}
    </nav>
  );
};
