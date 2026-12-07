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
 * `fan`: past three branches (Eevee's eight), the stage over its branches
 * in groups (`EvolutionFan`).
 */
type EvolutionDirection = "across" | "down" | "fan";
type StageDirection = Exclude<EvolutionDirection, "fan">;

/* Branches past this many fan out. */
const MAX_BRANCHES = 3;

/* Columns for a stage's branches read down a phone: three at most. */
const downColumns = ["", "grid-cols-1", "grid-cols-2", "grid-cols-3"];

const stageClassNames: Record<StageDirection, string> = {
  across: "flex items-center",
  down: "flex flex-col items-center",
};

/*
 * Across, a stage's branches share two columns, the marks and the cards, so
 * every card lines up however wide the marks over its arrow are.
 */
const branchListClassNames: Record<StageDirection, string> = {
  across: "grid grid-cols-[auto_auto] gap-y-3",
  down: "grid w-full justify-items-center gap-x-2 gap-y-2",
};

const branchClassNames: Record<StageDirection, string> = {
  across: "col-span-2 grid grid-cols-subgrid items-center gap-x-2 pl-2",
  /* Each branch takes two rows of its grid, so the cards of a row line up. */
  down: "row-span-2 grid grid-rows-subgrid justify-items-center gap-y-2 pt-2",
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
  direction: StageDirection;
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

/*
 * A stage's branches in groups by the generation each arrived in (Eevee's
 * Vaporeon, Jolteon and Flareon, then Espeon and Umbreon), in their order,
 * three at most to a group, so a group always fits a phone (Milcery's nine
 * Alcremie are three groups of three).
 */
const groupBranchesByGeneration = (
  children: PokemonDetailEvolutionTreeNode[],
) => {
  const groups: PokemonDetailEvolutionTreeNode[][] = [];
  let lastGeneration: number | null = null;

  for (const child of children) {
    const generation =
      child.displayForm?.introduced_generation_id ??
      child.pokemon.species.introduced_generation_id;
    const current = groups.at(-1);

    if (
      current &&
      generation === lastGeneration &&
      current.length < MAX_BRANCHES
    ) {
      current.push(child);
    } else {
      groups.push([child]);
    }

    lastGeneration = generation;
  }

  return groups;
};

/*
 * Past three branches: the stage over all of them, in groups by the
 * generation each arrived in, each branch with its own arrow down from
 * the stage. Under 1280px each group is a tile of its own, so one group's
 * arrows never seem to come from the group above: a row each on a phone,
 * side by side as they fit from 768px. From 1280px, where all eight fit,
 * one row, a wider gap between groups.
 */
const EvolutionFan = ({
  linkScope,
  node,
}: {
  linkScope: PokemonDetailEvolutionLinkScope;
  node: PokemonDetailEvolutionTreeNode;
}) => {
  const groups = groupBranchesByGeneration(node.children);
  const branch = (child: PokemonDetailEvolutionTreeNode) => (
    /*
     * A card's width, and narrower when three don't fit (a 320px phone):
     * the three give way together, never onto each other.
     */
    <li
      key={child.key}
      className="flex w-24 min-w-0 flex-col items-center gap-2 sm:w-28"
    >
      <PokemonDetailEvolutionCondition
        direction="down"
        edges={child.incomingEdges}
        fromName={getPokemonDetailEvolutionNodeName(node)}
        toName={getPokemonDetailEvolutionNodeName(child)}
        toTypeSlug={getPokemonDetailEvolutionNodeTypes(child)[0]?.slug ?? null}
      />
      {child.children.length ? (
        /* What follows a branch reads across. */
        <EvolutionStage direction="across" linkScope={linkScope} node={child} />
      ) : (
        <PokemonDetailEvolutionNode fill linkScope={linkScope} node={child} />
      )}
    </li>
  );

  return (
    <div className="flex w-full flex-col items-center gap-3 xl:gap-2">
      <PokemonDetailEvolutionNode linkScope={linkScope} node={node} />
      <div className="flex w-full flex-col gap-3 md:flex-row md:flex-wrap md:justify-center xl:gap-6">
        {groups.map((group) => (
          <ul
            key={group[0]!.key}
            className="max-xl:tile flex min-w-0 justify-center gap-2 max-xl:py-3 max-sm:px-2"
          >
            {group.map(branch)}
          </ul>
        ))}
      </div>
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
        {roots.map((root) =>
          direction === "fan" ? (
            <EvolutionFan key={root.key} linkScope={linkScope} node={root} />
          ) : (
            <EvolutionStage
              key={root.key}
              direction={direction}
              linkScope={linkScope}
              node={root}
            />
          ),
        )}
      </div>
    </DetailSectionCard>
  );
};
