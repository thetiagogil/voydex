import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonTypeBadge } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import type { PokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import type { Type } from "@/modules/reference/types";
import { CornerBubble } from "@/shared/components/labels/corner-bubble";
import {
  TipBody,
  TipCard,
  TipHead,
  TipRow,
  TipRows,
} from "@/shared/components/tips/tip-parts";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { cn } from "@/shared/utils/cn";

import {
  countWord,
  type StoryHitDetail,
  type StoryOpponentPokemon,
} from "../../data/story-battle-reading";

export const formatMultiplier = (multiplier: number) => `${multiplier}×`;

/* A type as its round icon, its name for a screen reader. */
const TypeDot = ({ slug }: { slug: PokemonTypeSlug }) => (
  <PokemonTypeBadge
    type={slug}
    label={slug[0].toUpperCase() + slug.slice(1)}
    display="icon"
    size="sm"
  />
);

/*
 * What makes a hit land: its move (or its type, where the moves aren't
 * known) and which type beats which, "Feint Attack [Dark] beats [Psychic]".
 */
export const HitEdge = ({ hit }: { hit: StoryHitDetail }) => {
  const via = hit.byType ? `${hit.via[0]} type` : hit.via[0];

  return (
    <span className="flex flex-wrap items-center gap-1">
      {via}
      {hit.edge ? (
        <>
          <TypeDot slug={hit.edge.attack} />
          beats
          <TypeDot slug={hit.edge.defend} />
        </>
      ) : null}
    </span>
  );
};

/* One of theirs in a tip's row: its round picture. */
export const OpponentFace = ({
  className = "size-8",
  pokemon,
}: {
  className?: string;
  pokemon: StoryOpponentPokemon;
}) => (
  <PokemonAvatar
    decorative
    name={pokemon.name}
    noTip="covered"
    className={cn("shrink-0", className)}
    imageUrl={pokemon.imageUrl}
    typeSlugs={pokemon.types.map((type) => type.slug)}
  />
);

/*
 * A cell's tip: a head saying how many of theirs, then a row for each: its
 * picture, name, the move and the types behind it, how hard on a chip.
 * Green for yours landing, red for theirs.
 */
const HitTip = ({
  head,
  hits,
  tone,
}: {
  head: string;
  hits: StoryHitDetail[];
  tone: "danger" | "ok";
}) => (
  <TipCard tone={tone} width="md">
    <TipHead name={head} />
    <TipBody>
      <TipRows>
        {hits.map((hit) => (
          <TipRow
            key={hit.pokemon.key}
            chip={formatMultiplier(hit.multiplier)}
            detail={<HitEdge hit={hit} />}
            leading={<OpponentFace pokemon={hit.pokemon} />}
            name={hit.pokemon.name}
            tone={tone}
          />
        ))}
      </TipRows>
    </TipBody>
  </TipCard>
);

/*
 * The hardest two of theirs in a cell: the hardest in front with how hard on
 * a mark under it, the next tucked behind it. More would crowd the column,
 * and the tip lists them all.
 */
const HitStack = ({
  hits,
  tone,
}: {
  hits: StoryHitDetail[];
  tone: "danger" | "ok";
}) => {
  const [front, behind] = hits;

  return (
    <span className="relative inline-flex">
      <span className="relative z-10 inline-flex">
        <OpponentFace
          pokemon={front.pokemon}
          className={cn("size-10", behind && "bubble")}
        />
        <CornerBubble corner="bottom">
          <span
            aria-hidden
            className={cn(
              "bubble copy-mark rounded-full px-1.5 leading-5 text-white tabular-nums",
              tone === "ok" ? "bg-ok-deep" : "bg-danger-deep",
            )}
          >
            {formatMultiplier(front.multiplier)}
          </span>
        </CornerBubble>
      </span>
      {behind ? (
        <OpponentFace
          pokemon={behind.pokemon}
          className="bubble -ml-6.5 size-10"
        />
      ) : null}
    </span>
  );
};

/*
 * A Best hit or Weak to cell: the stack, opening the tip that lists every
 * one of theirs it counts, hardest first. A screen reader hears the head and
 * each one in words.
 */
export const HitCell = ({
  head,
  hits,
  tone,
}: {
  head: string;
  hits: StoryHitDetail[];
  tone: "danger" | "ok";
}) => (
  <Tooltip>
    <TooltipTrigger
      render={
        <span
          tabIndex={0}
          className="focus-ring relative inline-flex cursor-help rounded-full"
        />
      }
    >
      <HitStack hits={hits} tone={tone} />
      <span className="sr-only">
        {`${head}: ${hits
          .map(
            (hit) =>
              `${hit.pokemon.name} ${formatMultiplier(hit.multiplier)} by ${hit.byType ? `${hit.via[0]} type` : hit.via[0]}`,
          )
          .join(", ")}`}
      </span>
    </TooltipTrigger>
    <TooltipContent variant="card">
      <HitTip head={head} hits={hits} tone={tone} />
    </TooltipContent>
  </Tooltip>
);

/* "Strong against two of theirs", or "Strong against Rayquaza" where you face one. */
export const getLandsHead = (count: number, onlyName: string | null) =>
  onlyName
    ? `Strong against ${onlyName}`
    : `Strong against ${countWord(count)} of theirs`;

/* "Weak to two of theirs", or "Weak to Rayquaza" where you face one. */
export const getTakesHead = (count: number, onlyName: string | null) =>
  onlyName ? `Weak to ${onlyName}` : `Weak to ${countWord(count)} of theirs`;

/* Where Voydex doesn't have their team: the types of their specialty that hit it. */
export const SpecialtyWeakness = ({ types }: { types: Type[] }) => (
  <PokemonTypeList
    types={types}
    badgeDisplay="icon"
    badgeSize="sm"
    className="flex flex-wrap gap-1"
  />
);
