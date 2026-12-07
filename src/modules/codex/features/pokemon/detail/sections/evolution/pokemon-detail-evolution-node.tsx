import { Link } from "@/shared/components/link";

import { getPokemonDetailScopeHref } from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-routes";
import type { PokemonDetailEvolutionTreeNode } from "@/modules/codex/features/pokemon/detail/utils/pokemon-detail-evolution-tree";
import { PokemonCard } from "@/modules/reference/features/pokemon/components/pokemon-card";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import { formatPokedexNumber } from "@/modules/reference/features/pokemon/utils/pokemon-formatters";
import { cn } from "@/shared/utils/cn";

export type PokemonDetailEvolutionLinkScope = {
  activeFormId: number | null;
  activeSpeciesId: number;
  activeVersionGroupSlug: string;
};

type PokemonDetailEvolutionNodeProps = {
  /*
   * As wide as its place, where a row of them gives way together on a small
   * phone (a fan's group of three). Otherwise its own width.
   */
  fill?: boolean;
  linkScope: PokemonDetailEvolutionLinkScope;
  node: PokemonDetailEvolutionTreeNode;
};

/* The stage's types, from the form it shows when it shows one. */
export const getPokemonDetailEvolutionNodeTypes = ({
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
    types: getPokemonDetailEvolutionNodeTypes(node),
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
 * A stage of the chart as the one small Pokémon card the Codex lists use
 * (number, art on its type circle, name, type dots), the Pokémon you're
 * reading picked like a chosen card elsewhere. Every stage opens its entry.
 */
export const PokemonDetailEvolutionNode = ({
  fill = false,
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
      className={cn(
        "focus-ring block rounded-lg",
        fill ? "w-full" : "w-24 shrink-0 max-[359px]:w-22 sm:w-28",
      )}
    >
      <PokemonCard
        picked={isActive}
        imageAlt=""
        imageUrl={imageUrl}
        name={name}
        number={formatPokedexNumber(node.pokemon.species.national_number)}
        size="sm"
        types={types}
      />
    </Link>
  );
};
