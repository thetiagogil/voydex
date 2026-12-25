"use client";

import { useRouter } from "next/navigation";

import { tourTarget } from "@/config/tour";
import { appRoutes } from "@/config/routes";
import { PokemonDetailSpeciesSelector } from "@/modules/mainline/features/codex/pokemon/detail/components/species-selector/pokemon-detail-species-selector";
import { CodexGenerationPills } from "@/modules/mainline/features/codex/shared/components/codex-generation-pills";
import { PageTrail } from "@/shared/components/page/page-trail";
import type { SegmentedControlOption } from "@/shared/components/choices/segmented-control";
import { SelectControl } from "@/shared/components/fields/select-control";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { FactRow } from "@/shared/components/surfaces/fact-row";

type PokemonDetailTrailProps = {
  activePokemon: {
    name: string;
    slug: string;
  };
  activeVersionGroupSlug: string;
  /* The games of the generation the entry covers, as in "Sword and Shield". */
  gameNames: string[];
  /* Each generation's games by its slug, for a phone's menu. */
  generationGameNames: Record<string, string>;
  generationOptions: SegmentedControlOption<string>[];
  generationSlug: string;
};

/*
 * The top of a Pokémon's entry: the path back to Pokémon, ending in the
 * Pokémon's name (it opens the picker), and the generation pills on the
 * right, level with the path. The entry reads by generation; under the
 * pills, in quiet text with a hairline between each, the games of it the
 * Pokémon (or this form) is in, so a form found in one game only (Hisuian
 * Arcanine in Legends: Arceus) says so. A phone has no room for nine pills
 * in a line, and a row that scrolls sideways hides most of them: there the
 * generation is the path's last step, a menu read as the Pokémon's name is,
 * each generation with the games it is found in under its name.
 */
export const PokemonDetailTrail = ({
  activePokemon,
  activeVersionGroupSlug,
  gameNames,
  generationGameNames,
  generationOptions,
  generationSlug,
}: PokemonDetailTrailProps) => {
  const isPhone = useIsMobile();
  const router = useRouter();
  const speciesPicker = (
    <PokemonDetailSpeciesSelector
      activePokemon={activePokemon}
      activeVersionGroupSlug={activeVersionGroupSlug}
    />
  );
  const trail = [{ href: appRoutes.codexPokemon, label: "Pokémon" }];

  if (isPhone) {
    const generationLabel = `Generation ${
      generationOptions.find((option) => option.value === generationSlug)
        ?.label ?? ""
    }`;

    /*
     * The generation is the path's last step, read as the Pokémon's name
     * beside it: a link with a chevron, never a field that outweighs it.
     */
    return (
      <div {...tourTarget("codex-entry-game")}>
        <PageTrail
          trail={trail}
          trailEnd={[
            speciesPicker,
            <SelectControl
              key="generation"
              ariaLabel={`Choose another generation. Now showing ${generationLabel}`}
              placeholder={generationLabel}
              triggerContent={
                <span className="truncate">{generationLabel}</span>
              }
              value={generationSlug}
              variant="trail"
              options={generationOptions.map((option) => ({
                /*
                 * The open generation names the games this form is in, as the
                 * line under a computer's pills does (Hisuian Arcanine:
                 * Legends: Arceus only).
                 */
                description: option.disabled
                  ? "Not in these games"
                  : option.value === generationSlug && gameNames.length
                    ? gameNames.join(", ")
                    : generationGameNames[option.value],
                disabled: option.disabled,
                label: `Generation ${option.label}`,
                value: option.value,
              }))}
              onValueChange={(slug) => {
                const picked = generationOptions.find(
                  (option) => option.value === slug,
                );

                if (picked?.href && slug !== generationSlug) {
                  router.push(picked.href, { scroll: false });
                }
              }}
            />,
          ]}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
      <div className="min-w-0">
        <PageTrail trail={trail} trailEnd={speciesPicker} />
      </div>
      <div
        className="flex w-full min-w-0 flex-col gap-2 pt-1 md:ml-auto md:w-auto md:items-end"
        {...tourTarget("codex-entry-game")}
      >
        <CodexGenerationPills
          options={generationOptions}
          selectedTone="strong"
          value={generationSlug}
        />
        {gameNames.length ? (
          <p className="copy-meta text-ink-3 flex items-start leading-5 md:justify-end">
            {/* The games speak for themselves; "In" stays for screen readers. */}
            <span className="sr-only">In </span>
            <FactRow
              divide="line"
              className="md:justify-end"
              facts={gameNames}
            />
          </p>
        ) : null}
      </div>
    </div>
  );
};
