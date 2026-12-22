import type { ComponentProps } from "react";

import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { cn } from "@/shared/utils/cn";

type PartnerTileType = { name: string; slug: string } | null;

type PartnerTileProps = Omit<
  ComponentProps<"button">,
  "aria-pressed" | "children" | "type"
> & {
  imageUrl: string | null;
  /*
   * `stack`: three share a phone's width (the Overview), so each stands its
   * picture over its name; a row from 640px. `row`: always a row, one under
   * the other (New Play's partner step on a phone).
   */
  layout?: "row" | "stack";
  name: string;
  /*
   * A pick that waits for Next: picked, the soft blue with a blue edge and
   * a check. Leave it out where one tap records the partner at once.
   */
  picked?: boolean;
  primaryType: PartnerTileType;
  secondaryType: PartnerTileType;
};

/*
 * A first partner to choose, as a tile: its round picture, its name and its
 * types as icons (two written types don't fit three across on a phone).
 * Without `onClick` it only stands there, as the partner a game gives you.
 */
export const PartnerTile = ({
  className,
  imageUrl,
  layout = "stack",
  name,
  picked,
  primaryType,
  secondaryType,
  ...props
}: PartnerTileProps) => {
  const isControl = Boolean(props.onClick);
  const tileClassName = cn(
    "tile-link flex min-w-0 items-center text-left",
    isControl
      ? "focus-ring aria-disabled:cursor-wait"
      : "hover:bg-surface cursor-default",
    picked &&
      cn(
        "bg-select-soft shadow-[inset_0_0_0_1.5px_var(--calm)]",
        isControl ? "hover:bg-select-soft-hover" : "hover:bg-select-soft",
      ),
    layout === "stack"
      ? "flex-col gap-1.5 text-center max-sm:px-1.5 sm:flex-row sm:gap-3 sm:text-left"
      : "gap-3",
    className,
  );
  const content = (
    <>
      <PokemonAvatar
        decorative
        noTip="covered"
        className="w-12 shrink-0"
        imageUrl={imageUrl}
        name={name}
        typeSlugs={[primaryType?.slug, secondaryType?.slug]}
      />
      <b
        className={cn(
          "text-ink max-w-full min-w-0 truncate",
          layout === "stack"
            ? "max-sm:copy-label sm:copy-strong"
            : "copy-strong",
        )}
      >
        {name}
      </b>
      <PokemonTypeList
        badgeDisplay="icon"
        badgeSize="sm"
        className={cn(
          "shrink-0",
          layout === "stack" ? "sm:ml-auto" : "ml-auto",
        )}
        primaryType={primaryType}
        secondaryType={secondaryType}
      />
      {picked === undefined ? null : (
        /* The same slot picked or not, so the types never move. */
        <span
          aria-hidden
          className="text-select-ink flex size-4 shrink-0 items-center justify-center"
        >
          {picked ? (
            <AppIcon icon={appIcons.status.active} size="md" strokeWidth={3} />
          ) : null}
        </span>
      )}
    </>
  );

  return isControl ? (
    <button
      type="button"
      aria-pressed={picked}
      className={tileClassName}
      {...props}
    >
      {content}
    </button>
  ) : (
    <div className={tileClassName}>{content}</div>
  );
};
