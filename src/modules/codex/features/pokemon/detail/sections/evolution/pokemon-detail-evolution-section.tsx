import {
  getPokemonDetailEvolutionNodeName,
  PokemonDetailEvolutionNode,
  type PokemonDetailEvolutionLinkScope,
} from "@/modules/codex/features/pokemon/detail/sections/evolution/pokemon-detail-evolution-node";
import {
  DetailSectionCard,
  type DetailSectionLayout,
} from "@/shared/components/detail-section-card";
import {
  getPokemonDetailDistinctEvolutionEdges,
  getPokemonDetailEvolutionConditionDescription,
} from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-display";
import { getPokemonDetailEvolutionPaths } from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-paths";
import { getPokemonDetailScopedEvolutionEdges } from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-scope";
import {
  getPokemonDetailEvolutionTree,
  type PokemonDetailEvolutionTreeNode,
} from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-tree";
import type {
  PokemonEvolutionEdgeSummary,
  PokemonEvolutionFamilySummary,
} from "@/modules/reference/types";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { cn } from "@/shared/utils/cn";

type PokemonDetailEvolutionSectionProps = PokemonDetailEvolutionLinkScope & {
  activeGenerationSortOrder: number;
  /* The open version group and its expansions. */
  activeVersionGroupIds: number[];
  family: PokemonEvolutionFamilySummary;
  /*
   * `row` on a phone, where the entry lists its sections as rows that open:
   * the chart reads down the page there.
   */
  layout?: DetailSectionLayout;
};

const MAX_VISIBLE_CONDITIONS = 2;

/*
 * Which way the chart reads: `across` on a computer, each stage to the right
 * of the one it comes from and its branches stacked beside it; `down` on a
 * phone, each stage under the one it comes from and its branches side by
 * side, three across at most.
 */
type EvolutionDirection = "across" | "down";

/* What it takes, with an arrow toward the stage it leads to. */
const EvolutionCondition = ({
  direction,
  edges,
}: {
  direction: EvolutionDirection;
  edges: PokemonEvolutionEdgeSummary[];
}) => {
  const distinctEdges = getPokemonDetailDistinctEvolutionEdges(edges);
  const visibleEdges = distinctEdges.slice(0, MAX_VISIBLE_CONDITIONS);
  const hiddenEdges = distinctEdges.slice(MAX_VISIBLE_CONDITIONS);
  const arrow = (
    <AppIcon
      icon={appIcons.actions.continue}
      size="md"
      aria-hidden
      className={cn("text-ink-3 shrink-0", direction === "down" && "rotate-90")}
    />
  );

  return (
    <div
      className={cn(
        "copy-label text-ink-2 flex shrink-0 flex-col items-center gap-1 text-center",
        direction === "across" ? "w-28 px-2" : "max-w-28 self-end py-1",
        "wrap-break-word hyphens-auto",
      )}
    >
      <span className="sr-only">Evolves: </span>
      {visibleEdges.map((edge) => (
        <span key={edge.edge.id}>
          {getPokemonDetailEvolutionConditionDescription(edge)}
        </span>
      ))}
      {hiddenEdges.length ? (
        <details className="group flex flex-col items-center">
          <summary className="text-link focus-ring cursor-pointer list-none rounded-xs hover:underline [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">
              +{hiddenEdges.length} more
            </span>
            <span className="hidden group-open:inline">Show less</span>
          </summary>
          <span className="mt-1 flex flex-col gap-1">
            {hiddenEdges.map((edge) => (
              <span key={edge.edge.id}>
                {getPokemonDetailEvolutionConditionDescription(edge)}
              </span>
            ))}
          </span>
        </details>
      ) : null}
      {arrow}
    </div>
  );
};

/* Columns for a stage's branches read down a phone: three at most. */
const downColumns = ["", "grid-cols-1", "grid-cols-2", "grid-cols-3"];

/*
 * A stage and everything after it, as a chart: the stage's card, then each
 * stage it can become, every one with what it takes on the arrow to it.
 * Across, a stage sits level with the middle of its branches (Eevee beside
 * its eight, two to a row); down, its branches sit side by side under it.
 */
const EvolutionStage = ({
  direction,
  linkScope,
  node,
}: {
  direction: EvolutionDirection;
  linkScope: PokemonDetailEvolutionLinkScope;
  node: PokemonDetailEvolutionTreeNode;
}) => {
  const { children } = node;
  const across = direction === "across";

  return (
    <div
      className={cn("flex", across ? "items-center" : "flex-col items-center")}
    >
      <PokemonDetailEvolutionNode linkScope={linkScope} node={node} />
      {children.length ? (
        <ul
          className={cn(
            across
              ? cn(
                  "grid gap-x-2 gap-y-3",
                  children.length > 3 ? "grid-cols-2" : "grid-cols-1",
                )
              : cn(
                  "grid w-full justify-items-center gap-x-2 gap-y-3",
                  downColumns[Math.min(children.length, 3)],
                ),
          )}
        >
          {children.map((child) => (
            <li
              key={child.key}
              className={cn(
                "min-w-0",
                across
                  ? "flex items-center"
                  : /*
                     * Each branch takes two rows of its grid, so the cards of
                     * a row line up however long what it takes reads.
                     */
                    "row-span-2 grid grid-rows-subgrid justify-items-center",
              )}
            >
              <EvolutionCondition
                direction={direction}
                edges={child.incomingEdges}
              />
              <div className={across ? undefined : "self-start"}>
                <EvolutionStage
                  direction={direction}
                  linkScope={linkScope}
                  node={child}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};

/* A stage and all after it, in the order a line reads them. */
const flattenEvolutionTree = (
  nodes: PokemonDetailEvolutionTreeNode[],
): PokemonDetailEvolutionTreeNode[] =>
  nodes.flatMap((node) => [node, ...flattenEvolutionTree(node.children)]);

/*
 * A closed row's answer: the line itself when it runs straight ("Pichu →
 * Pikachu → Raichu"), else the first stage and how many it can become.
 */
const getEvolutionSummary = (roots: PokemonDetailEvolutionTreeNode[]) => {
  const stages = flattenEvolutionTree(roots);
  const isLine =
    roots.length === 1 && stages.every((node) => node.children.length <= 1);

  if (isLine) {
    return stages
      .map((node) => getPokemonDetailEvolutionNodeName(node))
      .join(" → ");
  }

  const [root] = roots;

  return roots.length === 1 && root
    ? `${getPokemonDetailEvolutionNodeName(root)} and ${stages.length - 1} evolutions`
    : `${stages.length} Pokémon in the family`;
};

export const PokemonDetailEvolutionSection = ({
  activeFormId,
  activeGenerationSortOrder,
  activeSpeciesId,
  activeVersionGroupIds,
  activeVersionGroupSlug,
  family,
  layout,
}: PokemonDetailEvolutionSectionProps) => {
  const scopedEdges = getPokemonDetailScopedEvolutionEdges({
    activeFormId,
    activeSpeciesId,
    activeVersionGroupIds,
    family,
    generationSortOrder: activeGenerationSortOrder,
  });
  const evolutionPaths = getPokemonDetailEvolutionPaths({
    activeSpeciesId,
    edges: scopedEdges,
    family,
  });
  const evolutionSpeciesCount = new Set(
    evolutionPaths.flatMap((path) =>
      path.steps.map((step) => step.pokemon.species.id),
    ),
  ).size;

  if (evolutionSpeciesCount <= 1) {
    return null;
  }

  const linkScope = {
    activeFormId,
    activeSpeciesId,
    activeVersionGroupSlug,
  } satisfies PokemonDetailEvolutionLinkScope;

  const roots = getPokemonDetailEvolutionTree(evolutionPaths);

  return (
    <DetailSectionCard
      id="evolution"
      title="Evolution"
      layout={layout}
      summary={getEvolutionSummary(roots)}
    >
      {/*
       * No scroll box: the widest chart (Eevee's) fits a 768px card, and a
       * box that scrolls would clip the cards' focus rings and their lift.
       */}
      <div className="flex flex-col items-center gap-6">
        {roots.map((root) => (
          <EvolutionStage
            key={root.key}
            direction={layout === "row" ? "down" : "across"}
            linkScope={linkScope}
            node={root}
          />
        ))}
      </div>
    </DetailSectionCard>
  );
};
