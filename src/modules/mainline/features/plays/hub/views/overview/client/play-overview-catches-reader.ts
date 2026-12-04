import type {
  OverviewCatchForm,
  OverviewCatchRow,
} from "@/modules/mainline/features/plays/hub/views/overview/data/latest-catches-mapper";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

/*
 * More than the card shows, since a species comes back once per Pokédex it
 * sits in and the card keeps each once.
 */
const LATEST_CATCH_ROWS = 60;

/* The Play's newest caught Pokédex entries, for Overview's Pokédex card. */
export const readMainlinePlayLatestCatchRows = async (
  supabase: ServerSupabaseClient,
  playId: string,
): Promise<OverviewCatchRow[]> => {
  const result = await supabase
    .schema("views")
    .from("mainline_play_pokedex_detail")
    .select("caught_at, display_form_id, species_id, species_name")
    .eq("play_id", playId)
    .eq("is_caught", true)
    .not("caught_at", "is", null)
    .order("caught_at", { ascending: false })
    .limit(LATEST_CATCH_ROWS);

  if (result.error) {
    throw new Error("Unable to load the Play's latest catches.");
  }

  return result.data ?? [];
};

/* Every form of the caught species, so each is drawn as the right one. */
export const readMainlinePlayCatchForms = async (
  supabase: ServerSupabaseClient,
  speciesIds: number[],
): Promise<OverviewCatchForm[]> => {
  if (!speciesIds.length) {
    return [];
  }

  const result = await supabase
    .schema("reference")
    .from("pokemon_forms")
    .select("form_order, id, is_default, name, slug, species_id")
    .in("species_id", speciesIds);

  if (result.error) {
    throw new Error("Unable to load the Play's latest catches.");
  }

  return result.data ?? [];
};

/* The kinds of Pokédex a Play counts only when it asks for them (National). */
const OPTIONAL_POKEDEX_KINDS = new Set(["national", "special"]);

/*
 * How many Pokédexes the card's count covers, so it can say "All Pokédexes"
 * when that is more than one: those of the Play's game and of its
 * expansions that count toward completion, the wider ones (National) only
 * where the Play counts them. The same rule as the count itself
 * (`mainline_play_completion_summary`).
 */
export const readMainlinePlayCountedPokedexCount = async (
  supabase: ServerSupabaseClient,
  {
    includesOptionalPokedexes,
    versionGroupIds,
  }: { includesOptionalPokedexes: boolean; versionGroupIds: number[] },
): Promise<number> => {
  if (!versionGroupIds.length) {
    return 0;
  }

  const result = await supabase
    .schema("reference")
    .from("pokedex")
    .select("id, pokedex_kind")
    .in("version_group_id", versionGroupIds)
    .eq("is_completion_relevant", true);

  if (result.error) {
    throw new Error("Unable to load the Play's Pokédexes.");
  }

  return (result.data ?? []).filter(
    (pokedex) =>
      includesOptionalPokedexes ||
      !OPTIONAL_POKEDEX_KINDS.has(pokedex.pokedex_kind),
  ).length;
};
