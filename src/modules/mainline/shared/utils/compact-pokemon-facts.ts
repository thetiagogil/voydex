import type { PokemonFact } from "@/modules/mainline/shared/components/pokemon-fact-list";

/* What a compact card lists, in its order: what most games have, so it keeps one shape. */
const compactFactLabels = ["Nature", "Ability", "Held item"];

/*
 * A Pokémon's facts as a compact card places them. The ball is a picture
 * after the name (`null` when none is recorded), and what few games have,
 * such as a Tera Type, is only in the sheet.
 */
export const getCompactPokemonFacts = <TFact extends PokemonFact>(
  facts: readonly TFact[],
): { ball: TFact | null; rows: TFact[] } => ({
  ball: facts.find((fact) => fact.item?.kind === "ball" && !fact.empty) ?? null,
  rows: compactFactLabels.flatMap((label) =>
    facts.filter((fact) => fact.label === label),
  ),
});
