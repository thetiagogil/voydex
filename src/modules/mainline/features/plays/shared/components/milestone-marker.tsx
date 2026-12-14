import type { MomentMilestoneSubject } from "@/modules/mainline/features/plays/shared/data/play-moment-milestones";
import type { PlayMilestoneState } from "@/modules/mainline/features/plays/shared/data/play-milestones";
import type { MilestoneBadge } from "@/modules/mainline/features/plays/shared/data/play-stamps";
import {
  getMilestoneIcon,
  getMilestoneMedallion,
  isTrophyMilestone,
} from "@/modules/mainline/features/plays/shared/utils/milestone-icon";
import { PokemonTip } from "@/modules/reference/features/pokemon/components/pokemon-tip";
import { getTrainerInitials } from "@/modules/reference/features/trainers/data/trainer-initials";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { FallbackImage } from "@/shared/components/fallback-image";
import { cn } from "@/shared/utils/cn";

import { Medallion } from "./medallion";

type MilestoneMarkerProps = {
  /*
   * What a milestone still ahead shows: its number (`number`), or what it
   * will wear, greyed (`art`: its badge's picture, or its type's icon).
   */
  ahead?: "art" | "number";
  /* A gym milestone's badge, worn once it's recorded. */
  badge: MilestoneBadge | null;
  className?: string;
  /*
   * Its number within its journey, shown while it's still ahead; an optional
   * milestone has none and shows its type's icon instead.
   */
  sequence: number | null;
  /*
   * Recorded or un-recorded a moment ago: a medallion stamps down, a number
   * pops back into its ring.
   */
  popIn?: boolean;
  /* `lg` on Story's route (58px); `md` 30px (34px from `sm`); `sm` in short lists (28px). */
  size?: "lg" | "md" | "sm";
  state: PlayMilestoneState;
  /*
   * Who or what it is about (the trainer you beat, the legendary you met),
   * worn once it's recorded as History wears it.
   */
  subject?: MomentMilestoneSubject | null;
  /* The milestone type, which picks its icon where it has no picture. */
  typeSlug: string | null;
};

const ringSizeClassNames = {
  lg: "text-15 size-14.5 [&_svg]:size-5",
  md: "text-13 size-7.5 sm:size-8.5",
  sm: "text-12 size-7",
};

/*
 * Where a milestone stands, the same in Story and on Overview. A recorded one
 * wears its medallion: its badge, else who or what it was about (a trainer's
 * portrait, a legendary's art), else a trophy in gold or its icon on the
 * quiet blue. The next
 * one is a ring in the blue of where you are around the objective flag, an
 * accent and not a fill; the rest show their number in a quiet ring (an optional one, which
 * has no number, its type's icon), or with `ahead="art"` what they will
 * wear, greyed (the badge's picture, the portrait, the art).
 */
export const MilestoneMarker = ({
  ahead = "number",
  badge,
  className,
  popIn = false,
  sequence,
  size = "md",
  state,
  subject = null,
  typeSlug,
}: MilestoneMarkerProps) => {
  const icon = getMilestoneIcon(typeSlug ?? "");

  if (state === "done") {
    return (
      <Medallion
        className={cn(
          size === "md" && "max-sm:size-7",
          popIn && "animate-stamp-slap",
          className,
        )}
        size={size === "lg" ? "md" : size === "md" ? "sm" : "xs"}
        content={getMilestoneMedallion({
          badge,
          icon,
          isTrophy: isTrophyMilestone(typeSlug),
          subject,
        })}
      />
    );
  }

  /* A Pokémon that waits ahead is shown, so it opens its tip like any other. */
  const pokemonAhead =
    state !== "next" &&
    ahead === "art" &&
    !badge?.imageUrl &&
    subject?.kind === "pokemon"
      ? subject.pokemon
      : null;
  const marker = (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-extrabold tabular-nums",
        ringSizeClassNames[size],
        state === "next"
          ? "bg-surface text-calm-ink inset-ring-calm inset-ring-2"
          : "bg-surface text-ink-3 inset-ring-line inset-ring",
        popIn && "animate-marker-in",
        className,
      )}
    >
      {state === "next" ? (
        <AppIcon icon={appIcons.milestones.story} size="sm" />
      ) : ahead === "art" && badge?.imageUrl ? (
        /* The badge it will wear, greyed until it's earned. */
        <FallbackImage
          src={badge.imageUrl}
          name={`${badge.type} badge`}
          alt=""
          loading="lazy"
          className="size-full rounded-full object-contain p-[20%] opacity-60 grayscale"
          fallbackClassName="p-0 text-inherit"
          standIn={<AppIcon icon={icon} size="sm" />}
        />
      ) : ahead === "art" && subject?.kind === "trainer" ? (
        /* Who waits there, greyed until they're beaten. */
        <FallbackImage
          src={subject.opponent.portraitUrl}
          name={subject.opponent.name}
          letters={getTrainerInitials(subject.opponent.name)}
          alt=""
          loading="lazy"
          className="size-full rounded-full object-cover object-top opacity-60 grayscale"
          fallbackClassName="p-0 text-inherit"
          standIn={<AppIcon icon={icon} size="sm" />}
        />
      ) : ahead === "art" && subject?.kind === "pokemon" ? (
        <FallbackImage
          src={subject.pokemon.imageUrl}
          name={subject.pokemon.name}
          alt=""
          loading="lazy"
          className="size-full rounded-full object-contain p-[8%] opacity-60 grayscale"
          fallbackClassName="p-0 text-inherit"
          standIn={<AppIcon icon={icon} size="sm" />}
        />
      ) : ahead === "art" || sequence === null ? (
        <AppIcon icon={icon} size="sm" />
      ) : (
        sequence
      )}
    </span>
  );

  return pokemonAhead ? (
    <PokemonTip pokemon={pokemonAhead} trigger={marker} />
  ) : (
    marker
  );
};
