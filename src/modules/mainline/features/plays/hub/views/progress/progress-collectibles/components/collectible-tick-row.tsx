"use client";

import { useState } from "react";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { cn } from "@/shared/utils/cn";

import type { MainlinePlayCollectibleEntry } from "../types";

/*
 * One collectible on a phone: a row you tick. Its name, where it hides when
 * the area holds several places, and what it needs, then a big round tick
 * at the thumb's end: a dashed ring while missing, the solid blue with a
 * check once found (it pops then, and settles back when unmarked). The whole
 * row is the tap, a full 56px tall.
 */
export const CollectibleTickRow = ({
  entry,
  isFound,
  isPending,
  onToggle,
  place,
}: {
  entry: MainlinePlayCollectibleEntry;
  isFound: boolean;
  isPending: boolean;
  onToggle: () => void;
  /* Where it hides, when the area holds several places. */
  place: string | null;
}) => {
  const [motion, setMotion] = useState<"pop" | "settle" | null>(null);

  return (
    <button
      type="button"
      aria-pressed={isFound}
      aria-disabled={isPending || undefined}
      onClick={() => {
        if (isPending) {
          return;
        }

        setMotion(isFound ? "settle" : "pop");
        onToggle();
      }}
      className="tile-link focus-ring flex w-full min-w-0 items-center gap-3 text-left aria-disabled:cursor-wait"
    >
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "copy-strong block",
            isFound ? "text-ink-2" : "text-ink",
          )}
        >
          {entry.name}
        </span>
        {place ? (
          <span className="text-ink-2 copy-meta block">{place}</span>
        ) : null}
        {entry.description ? (
          <span className="text-ink-3 copy-meta block">
            {entry.description}
          </span>
        ) : null}
        {/* Named by what it shows, then what the tick means, as a token is. */}
        <span className="sr-only"> found</span>
      </span>
      <span
        aria-hidden
        onAnimationEnd={() => setMotion(null)}
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-full",
          isFound ? "bg-calm text-white" : "empty-slot",
          motion === "pop" && "animate-pop",
          motion === "settle" && "animate-settle",
        )}
      >
        {isFound ? (
          <AppIcon icon={appIcons.status.active} className="stroke-3" />
        ) : null}
      </span>
    </button>
  );
};
