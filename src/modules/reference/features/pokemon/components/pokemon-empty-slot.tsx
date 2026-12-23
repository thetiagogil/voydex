import { dropTargetRingClassName } from "@/modules/reference/features/pokemon/components/drop-target-ring";
import {
  CollectorCardGhost,
  type CollectorCardSize,
} from "@/modules/reference/features/pokemon/components/collector-card-face";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { IconDisc } from "@/shared/components/labels/icon-disc";
import { Link } from "@/shared/components/actions/link";
import { cn } from "@/shared/utils/cn";

/*
 * An open slot: the dashed tile where one of your Pokémon would stand (a
 * team slot, a Plan's slot). It stands exactly as tall as the
 * `PokemonCollectorCard` beside it, so a row is the same height empty as
 * full (`wide` beside a `PokemonWideCard`, whose height follows what it
 * shows: the slot fills its row, and is short in a row of its own). With `href` it is a link that fills the slot, with `onClick` a
 * button (its words name it either way); `ring` puts the plus ring over the
 * words.
 */
export const PokemonEmptySlot = ({
  className,
  "data-tour": tour,
  href,
  label,
  onClick,
  ring = false,
  showTypes = true,
  size = "lg",
  target = false,
  text = "Open slot",
}: {
  className?: string;
  /* The name the tour points at a slot you can tap. */
  "data-tour"?: string;
  href?: string;
  /* The slot's name when it is a picture, not a link. */
  label: string;
  onClick?: () => void;
  ring?: boolean;
  /* Off beside cards that show no types (`showTypes={false}`). */
  showTypes?: boolean;
  /* The size of the cards it sits among. */
  size?: CollectorCardSize | "wide";
  /* Marked as where a dragged Pokémon would land: the accent ring. */
  target?: boolean;
  /* What it says inside; "Open slot" unless the slot means something else. */
  text?: string;
}) => {
  /*
   * The dashed line (2px) and the padding add up to the card's frame, so
   * both step up to their full form at the same width.
   */
  const slotClassName = cn(
    "empty-slot text-ink-3 copy-note @container/collector relative block h-full w-full min-w-0 rounded-lg p-1",
    size === "wide" && "min-h-24",
    target && dropTargetRingClassName,
    className,
  );
  const body = (
    <>
      {size === "wide" ? null : (
        <CollectorCardGhost showTypes={showTypes} size={size} />
      )}
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-2 text-center">
        {ring ? (
          <IconDisc size="xl">
            <AppIcon icon={appIcons.actions.create} size="md" />
          </IconDisc>
        ) : null}
        {text}
      </span>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        data-tour={tour}
        className={cn(
          slotClassName,
          "focus-ring hover:text-ink-2 transition-colors",
        )}
      >
        {body}
      </button>
    );
  }

  return href ? (
    <Link
      href={href}
      className={cn(slotClassName, "hover:text-ink-2 transition-colors")}
    >
      {body}
    </Link>
  ) : (
    <div role="img" aria-label={label} className={slotClassName}>
      {body}
    </div>
  );
};
