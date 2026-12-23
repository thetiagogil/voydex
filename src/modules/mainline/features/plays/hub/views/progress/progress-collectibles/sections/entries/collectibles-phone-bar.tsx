import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import { PhonePinnedBar } from "@/shared/components/page/phone-pinned-bar";
import { SelectControl } from "@/shared/components/fields/select-control";
import { TipNamed } from "@/shared/components/tips/tip-parts";
import { Button } from "@/shared/components/ui/button";

import type { MainlinePlayCollectibleGroup } from "../../types";
import {
  getCollectibleGroupCounts,
  type CollectibleAreaSummary,
} from "../../utils/collectibles-progress-model";
import { CollectibleAreaMenu } from "./collectible-area-menu";

/*
 * The checklist's one row of controls on a phone, on the band under the
 * views, where a computer has the page head and the filter bar. On the whole
 * set: which collectible (a picker where the game has several) and how much
 * of it is found, which opens its reward. Inside an area: the way back (or
 * what this is, when the set has one area) and one More button.
 */
export const CollectiblesPhoneBar = ({
  areaSummaries,
  group,
  groups,
  hidesCollected,
  onAreaStateChange,
  onBack,
  onGroupChange,
  onHidesCollectedChange,
  openArea,
  stateByEntryId,
}: {
  areaSummaries: CollectibleAreaSummary[];
  group: MainlinePlayCollectibleGroup;
  groups: MainlinePlayCollectibleGroup[];
  hidesCollected: boolean;
  onAreaStateChange: (
    area: CollectibleAreaSummary,
    isCollected: boolean,
  ) => void;
  onBack: () => void;
  onGroupChange: (groupId: number) => void;
  onHidesCollectedChange: (hidesCollected: boolean) => void;
  /* The one area the page shows; null on the whole set. */
  openArea: CollectibleAreaSummary | null;
  stateByEntryId: ReadonlyMap<number, boolean>;
}) => {
  const groupName = (
    <p className="copy-strong text-ink min-w-0 truncate">{group.name}</p>
  );

  if (openArea) {
    return (
      <PhonePinnedBar joined label={`${openArea.label} actions`}>
        <div className="flex min-h-11 min-w-0 items-center gap-2">
          {areaSummaries.length === 1 ? (
            groupName
          ) : (
            <Button type="button" variant="secondary" onClick={onBack}>
              <AppIcon icon={appIcons.actions.back} inline="start" />
              Areas
            </Button>
          )}
          <span className="ml-auto flex shrink-0">
            <CollectibleAreaMenu
              area={openArea}
              hidesCollected={hidesCollected}
              onHidesCollectedChange={onHidesCollectedChange}
              onStateChange={(isCollected) =>
                onAreaStateChange(openArea, isCollected)
              }
              size="icon"
              variant="secondary"
            />
          </span>
        </div>
      </PhonePinnedBar>
    );
  }

  const counts = getCollectibleGroupCounts({ group, stateByEntryId });
  const completeAreaCount = areaSummaries.filter(
    (summary) => summary.isComplete,
  ).length;
  const found = (
    <>
      <b className="text-ink font-extrabold">{counts.collectedCount}</b>
      {" of "}
      {counts.totalCount} found
    </>
  );

  return (
    <PhonePinnedBar joined label={`${group.name} found`}>
      <div className="flex min-h-11 min-w-0 items-center gap-2">
        {groups.length > 1 ? (
          <SelectControl
            ariaLabel="Collectible"
            className="w-auto max-w-full min-w-0 shrink"
            onValueChange={(value) => onGroupChange(Number(value))}
            options={groups.map((candidate) => {
              const candidateCounts = getCollectibleGroupCounts({
                group: candidate,
                stateByEntryId,
              });

              return {
                description: `${candidateCounts.collectedCount} of ${candidateCounts.totalCount} found`,
                label: candidate.name,
                value: String(candidate.id),
              };
            })}
            placeholder={group.name}
            value={String(group.id)}
            variant="ghost"
          />
        ) : (
          groupName
        )}
        <p className="text-ink-2 copy-note ml-auto shrink-0 tabular-nums">
          {group.reward ? (
            <ExplanatoryTip
              align="end"
              triggerLabel={`${counts.collectedCount} of ${counts.totalCount} found, and what all ${group.name} earn`}
              content={
                <TipNamed name="Reward" width="sm">
                  {group.reward}
                </TipNamed>
              }
            >
              {found}
            </ExplanatoryTip>
          ) : (
            found
          )}
          {areaSummaries.length > 1 ? (
            <span className="sr-only">
              , {completeAreaCount} of {areaSummaries.length} areas complete
            </span>
          ) : null}
        </p>
      </div>
    </PhonePinnedBar>
  );
};
