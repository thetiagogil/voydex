import type { ReactNode } from "react";

import {
  AppIcon,
  appIcons,
  type AppIconSize,
} from "@/shared/components/app-icon";
import { cn } from "@/shared/utils/cn";

/*
 * A level as Voydex writes it (#537): the Lv plate in place of the word
 * "Lv.", tight before its number ("[Lv] 48", "[Lv] 19–20"), both in the
 * accent's text blue. A screen reader hears "Level 48". The plate is 14px
 * beside small text (13) and 16px beside text you read (15).
 */
export const LevelMark = ({
  children,
  className,
  plateClassName,
  size = "sm",
}: {
  /* The number, or a range ("19–20"). */
  children: ReactNode;
  className?: string;
  /* Where the plate gives way to the number alone (a narrow card). */
  plateClassName?: string;
  size?: Extract<AppIconSize, "md" | "sm">;
}) => (
  <span
    className={cn(
      "text-mark-ink inline-flex items-center gap-1 tabular-nums",
      className,
    )}
  >
    <AppIcon
      icon={appIcons.product.level}
      size={size}
      className={cn("shrink-0", plateClassName)}
    />
    <span className="sr-only">Level </span>
    {children}
  </span>
);
