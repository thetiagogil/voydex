"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import type { OverviewPartnerOption } from "@/modules/mainline/features/plays/hub/views/overview/data/partner-choice-mapper";
import {
  choosePlayPartnerAction,
  undoPlayPartnerAction,
} from "@/modules/mainline/features/plays/shared/client/play-partner-action";
import { PartnerTile } from "@/modules/mainline/features/plays/shared/components/partner-tile";
import { PokemonTip } from "@/modules/reference/features/pokemon/components/pokemon-tip";

/*
 * The partners to choose from, in the next objective's card: three equal
 * `PartnerTile`s, stacked on a phone. One tap records the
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
              <PartnerTile
                aria-label={`${option.name} is my partner`}
                aria-disabled={isPending}
                imageUrl={option.imageUrl}
                name={option.name}
                primaryType={option.primaryType}
                secondaryType={option.secondaryType}
                onClick={() => record(option)}
              />
            }
          />
        );
      })}
    </div>
  );
};
