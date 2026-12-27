import { buildCollectionGames } from "@/modules/mainline/shared/data/collection-games-model";
import { getHomeMomentsStart } from "@/modules/mainline/features/home/data/home-activity-model";
import type {
  HomeMoment,
  HomePageData,
  HomeProfile,
} from "@/modules/mainline/features/home/types";
import { readMainlinePlayMomentContext } from "@/modules/mainline/features/plays/shared/client/play-moment-context-reader";
import {
  readMainlineMomentsSince,
  readMainlineTimelineAcrossPlays,
} from "@/modules/mainline/features/plays/shared/client/play-timeline-reader";
import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";
import { readFavouritePokemonRows } from "@/modules/mainline/shared/client/favourite-pokemon-reader";
import { readTrainerPokemonRows } from "@/modules/mainline/shared/client/trainer-pokemon-reader";
import { buildFavouritePokemon } from "@/modules/mainline/shared/data/favourite-pokemon-model";
import { buildStatsModel } from "@/modules/mainline/shared/data/stats-model";
import { buildTrainerPokemonEntries } from "@/modules/mainline/shared/data/trainer-pokemon-model";
import { getSignedInTrainerId } from "@/modules/mainline/shared/client/signed-in-trainer";
import { readMainlinePlayLibrary } from "@/modules/mainline/features/plays/shared/client/play-library-reader";
import { getContinuePlay } from "@/modules/mainline/features/plays/shared/utils/continue-play";
import { readTrainerNames } from "@/modules/mainline/features/plays/shared/client/trainer-profile-reader";
import type { PlayBrowseItem } from "@/modules/mainline/features/plays/shared/types";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import { type ServerSupabaseClient } from "@/platform/supabase/server-client";
import type { MainlinePageRead } from "@/modules/mainline/shared/client/use-local-page-data";
import { fetchGameCatalogue } from "@/modules/reference/features/games/client/game-catalogue";

/* How many of the latest moments Home lists. */
const HOME_MOMENT_COUNT = 5;
/* Home's profile shows one row of covers and one of favourites. */
const HOME_COVER_COUNT = 5;
const HOME_FAVOURITE_COUNT = 4;

/*
 * What each Play with a moment here knows about it (its badges, who its
 * milestones were about, its team's types), read side by side, so a moment
 * on Home is drawn and worded as its Play's History has it.
 */
const readHomeMomentContexts = async (
  supabase: ServerSupabaseClient,
  plays: PlayBrowseItem[],
  events: MainlinePlayTimelineEvent[],
): Promise<HomeProfile["contextByPlayId"]> => {
  const contexts = await Promise.all(
    plays.flatMap((play) => {
      const playEvents = events.filter(
        (event) => event.play_id === play.play_id,
      );

      return play.play_id && playEvents.length
        ? [
            readMainlinePlayMomentContext(supabase, {
              events: playEvents,
              generationId: play.generation_id,
              playId: play.play_id,
            }).then((context) => [play.play_id, context] as const),
          ]
        : [];
    }),
  );

  return Object.fromEntries(contexts);
};

/*
 * The latest moments and the activity history's, across every Play, with
 * what their Plays know. The latest can be older than the history's weeks:
 * the second read then reaches back to their days, whole, as a press on one
 * opens its day.
 */
const readHomeMoments = async (
  supabase: ServerSupabaseClient,
  plays: PlayBrowseItem[],
) => {
  const playIds = plays.flatMap((play) => (play.play_id ? [play.play_id] : []));
  const latest = await readMainlineTimelineAcrossPlays(
    supabase,
    playIds,
    HOME_MOMENT_COUNT,
  );
  const activity = await readMainlineMomentsSince(
    supabase,
    playIds,
    getHomeMomentsStart(latest),
  );

  return {
    activity,
    contextByPlayId: await readHomeMomentContexts(supabase, plays, [
      ...latest,
      ...activity,
    ]),
    latest,
  };
};

/*
 * Home's trainer profile: what Statistics and the Collection read, cut
 * short, and the latest moments across every Play.
 */
const readHomeProfile = async (
  supabase: ServerSupabaseClient,
  userId: string,
  plays: PlayBrowseItem[],
): Promise<HomeProfile> => {
  const playById = new Map(plays.map((play) => [play.play_id, play]));
  /* A moment with the Play it was recorded in. */
  const toHomeMoment = (event: MainlinePlayTimelineEvent): HomeMoment => {
    const play = playById.get(event.play_id);

    return {
      coverImageUrl: play?.coverImageUrl ?? null,
      event,
      gameName: play?.game_name ?? "Unknown game",
      gameSlug: play?.game_slug ?? null,
      playName: play?.play_name ?? "Untitled Play",
    };
  };
  const [trainerRows, favouriteRows, moments, catalogue] = await Promise.all([
    readTrainerPokemonRows(supabase, userId),
    readFavouritePokemonRows(supabase, userId),
    readHomeMoments(supabase, plays),
    fetchGameCatalogue(),
  ]);
  const entries = buildTrainerPokemonEntries(trainerRows);
  const stats = buildStatsModel(trainerRows, entries);
  /* A cover opens its game's sheet, as the Collection's Games do. */
  const gameBySlug = new Map(
    buildCollectionGames(catalogue.games, trainerRows.plays).games.map(
      (entry) => [entry.game.slug, entry],
    ),
  );
  return {
    activityMoments: moments.activity.map(toHomeMoment),
    contextByPlayId: moments.contextByPlayId,
    covers: stats.playCovers.slice(0, HOME_COVER_COUNT).map((cover) => ({
      ...cover,
      entry: (cover.gameSlug && gameBySlug.get(cover.gameSlug)) || null,
    })),
    entries,
    favourites: buildFavouritePokemon(
      favouriteRows,
      trainerRows.types,
      entries,
    ).slice(0, HOME_FAVOURITE_COUNT),
    figures: {
      minutes: stats.minutes,
      ownedCount: stats.speciesCount,
      playCount: stats.playCount,
      regionCount: stats.regions.length,
      visitedRegionCount: stats.regions.filter(
        (region) => region.playLabels.length,
      ).length,
    },
    moments: moments.latest.map(toHomeMoment),
    title: stats.title.title,
  };
};

/*
 * Mainline Home: your trainer profile and the Play you're on, the one
 * `?play=` asks for (an older or finished one too), else the one opened
 * (or changed) last among those underway. With no Plays the profile is the
 * same, empty, and there is no Play to go back into.
 */
export const getHomePageData = async (
  requestedPlayId: string | null,
): Promise<HomePageData> => {
  const supabase = await getLocalQueryClient();
  const userId = await getSignedInTrainerId(supabase);
  const [names, browseItems] = await Promise.all([
    readTrainerNames(supabase, userId),
    readMainlinePlayLibrary(supabase, userId),
  ]);
  return {
    displayName: names.displayName,
    journey: getContinuePlay(browseItems, requestedPlayId),
    profile: await readHomeProfile(supabase, userId, browseItems),
  };
};

/* Home's read (`?play=` picks the current Play). */
export const homePageRead = (
  requestedPlayId: string | null,
): MainlinePageRead<{ data: HomePageData }> => ({
  key: `home:${requestedPlayId ?? ""}`,
  read: async () => ({ data: await getHomePageData(requestedPlayId) }),
});
