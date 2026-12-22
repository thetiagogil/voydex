import { Link } from "@/shared/components/actions/link";

import { appRoutes } from "@/config/routes";
import { CollectionViewSwitch } from "@/modules/mainline/features/collection/components/collection-view-switch";
import { CollectionBrowser } from "@/modules/mainline/features/collection/sections/collection-browser";
import { CollectionFavourites } from "@/modules/mainline/features/collection/sections/collection-favourites";
import { CollectionGamesShelf } from "@/modules/mainline/features/collection/sections/collection-games-shelf";
import type {
  CollectionPageData,
  CollectionView,
} from "@/modules/mainline/features/collection/types";
import { NewPlayTrigger } from "@/modules/mainline/features/plays/shared/components/new-play-trigger";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { PageBand } from "@/shared/components/page/page-band";
import { PageHeader } from "@/shared/components/page/page-header";
import { buttonVariants } from "@/shared/components/ui/button";

type MainlineCollectionPageProps = {
  data: CollectionPageData;
  initialSpeciesSlug?: string | null;
  view: CollectionView;
};

const emptyArt = {
  name: "Eevee",
  url: getPokemonFormImageUrl({ name: "Eevee", slug: "eevee" }),
};

const formatCount = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

const getGamesDescription = ({ games }: CollectionPageData) => {
  if (!games.playedGameCount) {
    return "Every game you play takes its place here";
  }

  return `You've played ${games.playedGameCount} of ${formatCount(games.totalGameCount, "game", "games")}, across ${formatCount(games.playCount, "Play", "Plays")}`;
};

const getFavouritesDescription = ({ favourites }: CollectionPageData) => {
  if (!favourites.length) {
    return "Every Pokémon you heart in the Codex";
  }

  const ownedCount = favourites.filter((favourite) => favourite.owned).length;

  return `${formatCount(favourites.length, "favourite", "favourites")}, ${ownedCount} on your teams so far`;
};

const getDescription = (data: CollectionPageData) => {
  if (!data.entries.length) {
    return "Every Pokémon that joins your teams";
  }

  return `${formatCount(data.entries.length, "Pokémon has", "Pokémon have")} joined your teams, across ${formatCount(data.pokemonPlayCount, "Play", "Plays")} and ${formatCount(data.gameCount, "game", "games")}`;
};

/*
 * Collection (v3 `collection`), in three views. Pokémon: every species that
 * has joined one of your teams, with the Plays it was part of. Each one is
 * yours, so it wears its collector card; the toolbar and filters stay quiet.
 * Favourites: every Pokémon you hearted in the Codex, used or not yet.
 * Games: only the ones you've played, most Plays first, each with its Plays.
 * The title names the view, since on desktop only the bar's menu switches.
 */
export const MainlineCollectionPage = ({
  data,
  initialSpeciesSlug,
  view,
}: MainlineCollectionPageProps) => {
  const viewSwitch = (
    <CollectionViewSwitch
      favouriteCount={data.favourites.length}
      gameCount={data.games.playedGameCount}
      pokemonCount={data.entries.length}
      value={view}
    />
  );

  if (view === "favourites") {
    const favouritesHead = (
      <PageHeader
        title="Your favourites"
        description={getFavouritesDescription(data)}
        namedByTab
        quietOnPhones
      />
    );

    return (
      <div className="flex flex-col gap-4 md:gap-6">
        {data.favourites.length ? (
          <CollectionFavourites
            entries={data.entries}
            favourites={data.favourites}
            generations={data.generations}
            head={favouritesHead}
            types={data.types}
            viewSwitch={viewSwitch}
          />
        ) : (
          <>
            <PageBand>
              {favouritesHead}
              {viewSwitch}
            </PageBand>
            <EmptyState
              headingLevel="h2"
              art={emptyArt}
              title="No favourites yet"
              description="Tap the heart on any Pokémon in the Codex and it waits for you here."
              action={
                <Link
                  href={appRoutes.codexPokemon}
                  className={buttonVariants()}
                >
                  Browse the Codex
                </Link>
              }
            />
          </>
        )}
      </div>
    );
  }

  if (view === "games") {
    const gamesHead = (
      <PageHeader
        title="Your games"
        description={getGamesDescription(data)}
        namedByTab
        quietOnPhones
      />
    );

    return (
      <div className="flex flex-col gap-4 md:gap-6">
        {data.games.games.length ? (
          <CollectionGamesShelf
            games={data.games}
            generations={data.generations}
            head={gamesHead}
            viewSwitch={viewSwitch}
          />
        ) : (
          <>
            <PageBand>
              {gamesHead}
              {viewSwitch}
            </PageBand>
            <EmptyState
              headingLevel="h2"
              art={emptyArt}
              title="Nothing here yet"
              description="Every game you play gets a place here, with your Plays of it."
              action={
                <NewPlayTrigger className={buttonVariants()}>
                  <AppIcon icon={appIcons.actions.create} inline="start" />
                  Start a Play
                </NewPlayTrigger>
              }
            />
          </>
        )}
      </div>
    );
  }

  const head = (
    <PageHeader
      title="Your Pokémon"
      description={getDescription(data)}
      namedByTab
      quietOnPhones
    />
  );

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {data.entries.length ? (
        <CollectionBrowser
          head={head}
          entries={data.entries}
          generations={data.generations}
          initialSpeciesSlug={initialSpeciesSlug}
          types={data.types}
          viewSwitch={viewSwitch}
        />
      ) : (
        <>
          <PageBand>
            {head}
            {viewSwitch}
          </PageBand>
          <EmptyState
            headingLevel="h2"
            art={emptyArt}
            title="Nothing here yet"
            description="Every Pokémon that joins one of your teams gets a place here, with the Plays it was part of."
            action={
              data.latestPlayId ? (
                <Link
                  href={appRoutes.mainlinePlayTeamAdd(data.latestPlayId)}
                  className={buttonVariants()}
                >
                  <AppIcon icon={appIcons.actions.create} inline="start" />
                  Add to your team
                </Link>
              ) : (
                <NewPlayTrigger className={buttonVariants()}>
                  <AppIcon icon={appIcons.actions.create} inline="start" />
                  Start a Play
                </NewPlayTrigger>
              )
            }
          />
        </>
      )}
    </div>
  );
};
