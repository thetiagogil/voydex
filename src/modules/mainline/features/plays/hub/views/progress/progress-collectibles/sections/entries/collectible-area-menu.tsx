import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";

import type { CollectibleAreaSummary } from "../../utils/collectibles-progress-model";

/*
 * What you can do to an area on a phone, behind one More button: mark all of
 * it found or none, and, where the area fills the page, hide what's
 * collected.
 */
export const CollectibleAreaMenu = ({
  area,
  hidesCollected,
  onHidesCollectedChange,
  onStateChange,
  size,
  variant,
}: {
  area: CollectibleAreaSummary;
  hidesCollected?: boolean;
  /* Offers Hide collected (or Show collected, once hidden). */
  onHidesCollectedChange?: (hidesCollected: boolean) => void;
  onStateChange: (isCollected: boolean) => void;
  size: "icon" | "icon-xs";
  variant: "quiet" | "secondary";
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger
      render={
        <Button
          type="button"
          variant={variant}
          size={size}
          aria-label={`More for ${area.label}`}
        />
      }
    >
      <AppIcon icon={appIcons.actions.more} />
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-auto min-w-52">
      {onHidesCollectedChange ? (
        <>
          <DropdownMenuItem
            onClick={() => onHidesCollectedChange(!hidesCollected)}
          >
            <AppIcon
              icon={
                hidesCollected ? appIcons.product.seen : appIcons.actions.hide
              }
            />
            {hidesCollected ? "Show collected" : "Hide collected"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
        </>
      ) : null}
      <DropdownMenuItem
        disabled={area.isComplete}
        onClick={() => onStateChange(true)}
      >
        <AppIcon icon={appIcons.status.active} />
        Mark all found
      </DropdownMenuItem>
      <DropdownMenuItem
        disabled={area.foundCount === 0}
        onClick={() => onStateChange(false)}
      >
        <AppIcon icon={appIcons.actions.clear} />
        Unmark all
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);
