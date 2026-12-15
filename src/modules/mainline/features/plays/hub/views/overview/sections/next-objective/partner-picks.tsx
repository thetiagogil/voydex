"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import type { OverviewPartnerOption } from "@/modules/mainline/features/plays/hub/views/overview/data/partner-choice-mapper";
import {
  choosePlayPartnerAction,
  undoPlayPartnerAction,
} from "@/modules/mainline/features/plays/shared/client/play-partner-action";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonTip } from "@/modules/reference/features/pokemon/components/pokemon-tip";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";

/*
 * The partners to choose from, in the next objective's card: three equal
 * tiles, each its round picture, its name and its types as icons (a tile
 * is too narrow on a phone for two written types). One tap records the
 * partner, who joins an empty team, and the toast offers Undo. A tile opens
 * the Pokémon's tip, which names its types.
 */
export const PartnerPicks = ({
  options,
  playId,
}: {
  options: OverviewPartnerOption[];
  playId: string;
}) => {
  const [isPending, startTransition] = useTransition();

  const undo = (addedPlayPokemonId: string | null) => {
    void undoPlayPartnerAction({ addedPlayPokemonId, playId }).then(
      (result) => {
        if (result.status === "error") {
          toast.error(result.message);
          return;
        }

        toast.success(result.message);
      },
    );
  };

  const record = (option: OverviewPartnerOption) => {
    if (isPending) {
      return;
    }

    startTransition(async () => {
      const result = await choosePlayPartnerAction({
        decisionOptionId: option.decisionOptionId,
        playId,
      });

      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      toast.success(`${result.partnerName} is your partner`, {
        action: {
          label: "Undo",
          onClick: () => undo(result.addedPlayPokemonId),
        },
      });
    });
  };

  return (
    <div
      role="group"
      aria-label="First partners"
      aria-busy={isPending}
      className="mt-4 grid grid-cols-3 gap-2"
    >
      {options.map((option) => {
        const typeSlugs = [
          option.primaryType?.slug,
          option.secondaryType?.slug,
        ];

        return (
          <PokemonTip
            key={option.decisionOptionId}
            pokemon={{
              imageUrl: option.imageUrl,
              name: option.name,
              typeSlugs,
            }}
            trigger={
              <button
                type="button"
                aria-label={`${option.name} is my partner`}
                aria-disabled={isPending}
                onClick={() => record(option)}
                /* Stacked on a phone, where three share its width. */
                className="tile-link focus-ring flex min-w-0 flex-col items-center gap-1.5 text-center aria-disabled:cursor-wait max-sm:px-1.5 sm:flex-row sm:gap-3 sm:text-left"
              >
                <PokemonAvatar
                  decorative
                  noTip="covered"
                  className="w-12 shrink-0"
                  imageUrl={option.imageUrl}
                  name={option.name}
                  typeSlugs={typeSlugs}
                />
                <b className="text-ink max-sm:copy-label sm:copy-strong max-w-full min-w-0 truncate">
                  {option.name}
                </b>
                <PokemonTypeList
                  badgeDisplay="icon"
                  badgeSize="sm"
                  className="shrink-0 sm:ml-auto"
                  primaryType={option.primaryType}
                  secondaryType={option.secondaryType}
                />
              </button>
            }
          />
        );
      })}
    </div>
  );
};
