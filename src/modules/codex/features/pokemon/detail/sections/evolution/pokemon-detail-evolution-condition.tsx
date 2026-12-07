import { Fragment } from "react";

import {
  getPokemonDetailDistinctEvolutionEdges,
  getPokemonDetailEvolutionConditionDescription,
} from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-display";
import {
  getPokemonDetailEvolutionMarks,
  getPokemonDetailEvolutionRequirements,
  type PokemonDetailEvolutionMark,
  type PokemonDetailEvolutionRequirement,
  type PokemonDetailEvolutionRequirementMark,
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
  TipJoin,
  TipRow,
  TipRows,
  TipText,
} from "@/shared/components/tip-parts";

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
      return <AppIcon icon={appIcons.product.landmark} size="md" />;
    case "time":
      return <AppIcon icon={timeIcons[mark.time]} size="md" />;
    case "trade":
      return <AppIcon icon={appIcons.product.trade} size="md" />;
    case "other":
      return <AppIcon icon={appIcons.product.special} size="md" />;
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
 * A line's mark in the tip, beside its words, all icons of one kind (the
 * heart, the moon): the arrow's marks, the level-up arrow for any line that
 * levels up, a controller for which games, the team for the party.
 */
const RequirementMark = ({
  mark,
}: {
  mark: PokemonDetailEvolutionRequirementMark;
}) => (
  <span
    aria-hidden
    className="text-ink-2 grid size-6 shrink-0 place-items-center"
  >
    {mark.kind === "level" || mark.kind === "levelUp" ? (
      <AppIcon icon={appIcons.product.levelUp} size="md" />
    ) : mark.kind === "games" ? (
      <AppIcon icon={appIcons.product.game} size="md" />
    ) : mark.kind === "party" ? (
      <AppIcon icon={appIcons.product.team} size="md" />
    ) : (
      <EvolutionMark mark={mark} />
    )}
  </span>
);

/*
 * A line's words, the item's picture before its name where the line names
 * one its mark is not ("Level up holding Razor Claw at night").
 */
const RequirementWords = ({
  requirement: { item, text },
}: {
  requirement: PokemonDetailEvolutionRequirement;
}) => {
  const at = item ? text.indexOf(item.name) : -1;

  if (!item || at < 0) {
    return text;
  }

  return (
    <>
      {text.slice(0, at)}
      <ItemIcon
        kind="held"
        name={item.name}
        src={getItemImageUrl(item.slug)}
        className="my-0 inline-block size-5 align-text-bottom"
      />{" "}
      {text.slice(at)}
    </>
  );
};

/*
 * The tip: from which stage to which on the frame, then what it takes, one
 * thing per line with its mark, "and" between the things one way needs and
 * "or" before any other way the same games allow.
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
}) => (
  <TipCard
    tint={getPokemonTypeColour(
      toTypeSlug && isPokemonTypeSlug(toTypeSlug) ? toTypeSlug : null,
    )}
    width="fit"
  >
    <TipHead name={`${fromName} → ${toName}`} />
    <TipBody>
      {edges.length ? (
        <TipRows joined>
          {edges.map((edge, wayIndex) => (
            <Fragment key={edge.edge.id}>
              {wayIndex > 0 ? <TipJoin>or</TipJoin> : null}
              {getPokemonDetailEvolutionRequirements(edge).map(
                (requirement, index) => (
                  <Fragment key={requirement.text}>
                    {index > 0 ? <TipJoin>and</TipJoin> : null}
                    <TipRow
                      leading={<RequirementMark mark={requirement.mark} />}
                      name={<RequirementWords requirement={requirement} />}
                    />
                  </Fragment>
                ),
              )}
            </Fragment>
          ))}
        </TipRows>
      ) : (
        <TipText>Condition not recorded</TipText>
      )}
    </TipBody>
  </TipCard>
);

/*
 * What it takes to evolve, between two stages of the chart: the marks of the
 * way that leads (an item's sprite, "Lv. 16", a trade) over an arrow toward
 * the stage it becomes, and "+1" when there is another way. The words open
 * on hover, focus or a tap, in a tip like every other.
 */
export const PokemonDetailEvolutionCondition = ({
  arrowAngle,
  edges,
  fromName,
  toName,
  toTypeSlug,
}: {
  /*
   * Which way the arrow points, in degrees from pointing right: toward the
   * middle of the card it leads to (`getEvolutionArrowAngle`).
   */
  arrowAngle: number;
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
        .map((edge, index) => {
          const words = getPokemonDetailEvolutionConditionDescription(edge);

          return index ? words.charAt(0).toLowerCase() + words.slice(1) : words;
        })
        .join(" or ")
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
        className="text-ink-3"
        style={arrowAngle ? { rotate: `${arrowAngle}deg` } : undefined}
      />
    </span>
  );
};
