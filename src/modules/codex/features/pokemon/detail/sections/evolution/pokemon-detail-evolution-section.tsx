import {
  getPokemonDetailEvolutionNodeName,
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
 * `pairs`: past three branches (Eevee's eight) every evolution is its own
 * line, the first stage repeated, as an arrow between two branches would
 * read as one evolving into the other.
 */
type EvolutionLayout = "across" | "down" | "pairs";

/* Branches past this many are drawn as pairs. */
const MAX_BRANCHES = 3;

/* Columns for a stage's branches read down a phone: three at most. */
const downColumns = ["", "grid-cols-1", "grid-cols-2", "grid-cols-3"];

/*
 * A stage and everything after it, as a chart: the stage's card, then each
 * stage it can become, every one with what it takes on the arrow to it.
 * Across, a stage sits level with the middle of its branches; down, its
 * branches sit side by side under it.
 */
const EvolutionStage = ({
  direction,
  linkScope,
  node,
}: {
  direction: "across" | "down";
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
              ? "grid gap-y-3"
              : cn(
                  "grid w-full justify-items-center gap-x-2 gap-y-2",
                  downColumns[Math.min(children.length, MAX_BRANCHES)],
                ),
          )}
        >
          {children.map((child) => (
            <li
              key={child.key}
              className={cn(
                "min-w-0",
                across
                  ? "flex items-center gap-2 pl-2"
                  : /*
                     * Each branch takes two rows of its grid, so the cards of
                     * a row line up.
                     */
                    "row-span-2 grid grid-rows-subgrid justify-items-center gap-y-2 pt-2",
              )}
            >
              <PokemonDetailEvolutionCondition
                direction={direction}
                edges={child.incomingEdges}
                fromName={getPokemonDetailEvolutionNodeName(node)}
                toName={getPokemonDetailEvolutionNodeName(child)}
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

/*
 * Every evolution on its own line, its first stage repeated: Eevee →
 * Vaporeon, Eevee → Jolteon. The repeated cards are pictures only, so the
 * keyboard and a screen reader meet each stage's link once.
 */
const EvolutionPairs = ({
  linkScope,
  roots,
}: {
  linkScope: PokemonDetailEvolutionLinkScope;
  roots: PokemonDetailEvolutionTreeNode[];
}) => {
  const seen = new Set<string>();
  const pairs = flattenEvolutionTree(roots).flatMap((node) =>
    node.children.map((child) => ({ child, node })),
  );

  return (
    <ul className="grid w-full grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] justify-items-center gap-x-4 gap-y-3">
      {pairs.map(({ child, node }) => {
        const isRepeat = seen.has(node.key);

        /* A stage met before, as a branch or a first stage, is drawn again. */
        seen.add(node.key);
        seen.add(child.key);

        return (
          <li
            key={`${node.key}>${child.key}`}
            className="flex items-center gap-2"
          >
            <PokemonDetailEvolutionNode
              linkScope={linkScope}
              node={node}
              repeated={isRepeat}
            />
            <PokemonDetailEvolutionCondition
              direction="across"
              edges={child.incomingEdges}
              fromName={getPokemonDetailEvolutionNodeName(node)}
              toName={getPokemonDetailEvolutionNodeName(child)}
            />
            <PokemonDetailEvolutionNode linkScope={linkScope} node={child} />
          </li>
        );
      })}
    </ul>
  );
};

/* How many stages the longest line has: Charmander's three. */
const getStageCount = (nodes: PokemonDetailEvolutionTreeNode[]): number =>
  nodes.length
    ? 1 + Math.max(...nodes.map((node) => getStageCount(node.children)))
    : 0;

/*
 * Past three branches, pairs. Otherwise across on a computer, and on a
 * phone across for two stages (a stage and its branches fit side by side)
 * and down for three.
 */
const getEvolutionLayout = (
  roots: PokemonDetailEvolutionTreeNode[],
  layout: DetailSectionLayout | undefined,
): EvolutionLayout => {
  if (
    flattenEvolutionTree(roots).some(
      (node) => node.children.length > MAX_BRANCHES,
    )
  ) {
    return "pairs";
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
  const evolutionLayout = getEvolutionLayout(roots, layout);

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
      {evolutionLayout === "pairs" ? (
        <EvolutionPairs linkScope={linkScope} roots={roots} />
      ) : (
        <div className="flex flex-col items-center gap-6">
          {roots.map((root) => (
            <EvolutionStage
              key={root.key}
              direction={evolutionLayout}
              linkScope={linkScope}
              node={root}
            />
          ))}
        </div>
      )}
    </DetailSectionCard>
  );
};
