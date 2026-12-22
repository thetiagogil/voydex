import type { CSSProperties, ReactNode } from "react";

import {
  AppIcon,
  type AppIconComponent,
} from "@/shared/components/labels/app-icon";
import { IconDisc } from "@/shared/components/labels/icon-disc";
import { cn } from "@/shared/utils/cn";

/*
 * One figure, the same on every page (Home's trainer card, Statistics, the
 * Planner's Team check): the number in Baloo 2 and the blue of every count,
 * its plain label under it, then an optional line saying what it means. On
 * a card it sits on the inset fill; on a page's band (`ground="band"`) it is
 * white. `size="lg"` is a page's headline figures, which may carry an icon.
 * `labelFirst` puts the label above the figure, for a figure that reads as an
 * answer to it ("Started on", then the date).
 */
export const StatTile = ({
  align = "start",
  children,
  className,
  ground = "card",
  icon,
  label,
  labelFirst = false,
  size = "md",
  style,
  value,
}: {
  align?: "center" | "start";
  children?: ReactNode;
  className?: string;
  ground?: "band" | "card";
  icon?: AppIconComponent;
  label: ReactNode;
  labelFirst?: boolean;
  size?: "lg" | "md";
  style?: CSSProperties;
  value: ReactNode;
}) => {
  const labelLine = <p className="text-ink-2 copy-note">{label}</p>;

  return (
    <div
      style={style}
      className={cn(
        "tile flex min-w-0 items-center gap-3",
        /* Sized by its grid, so a narrow one can let its icon go. */
        icon && "@container/stat",
        ground === "band" && "bg-surface",
        className,
      )}
    >
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-1",
          align === "center" && "text-center",
        )}
      >
        {labelFirst ? labelLine : null}
        <p
          className={cn(
            "text-select-ink tabular-nums",
            size === "lg"
              ? "figure"
              : "font-display text-24 leading-none font-semibold",
          )}
        >
          {value}
        </p>
        {labelFirst ? null : labelLine}
        {children ? <p className="text-ink-2 copy-note">{children}</p> : null}
      </div>
      {icon ? (
        /* A narrow tile (two across on a small phone) keeps its words whole instead. */
        <IconDisc size="xl" tone="count" className="@max-[9rem]/stat:hidden">
          <AppIcon icon={icon} size="xl" />
        </IconDisc>
      ) : null}
    </div>
  );
};
