import { useId } from "react";

import { encounterWayPictures } from "@/modules/reference/features/pokemon/data/encounter-way-pictures";
import { cn } from "@/shared/utils/cn";

/*
 * A way of catching a Pokémon as a small picture (#652): tall grass on a
 * meadow, a rod over water. Always beside the way's name, which says it, so
 * the picture itself is silent. Nothing for a way without a picture.
 */
export const EncounterWayTile = ({
  className,
  waySlug,
}: {
  className?: string;
  waySlug: string;
}) => {
  const clipId = useId();
  const picture = encounterWayPictures[waySlug];

  if (!picture) return null;

  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      data-encounter-way={waySlug}
      className={cn("size-5 shrink-0", className)}
    >
      <clipPath id={clipId}>
        <rect width="24" height="24" rx="6" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <rect width="24" height="24" fill={picture.scene.sky} />
        <rect y="17" width="24" height="7" fill={picture.scene.ground} />
        <g
          transform="translate(3 2.6) scale(.75)"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g fill={picture.ink} stroke={picture.ink} strokeWidth={1.4}>
            {picture.body}
          </g>
          <g fill={picture.detailInk} stroke={picture.detailInk}>
            {picture.details}
          </g>
        </g>
      </g>
    </svg>
  );
};
