import { Fragment } from "react";

import {
  getPokemonDetailEvolutionNodeName,
  getPokemonDetailEvolutionNodeTypes,
  PokemonDetailEvolutionNode,
  type PokemonDetailEvolutionLinkScope,
} from "@/modules/mainline/features/codex/pokemon/detail/sections/evolution/pokemon-detail-evolution-node";
import {
  DetailSectionCard,
  type DetailSectionLayout,
} from "@/shared/components/surfaces/detail-section-card";
import { PokemonDetailEvolutionCondition } from "@/modules/mainline/features/codex/pokemon/detail/sections/evolution/pokemon-detail-evolution-condition";
import { getPokemonDetailEvolutionPaths } from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-evolution-paths";
import { getPokemonDetailScopedEvolutionEdges } from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-evolution-scope";
import {
  getPokemonDetailEvolutionTree,
  type PokemonDetailEvolutionTreeNode,
} from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-evolution-tree";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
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
 * it (`EvolutionFan`). Branches never wrap to a second row, where an
 * arrow would seem to join one branch to another.
 */
type EvolutionDirection = "across" | "down" | "fan";

/* Branches past this many fan out. */
const MAX_BRANCHES = 3;

/* Columns for a stage's branches read down a phone: three at most. */
const downColumns = ["", "grid-cols-1", "grid-cols-2", "grid-cols-3"];

const stageClassNames: Record<EvolutionDirection, string> = {
  across: "flex items-center",
  down: "flex flex-col items-center",
  fan: "flex flex-col items-center",
};

/*
 * Across, a stage's branches share two columns, the marks and the cards, so
 * every card lines up however wide the marks over its arrow are.
 */
const branchListClassNames: Record<EvolutionDirection, string> = {
  across: "grid grid-cols-[auto_auto] gap-y-3",
  down: "grid w-full justify-items-center gap-x-2 gap-y-2",
  /* One row, a column each, as wide as the row allows. */
  fan: "grid w-full auto-cols-fr grid-flow-col gap-x-2",
};

const branchClassNames: Record<EvolutionDirection, string> = {
  across: "col-span-2 grid grid-cols-subgrid items-center gap-x-2 pl-2",
  /* Each branch takes two rows of its grid, so the cards of a row line up. */
  down: "row-span-2 grid grid-rows-subgrid justify-items-center gap-y-2 pt-2",
  fan: "flex flex-col items-center gap-y-2 pt-2",
};

/*
 * Each arrow points from the middle of its stage's card to the middle of
 * the card it leads to, in degrees from pointing right, as measured on the
 * chart: across, the middle branch of three straight on and the others 45°
 * up or down (25° for two); down a phone, 14° to either side for two (33°
 * for the outer of three).
 */
const arrowAngles: Record<"across" | "down", number[][]> = {
  across: [[0], [-25, 25], [-45, 0, 45]],
  down: [[90], [104, 76], [123, 90, 57]],
};

/*
 * A fan's arrows lean the same small way, out from the stage: those left of
 * the middle down to the left, those right of it down to the right, the
 * middle one of an odd count straight down. Each leaning as far as its own
 * card would ask flattened the outer ones.
 */
const FAN_LEAN = 20;

const getEvolutionArrowAngle = (
  direction: EvolutionDirection,
  index: number,
  count: number,
) => {
  if (direction === "fan") {
    const fromMiddle = index - (count - 1) / 2;

    return 90 - Math.sign(fromMiddle) * FAN_LEAN;
  }

  const angles = arrowAngles[direction];

  return angles[count - 1]?.[index] ?? angles[0]![0]!;
};

/*
 * A stage and everything after it, as a chart: the stage's card, then each
 * stage it can become, every one with what it takes on the arrow to it.
 */
const EvolutionStage = ({
  direction,
  linkScope,
  node,
  repeated = false,
}: {
  direction: EvolutionDirection;
  linkScope: PokemonDetailEvolutionLinkScope;
  node: PokemonDetailEvolutionTreeNode;
  /* The stage's card is drawn again for another group (`EvolutionGroups`). */
  repeated?: boolean;
}) => {
  const { children } = node;

  return (
    <div className={stageClassNames[direction]}>
      <PokemonDetailEvolutionNode
        linkScope={linkScope}
        node={node}
        repeated={repeated}
      />
      {children.length ? (
        <ul
          className={cn(
            branchListClassNames[direction],
            direction === "down" &&
              downColumns[Math.min(children.length, MAX_BRANCHES)],
          )}
        >
          {children.map((child, index) => (
            <li
              key={child.key}
              className={cn("min-w-0", branchClassNames[direction])}
            >
              <PokemonDetailEvolutionCondition
                arrowAngle={getEvolutionArrowAngle(
                  direction,
                  index,
                  children.length,
                )}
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

/*
 * A stage's branches in groups by the generation each arrived in (Eevee's
 * Vaporeon, Jolteon and Flareon, then Espeon and Umbreon), in their order,
 * three at most to a group (Milcery's nine Alcremie are three groups).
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
 * Past three branches. From 1280px, where they all fit, the stage over all
 * of them in one row, each with its own arrow down to it. Narrower, a group
 * for each generation they arrived in, each led by the stage again and read
 * across as Tyrogue's three are (Eevee → Vaporeon, Jolteon, Flareon, then
 * Eevee → Espeon, Umbreon), a thin line between groups.
 */
const EvolutionFan = ({
  linkScope,
  node,
}: {
  linkScope: PokemonDetailEvolutionLinkScope;
  node: PokemonDetailEvolutionTreeNode;
}) => (
  <>
    <div className="hidden w-full xl:block">
      <EvolutionStage direction="fan" linkScope={linkScope} node={node} />
    </div>
    {/*
     * One column as wide as the widest group, so every group's stage card
     * stands in the same place.
     */}
    <ul className="divide-line grid justify-center divide-y xl:hidden">
      {groupBranchesByGeneration(node.children).map((group, index) => (
        <li key={group[0]!.key} className="flex py-4 first:pt-0 last:pb-0">
          <EvolutionStage
            direction="across"
            linkScope={linkScope}
            node={{ ...node, children: group }}
            repeated={index > 0}
          />
        </li>
      ))}
    </ul>
  </>
);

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
 * A closed row's answer: the family as small bare pictures, as the row below
 * shows its type marks. A line that runs straight has an arrow between its
 * stages, a family that branches one after its first stage. The names are
 * for a screen reader, and on the cards once the row is open.
 */
const EvolutionSummary = ({
  roots,
}: {
  roots: PokemonDetailEvolutionTreeNode[];
}) => {
  const stages = flattenEvolutionTree(roots);
  const isOneFamily = roots.length === 1;
  const isLine =
    isOneFamily && stages.every((node) => node.children.length <= 1);

  return (
    <span className="flex flex-wrap items-center gap-1">
      {stages.map((node, index) => (
        <Fragment key={node.key}>
          {index && (isLine || (isOneFamily && index === 1)) ? (
            <span aria-hidden>→</span>
          ) : null}
          <span className="sr-only">
            {index ? ", " : null}
            {getPokemonDetailEvolutionNodeName(node)}
          </span>
          <PokemonAvatar
            className="size-6 shrink-0"
            decorative
            ground="none"
            imageUrl={getPokemonFormImageUrl(node.displayForm, "sm")}
            name={getPokemonDetailEvolutionNodeName(node)}
            noTip="covered"
            typeSlugs={getPokemonDetailEvolutionNodeTypes(node).map(
              ({ slug }) => slug,
            )}
          />
        </Fragment>
      ))}
    </span>
  );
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
      summary={<EvolutionSummary roots={roots} />}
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
