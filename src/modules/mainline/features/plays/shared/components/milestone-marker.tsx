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
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { FallbackImage } from "@/shared/components/labels/fallback-image";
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
  /*
   * `block` on a map: a square with round corners, as a town's block is,
   * solid blue once it's recorded as a town you've passed is, white with a
   * grey edge until then.
   */
  shape?: "block" | "round";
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

/* A block is as big as the ring it stands for, its corners a town's. */
const blockSizeClassNames = {
  lg: "size-14.5 rounded-sm",
  md: "size-7.5 rounded-xs sm:size-8.5",
  sm: "size-7 rounded-xs",
};

const ringSizeClassNames = {
  lg: "text-15 size-14.5 [&_svg]:size-5",
  md: "text-13 size-7.5 sm:size-8.5",
  sm: "text-12 size-7",
};

/*
 * Where a milestone stands, the same in Story and on Overview. A recorded one
 * wears its medallion: its badge, else who or what it was about (a trainer's
 * portrait, a legendary's art, its place's mark), else a trophy in gold or
 * its icon on the quiet blue. The next one is a ring in the blue of where you are, an accent and not a fill; the
 * rest show their number in a quiet ring (an optional one, which has no
 * number, its type's icon). With `ahead="art"` each shows what it will
 * wear (the badge's picture, the portrait, the art, its place's mark),
 * greyed, and the next one in colour inside its ring; without it, the next
 * ring holds the objective flag.
 */
export const MilestoneMarker = ({
  ahead = "number",
  badge,
  className,
  popIn = false,
  sequence,
  shape = "round",
  size = "md",
  state,
  subject = null,
  typeSlug,
}: MilestoneMarkerProps) => {
  const icon = getMilestoneIcon(typeSlug ?? "");
  const block = shape === "block";

  if (state === "done" && block) {
    const content = getMilestoneMedallion({
      badge,
      icon,
      isTrophy: isTrophyMilestone(typeSlug),
      subject,
    });

    return (
      <span
        aria-hidden
        className={cn(
          "bg-progress border-surface grid shrink-0 place-items-center border-2 text-white",
          blockSizeClassNames[size],
          popIn && "animate-stamp-slap",
          className,
        )}
      >
        {/*
         * A picture keeps its own round ground with the blue showing round
         * it, and no ring of its own: the block frames it. An icon is white
         * on the blue.
         */}
        {content.kind === "calm" ? (
          <AppIcon icon={content.icon} size="sm" />
        ) : (
          <Medallion
            className="m-0 size-[calc(100%-0.25rem)] shadow-none!"
            content={content}
            size="xs"
          />
        )}
      </span>
    );
  }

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

  const showsArt = ahead === "art";
  /* What it will wear, greyed until it's recorded; the next one in colour. */
  const artTone = state === "next" ? "" : "opacity-60 grayscale";
  /* A Pokémon it shows opens its tip like any other. */
  const pokemonAhead =
    showsArt && !badge?.imageUrl && subject?.kind === "pokemon"
      ? subject.pokemon
      : null;
  const artIcon = subject?.kind === "place" ? subject.icon : icon;
  const marker = (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center font-extrabold tabular-nums",
        block
          ? cn("border-2", blockSizeClassNames[size])
          : cn("rounded-full", ringSizeClassNames[size]),
        state === "next"
          ? cn(
              "bg-surface text-calm-ink",
              block ? "border-calm" : "inset-ring-calm inset-ring-2",
            )
          : cn(
              "bg-surface text-ink-3",
              block ? "border-map-road" : "inset-ring-line inset-ring",
            ),
        popIn && "animate-marker-in",
        className,
      )}
    >
      {!showsArt && state === "next" ? (
        <AppIcon icon={appIcons.milestones.story} size="sm" />
      ) : showsArt && badge?.imageUrl ? (
        <FallbackImage
          src={badge.imageUrl}
          name={`${badge.type} badge`}
          alt=""
          loading="lazy"
          className={cn(
            "size-full rounded-full object-contain p-[20%]",
            artTone,
          )}
          fallbackClassName="p-0 text-inherit"
          standIn={<AppIcon icon={icon} size="sm" />}
        />
      ) : showsArt && subject?.kind === "trainer" ? (
        /* Who waits there; the next one's ring stays round them. */
        <FallbackImage
          src={subject.opponent.portraitUrl}
          name={subject.opponent.name}
          letters={getTrainerInitials(subject.opponent.name)}
          alt=""
          loading="lazy"
          className={cn(
            "size-full rounded-full object-cover object-top",
            state === "next" && "p-0.75",
            artTone,
          )}
          fallbackClassName="p-0 text-inherit"
          standIn={<AppIcon icon={icon} size="sm" />}
        />
      ) : showsArt && subject?.kind === "pokemon" ? (
        <FallbackImage
          src={subject.pokemon.imageUrl}
          name={subject.pokemon.name}
          alt=""
          loading="lazy"
          className={cn(
            "size-full rounded-full object-contain p-[8%]",
            artTone,
          )}
          fallbackClassName="p-0 text-inherit"
          standIn={<AppIcon icon={icon} size="sm" />}
        />
      ) : showsArt || sequence === null ? (
        <AppIcon icon={artIcon} size="sm" />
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
