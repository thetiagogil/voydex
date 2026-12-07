import { Fragment } from "react";

import {
  getPokemonDetailEvolutionNodeName,
  PokemonDetailEvolutionNode,
  PokemonDetailEvolutionRow,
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
  getPokemonDetailEvolutionChain,
  getPokemonDetailEvolutionTree,
  type PokemonDetailEvolutionTreeNode,
} from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-tree";
import type {
  PokemonEvolutionEdgeSummary,
  PokemonEvolutionFamilySummary,
} from "@/modules/reference/types";
import { AppIcon, appIcons } from "@/shared/components/app-icon";

type PokemonDetailEvolutionSectionProps = PokemonDetailEvolutionLinkScope & {
  activeGenerationSortOrder: number;
  /* The open version group and its expansions. */
  activeVersionGroupIds: number[];
  family: PokemonEvolutionFamilySummary;
  /*
   * `row` on a phone, where the entry lists its sections as rows that open:
   * the line reads down the page as a list of stages.
   */
  layout?: DetailSectionLayout;
};

/* Past this many, a stage's branches sit in two even rows (Eevee's eight). */
const MAX_BRANCHES_IN_A_ROW = 5;

/* A branch with its condition over it takes up to this much, in rem. */
const BRANCH_WIDTH_REM = 10;

const MAX_VISIBLE_CONDITIONS = 2;

/* v3's "how": an arrow over what it takes, between two stages. */
const EvolutionCondition = ({
  edges,
  showArrow,
}: {
  edges: PokemonEvolutionEdgeSummary[];
  showArrow: boolean;
}) => {
  const distinctEdges = getPokemonDetailDistinctEvolutionEdges(edges);
  const visibleEdges = distinctEdges.slice(0, MAX_VISIBLE_CONDITIONS);
  const hiddenEdges = distinctEdges.slice(MAX_VISIBLE_CONDITIONS);

  return (
    <div className="copy-label text-ink-2 flex max-w-36 flex-col items-center gap-1 text-center">
      {showArrow ? (
        <AppIcon icon={appIcons.actions.continue} size="md" aria-hidden />
      ) : null}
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
    </div>
  );
};

/*
 * One stage and everything after it: single evolutions run on in a row, as
 * v3 draws them; where the line branches, the branches sit below, each with
 * what it takes over its first stage.
 */
const EvolutionBranch = ({
  linkScope,
  node,
}: {
  linkScope: PokemonDetailEvolutionLinkScope;
  node: PokemonDetailEvolutionTreeNode;
}) => {
  const { branches, chain } = getPokemonDetailEvolutionChain(node);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-4">
        {chain.map((chainNode, index) => (
          <Fragment key={chainNode.key}>
            {index > 0 ? (
              <EvolutionCondition edges={chainNode.incomingEdges} showArrow />
            ) : null}
            <PokemonDetailEvolutionNode
              linkScope={linkScope}
              node={chainNode}
            />
          </Fragment>
        ))}
      </div>
      {branches.length ? (
        <>
          <AppIcon
            icon={appIcons.actions.continue}
            size="md"
            aria-hidden
            className="text-ink-2 rotate-90"
          />
          <ul
            /*
             * Many branches that each end the line wrap into two even rows,
             * never seven and one.
             */
            style={
              branches.length > MAX_BRANCHES_IN_A_ROW &&
              branches.every((branch) => !branch.children.length)
                ? {
                    maxWidth: `${Math.ceil(branches.length / 2) * BRANCH_WIDTH_REM}rem`,
                  }
                : undefined
            }
            className="flex flex-wrap items-end justify-center gap-x-4 gap-y-4"
          >
            {branches.map((branch) => (
              <li key={branch.key} className="flex flex-col items-center gap-2">
                <EvolutionCondition
                  edges={branch.incomingEdges}
                  showArrow={false}
                />
                <EvolutionBranch linkScope={linkScope} node={branch} />
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
};

/* A stage and all after it, in the order a list reads them, each with its depth. */
const flattenEvolutionTree = (
  nodes: PokemonDetailEvolutionTreeNode[],
  depth = 0,
): { depth: number; node: PokemonDetailEvolutionTreeNode }[] =>
  nodes.flatMap((node) => [
    { depth, node },
    ...flattenEvolutionTree(node.children, depth + 1),
  ]);

/*
 * A closed row's answer: the line itself when it runs straight ("Pichu →
 * Pikachu → Raichu"), else the first stage and how many it can become.
 */
const getEvolutionSummary = (roots: PokemonDetailEvolutionTreeNode[]) => {
  const stages = flattenEvolutionTree(roots);
  const isLine =
    roots.length === 1 && stages.every(({ node }) => node.children.length <= 1);

  if (isLine) {
    return stages
      .map(({ node }) => getPokemonDetailEvolutionNodeName(node))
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
      {layout === "row" ? (
        <div className="flex flex-col gap-4">
          {roots.map((root) => (
            <ol key={root.key} className="flex flex-col gap-2">
              {flattenEvolutionTree([root]).map(({ depth, node }, index) => (
                <PokemonDetailEvolutionRow
                  /* A stage two branches reach keeps a key of its own. */
                  key={`${node.key}:${index}`}
                  depth={depth}
                  linkScope={linkScope}
                  node={node}
                />
              ))}
            </ol>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {roots.map((root) => (
            <EvolutionBranch key={root.key} linkScope={linkScope} node={root} />
          ))}
        </div>
      )}
    </DetailSectionCard>
  );
};
