import { readSimulatorFacts } from "@/modules/mainline/features/simulator/client/simulator-facts-reader";
import { readCurrentSetup } from "@/modules/mainline/features/simulator/client/simulator-saves";
import { readSimulatorSources } from "@/modules/mainline/features/simulator/client/simulator-sources-reader";
import {
  emptySides,
  putTeam,
} from "@/modules/mainline/features/simulator/data/simulator-setup";
import type {
  SimulatorFacts,
  SimulatorPageData,
  SimulatorSides,
} from "@/modules/mainline/features/simulator/types";
import {
  plannerFiles,
  type PlannerGameFile,
  type PlannerGamesFile,
} from "@/modules/mainline/public-simulator-sources";
import { getSignedInTrainerId } from "@/modules/mainline/shared/client/signed-in-trainer";
import type { MainlinePageRead } from "@/modules/mainline/shared/client/use-local-page-data";
import { getGameBattleStyle } from "@/modules/reference/features/games/domain/game-mechanics";
import { ensureVersionGroupData } from "@/platform/local-db/game-downloads";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import { fetchPrebuiltData } from "@/platform/prebuilt-data/use-prebuilt-data";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

const readGameFile = async <Data>(path: string | null) => {
  const data = await fetchPrebuiltData<Data>(path);

  if (!data) throw new Error("Unable to find a game for the Simulator.");

  return data;
};

/* The game of the Play you opened last, by its slug. */
const readLastPlayedGame = async (
  supabase: ServerSupabaseClient,
  userId: string,
) => {
  const result = await supabase
    .schema("views")
    .from("mainline_play_summary")
    .select("game_slug, last_opened_at, updated_at")
    .eq("user_id", userId)
    .is("archived_at", null);

  if (result.error) {
    throw new Error("Unable to load your Plays.");
  }

  return (
    (result.data ?? []).toSorted((left, right) =>
      (right.last_opened_at ?? right.updated_at ?? "").localeCompare(
        left.last_opened_at ?? left.updated_at ?? "",
      ),
    )[0]?.game_slug ?? null
  );
};

/* A Pokémon whose form this game's data no longer has is left out. */
const withKnownForms = (
  sides: SimulatorSides,
  facts: SimulatorFacts,
): SimulatorSides => {
  const keep = (side: SimulatorSides["yours"]) => ({
    ...side,
    pokemon: side.pokemon.filter((pokemon) =>
      facts.formById.has(pokemon.formId),
    ),
  });

  return { theirs: keep(sides.theirs), yours: keep(sides.yours) };
};

/*
 * The Simulator on one version: the one asked for, else the setup you left,
 * else your last Play's game, else the newest. It opens on the setup you
 * left there, or with your last Play's team already on your side. The
 * game's opponents and moves are its own data, downloaded first when the
 * game isn't on the device yet.
 */
export const getSimulatorPageData = async (
  versionGameSlug: string | null,
): Promise<SimulatorPageData> => {
  const supabase = await getLocalQueryClient();
  const trainerId = await getSignedInTrainerId(supabase);
  const { versionGroups } = await readGameFile<PlannerGamesFile>(
    plannerFiles.games(),
  );
  const current = readCurrentSetup(trainerId);
  const findGame = (slug: string | null | undefined) => {
    const group = versionGroups.find((candidate) =>
      candidate.games.some((game) => game.slug === slug),
    );

    return slug && group ? { group, slug } : null;
  };
  const newest = versionGroups[0];
  const picked =
    findGame(versionGameSlug) ??
    findGame(current?.versionGameSlug) ??
    findGame(await readLastPlayedGame(supabase, trainerId)) ??
    findGame(newest?.games[0]?.slug);

  if (!picked) {
    throw new Error("Unable to find a game for the Simulator.");
  }

  const { context } = await readGameFile<PlannerGameFile>(
    plannerFiles.game(picked.group.slug),
  );
  const { versionGroup } = context;
  const game = versionGroup.games.find((one) => one.slug === picked.slug);

  if (!game) {
    throw new Error("Unable to find a game for the Simulator.");
  }

  await ensureVersionGroupData(versionGroup.id);

  const sources = await readSimulatorSources(supabase, {
    gameId: game.id,
    generationId: versionGroup.generationOrder,
    isRealTime: getGameBattleStyle(versionGroup.id) === "legends-za",
    userId: trainerId,
    versionGroupIds: [
      versionGroup.id,
      ...versionGroup.expansions.map((expansion) => expansion.versionGroupId),
    ],
  });
  const lastPlay = sources.plays[0];
  const sides =
    current?.versionGameSlug === picked.slug
      ? current.sides
      : lastPlay
        ? putTeam(emptySides(), "yours", lastPlay)
        : emptySides();
  const facts = await readSimulatorFacts(
    supabase,
    {
      generationId: versionGroup.generationOrder,
      versionGroupId: versionGroup.id,
    },
    [...sides.yours.pokemon, ...sides.theirs.pokemon],
  );

  return {
    context,
    facts,
    sides: withKnownForms(sides, facts),
    sources,
    trainerId,
    versionGameSlug: picked.slug,
    versionGroups,
  };
};

/* The Simulator's read. It opens on what you left, so it is never kept. */
export const simulatorPageRead = (
  versionGameSlug: string | null,
): MainlinePageRead<SimulatorPageData> => ({
  keep: () => false,
  key: `simulator:${versionGameSlug ?? ""}`,
  read: () => getSimulatorPageData(versionGameSlug),
});
