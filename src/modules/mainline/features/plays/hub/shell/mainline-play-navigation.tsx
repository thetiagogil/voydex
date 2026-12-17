"use client";

import { Link } from "@/shared/components/link";
import { usePathname } from "next/navigation";
import { useState, type MouseEvent } from "react";

import { appRoutes } from "@/config/routes";
import {
  getMainlinePlayMarkedPath,
  getMainlinePlayNavigationState,
  getMainlinePlayProgressViews,
  getMainlinePlayTeamViews,
  type MainlinePlayPickedTab,
  type MainlinePlayProgressView,
  type MainlinePlayTeamView,
} from "@/modules/mainline/features/plays/hub/shell/mainline-play-navigation-model";
import {
  AppIcon,
  appIcons,
  type AppIconComponent,
} from "@/shared/components/app-icon";
import { NavigationMenuBar } from "@/shared/components/navigation-menu/navigation-menu-bar";
import {
  NavigationMenuControlLink,
  NavigationMenuControlTrigger,
} from "@/modules/mainline/features/plays/hub/shell/play-tab-control";
import { NavigationMenuOption } from "@/shared/components/navigation-menu/navigation-menu-option";
import { NavigationMenuOptionsPanel } from "@/shared/components/navigation-menu/navigation-menu-options-panel";
import { NavigationMenuItem } from "@/shared/components/ui/navigation-menu";
import { FactRow } from "@/shared/components/fact-row";

type MainlinePlayNavigationProps = {
  collectiblesAvailable: boolean;
  /* Story is one of the Progress views until the Play turns it off. */
  storyTracked: boolean;
  label?: string;
  playId: string;
};

type ViewDetails = { description: string; icon: AppIconComponent };

/* What each view is for, with its icon, in the tabs' menus. */
const teamViewDetails: Record<MainlinePlayTeamView, ViewDetails> = {
  analysis: {
    description: "Review type coverage and team composition.",
    icon: appIcons.views.mainline.analysis,
  },
  plan: {
    description: "Compare the recorded team with its linked plan.",
    icon: appIcons.views.mainline.planner,
  },
  roster: {
    description: "Manage the team recorded in this Play.",
    icon: appIcons.views.mainline.team,
  },
};

const progressViewDetails: Record<MainlinePlayProgressView, ViewDetails> = {
  collectibles: {
    description: "Track game-specific collectibles and discoveries.",
    icon: appIcons.views.mainline.collectibles,
  },
  pokedex: {
    description: "Track regional Pokédex completion.",
    icon: appIcons.views.mainline.pokedex,
  },
  story: {
    description: "Track story milestones and objectives.",
    icon: appIcons.views.mainline.story,
  },
};

const labelOf = <TView extends string>(
  views: { label: string; value: TView }[],
  value: TView | null,
) => views.find((view) => view.value === value)?.label ?? null;

/* "Team | Analysis" while on one of its views, else the section's name. */
const CompoundLabel = ({
  sectionLabel,
  viewLabel,
}: {
  sectionLabel: string;
  viewLabel: string | null;
}) => (
  <FactRow
    divide="line"
    wrap={false}
    className="max-w-48"
    facts={[sectionLabel, viewLabel]}
  />
);

/*
 * A Play's tabs: quiet pills, the active one solid. Team and Progress open
 * menus of their views, each with its icon and one line on what it is for.
 * A picked tab lights as soon as it's picked, not when its page arrives.
 */
export const MainlinePlayNavigation = ({
  collectiblesAvailable,
  label = "Play sections",
  playId,
  storyTracked,
}: MainlinePlayNavigationProps) => {
  const pathname = usePathname();
  const [picked, setPicked] = useState<MainlinePlayPickedTab | null>(null);
  const [seenPathname, setSeenPathname] = useState(pathname);

  /* Once a page arrives, the pick has done its job. */
  if (seenPathname !== pathname) {
    setSeenPathname(pathname);
    setPicked(null);
  }

  const state = getMainlinePlayNavigationState(
    getMainlinePlayMarkedPath(pathname, picked),
    playId,
  );
  /* A plain click only: a new tab or window leaves this page as it is. */
  const pick = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    setPicked({ from: pathname, href });
  };
  const teamViews = getMainlinePlayTeamViews(playId).map((view) => ({
    ...view,
    ...teamViewDetails[view.value],
  }));
  const progressViews = getMainlinePlayProgressViews(playId, {
    collectiblesAvailable,
    storyTracked,
  }).map((view) => ({ ...view, ...progressViewDetails[view.value] }));
  const teamLabel = (
    <CompoundLabel
      sectionLabel="Team"
      viewLabel={labelOf(teamViews, state.activeTeamView)}
    />
  );
  const progressLabel = (
    <CompoundLabel
      sectionLabel="Progress"
      viewLabel={labelOf(progressViews, state.activeProgressView)}
    />
  );

  return (
    <NavigationMenuBar
      align="start"
      aria-label={label}
      /* As wide as its tabs, so the scroller keeps its end padding for the last ring. */
      className="w-max"
      listClassName="w-max flex-nowrap gap-2"
    >
      <NavigationMenuItem>
        <NavigationMenuControlLink
          active={state.activeSection === "overview"}
          render={
            <Link
              href={appRoutes.mainlinePlay(playId)}
              onClick={pick(appRoutes.mainlinePlay(playId))}
            />
          }
          className="justify-center px-4"
        >
          Overview
        </NavigationMenuControlLink>
      </NavigationMenuItem>

      <NavigationMenuItem>
        <NavigationMenuControlTrigger
          active={state.activeSection === "team"}
          className="px-4"
        >
          {teamLabel}
        </NavigationMenuControlTrigger>
        <NavigationMenuOptionsPanel>
          {teamViews.map((view) => (
            <NavigationMenuOption
              key={view.value}
              active={state.activeTeamView === view.value}
              description={view.description}
              leading={<AppIcon icon={view.icon} size="md" />}
              render={<Link href={view.href} onClick={pick(view.href)} />}
              title={view.label}
            />
          ))}
        </NavigationMenuOptionsPanel>
      </NavigationMenuItem>

      <NavigationMenuItem>
        <NavigationMenuControlTrigger
          active={state.activeSection === "progress"}
          className="px-4"
        >
          {progressLabel}
        </NavigationMenuControlTrigger>
        <NavigationMenuOptionsPanel>
          {progressViews.map((view) => (
            <NavigationMenuOption
              key={view.value}
              active={state.activeProgressView === view.value}
              description={view.description}
              leading={<AppIcon icon={view.icon} size="md" />}
              render={<Link href={view.href} onClick={pick(view.href)} />}
              title={view.label}
            />
          ))}
        </NavigationMenuOptionsPanel>
      </NavigationMenuItem>

      <NavigationMenuItem>
        <NavigationMenuControlLink
          active={state.activeSection === "history"}
          render={
            <Link
              href={appRoutes.mainlinePlayHistory(playId)}
              onClick={pick(appRoutes.mainlinePlayHistory(playId))}
            />
          }
          className="justify-center px-4"
        >
          History
        </NavigationMenuControlLink>
      </NavigationMenuItem>

      <NavigationMenuItem>
        <NavigationMenuControlLink
          active={state.activeSection === "settings"}
          render={
            <Link
              href={appRoutes.mainlinePlaySettings(playId)}
              onClick={pick(appRoutes.mainlinePlaySettings(playId))}
            />
          }
          className="justify-center px-4"
        >
          Settings
        </NavigationMenuControlLink>
      </NavigationMenuItem>
    </NavigationMenuBar>
  );
};
