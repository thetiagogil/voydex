import { ChoiceChip } from "@/shared/components/choice-chip";
import { PageHeader } from "@/shared/components/page-header";
import { PhoneChipRow } from "@/shared/components/phone-pinned-bar";
import { SegmentedControl } from "@/shared/components/segmented-control";

import type { StoryScope } from "../../types";

const getPercent = (scope: StoryScope) =>
  scope.totalCount
    ? Math.round((scope.completedCount / scope.totalCount) * 100)
    : 0;

const ScopePicker = ({
  className,
  onScopeChange,
  phoneScroll,
  scope,
  scopes,
}: {
  className?: string;
  onScopeChange: (scopeId: number) => void;
  phoneScroll: boolean;
  scope: StoryScope;
  scopes: StoryScope[];
}) => (
  <SegmentedControl
    ariaLabel="Story scope"
    selectedTone="strong"
    phoneScroll={phoneScroll}
    className={className}
    onValueChange={(value) => onScopeChange(Number(value))}
    options={scopes.map((candidate) => ({
      count: `${candidate.completedCount}/${candidate.totalCount}`,
      label: candidate.label,
      value: String(candidate.id),
    }))}
    value={String(scope.id)}
  />
);

/*
 * The Story page head: one line of progress for the open scope, and a pill
 * for each scope when the game has DLC. A phone drops the title (the red
 * bar names the Play, the switch above names Story) for one row of chips:
 * All places, then the scopes in a row that scrolls beside it.
 */
export const StoryPageHead = ({
  onScopeChange,
  onShowsPlacesChange,
  phone = false,
  scope,
  scopes,
  showsPlaces = false,
}: {
  onScopeChange: (scopeId: number) => void;
  onShowsPlacesChange?: (showsPlaces: boolean) => void;
  phone?: boolean;
  scope: StoryScope;
  scopes: StoryScope[];
  showsPlaces?: boolean;
}) => {
  if (phone) {
    return (
      <div className="grid min-w-0 gap-2">
        <h2 className="sr-only">
          Story, {scope.completedCount} of {scope.totalCount} milestones
        </h2>
        {/* All places stays put; the scopes scroll beside it, the picked one in view. */}
        <div className="flex min-w-0 items-center gap-2">
          <ChoiceChip
            className="shrink-0"
            pressed={showsPlaces}
            onClick={() => onShowsPlacesChange?.(!showsPlaces)}
          >
            All places
          </ChoiceChip>
          {scopes.length > 1 ? (
            <div className="min-w-0 flex-1">
              <PhoneChipRow label="Story scope" edge="end">
                <ScopePicker
                  className="shrink-0 flex-nowrap"
                  onScopeChange={onScopeChange}
                  phoneScroll={false}
                  scope={scope}
                  scopes={scopes}
                />
              </PhoneChipRow>
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <PageHeader
      headingLevel="h2"
      title="Story"
      className="pt-0 sm:pt-0"
      description={
        <>
          <b className="text-ink font-extrabold tabular-nums">
            {getPercent(scope)}%
          </b>{" "}
          ·{" "}
          <span className="tabular-nums">
            {scope.completedCount} of {scope.totalCount}
          </span>{" "}
          milestones
        </>
      }
      action={
        scopes.length > 1 ? (
          <ScopePicker
            className="sm:ml-auto"
            onScopeChange={onScopeChange}
            phoneScroll
            scope={scope}
            scopes={scopes}
          />
        ) : null
      }
    />
  );
};
