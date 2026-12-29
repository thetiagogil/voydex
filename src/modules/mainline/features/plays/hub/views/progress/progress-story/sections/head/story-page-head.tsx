"use client";

import { useState, type ReactNode } from "react";

import { tourTarget } from "@/config/tour";
import { PlayViewTool } from "@/modules/mainline/features/plays/hub/shell/phone/play-view-switch";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { FilterSheetRow } from "@/shared/components/rows/filter-toolbar";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { PageHeader } from "@/shared/components/page/page-header";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { SelectControl } from "@/shared/components/fields/select-control";
import { Button } from "@/shared/components/ui/button";
import { Switch } from "@/shared/components/ui/switch";

import type { StoryScope } from "../../types";
import type { StoryView } from "../map/use-story-view";
import { FactRow } from "@/shared/components/surfaces/fact-row";

const getPercent = (scope: StoryScope) =>
  scope.totalCount
    ? Math.round((scope.completedCount / scope.totalCount) * 100)
    : 0;

type StoryPageHeadProps = {
  onScopeChange: (scopeId: number) => void;
  onShowsPlacesChange?: (showsPlaces: boolean) => void;
  phone?: boolean;
  scope: StoryScope;
  scopes: StoryScope[];
  showsPlaces?: boolean;
  /*
   * The Map and List switch (#109), where the scope's region has a map. A
   * phone has it in its Story options, so the map gets the line.
   */
  view?: { onChange: (view: StoryView) => void; value: StoryView } | null;
  /*
   * The stamp card, beside the switch from 1024px up. The line never wraps
   * there: a long row of stamps scrolls inside its card instead.
   */
  stamps?: ReactNode;
};

/*
 * A phone's Story options, behind one button at the end of the views' row
 * so the route gets the screen: the map or the list, which story when the
 * game has DLC, and on the list whether the places with nothing to do there
 * show.
 */
const StoryPhoneOptions = ({
  onScopeChange,
  onShowsPlacesChange,
  scope,
  scopes,
  showsPlaces = false,
  view,
}: StoryPageHeadProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <h2 className="sr-only">
        Story, {scope.label}, {scope.completedCount} of {scope.totalCount}{" "}
        milestones
      </h2>
      <PlayViewTool>
        <OverlaySheet
          open={isOpen}
          onOpenChange={setIsOpen}
          title="Story options"
          trigger={
            <Button
              type="button"
              variant="secondary"
              size="icon"
              aria-label="Story options"
              {...tourTarget("story-options")}
            >
              <AppIcon icon={appIcons.actions.filter} />
            </Button>
          }
          footer={
            <Button type="button" onClick={() => setIsOpen(false)}>
              Done
            </Button>
          }
        >
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
            {scopes.length > 1 ? (
              <FilterSheetRow label="Story">
                <SelectControl
                  ariaLabel="Story"
                  onValueChange={(value) => {
                    onScopeChange(Number(value));
                    setIsOpen(false);
                  }}
                  options={scopes.map((candidate) => ({
                    description: `${candidate.completedCount} of ${candidate.totalCount} milestones`,
                    label: candidate.label,
                    value: String(candidate.id),
                  }))}
                  placeholder={scope.label}
                  value={String(scope.id)}
                  variant="ghost"
                />
              </FilterSheetRow>
            ) : null}
            {view ? (
              <FilterSheetRow label="View">
                <StoryViewSwitch
                  onChange={(next) => {
                    view.onChange(next);
                    setIsOpen(false);
                  }}
                  size="md"
                  value={view.value}
                />
              </FilterSheetRow>
            ) : null}
            {view?.value === "map" ? null : (
              <>
                <FilterSheetRow label="Show every place on the way">
                  <Switch
                    aria-label="Show every place on the way"
                    checked={showsPlaces}
                    onCheckedChange={(checked) =>
                      onShowsPlacesChange?.(checked)
                    }
                  />
                </FilterSheetRow>
                <p className="text-ink-3 copy-meta">
                  Off, the route keeps its milestones and the places with a
                  battle, a gift or a trade.
                </p>
              </>
            )}
          </div>
        </OverlaySheet>
      </PlayViewTool>
    </>
  );
};

/* Story on the map or as a list, as one switch. */
const StoryViewSwitch = ({
  className,
  onChange,
  size = "sm",
  value,
}: {
  className?: string;
  onChange: (view: StoryView) => void;
  /* In a phone's options it is a full 44px tap. Beside the count it stays small. */
  size?: "md" | "sm";
  value: StoryView;
}) => (
  <SegmentedControl
    ariaLabel="Story view"
    className={className}
    onValueChange={onChange}
    options={[
      {
        icon: <AppIcon icon={appIcons.views.display.map} />,
        label: "Map",
        value: "map",
      },
      {
        icon: <AppIcon icon={appIcons.views.display.list} />,
        label: "List",
        value: "list",
      },
    ]}
    size={size}
    value={value}
    variant="segment"
  />
);

/*
 * The Story page head: one line of progress for the open scope, and a pill
 * for each scope when the game has DLC. A phone drops it (the red bar names
 * the Play, the row above names Story) for one options button on that row.
 */
export const StoryPageHead = (props: StoryPageHeadProps) => {
  const { onScopeChange, phone = false, scope, scopes } = props;

  if (phone) {
    return <StoryPhoneOptions {...props} />;
  }

  return (
    <PageHeader
      headingLevel="h2"
      title="Story"
      className="pt-0 sm:pt-0"
      description={
        <FactRow
          facts={[
            <b key="percent" className="text-ink font-extrabold tabular-nums">
              {getPercent(scope)}%
            </b>,
            <>
              <span className="tabular-nums">
                {scope.completedCount} of {scope.totalCount}
              </span>{" "}
              milestones
            </>,
          ]}
        />
      }
      action={
        <div className="flex min-w-0 flex-wrap items-center gap-6 sm:ml-auto lg:flex-nowrap">
          {props.stamps}
          {props.view ? (
            <StoryViewSwitch
              className="shrink-0"
              onChange={props.view.onChange}
              value={props.view.value}
            />
          ) : null}
          {scopes.length > 1 ? (
            <SegmentedControl
              ariaLabel="Story scope"
              {...tourTarget("story-scopes")}
              selectedTone="strong"
              phoneScroll
              onValueChange={(value) => onScopeChange(Number(value))}
              options={scopes.map((candidate) => ({
                count: `${candidate.completedCount}/${candidate.totalCount}`,
                label: candidate.label,
                value: String(candidate.id),
              }))}
              value={String(scope.id)}
            />
          ) : null}
        </div>
      }
    />
  );
};
