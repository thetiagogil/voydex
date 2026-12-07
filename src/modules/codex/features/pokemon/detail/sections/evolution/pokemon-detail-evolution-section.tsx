import {
  getPokemonDetailEvolutionNodeName,
  getPokemonDetailEvolutionNodeTypes,
  PokemonDetailEvolutionNode,
  type PokemonDetailEvolutionLinkScope,
} from "@/modules/codex/features/pokemon/detail/sections/evolution/pokemon-detail-evolution-node";
import {
  DetailSectionCard,
  type DetailSectionLayout,
} from "@/shared/components/detail-section-card";
import { PokemonDetailEvolutionCondition } from "@/modules/codex/features/pokemon/detail/sections/evolution/pokemon-detail-evolution-condition";
import { getPokemonDetailEvolutionPaths } from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-paths";
import { getPokemonDetailScopedEvolutionEdges } from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-scope";
import {
  getPokemonDetailEvolutionTree,
  type PokemonDetailEvolutionTreeNode,
} from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-tree";
import type { PokemonEvolutionFamilySummary } from "@/modules/reference/types";
import { cn } from "@/shared/utils/cn";

type PokemonDetailEvolutionSectionProps = PokemonDetailEvolutionLinkScope & {
  activeGenerationSortOrder: number;
  /* The open version group and its expansions. */
  activeVersionGroupIds: number[];
  family: PokemonEvolutionFamilySummary;
  /*
   * `row` on a phone, where the entry lists its sections as rows that open:
   * a chart of three stages reads down the page there.
   */
  layout?: DetailSectionLayout;
};

/*
 * How the chart reads. `across`: each stage to the right of the one it comes
 * from, its branches stacked in one column beside it. `down`: each stage
 * under the one it comes from, its branches side by side, three at most.
 * `fan`: past three branches (Eevee's eight), the stage over all of its
 * branches in one row on a wide screen, each with its own arrow down to
 * it, and across on anything narrower. Branches never wrap to a second
 * row, where an arrow would seem to join one branch to another.
 */
type EvolutionDirection = "across" | "down" | "fan";

/* Branches past this many fan out. */
const MAX_BRANCHES = 3;

/* Columns for a stage's branches read down a phone: three at most. */
const downColumns = ["", "grid-cols-1", "grid-cols-2", "grid-cols-3"];

const stageClassNames: Record<EvolutionDirection, string> = {
  across: "flex items-center",
  down: "flex flex-col items-center",
  fan: "flex items-center xl:flex-col",
};

/*
 * Across, a stage's branches share two columns, the marks and the cards, so
 * every card lines up however wide the marks over its arrow are.
 */
const branchListClassNames: Record<EvolutionDirection, string> = {
  across: "grid grid-cols-[auto_auto] gap-y-3",
  down: "grid w-full justify-items-center gap-x-2 gap-y-2",
  /*
   * One row from 1280px, where Eevee's eight and Milcery's nine fit: a
   * column each, as wide as the row allows.
   */
  fan: "grid grid-cols-[auto_auto] gap-y-3 xl:w-full xl:auto-cols-fr xl:grid-flow-col xl:grid-cols-none xl:gap-x-2",
};

const branchClassNames: Record<EvolutionDirection, string> = {
  across: "col-span-2 grid grid-cols-subgrid items-center gap-x-2 pl-2",
  /* Each branch takes two rows of its grid, so the cards of a row line up. */
  down: "row-span-2 grid grid-rows-subgrid justify-items-center gap-y-2 pt-2",
  fan: "col-span-2 grid grid-cols-subgrid items-center gap-x-2 pl-2 xl:col-span-1 xl:flex xl:flex-col xl:gap-y-2 xl:pt-2 xl:pl-0",
};

/*
 * A stage and everything after it, as a chart: the stage's card, then each
 * stage it can become, every one with what it takes on the arrow to it.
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

  return (
    <div className={stageClassNames[direction]}>
      <PokemonDetailEvolutionNode linkScope={linkScope} node={node} />
      {children.length ? (
        <ul
          className={cn(
            branchListClassNames[direction],
            direction === "down" &&
              downColumns[Math.min(children.length, MAX_BRANCHES)],
          )}
        >
          {children.map((child) => (
            <li
              key={child.key}
              className={cn("min-w-0", branchClassNames[direction])}
            >
              <PokemonDetailEvolutionCondition
                direction={direction}
                edges={child.incomingEdges}
                fromName={getPokemonDetailEvolutionNodeName(node)}
                toName={getPokemonDetailEvolutionNodeName(child)}
                toTypeSlug={
                  getPokemonDetailEvolutionNodeTypes(child)[0]?.slug ?? null
                }
              />
              <div className={direction === "down" ? "self-start" : undefined}>
                <EvolutionStage
                  /* What follows a fan reads across, as it always fits. */
                  direction={direction === "fan" ? "across" : direction}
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

/* How many stages the longest line has: Charmander's three. */
const getStageCount = (nodes: PokemonDetailEvolutionTreeNode[]): number =>
  nodes.length
    ? 1 + Math.max(...nodes.map((node) => getStageCount(node.children)))
    : 0;

/*
 * Past three branches, a fan. Otherwise across on a computer, and on a
 * phone across for two stages (a stage and its branches fit side by side)
 * and down for three.
 */
const getEvolutionDirection = (
  roots: PokemonDetailEvolutionTreeNode[],
  layout: DetailSectionLayout | undefined,
): EvolutionDirection => {
  if (
    flattenEvolutionTree(roots).some(
      (node) => node.children.length > MAX_BRANCHES,
    )
  ) {
    return "fan";
  }

  return layout === "row" && getStageCount(roots) > 2 ? "down" : "across";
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
  const direction = getEvolutionDirection(roots, layout);

  return (
    <DetailSectionCard
      id="evolution"
      title="Evolution"
      layout={layout}
      summary={getEvolutionSummary(roots)}
    >
      {/*
       * No scroll box: the widest chart fits its card, and a box that
       * scrolls would clip the cards' focus rings and their lift.
       */}
      <div className="flex flex-col items-center gap-6">
        {roots.map((root) => (
          <EvolutionStage
            key={root.key}
            direction={direction}
            linkScope={linkScope}
            node={root}
          />
        ))}
      </div>
    </DetailSectionCard>
  );
};
