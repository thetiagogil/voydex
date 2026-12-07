import {
  getPokemonDetailDistinctEvolutionEdges,
  getPokemonDetailEvolutionConditionDescription,
} from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-display";
import {
  getPokemonDetailEvolutionMarks,
  type PokemonDetailEvolutionMark,
} from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-marks";
import { getItemImageUrl } from "@/modules/reference/features/items/data/item-images";
import { PokemonTypeMark } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { getPokemonTypeColour } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import type { PokemonEvolutionEdgeSummary } from "@/modules/reference/types";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { ExplanatoryTip } from "@/shared/components/explanatory-tip";
import { ItemIcon } from "@/shared/components/item-icon";
import {
  TipBody,
  TipCard,
  TipHead,
  TipRow,
  TipRows,
  TipTitle,
} from "@/shared/components/tip-parts";
import { cn } from "@/shared/utils/cn";

const timeIcons = {
  day: appIcons.product.timeDay,
  dusk: appIcons.product.timeDusk,
  night: appIcons.product.timeNight,
} as const;

/* One mark, as small as it still reads: a sprite, a type, "Lv. 16", an icon. */
const EvolutionMark = ({ mark }: { mark: PokemonDetailEvolutionMark }) => {
  switch (mark.kind) {
    case "item":
      return (
        <ItemIcon
          kind="held"
          name={mark.item.name}
          src={getItemImageUrl(mark.item.slug)}
          className="my-0 size-6"
        />
      );
    case "level":
      return (
        <span className="copy-mark text-ink tabular-nums">
          Lv. {mark.level}
        </span>
      );
    case "type":
      return isPokemonTypeSlug(mark.type.slug) ? (
        <PokemonTypeMark
          type={mark.type.slug}
          className="size-5"
          iconClassName="size-3"
        />
      ) : (
        <AppIcon icon={appIcons.status.unknown} size="md" />
      );
    case "friendship":
      return <AppIcon icon={appIcons.product.favourite} size="md" />;
    case "gender":
      return (
        <AppIcon
          icon={
            mark.gender === "female"
              ? appIcons.product.genderFemale
              : appIcons.product.genderMale
          }
          size="md"
        />
      );
    case "location":
      return <AppIcon icon={appIcons.product.location} size="md" />;
    case "time":
      return <AppIcon icon={timeIcons[mark.time]} size="md" />;
    case "trade":
      return <AppIcon icon={appIcons.product.trade} size="md" />;
    case "other":
      return <AppIcon icon={appIcons.status.unknown} size="md" />;
  }
};

const EvolutionMarks = ({ edge }: { edge: PokemonEvolutionEdgeSummary }) => (
  <span aria-hidden className="flex items-center gap-1">
    {getPokemonDetailEvolutionMarks(edge).map((mark, index) => (
      <EvolutionMark key={`${mark.kind}-${index}`} mark={mark} />
    ))}
  </span>
);

/*
 * The tip: what it takes in words, from which stage to which, and any other
 * way the same games allow, each with its marks.
 */
const EvolutionConditionTip = ({
  edges,
  fromName,
  toName,
  toTypeSlug,
}: {
  edges: PokemonEvolutionEdgeSummary[];
  fromName: string;
  toName: string;
  toTypeSlug: string | null;
}) => {
  const [first, ...others] = edges;

  return (
    <TipCard
      tint={getPokemonTypeColour(
        toTypeSlug && isPokemonTypeSlug(toTypeSlug) ? toTypeSlug : null,
      )}
      width="fit"
    >
      <TipHead
        leading={first ? <EvolutionMarks edge={first} /> : null}
        name={
          first
            ? getPokemonDetailEvolutionConditionDescription(first)
            : "Condition not recorded"
        }
        sub={`${fromName} → ${toName}`}
      />
      {others.length ? (
        <TipBody>
          <TipTitle>Also</TipTitle>
          <TipRows>
            {others.map((edge) => (
              <TipRow
                key={edge.edge.id}
                leading={<EvolutionMarks edge={edge} />}
                name={getPokemonDetailEvolutionConditionDescription(edge)}
              />
            ))}
          </TipRows>
        </TipBody>
      ) : null}
    </TipCard>
  );
};

/*
 * What it takes to evolve, between two stages of the chart: the marks of the
 * way that leads (an item's sprite, "Lv. 16", a trade) over an arrow toward
 * the stage it becomes, and "+1" when there is another way. The words open
 * on hover, focus or a tap, in a tip like every other.
 */
export const PokemonDetailEvolutionCondition = ({
  direction,
  edges,
  fromName,
  toName,
  toTypeSlug,
}: {
  /*
   * `across`: the arrow points right; `down`: it points down; `fan`: right,
   * and down from 1024px, where the branches sit in one row.
   */
  direction: "across" | "down" | "fan";
  edges: PokemonEvolutionEdgeSummary[];
  fromName: string;
  toName: string;
  /* The type of what it becomes, which tints its tip. */
  toTypeSlug: string | null;
}) => {
  const distinctEdges = getPokemonDetailDistinctEvolutionEdges(edges);
  const [first] = distinctEdges;
  const otherCount = distinctEdges.length - 1;
  const spoken = distinctEdges.length
    ? distinctEdges
        .map((edge) => getPokemonDetailEvolutionConditionDescription(edge))
        .join(", or ")
    : "Condition not recorded";

  return (
    <span className="flex shrink-0 flex-col items-center gap-1">
      <ExplanatoryTip
        side="top"
        trigger={
          <button
            type="button"
            /* The marks alone, 28px tall, their reach 44px on a phone. */
            className="text-ink-2 hover:text-ink focus-ring relative inline-flex h-7 min-w-7 cursor-help items-center justify-center gap-1 rounded-full px-1 transition-colors max-md:after:absolute max-md:after:-inset-2 max-md:after:content-['']"
          />
        }
        content={
          <EvolutionConditionTip
            edges={distinctEdges}
            fromName={fromName}
            toName={toName}
            toTypeSlug={toTypeSlug}
          />
        }
      >
        {/* Its name is the words, as the marks only show them. */}
        <span className="sr-only">{`Into ${toName}: ${spoken}`}</span>
        {first ? (
          <EvolutionMarks edge={first} />
        ) : (
          <AppIcon icon={appIcons.status.unknown} size="md" aria-hidden />
        )}
        {otherCount > 0 ? (
          <span aria-hidden className="copy-mark text-ink-2">
            +{otherCount}
          </span>
        ) : null}
      </ExplanatoryTip>
      <AppIcon
        icon={appIcons.actions.continue}
        size="md"
        aria-hidden
        className={cn(
          "text-ink-3",
          direction === "down" && "rotate-90",
          direction === "fan" && "lg:rotate-90",
        )}
      />
    </span>
  );
};
