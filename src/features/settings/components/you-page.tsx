"use client";

import { useState, type ReactNode } from "react";

import { Link } from "@/shared/components/link";
import { useIsInstalled } from "@/platform/local-db/install-prompt";
import { useOfflineData } from "@/platform/offline/use-offline-data";
import {
  OfflineDataDialog,
  offlineDataSummaries,
} from "@/shared/components/offline-data-dialog";
import { useOnline } from "@/shared/hooks/use-online";

import type { TrainerIcon } from "@/features/settings/types";
import { PageBand } from "@/shared/components/page-band";
import { leaveApp } from "@/config/front-door";
import { appRoutes } from "@/config/routes";
import { SettingsLogOutButton } from "@/features/settings/components/settings-log-out-button";
import { TrainerCard } from "@/features/settings/components/trainer-card";
import {
  getStatisticsLine,
  plural,
  type YouStatistics,
} from "@/features/settings/utils/you-summary-lines";
import {
  AppIcon,
  appIcons,
  type AppIconComponent,
} from "@/shared/components/app-icon";
import { PageHeader } from "@/shared/components/page-header";
import { Card } from "@/shared/components/ui/card";
import { rowInteractionVariants } from "@/shared/components/ui/row-interaction";
import { cn } from "@/shared/utils/cn";
import { IconDisc } from "@/shared/components/icon-disc";

/* The figures Mainline gives the You page, through its route. */
export type YouPageSummary = {
  collection?: { speciesCount: number } | null;
  statistics?: YouStatistics | null;
};

type YouPageProps = YouPageSummary & {
  displayName: string | null;
  email: string | null;
  /* Your Pokémon icon; null until you pick one. */
  icon: TrainerIcon | null;
  /*
   * A phone's You is your trainer profile, which Home is from 768px: your
   * title and figures on the card, and your activity, games and favourites
   * under the pages about you.
   */
  profile?: { figures: ReactNode; sections: ReactNode; title: string };
  signOutAction: () => Promise<void>;
  trainerSince: string | null;
};

const getCollectionLine = (collection: YouPageSummary["collection"]) =>
  collection && collection.speciesCount > 0
    ? `${plural(collection.speciesCount, "Pokémon has", "Pokémon have")} joined your teams`
    : "Every Pokémon that joins your teams";

type YouRowProps = {
  description: string;
  href: string;
  icon: AppIconComponent;
  /* Runs as the row is followed, such as marking that you left the app. */
  onFollow?: () => void;
  title: string;
};

const youRowClassName = cn(
  rowInteractionVariants({ interaction: "action" }),
  "grid min-h-16 w-full grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-4 rounded-sm px-2.5 py-3 text-left",
);

const YouRowContent = ({
  description,
  icon,
  title,
}: Pick<YouRowProps, "description" | "icon" | "title">) => (
  <>
    <IconDisc size="lg">
      <AppIcon icon={icon} size="lg" />
    </IconDisc>
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="copy-strong">{title}</span>
      <span className="copy-meta text-ink-2">{description}</span>
    </span>
    <AppIcon icon={appIcons.actions.next} size="sm" className="text-ink-3" />
  </>
);

/* A page about you: its icon, its name, one line, and an arrow onward. */
const YouRow = ({ description, href, icon, onFollow, title }: YouRowProps) => (
  <Link href={href} onClick={onFollow} className={youRowClassName}>
    <YouRowContent description={description} icon={icon} title={title} />
  </Link>
);

/*
 * Phones: what Voydex keeps for offline, as a row that opens the same
 * dialog as the bar's status and Settings. The You tab carries its mark.
 */
const YouOfflineDataRow = () => {
  const online = useOnline();
  const [open, setOpen] = useState(false);
  const data = useOfflineData(online, open);

  return (
    <OfflineDataDialog
      counts={data.counts}
      onDownloadNow={data.downloadNow}
      onOpenChange={setOpen}
      open={open}
      state={data.state}
      usageBytes={data.usageBytes}
      waitingForWifi={data.waitingForWifi}
      trigger={
        <button type="button" className={cn(youRowClassName, "md:hidden")}>
          <YouRowContent
            description={offlineDataSummaries[data.state]}
            icon={appIcons.actions.download}
            title="Offline data"
          />
        </button>
      }
    />
  );
};

/*
 * You, the last tab on phones: your trainer card on the band (with your
 * title and figures where the route passes `profile`), then the pages about
 * you (Statistics, Collection, Library, Settings), Log in while you're signed
 * out and Leave the app, your profile's sections where there is one, then
 * Log out once you're signed in. Leave the app goes back to the front page, which an
 * installed app doesn't have, so it shows only in a browser. On a wide screen
 * the same things sit in the account menu, but the page still works there.
 */
export const YouPage = ({
  collection,
  displayName,
  email,
  icon,
  profile,
  signOutAction,
  statistics,
  trainerSince,
}: YouPageProps) => {
  const name = displayName ?? email;
  const installed = useIsInstalled();

  return (
    <div className="mx-auto flex w-full max-w-160 flex-col">
      <PageBand className="max-w-[calc(40rem+2*var(--page-gutter))]">
        <PageHeader title="You" />
        <TrainerCard
          className="mt-5"
          aside={profile?.figures}
          eyebrow={profile?.title}
          icon={
            icon?.url
              ? { name: icon.name, typeSlug: icon.typeSlug, url: icon.url }
              : null
          }
          initial={name ? name.charAt(0).toUpperCase() : null}
          name={name}
          subtitle={
            trainerSince ? `Trainer since ${trainerSince}` : "Your trainer card"
          }
        />
      </PageBand>
      <Card className="mt-5.5 gap-0 p-0">
        <nav aria-label="About you" className="flex flex-col px-2.5 py-1.5">
          <YouRow
            href={appRoutes.mainlineStats}
            icon={appIcons.product.stats}
            title="Statistics"
            description={getStatisticsLine(statistics)}
          />
          <YouRow
            href={appRoutes.mainlineCollection}
            icon={appIcons.product.caught}
            title="Collection"
            description={getCollectionLine(collection)}
          />
          <YouRow
            href={appRoutes.mainlineLibrary}
            icon={appIcons.views.mainline.library}
            title="Library"
            description="Your rules and tags"
          />
          <YouOfflineDataRow />
          <YouRow
            href={appRoutes.settings}
            icon={appIcons.actions.settings}
            title="Settings"
            description="Profile, look and feel, New Play defaults"
          />
          {/* Signing in is only for backups: the way in until you have. */}
          {email ? null : (
            <YouRow
              href={appRoutes.loginFrom(appRoutes.you)}
              icon={appIcons.actions.login}
              title="Log in"
              description="Bring your Plays from your account"
            />
          )}
          {installed ? null : (
            <YouRow
              href={appRoutes.home}
              icon={appIcons.actions.leave}
              onFollow={leaveApp}
              title="Leave the app"
              description="Your Plays stay on this device"
            />
          )}
        </nav>
      </Card>
      {/*
       * Under the pages, not over them: this tab is the one way to those
       * pages on a phone, so they stay a thumb away from the top.
       */}
      {profile ? (
        <div className="mt-6 flex flex-col gap-6">{profile.sections}</div>
      ) : null}
      {/* Log out shows once you've signed in. */}
      {email ? (
        <form action={signOutAction} className="mt-5.5">
          {/* A button hugs its words. A phone keeps it full width for the thumb. */}
          <SettingsLogOutButton className="max-sm:w-full" />
        </form>
      ) : null}
    </div>
  );
};
