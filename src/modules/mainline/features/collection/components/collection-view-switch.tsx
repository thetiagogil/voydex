import { tourTarget } from "@/config/tour";
import { appRoutes } from "@/config/routes";
import type { CollectionView } from "@/modules/mainline/features/collection/types";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";

type CollectionViewSwitchProps = {
  /* Hearted Pokémon. */
  favouriteCount: number;
  /* Played games. */
  gameCount: number;
  /* Species in the Collection. */
  pokemonCount: number;
  value: CollectionView;
};

/*
 * The Collection's Pokémon | Favourites | Games switch, under the page's
 * head on phones and tablets, where the You page leads here and no bar
 * holds the views. On a phone the three share the row (`phoneFit`) and name
 * the page, so the head's own title and line step aside. From `lg` up the top bar's Collection menu does this, so
 * the switch stays off the page. Each view is its own address
 * (`?view=games`), as Library's tabs.
 */
export const CollectionViewSwitch = ({
  favouriteCount,
  gameCount,
  pokemonCount,
  value,
}: CollectionViewSwitchProps) => (
  <SegmentedControl
    ariaLabel="Collection views"
    {...tourTarget("collection-views")}
    className="mt-5 max-md:mt-0 md:hidden"
    phoneFit
    variant="tabs"
    value={value}
    options={[
      {
        count: pokemonCount,
        href: appRoutes.mainlineCollection,
        label: "Pokémon",
        value: "pokemon",
      },
      {
        count: favouriteCount,
        href: appRoutes.mainlineCollectionFavourites,
        label: "Favourites",
        value: "favourites",
      },
      {
        count: gameCount,
        href: appRoutes.mainlineCollectionGames,
        label: "Games",
        value: "games",
      },
    ]}
  />
);
