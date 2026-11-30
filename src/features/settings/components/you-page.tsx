"use client";

import { Link } from "@/shared/components/link";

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

/* A page about you: its icon, its name, one line, and an arrow onward. */
const YouRow = ({ description, href, icon, onFollow, title }: YouRowProps) => (
  <Link
    href={href}
    onClick={onFollow}
    className={cn(
      rowInteractionVariants({ interaction: "action" }),
      "grid min-h-16 grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-4 rounded-sm px-2.5 py-3",
    )}
  >
    <IconDisc size="lg">
      <AppIcon icon={icon} size="lg" />
    </IconDisc>
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="copy-strong">{title}</span>
      <span className="copy-meta text-ink-2">{description}</span>
    </span>
    <AppIcon icon={appIcons.actions.next} size="sm" className="text-ink-3" />
  </Link>
);

/*
 * You, the fifth tab on phones: your trainer card on the band, then the
 * pages about you (Statistics, Collection, Library, Settings), Log in while
 * you're signed out and Leave the app, then Log out once you're signed in. On a wide screen
 * the same things sit in the account menu, but the page still works there.
 */
export const YouPage = ({
  collection,
  displayName,
  email,
  icon,
  signOutAction,
  statistics,
  trainerSince,
}: YouPageProps) => {
  const name = displayName ?? email;

  return (
    <div className="mx-auto flex w-full max-w-160 flex-col">
      <PageBand className="max-w-[calc(40rem+2*var(--page-gutter))]">
        <PageHeader title="You" />
        <TrainerCard
          className="mt-5"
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
          <YouRow
            href={appRoutes.home}
            icon={appIcons.actions.leave}
            onFollow={leaveApp}
            title="Leave the app"
            description="Your Plays stay on this device"
          />
        </nav>
      </Card>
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
