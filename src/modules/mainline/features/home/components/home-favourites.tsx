"use client";

import { useState } from "react";

import { appRoutes } from "@/config/routes";
import { FavouritePokemonCard } from "@/modules/mainline/shared/components/favourite-pokemon-card";
import { TrainerSpeciesSheet } from "@/modules/mainline/shared/components/trainer-species-sheet";
import type { FavouritePokemon } from "@/modules/mainline/shared/data/favourite-pokemon-model";
import {
  getTrainerFamilyEntries,
  type TrainerPokemonEntry,
} from "@/modules/mainline/shared/data/trainer-pokemon-model";
import { cn } from "@/shared/utils/cn";

/*
 * The profile's row of favourites: one of yours opens its sheet in place,
 * as in the Collection and Statistics, with a way on to the Collection.
 */
export const HomeFavourites = ({
  entries,
  favourites,
}: {
  entries: TrainerPokemonEntry[];
  favourites: FavouritePokemon[];
}) => {
  const [open, setOpen] = useState<{
    /* The hearted form's Codex entry; a relative opens on its species. */
    codexHref?: string;
    entry: TrainerPokemonEntry;
    formId: number | null;
  } | null>(null);
  const openEntry = open?.entry ?? null;

  return (
    <>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {favourites.map((favourite, index) => (
          <li
            key={favourite.formId}
            /* One row: three on a phone, four from 640px. */
            className={cn("min-w-0", index >= 3 && "max-sm:hidden")}
          >
            <FavouritePokemonCard
              favourite={favourite}
              selected={open?.formId === favourite.formId}
              size="sm"
              onOpen={(entry) =>
                setOpen({
                  codexHref: favourite.codexHref,
                  entry,
                  formId: favourite.formId,
                })
              }
            />
          </li>
        ))}
      </ul>

      <TrainerSpeciesSheet
        codexHref={open?.codexHref}
        collectionHref={
          openEntry
            ? appRoutes.mainlineCollectionSpecies(openEntry.speciesSlug)
            : undefined
        }
        entry={openEntry}
        family={openEntry ? getTrainerFamilyEntries(entries, openEntry) : []}
        onOpenSpecies={(entry) => setOpen({ entry, formId: null })}
        onOpenChange={(isOpen) => {
          if (!isOpen) setOpen(null);
        }}
      />
    </>
  );
};
