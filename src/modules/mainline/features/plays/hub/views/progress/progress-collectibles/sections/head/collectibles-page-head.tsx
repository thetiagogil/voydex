import { tourTarget } from "@/config/tour";
import { PageHeader } from "@/shared/components/page/page-header";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { SelectControl } from "@/shared/components/fields/select-control";

import type { MainlinePlayCollectibleGroup } from "../../types";
import {
  getCollectibleGroupCounts,
  getCollectibleGroupOptions,
} from "../../utils/collectibles-progress-model";
import { FactRow } from "@/shared/components/surfaces/fact-row";

/* More collectibles than this don't fit on one row beside the title. */
const MOST_PILLS = 2;

/*
 * The page head, as Pokédex's: the collectible's name, one line of progress
 * (how much is found and how many areas are complete), what completing the
 * set rewards, and which collectible to show when the game tracks more than
 * one: a pill each for two, a select for more.
 */
export const CollectiblesPageHead = ({
  areaCount,
  completeAreaCount,
  group,
  groups,
  onGroupChange,
  stateByEntryId,
}: {
  areaCount: number;
  completeAreaCount: number;
  group: MainlinePlayCollectibleGroup;
  groups: MainlinePlayCollectibleGroup[];
  onGroupChange: (groupId: number) => void;
  stateByEntryId: ReadonlyMap<number, boolean>;
}) => {
  const counts = getCollectibleGroupCounts({ group, stateByEntryId });
  const picker = {
    ariaLabel: "Collectible",
    ...tourTarget("collectibles-pick"),
    onValueChange: (value: string) => onGroupChange(Number(value)),
    value: String(group.id),
  };

  return (
    <PageHeader
      headingLevel="h2"
      title={group.name}
      description={
        <FactRow
          facts={[
            <>
              <b className="text-ink font-extrabold tabular-nums">
                {counts.percentage}%
              </b>{" "}
              found
            </>,
            <span key="count" className="tabular-nums">
              {counts.collectedCount} of {counts.totalCount}
            </span>,
            areaCount > 1 ? (
              <>
                <span className="tabular-nums">
                  {completeAreaCount} of {areaCount}
                </span>{" "}
                areas complete
              </>
            ) : null,
          ]}
        />
      }
      note={
        group.reward ? (
          <FactRow
            facts={[
              <b key="reward" className="text-ink font-extrabold">
                Reward
              </b>,
              group.reward,
            ]}
          />
        ) : null
      }
      className="pt-0 sm:pt-0"
      actionKeepsRow
      action={
        groups.length > MOST_PILLS ? (
          <SelectControl
            {...picker}
            options={getCollectibleGroupOptions({ groups, stateByEntryId })}
            placeholder={group.name}
            size="sm"
            variant="ghost"
          />
        ) : groups.length > 1 ? (
          <SegmentedControl
            {...picker}
            selectedTone="strong"
            options={groups.map((candidate) => {
              const candidateCounts = getCollectibleGroupCounts({
                group: candidate,
                stateByEntryId,
              });

              return {
                count: `${candidateCounts.collectedCount}/${candidateCounts.totalCount}`,
                label: candidate.name,
                value: String(candidate.id),
              };
            })}
          />
        ) : null
      }
    />
  );
};
