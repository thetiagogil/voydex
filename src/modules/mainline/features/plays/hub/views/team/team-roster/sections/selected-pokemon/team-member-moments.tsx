import { useId } from "react";

import { MomentList } from "@/modules/mainline/features/plays/shared/components/moment-card";
import { PlayMomentCard } from "@/modules/mainline/features/plays/shared/components/play-moment-card";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { PlayMomentTime } from "@/modules/mainline/features/plays/shared/components/play-moment-time";
import type { PlayMomentContext } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";
import { getPlayTeamMemberName } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { getPlayMomentInstant } from "@/modules/mainline/features/plays/shared/utils/play-moment-date";

import { TeamMemberSectionLabel } from "./team-member-section-label";

export type TeamMemberMomentsData = {
  context: PlayMomentContext;
  events: MainlinePlayTimelineEvent[];
};

/*
 * The selected Pokémon's latest moments, under its moves, as the moment
 * cards History draws, with no line. The Roster reads them with the team, so they redraw with
 * it after every save; a failed read leaves the section out.
 */
export const TeamMemberMoments = ({
  context,
  events,
  member,
}: TeamMemberMomentsData & {
  member: MainlinePlayTeamMember;
}) => {
  const labelId = useId();

  return (
    <div className="mt-5">
      <TeamMemberSectionLabel id={labelId}>
        Latest moments
      </TeamMemberSectionLabel>
      {events.length ? (
        <MomentList labelledBy={labelId}>
          {events.map((event, index) => {
            const happenedAt = getPlayMomentInstant(event);

            return (
              <li
                key={event.event_id ?? `${event.title}-${index}`}
                className="min-w-0"
              >
                <PlayMomentCard
                  context={context}
                  event={event}
                  when={
                    happenedAt ? <PlayMomentTime value={happenedAt} /> : null
                  }
                />
              </li>
            );
          })}
        </MomentList>
      ) : (
        <p className="text-ink-2 copy-note">
          Nothing recorded for {getPlayTeamMemberName(member)} yet.
        </p>
      )}
    </div>
  );
};
