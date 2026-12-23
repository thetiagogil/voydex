import {
  assumedFieldLabels,
  describeAssumed,
  getAssumedRows,
} from "@/modules/mainline/features/simulator/data/simulator-answer";
import type { SimulatorFighters } from "@/modules/mainline/features/simulator/data/simulator-battle";
import { getAssumedLevel } from "@/modules/mainline/features/simulator/data/simulator-setup";
import type {
  SimulatorSideKey,
  SimulatorSides,
} from "@/modules/mainline/features/simulator/types";
import { DetailSectionCard } from "@/shared/components/surfaces/detail-section-card";

const sideTitles: Record<SimulatorSideKey, string> = {
  theirs: "Their side",
  yours: "Your side",
};

/*
 * What the answer rests on: each thing a side leaves open with the value
 * the battle takes for it and whose it is, then how each side plays.
 */
export const SimulatorAssumedSection = ({
  fighters,
  hasGameTrainer,
  sides,
  specials,
}: {
  fighters: SimulatorFighters;
  /* Their side has a Pokémon from one of the game's own battles. */
  hasGameTrainer: boolean;
  sides: SimulatorSides;
  /* What the game adds to a battle: Mega Evolution, Z-Moves… */
  specials: string[];
}) => (
  <DetailSectionCard
    title="What it assumes"
    aside="Open a Pokémon to fill any of these in"
    contentClassName="grid gap-6 md:grid-cols-2"
  >
    {(["yours", "theirs"] as const).map((key) => {
      const rows = getAssumedRows(fighters[key]);

      return (
        <div key={key} className="min-w-0">
          <h3 className="title-card">{sideTitles[key]}</h3>
          {rows.length ? (
            <dl className="mt-2 grid gap-3">
              {rows.map(({ field, names }) => (
                <div
                  key={field}
                  className="grid grid-cols-[5rem_minmax(0,1fr)] gap-2"
                >
                  <dt className="text-ink-3 copy-note">
                    {assumedFieldLabels[field]}
                  </dt>
                  <dd className="text-ink copy-note">
                    {describeAssumed(field, {
                      assumedLevel: getAssumedLevel(sides, key),
                    })}
                    <span className="text-ink-2 block">
                      {names ? names.join(", ") : "Everyone"}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-ink-2 copy-note mt-2">
              Nothing. Every detail is set.
            </p>
          )}
        </div>
      );
    })}
    <p className="text-ink-2 copy-note md:col-span-2">
      The battle is played many times over with its own luck: damage rolls,
      critical hits and misses. Your side always uses its strongest hit and
      sends its best answer next.{" "}
      {hasGameTrainer
        ? "Their side keeps its order and plays the way the game's trainers do."
        : "Their side keeps its order and always uses its strongest hit."}{" "}
      Nobody switches mid-fight or uses items from the Bag.
      {specials.length
        ? ` Only the game's own opponents use ${specials.join(" or ")}.`
        : null}
    </p>
  </DetailSectionCard>
);
