import { useId, type ReactNode } from "react";

import { MilestoneMarker } from "@/modules/mainline/features/plays/shared/components/milestone-marker";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cn";

import type { StoryMilestone } from "../../types";
import { getStoryRouteStopId } from "./story-route-stop";

/*
 * One chapter of the Story as its own card (#199): its name and how far
 * through it you are in its head, with a round − or + that folds or opens
 * it. Folded, it shows
 * its milestones as a strip of small medallions, each opening its milestone,
 * so the whole game reads at a glance; open, its route of milestones and
 * places.
 */
export const StoryChapterCard = ({
  children,
  count,
  milestones,
  name,
  nextMilestoneId,
  onMilestoneSelect,
  onToggle,
  open,
  opensSheet,
  selectedMilestoneId,
}: {
  /* Its route, shown while it's open. */
  children: ReactNode;
  count: string;
  /* Its milestones in route order, for the folded strip. */
  milestones: StoryMilestone[];
  name: string;
  nextMilestoneId: number | null;
  /* A medallion in the folded strip opens its milestone. */
  onMilestoneSelect: (milestone: StoryMilestone) => void;
  onToggle: () => void;
  open: boolean;
  /* Below 1024px a milestone opens a sheet; beside the route, the panel. */
  opensSheet: boolean;
  /* The milestone open in the detail, ringed in the strip. */
  selectedMilestoneId: number | null;
}) => {
  const bodyId = useId();

  return (
    <Card
      role="region"
      aria-label={name}
      /* Visible overflow, so a recorded row's focus ring is never cut. */
      className="gap-0 overflow-visible"
    >
      <div className="flex items-center gap-3 pb-1">
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <h3 className="title-card">{name}</h3>
          <span className="text-ink-3 copy-meta">{count}</span>
        </span>
        <Button
          type="button"
          variant="quiet"
          aria-controls={bodyId}
          aria-expanded={open}
          aria-label={`${open ? "Collapse" : "Expand"} ${name}`}
          onClick={onToggle}
          size="icon"
          className="ml-auto shrink-0"
        >
          {/* − folds it, + opens it: the words are its label. */}
          <AppIcon
            icon={open ? appIcons.actions.decrease : appIcons.actions.create}
            size="md"
          />
        </Button>
      </div>

      <div id={bodyId} className="mt-3">
        {open ? (
          children
        ) : milestones.length ? (
          <ul
            aria-label={`${name} milestones`}
            /*
             * A folded chapter's stops: small marks, each opening its
             * milestone. On a phone they sit 16px apart, so each 28px mark
             * reaches a 44px tap without taking its neighbour's.
             */
            className="flex flex-wrap gap-1.5 max-md:gap-4"
          >
            {milestones.map((milestone) => (
              <li key={milestone.id}>
                {/* Opens its milestone, as its stop would; the chapter stays folded. */}
                <button
                  type="button"
                  id={getStoryRouteStopId(milestone.id)}
                  aria-current={
                    milestone.id === selectedMilestoneId ? "true" : undefined
                  }
                  aria-haspopup={opensSheet ? "dialog" : undefined}
                  onClick={() => onMilestoneSelect(milestone)}
                  className={cn(
                    "focus-ring relative grid place-items-center rounded-full transition-shadow duration-150 max-md:after:absolute max-md:after:-inset-2 max-md:after:content-['']",
                    milestone.id === selectedMilestoneId &&
                      "ring-select-ink ring-offset-surface ring-2 ring-offset-2",
                  )}
                >
                  <MilestoneMarker
                    ahead="art"
                    badge={milestone.badge}
                    sequence={milestone.sequence}
                    size="sm"
                    subject={milestone.subject}
                    state={
                      milestone.isCompleted
                        ? "done"
                        : milestone.id === nextMilestoneId
                          ? "next"
                          : "todo"
                    }
                    className={
                      !milestone.isCompleted && milestone.id !== nextMilestoneId
                        ? "bg-surface-2 inset-ring-dash"
                        : undefined
                    }
                    typeSlug={milestone.typeSlug}
                  />
                  <span className="sr-only">
                    {milestone.name}
                    {milestone.isCompleted ? ", recorded" : ""}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Card>
  );
};
