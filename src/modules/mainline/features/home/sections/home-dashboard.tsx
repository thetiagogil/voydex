"use client";

import type { ReactNode } from "react";

import { appRoutes } from "@/config/routes";
import {
  TrainerFigures,
  TrainerProfileSections,
} from "@/modules/mainline/features/home/components/trainer-profile";
import { DataNote } from "@/modules/mainline/shared/components/data-note";
import type {
  HomePageData,
  HomeProfile,
} from "@/modules/mainline/features/home/types";
import { useViewerClock } from "@/modules/mainline/features/plays/shared/client/use-viewer-clock";
import { FirstPlayStart } from "@/modules/mainline/features/plays/shared/components/first-play-start";
import { PlayCard } from "@/modules/mainline/features/plays/shared/components/play-card";
import { getPlayMomentRecord } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import { getPlayMomentInstant } from "@/modules/mainline/features/plays/shared/utils/play-moment-date";
import { PlayMomentTime } from "@/modules/mainline/features/plays/shared/components/play-moment-time";
import { formatHomeMomentAge } from "@/modules/mainline/features/home/data/home-activity-model";
import { RecordRow } from "@/modules/mainline/features/plays/shared/components/record-row";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { PageBand } from "@/shared/components/page-band";
import { SectionHead } from "@/shared/components/section-head";
import { Card } from "@/shared/components/ui/card";
import { FactRow } from "@/shared/components/fact-row";

/* What the app hands Home for its trainer card: the shared card, with Home's parts inside. */
export type HomeTrainerCardRender = (parts: {
  figures: ReactNode;
  title: string;
}) => ReactNode;

type HomeDashboardProps = {
  data: HomePageData;
  renderTrainerCard: HomeTrainerCardRender;
};

/*
 * One moment, as the moment card every page draws (`RecordRow`), with two
 * things only Home needs: the moments come from every Play, so the Play's
 * cover stands where the medallion would and its name follows the kind; and
 * the card opens the moment in its Play's History.
 */
const MomentCard = ({ moment }: { moment: HomeProfile["moments"][number] }) => {
  const { timeZone } = useViewerClock();
  const record = getPlayMomentRecord(moment.event);
  const happenedAt = getPlayMomentInstant(moment.event);
  const age = formatHomeMomentAge(happenedAt, timeZone);

  return (
    <RecordRow
      variant="card"
      preview
      href={appRoutes.mainlinePlayHistoryMoment(
        moment.event.play_id ?? "",
        moment.event.event_id ?? "",
      )}
      picture={
        <GameCover
          alt=""
          coverImageUrl={moment.coverImageUrl}
          gameName={moment.gameName}
          gameSlug={moment.gameSlug ?? undefined}
          size="slim"
        />
      }
      /* Drawn in the tip only, where the cover would say less. */
      medallion={record.medallion}
      medallionFaded={record.faded}
      kicker={
        <FactRow
          wrap={false}
          facts={[
            record.label,
            <span key="play" className="text-select-ink">
              {moment.playName}
            </span>,
          ]}
        />
      }
      /* "Today", "A year ago": capitalised like every moment's date. */
      when={age ? age.charAt(0).toUpperCase() + age.slice(1) : null}
      tipWhen={
        happenedAt ? (
          <PlayMomentTime value={happenedAt} format="dayTime" />
        ) : undefined
      }
      headline={record.headline.map((part) => part.text).join("")}
      description={record.description}
    />
  );
};

const LatestMoments = ({ profile }: { profile: HomeProfile }) => {
  return (
    <section aria-labelledby="home-moments" className="flex flex-col gap-3">
      <SectionHead title="Latest moments" titleId="home-moments" />
      {profile.moments.length ? (
        <ul className="flex flex-col gap-3">
          {profile.moments.map((moment) => (
            <li key={moment.event.event_id} className="min-w-0">
              <MomentCard moment={moment} />
            </li>
          ))}
        </ul>
      ) : (
        <Card>
          <p className="text-ink-2 copy-body">
            What happens in your Plays shows up here.
          </p>
        </Card>
      )}
    </section>
  );
};

/*
 * Home: your trainer profile. The trainer card on the band, one row back
 * into the Play you're on (with no Play yet, the card that starts your
 * first one), then, in two columns from 1024px, your
 * activity history, your games and favourites on the left and the latest
 * moments across every Play on the right. Each part is short and links to
 * its full page. A phone has no Home: its first tab is Plays, and its You
 * carries the trainer card and these sections (`trainer-profile.tsx`).
 */
export const HomeDashboard = ({
  data,
  renderTrainerCard,
}: HomeDashboardProps) => {
  const { journey, profile } = data;

  return (
    <div className="flex flex-col gap-6">
      <PageBand>
        <div className="pt-2 sm:pt-4">
          {renderTrainerCard({
            figures: <TrainerFigures figures={profile.figures} />,
            title: profile.title,
          })}
        </div>
      </PageBand>

      {journey ? (
        <PlayCard eyebrow="Continue" play={journey} size="sm" />
      ) : (
        <FirstPlayStart />
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-8">
        <div className="order-2 flex min-w-0 flex-col gap-6 lg:order-1">
          <TrainerProfileSections profile={profile} />
        </div>

        <div className="order-1 min-w-0 lg:order-2">
          <LatestMoments profile={profile} />
        </div>
      </div>

      <DataNote />
    </div>
  );
};
