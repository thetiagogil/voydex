import { Link } from "@/shared/components/link";

import {
  getPokemonDetailDistinctEvolutionEdges,
  getPokemonDetailEvolutionConditionDescription,
} from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-display";
import { getPokemonDetailScopeHref } from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-routes";
import type { PokemonDetailEvolutionTreeNode } from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-tree";
import { PokemonCard } from "@/modules/reference/features/pokemon/components/pokemon-card";
import { PokemonPortrait } from "@/modules/reference/features/pokemon/components/pokemon-portrait";
import { PokemonTypeMark } from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { formatPokedexNumber } from "@/modules/reference/features/pokemon/utils/pokemon-formatters";
import { cn } from "@/shared/utils/cn";

export type PokemonDetailEvolutionLinkScope = {
  activeFormId: number | null;
  activeSpeciesId: number;
  activeVersionGroupSlug: string;
};

type PokemonDetailEvolutionNodeProps = {
  linkScope: PokemonDetailEvolutionLinkScope;
  node: PokemonDetailEvolutionTreeNode;
};

/* The stage's types, from the form it shows when it shows one. */
const getNodeTypes = ({
  displayForm,
  pokemon,
}: PokemonDetailEvolutionTreeNode) => {
  const typePair =
    (displayForm
      ? pokemon.forms.find((formSummary) => {
          return formSummary.form.id === displayForm.id;
        })?.typePair
      : null) ?? pokemon.typePair;

  return [typePair.primaryType, typePair.secondaryType].flatMap((type) =>
    type ? [{ name: type.name, slug: type.slug }] : [],
  );
};

/* What a stage shows and where it leads, however it is drawn. */
const getNodeDisplay = (
  node: PokemonDetailEvolutionTreeNode,
  linkScope: PokemonDetailEvolutionLinkScope,
) => {
  const { displayForm, pokemon } = node;

  return {
    href: getPokemonDetailScopeHref(pokemon.species.slug, {
      form: displayForm?.is_default ? undefined : displayForm?.slug,
      versionGroup: linkScope.activeVersionGroupSlug,
    }),
    imageUrl: getPokemonFormImageUrl(displayForm),
    isActive:
      pokemon.species.id === linkScope.activeSpeciesId &&
      (!linkScope.activeFormId ||
        !displayForm ||
        displayForm.id === linkScope.activeFormId),
    name: getPokemonDetailEvolutionNodeName(node),
    types: getNodeTypes(node),
  };
};

/* The stage's name: its form's when the line runs through one (Alolan Vulpix). */
export const getPokemonDetailEvolutionNodeName = ({
  displayForm,
  pokemon,
}: PokemonDetailEvolutionTreeNode) =>
  displayForm && !displayForm.is_default
    ? displayForm.name
    : pokemon.species.name;

/*
 * A stage of the line as the one Pokémon card the Codex lists use (number,
 * art on its type circle, name, type dots), the Pokémon you're reading
 * picked like a chosen card elsewhere. Every stage opens its own entry.
 */
export const PokemonDetailEvolutionNode = ({
  linkScope,
  node,
}: PokemonDetailEvolutionNodeProps) => {
  const { href, imageUrl, isActive, name, types } = getNodeDisplay(
    node,
    linkScope,
  );

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className="focus-ring block w-28 shrink-0 rounded-lg sm:w-32"
    >
      <PokemonCard
        picked={isActive}
        imageAlt=""
        imageUrl={imageUrl}
        name={name}
        number={formatPokedexNumber(node.pokemon.species.national_number)}
        size="fluid"
        types={types}
      />
    </Link>
  );
};

/* How far a stage steps in under the one it comes from. */
const depthClassNames = ["", "ml-4", "ml-8", "ml-12"];

/*
 * A stage of the line as a row, for a phone: its art small on its type's
 * tint, its name, what it takes to get it under the name, and its types at
 * the end. It steps in under the stage it evolves from, so a line reads
 * down the page and a branch (Eevee's eight) is a list, not a wall of
 * cards. The one you're reading is picked. Every row opens its entry.
 */
export const PokemonDetailEvolutionRow = ({
  depth,
  linkScope,
  node,
}: PokemonDetailEvolutionNodeProps & { depth: number }) => {
  const { href, imageUrl, isActive, name, types } = getNodeDisplay(
    node,
    linkScope,
  );
  const conditions = getPokemonDetailDistinctEvolutionEdges(
    node.incomingEdges,
  ).map(getPokemonDetailEvolutionConditionDescription);
  const typeSlugs = types.flatMap((type) =>
    isPokemonTypeSlug(type.slug) ? [type.slug] : [],
  );

  return (
    <li className={depthClassNames[Math.min(depth, 3)]}>
      <Link
        href={href}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "tile-link focus-ring flex min-w-0 items-center gap-3",
          isActive && "bg-select-soft! text-select-ink",
        )}
      >
        <PokemonPortrait
          alt=""
          imageUrl={imageUrl}
          name={name}
          type={typeSlugs[0] ?? null}
          className="size-10 shrink-0"
          imageClassName="p-0.5"
        />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="copy-strong truncate">{name}</span>
          {conditions.length ? (
            <span
              className={cn(
                "copy-note",
                isActive ? "text-select-ink" : "text-ink-2",
              )}
            >
              <span className="sr-only">Evolves: </span>
              {conditions.join(" or ")}
            </span>
          ) : null}
        </span>
        <span className="flex shrink-0 items-center gap-1">
          {typeSlugs.map((type) => (
            <PokemonTypeMark
              key={type}
              type={type}
              className="size-5"
              iconClassName="size-3"
            />
          ))}
          <span className="sr-only">
            {types.map((type) => type.name).join(" and ")}
          </span>
        </span>
      </Link>
    </li>
  );
};
