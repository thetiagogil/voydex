"use client";

import { usePathname } from "next/navigation";

import { appRoutes } from "@/config/routes";
import { tourTarget } from "@/config/tour";
import { useAppAccount } from "@/features/app-shell/components/app-account-provider";
import { AccountAvatar } from "@/features/app-shell/components/navigation/account-avatar";
import { CodexTabMenu } from "@/features/app-shell/components/navigation/codex-menu";
import {
  OfflineTabMark,
  useOfflineTabStatus,
} from "@/features/app-shell/components/navigation/offline-status";
import {
  isCurrentLink,
  isCurrentTab,
  isPlayPath,
  tabBarLinks,
  youLinks,
} from "@/features/app-shell/utils/app-navigation";
import { getMainlineViewIcon } from "@/features/app-shell/utils/mainline-view-icons";
import { AppIcon } from "@/shared/components/labels/app-icon";
import {
  BottomTab,
  BottomTabBar,
} from "@/shared/components/page/bottom-tab-bar";

/*
 * Phones (below 768px): the app's four tabs on the bottom edge. Plays (with
 * Home), the Planner, the Codex (a menu of its pages) and You, which opens
 * Statistics, Collection, Library and Settings and carries the offline
 * mark while there is something to say. A Play shows its own bar instead.
 */
export const AppTabBar = () => {
  const account = useAppAccount();
  const pathname = usePathname();
  const offline = useOfflineTabStatus();

  if (isPlayPath(pathname)) return null;

  return (
    <BottomTabBar label="Main">
      {tabBarLinks.map((link) => (
        <BottomTab
          key={link.href}
          href={link.href}
          icon={<AppIcon icon={getMainlineViewIcon(link.href)} size="xl" />}
          isCurrent={isCurrentTab(pathname, link)}
          label={link.shortLabel}
          {...tourTarget(
            link.href === appRoutes.mainlinePlays ? "nav-plays" : "nav-planner",
          )}
        />
      ))}
      <CodexTabMenu />
      <BottomTab
        href={appRoutes.you}
        icon={
          /* Your icon, as on the top bar and your card. */
          <span className="relative">
            <AccountAvatar account={account} size="sm" />
            {offline ? (
              <OfflineTabMark percent={offline.percent} state={offline.state} />
            ) : null}
          </span>
        }
        detail={offline ? `, ${offline.label}` : undefined}
        isCurrent={youLinks.some((link) => isCurrentLink(pathname, link))}
        label="You"
        /* Its ring is the download, while something downloads. */
        {...(offline?.state === "downloading" && !offline.waitingForWifi
          ? tourTarget("nav-you", "nav-download")
          : tourTarget("nav-you"))}
      />
    </BottomTabBar>
  );
};
