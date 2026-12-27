"use client";

import {
  useRef,
  useState,
  type MouseEventHandler,
  type ReactNode,
} from "react";

import { HomeActivityDaySheet } from "@/modules/mainline/features/home/components/home-activity-day-sheet";
import {
  TrainerFigures,
  TrainerProfileSections,
} from "@/modules/mainline/features/home/components/trainer-profile";
import { DataNote } from "@/modules/mainline/shared/components/data-note";
import type {
  HomeMoment as HomeMomentData,
  HomePageData,
  HomeProfile,
} from "@/modules/mainline/features/home/types";
import { useViewerClock } from "@/modules/mainline/features/plays/shared/client/use-viewer-clock";
import { FirstPlayStart } from "@/modules/mainline/features/plays/shared/components/first-play-start";
import { MomentList } from "@/modules/mainline/features/plays/shared/components/moment-card";
import { PlayMomentCard } from "@/modules/mainline/features/plays/shared/components/play-moment-card";
import { PlayCard } from "@/modules/mainline/features/plays/shared/components/play-card";
import {
  toPlayMomentContext,
  type PlayMomentContext,
} from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import { getPlayMomentInstant } from "@/modules/mainline/features/plays/shared/utils/play-moment-date";
import {
  formatHomeMomentAge,
  getHomeMomentDay,
} from "@/modules/mainline/features/home/data/home-activity-model";
import { PageBand } from "@/shared/components/page/page-band";
import { SectionHead } from "@/shared/components/page/section-head";
import { Card } from "@/shared/components/ui/card";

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
 * One moment, as the moment card every page draws, with two things only
 * Home needs: the moments come from every Play, so its quiet line says
 * which once they come from more than one, and the card opens the
 * moment's day over the page, from where it goes to its Play's History.
 */
const HomeMoment = ({
  context,
  moment,
  onOpen,
  showPlay,
}: {
  /* What its Play knows: the medallion and title History gives it. */
  context: PlayMomentContext | undefined;
  moment: HomeMomentData;
  onOpen: MouseEventHandler<HTMLButtonElement>;
  /* Off when every moment shown is from one Play: its name says nothing. */
  showPlay: boolean;
}) => {
  const { timeZone } = useViewerClock();
  const age = formatHomeMomentAge(getPlayMomentInstant(moment.event), timeZone);

  return (
    <PlayMomentCard
      context={context}
      event={moment.event}
      onClick={onOpen}
      play={showPlay ? moment.playName : undefined}
      /* "Today", "A year ago": capitalised like every moment's date. */
      when={age ? age.charAt(0).toUpperCase() + age.slice(1) : null}
    />
  );
};

const LatestMoments = ({ profile }: { profile: HomeProfile }) => {
  const showPlay =
    new Set(profile.moments.map((moment) => moment.event.play_id)).size > 1;
  const { timeZone } = useViewerClock();
  /* The moment whose day the sheet shows, kept while it closes. */
  const [opened, setOpened] = useState<HomeMomentData | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  /* The card that opened it, where focus goes back as it closes. */
  const opener = useRef<HTMLButtonElement | null>(null);

  const contextByPlayId = new Map(
    Object.entries(profile.contextByPlayId).map(
      ([playId, entries]) => [playId, toPlayMomentContext(entries)] as const,
    ),
  );

  return (
    <section aria-labelledby="home-moments" className="flex flex-col gap-3">
      <SectionHead title="Latest moments" titleId="home-moments" />
      {profile.moments.length ? (
        <MomentList labelledBy="home-moments">
          {profile.moments.map((moment) => (
            <li key={moment.event.event_id} className="min-w-0">
              <HomeMoment
                context={contextByPlayId.get(moment.event.play_id ?? "")}
                moment={moment}
                onOpen={(event) => {
                  opener.current = event.currentTarget;
                  setOpened(moment);
                  setIsOpen(true);
                }}
                showPlay={showPlay}
              />
            </li>
          ))}
        </MomentList>
      ) : (
        <Card>
          <p className="text-ink-2 copy-body">
            What happens in your Plays shows up here.
          </p>
        </Card>
      )}
      <HomeActivityDaySheet
        contextByPlayId={profile.contextByPlayId}
        day={
          opened
            ? getHomeMomentDay(opened, profile.activityMoments, timeZone)
            : null
        }
        finalFocus={opener}
        open={isOpen}
        onOpenChange={setIsOpen}
      />
    </section>
  );
};

/*
 * Home: your trainer profile. The trainer card on the band (with no Play
 * yet, the card that starts your first one under it), then, in two columns
 * from 1024px, your activity history, your games and favourites on the
 * left and, on the right, Continue (the Play you're on, as the Plays
 * list's card) over the latest moments across every Play. On one column
 * the right comes first. Each part is short and links to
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

      {journey ? null : <FirstPlayStart />}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-8">
        <div className="order-2 flex min-w-0 flex-col gap-6 lg:order-1">
          <TrainerProfileSections profile={profile} />
        </div>

        <div className="order-1 flex min-w-0 flex-col gap-6 lg:order-2">
          {journey ? (
            <section
              aria-labelledby="home-continue"
              className="flex flex-col gap-3"
            >
              <SectionHead title="Continue" titleId="home-continue" />
              <PlayCard play={journey} />
            </section>
          ) : null}
          <LatestMoments profile={profile} />
        </div>
      </div>

      <DataNote />
    </div>
  );
};
