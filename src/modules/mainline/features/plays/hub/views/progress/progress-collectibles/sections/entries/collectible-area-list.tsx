import { tourTarget } from "@/config/tour";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";

import type { CollectibleAreaSummary } from "../../utils/collectibles-progress-model";

/*
 * A big set's areas on a phone, as rows: each with how much of it is found.
 * A tap opens the area on its own.
 */
export const CollectibleAreaList = ({
  areas,
  onOpen,
}: {
  areas: CollectibleAreaSummary[];
  onOpen: (areaId: string) => void;
}) => (
  <ul
    aria-label="Areas"
    className="grid grid-cols-[minmax(0,1fr)] gap-2"
    {...tourTarget("collectibles-entry")}
  >
    {areas.map((area) => (
      <li key={area.id}>
        <button
          type="button"
          onClick={() => onOpen(area.id)}
          className="tile-link focus-ring flex w-full min-w-0 items-center gap-3 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="copy-strong text-ink block">{area.label}</span>
            <span className="text-ink-2 copy-meta block tabular-nums">
              {area.foundCount} of {area.entries.length} found
            </span>
          </span>
          {area.isComplete ? (
            <span className="bg-calm grid size-7 shrink-0 place-items-center rounded-full text-white">
              <AppIcon
                icon={appIcons.status.active}
                size="sm"
                className="stroke-3"
              />
              <span className="sr-only">Complete</span>
            </span>
          ) : null}
          <AppIcon
            icon={appIcons.actions.next}
            className="text-ink-3 shrink-0"
          />
        </button>
      </li>
    ))}
  </ul>
);
