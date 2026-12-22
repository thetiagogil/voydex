"use client";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { IconTip } from "@/shared/components/tips/icon-tip";
import {
  getMoveCategory,
  type MoveCategorySlug,
} from "@/modules/reference/features/moves/domain/move-categories";
import { cn } from "@/shared/utils/cn";

/* Each kind in the colour players know from the games. */
const moveCategoryClassNames: Record<MoveCategorySlug, string> = {
  physical: "text-move-physical",
  special: "text-move-special",
  status: "text-move-status",
};

/*
 * A move's category (Physical, Special, Status) as Voydex draws it: the
 * games' shapes and colours, wide like their pictures, named for screen
 * readers and in a tip on hover.
 */
export const MoveCategoryIcon = ({
  className,
  damageClass,
  tip = true,
}: {
  className?: string;
  damageClass: string | null | undefined;
  /* Off inside a field that already has its own hover tip. */
  tip?: boolean;
}) => {
  const category = getMoveCategory(damageClass);

  if (!category) {
    return null;
  }

  const icon = (
    <AppIcon
      icon={appIcons.moves[category.slug]}
      aria-hidden={false}
      aria-label={category.label}
      role="img"
      className={cn(
        "h-5 w-6.5 shrink-0",
        moveCategoryClassNames[category.slug],
        className,
      )}
    />
  );

  return tip ? <IconTip label={category.label} trigger={icon} /> : icon;
};
