import { ViewTransition } from "react";

import { AppBarSections } from "@/features/app-shell/components/navigation/app-bar-sections";
import { AppNavbar } from "@/features/app-shell/components/navigation/app-navbar";
import { AppSearchButton } from "@/features/app-shell/components/navigation/app-search-button";
import {
  AppPhoneBar,
  AppPhoneTitleProvider,
} from "@/features/app-shell/components/navigation/app-phone-bar";
import { AppTabBar } from "@/features/app-shell/components/navigation/app-tab-bar";
import { LogOutDialog } from "@/features/app-shell/components/log-out-dialog";
import { MotionPreferenceMark } from "@/features/app-shell/components/motion-preference-mark";
import { PageLeftAt } from "@/features/app-shell/components/page-left-at";
import { NavigationLinks } from "@/features/app-shell/components/navigation/navigation-links";
import { OfflineStatus } from "@/features/app-shell/components/navigation/offline-status";
import { SiteAccountAction } from "@/features/app-shell/components/navigation/site-account-action";
import { UserMenu } from "@/features/app-shell/components/navigation/user-menu";
import { SiteFooter } from "@/features/app-shell/components/site-footer";
import { AppTour } from "@/features/app-shell/components/tour/app-tour";
import { AppAccountProvider } from "@/features/app-shell/components/app-account-provider";
import { publicLinks } from "@/features/app-shell/utils/app-navigation";
import { AccountFoldsProvider } from "@/features/app-shell/components/account-folds-provider";
import { PhoneBarToolsProvider } from "@/shared/components/page/phone-title-bar";
import { Toaster } from "@/shared/components/ui/sonner";
import { cn } from "@/shared/utils/cn";

type AppShellProps = {
  /*
   * `app` for the app and the Codex, which everyone uses with their data on
   * this device; `site` (the default) for the site and the log-in pages.
   */
  frame?: "app" | "site";
  /*
   * The site's top bar. `full` (the default): the V and name, the front
   * page's parts and Log in, as the quiet pill on the page's own ground
   * (Privacy, Terms). `front` and `account` are the same bar for a page
   * that opens on the red band, where it is part of the red (white words on
   * the band's darker top): `front` for the front page, and `account`,
   * which drops Log in, for the log-in pages. `none`: no bar (the moment an email link is finished). The
   * app's bar is always full.
   */
  bar?: "account" | "front" | "full" | "none";
  children: React.ReactNode;
};

/*
 * The two bars. The app's: the V tile and the name (to the front page),
 * Mainline's views and the Codex in the middle (Team Planner, Collection and
 * the Codex each open a menu of their pages), and Search and your icon on
 * the right, from 768px. On phones the red bar is the page's title (or a
 * Play's) with the search's magnifier at its end, and the views, the Codex
 * and You move to a bottom bar.
 * The site's: the V tile with the name, How it works and Install (parts of
 * the front page), and Log in (Open the app on a browser that is already
 * logged in); on phones only the V tile and that button. Both
 * sit on the red strip. The site frame ends on the site footer.
 */
export const AppShell = ({
  bar = "full",
  children,
  frame = "site",
}: AppShellProps) => {
  const isApp = frame === "app";
  const frameTree = (
    <div
      className={cn(
        "relative isolate flex min-h-svh w-full flex-col overflow-x-clip",
        isApp
          ? "pb-[calc(4.25rem+env(safe-area-inset-bottom))] [--toast-bottom:4.75rem] md:pb-0 md:[--toast-bottom:1.5rem]"
          : "[--toast-bottom:1.5rem]",
        bar === "front" && "front-frame",
      )}
    >
      {isApp ? <MotionPreferenceMark /> : null}
      {isApp ? <LogOutDialog /> : null}
      {isApp ? <AppPhoneBar /> : null}
      {isApp ? (
        <AppNavbar
          className="max-md:hidden"
          withSections
          center={
            /* Every place you go together: the sections, then the Codex. */
            <AppBarSections className="hidden md:flex" />
          }
          end={
            <div className="flex items-center gap-2">
              <AppSearchButton />
              {/* What's kept for offline, from 768px (phones show it on You). */}
              <OfflineStatus />
              <div className="hidden items-center md:flex">
                <UserMenu />
              </div>
            </div>
          }
        />
      ) : bar === "none" ? null : (
        <AppNavbar
          center={
            <NavigationLinks
              ariaLabel="Main"
              links={publicLinks}
              className="hidden sm:flex"
            />
          }
          end={bar === "account" ? null : <SiteAccountAction />}
        />
      )}
      <main className="page-column relative z-10 flex min-w-0 flex-1 flex-col pt-(--page-top) pb-12 lg:pb-18">
        {/*
         * The page itself: it melts into the next on a page change while the
         * band carries over (`app-base.css`), and on a link's page change
         * even with no band on either page (a phone's lists).
         */}
        <ViewTransition
          name="page-content"
          default="none"
          update={{ page: "page-change", default: "none" }}
        >
          <div
            data-page-content
            className="flex min-h-0 min-w-0 flex-1 flex-col gap-2"
          >
            {isApp ? (
              <AppPhoneTitleProvider>
                <AccountFoldsProvider>{children}</AccountFoldsProvider>
              </AppPhoneTitleProvider>
            ) : (
              children
            )}
          </div>
        </ViewTransition>
      </main>
      <PageLeftAt />
      {isApp ? <AppTabBar /> : <SiteFooter />}
      {isApp ? <AppTour /> : null}
      <Toaster />
    </div>
  );

  return isApp ? (
    <AppAccountProvider>
      <PhoneBarToolsProvider>{frameTree}</PhoneBarToolsProvider>
    </AppAccountProvider>
  ) : (
    frameTree
  );
};
