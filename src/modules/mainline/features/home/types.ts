import type { CollectionGame } from "@/modules/mainline/shared/data/collection-games-model";
import type {
  MainlinePlayTimelineEvent,
  PlayBrowseItem,
} from "@/modules/mainline/features/plays/shared/types";
import type { PlayMomentContextEntries } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import type { FavouritePokemon } from "@/modules/mainline/shared/data/favourite-pokemon-model";
import type { StatsCover } from "@/modules/mainline/shared/data/stats-model";
import type { TrainerPokemonEntry } from "@/modules/mainline/shared/data/trainer-pokemon-model";

/*
 * A game you've played, as its cover, with what its sheet shows (as the
 * Collection's Games have it). No entry when the game list lacks the game.
 */
export type HomeCover = StatsCover & { entry: CollectionGame | null };

/* One of the latest moments, with the Play it was recorded in. */
export type HomeMoment = {
  coverImageUrl: string | null;
  event: MainlinePlayTimelineEvent;
  gameName: string;
  gameSlug: string | null;
  playName: string;
};

/* Who you are as a trainer, as Home's profile shows it. */
export type HomeProfile = {
  /*
   * Every moment of the activity history's weeks across every Play, and of
   * the latest moments' days when those are older, in no set order: the
   * grid counts them by day, and each day's tip and sheet name them.
   */
  activityMoments: HomeMoment[];
  /*
   * What each Play knows about its moments here (badges, who a milestone was
   * about, the team's types), so they look as they do in its History.
   */
  contextByPlayId: Record<string, PlayMomentContextEntries>;
  /* One cover per game you've played, the latest first. */
  covers: HomeCover[];
  /*
   * The Pokémon that have joined your teams, for a favourite's sheet (its
   * family).
   */
  entries: TrainerPokemonEntry[];
  /* Newest heart first. */
  favourites: FavouritePokemon[];
  figures: {
    minutes: number;
    /* Species that have joined your teams, as the Collection counts them. */
    ownedCount: number;
    playCount: number;
    regionCount: number;
    visitedRegionCount: number;
  };
  /* The latest moments across every Play, newest first. */
  moments: HomeMoment[];
  /* Your trainer title, such as "Region Hopper". */
  title: string;
};

/* Home: your trainer profile, and the Play you're on. */
export type HomePageData = {
  displayName: string | null;
  /*
   * The Play you're on: the one `?play=` names, else the latest underway.
   * Null with no Play yet: the same Home, empty, with the way to start one.
   */
  journey: PlayBrowseItem | null;
  profile: HomeProfile;
};
