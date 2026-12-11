"use client";

import { Link } from "@/shared/components/link";

import { appRoutes } from "@/config/routes";
import { ArchivedPlaysList } from "@/modules/mainline/features/plays/browse/components/archived-plays-list";
import { PlaysBrowser } from "@/modules/mainline/features/plays/browse/components/plays-browser";
import { PlaysPageHeader } from "@/modules/mainline/features/plays/browse/components/plays-page-header";
import { formatPlayCount } from "@/modules/mainline/features/plays/shared/utils/play-browse-display";
import type { PlayBrowseParams } from "@/modules/mainline/features/plays/browse/play-browse-model";
import { playsPageRead } from "@/modules/mainline/features/plays/browse/client/plays-page-local-query";
import type {
  PlaysPageData,
  PlaysPageView,
} from "@/modules/mainline/features/plays/browse/types";
import { FirstPlayStart } from "@/modules/mainline/features/plays/shared/components/first-play-start";
import { NewPlayTrigger } from "@/modules/mainline/features/plays/shared/components/new-play-trigger";
import { DataNote } from "@/modules/mainline/shared/components/data-note";
import { useLocalPageRead } from "@/platform/local-db/local-db-context";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { EmptyState } from "@/shared/components/empty-state";
import { PageBand } from "@/shared/components/page-band";
import { PageHeader } from "@/shared/components/page-header";
import {
  PhoneBarTools,
  phoneBarButtonClassName,
} from "@/shared/components/phone-title-bar";
import { buttonVariants } from "@/shared/components/ui/button";
import { useIsMobile } from "@/shared/hooks/use-mobile";

type MainlinePlaysPageProps = {
  params?: PlayBrowseParams;
  /* The Play `?play=` asks Continue to show (a phone's Plays tab). */
  requestedPlayId?: string | null;
  view: PlaysPageView;
};

/*
 * The Plays you archived, each with Restore; hidden from Home and the library
 * until restored.
 */
const ArchivedPlaysView = ({ plays }: { plays: PlaysPageData["plays"] }) => (
  <div className="flex flex-col gap-4 sm:gap-6">
    <PageBand>
      <PageHeader
        title="Archived Plays"
        quietOnPhones
        description={
          plays.length
            ? `${formatPlayCount(plays.length)}, hidden from Home and your list until you restore them`
            : "None archived"
        }
        action={
          <Link
            href={appRoutes.mainlinePlays}
            className={buttonVariants({ variant: "secondary" })}
          >
            <AppIcon icon={appIcons.actions.back} inline="start" />
            All Plays
          </Link>
        }
      />
    </PageBand>

    <section aria-label="Archived Plays">
      {plays.length ? (
        <ArchivedPlaysList plays={plays} />
      ) : (
        <EmptyState
          headingLevel="h2"
          title="Nothing archived"
          description="Plays you archive wait here until you restore them."
        />
      )}
    </section>
  </div>
);

/*
 * The Plays page, read on the device before it shows; a failed read goes to
 * the page's error screen. On a phone it is the Plays tab, Home included:
 * the Play you're on, then the rest (`PlaysBrowser` `phone`).
 */
export const MainlinePlaysPage = ({
  params,
  requestedPlayId,
  view,
}: MainlinePlaysPageProps) => {
  const { key, read } = playsPageRead(view);
  const data = useLocalPageRead(key, read);
  const isPhone = useIsMobile();

  return (
    <PlaysPageContent
      data={data}
      params={params}
      phone={isPhone}
      requestedPlayId={requestedPlayId}
    />
  );
};

/*
 * A phone's head: the red bar already says "Plays", so the page keeps its
 * heading for screen readers and puts New Play on the bar, as its icon.
 */
const PhonePlaysHead = () => (
  <>
    <h1 className="sr-only">Plays</h1>
    <PhoneBarTools>
      <NewPlayTrigger aria-label="New Play" className={phoneBarButtonClassName}>
        <AppIcon icon={appIcons.actions.create} size="lg" />
      </NewPlayTrigger>
    </PhoneBarTools>
  </>
);

const PlaysPageContent = ({
  data,
  params,
  phone,
  requestedPlayId,
}: {
  data: PlaysPageData;
  params?: PlayBrowseParams;
  phone: boolean;
  requestedPlayId?: string | null;
}) => {
  if (data.view === "archived") {
    return <ArchivedPlaysView plays={data.plays} />;
  }

  const archived = data.archivedCount ? (
    <Link
      href={appRoutes.mainlinePlaysArchived}
      className={buttonVariants({
        className: "self-start",
        variant: "quiet",
      })}
    >
      <AppIcon icon={appIcons.product.archived} inline="start" />
      Archived{" "}
      <span className="text-ink-3 tabular-nums">{data.archivedCount}</span>
    </Link>
  ) : null;

  if (phone) {
    return (
      <div className="flex flex-col gap-3">
        {data.plays.length ? (
          <PlaysBrowser
            phone
            head={<PhonePlaysHead />}
            plays={data.plays}
            params={params}
            requestedPlayId={requestedPlayId}
          />
        ) : (
          <>
            <PhonePlaysHead />
            <FirstPlayStart />
          </>
        )}
        {archived}
        <DataNote />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      {data.plays.length ? (
        <PlaysBrowser
          head={<PlaysPageHeader plays={data.plays} />}
          plays={data.plays}
          params={params}
        />
      ) : (
        <>
          <PageBand>
            <PlaysPageHeader plays={data.plays} />
          </PageBand>
          <FirstPlayStart />
        </>
      )}

      {archived}
    </div>
  );
};
