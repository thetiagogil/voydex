"use client";

import { Suspense } from "react";

import { usePathname, useSearchParams } from "next/navigation";

import { appRoutes } from "@/config/routes";
import { tourTarget } from "@/config/tour";
import {
  appBarItems,
  isCurrentBarItem,
  isCurrentBarView,
  type AppBarItem,
  type BarMenuView,
} from "@/features/app-shell/utils/app-navigation";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { BarLink, BarMenuTrigger } from "@/shared/components/page/bar-link";
import { Link } from "@/shared/components/actions/link";
import { NavigationMenuBar } from "@/shared/components/page/navigation-menu-bar";
import { NavigationMenuOption } from "@/shared/components/page/navigation-menu-option";
import { NavigationMenuOptionsPanel } from "@/shared/components/page/navigation-menu-options-panel";
import { NavigationMenuItem } from "@/shared/components/ui/navigation-menu";

const viewIcons = {
  favourites: appIcons.product.favourite,
  games: appIcons.views.codex.games,
  planner: appIcons.views.mainline.planner,
  plans: appIcons.views.mainline.plans,
  pokemon: appIcons.views.codex.pokemon,
  simulator: appIcons.product.battle,
} satisfies Record<BarMenuView["icon"], unknown>;

/* The tour's name for each section it shows. */
const sectionTargets: Record<string, ReturnType<typeof tourTarget>> = {
  [appRoutes.mainlinePlays]: tourTarget("nav-plays"),
  [appRoutes.mainlinePlans]: tourTarget("nav-planner"),
  [appRoutes.mainlinePlanNew()]: tourTarget("nav-planner"),
  [appRoutes.mainlineCollection]: tourTarget(
    "nav-collection",
    "collection-views",
  ),
  [appRoutes.codexPokemon]: tourTarget("nav-codex"),
};

type MenuOptionsProps = {
  pathname: string;
  /* The page's `view`, which tells apart pages that share a path. */
  view: string | null;
  views: readonly BarMenuView[];
};

const MenuOptions = ({ pathname, view, views }: MenuOptionsProps) =>
  views.map((option) => (
    <NavigationMenuOption
      key={option.href}
      active={isCurrentBarView(pathname, view, option)}
      description={option.description}
      leading={<AppIcon icon={viewIcons[option.icon]} size="lg" />}
      render={<Link href={option.href} />}
      title={option.label}
    />
  ));

/* The options with the address's `view` read, which only the browser knows. */
const MenuOptionsOnThisPage = (props: Omit<MenuOptionsProps, "view">) => (
  <MenuOptions {...props} view={useSearchParams().get("view")} />
);

const BarMenu = ({
  isCurrent,
  item,
  pathname,
  views,
}: {
  isCurrent: boolean;
  item: AppBarItem;
  pathname: string;
  views: readonly BarMenuView[];
}) => (
  <NavigationMenuItem>
    <BarMenuTrigger current={isCurrent} {...sectionTargets[item.href]}>
      {item.label}
    </BarMenuTrigger>
    <NavigationMenuOptionsPanel>
      {/* The address's query isn't known when the page is built. */}
      <Suspense
        fallback={<MenuOptions pathname={pathname} view={null} views={views} />}
      >
        <MenuOptionsOnThisPage pathname={pathname} views={views} />
      </Suspense>
    </NavigationMenuOptionsPanel>
  </NavigationMenuItem>
);

/*
 * The app bar's sections (v3 `.links`), inside the top bar's pill: Home,
 * Plays and Statistics are links; Planner, Collection and the Codex
 * open a menu of their pages, so each of those is one step away. The current
 * one is a plain white pill in the selected ink; it swaps at once, never
 * fades.
 */
export const AppBarSections = ({ className }: { className?: string }) => {
  const pathname = usePathname();

  return (
    <NavigationMenuBar aria-label="Main" className={className}>
      {appBarItems.map((item) => {
        const isCurrent = isCurrentBarItem(pathname, item);

        return item.views ? (
          <BarMenu
            key={item.href}
            isCurrent={isCurrent}
            item={item}
            pathname={pathname}
            views={item.views}
          />
        ) : (
          <NavigationMenuItem key={item.href}>
            <BarLink
              href={item.href}
              current={isCurrent}
              {...sectionTargets[item.href]}
            >
              {item.label}
            </BarLink>
          </NavigationMenuItem>
        );
      })}
    </NavigationMenuBar>
  );
};
