"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { readSimulatorFacts } from "@/modules/mainline/features/simulator/client/simulator-facts-reader";
import { writeCurrentSetup } from "@/modules/mainline/features/simulator/client/simulator-saves";
import type {
  SimulatorPageData,
  SimulatorSides,
} from "@/modules/mainline/features/simulator/types";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";

type SidesChange = (sides: SimulatorSides) => SimulatorSides;

/*
 * The setup you're building. A change shows once the device has read what
 * the battle needs to know about its Pokémon, so a card never stands there
 * without its name or stats, and quick taps build on each other. The setup
 * is kept in this browser as it changes.
 */
export const useSimulatorSetup = ({
  context: { versionGroup },
  facts: firstFacts,
  sides: firstSides,
  trainerId,
  versionGameSlug,
}: SimulatorPageData) => {
  const [setup, setSetup] = useState({ facts: firstFacts, sides: firstSides });
  /* The sides as last asked for, which may still be on their way. */
  const latest = useRef(firstSides);
  /* The sides on screen, to go back to when a read fails. */
  const shown = useRef(firstSides);

  useEffect(() => {
    writeCurrentSetup(trainerId, { sides: setup.sides, versionGameSlug });
  }, [setup.sides, trainerId, versionGameSlug]);

  const change = async (toNext: SidesChange) => {
    const before = latest.current;
    const next = toNext(before);

    if (next === before) return;

    latest.current = next;

    try {
      const facts = await readSimulatorFacts(
        await getLocalQueryClient(),
        {
          generationId: versionGroup.generationOrder,
          versionGroupId: versionGroup.id,
        },
        [...next.yours.pokemon, ...next.theirs.pokemon],
      );

      if (latest.current !== next) return;

      shown.current = next;
      setSetup({ facts, sides: next });
    } catch {
      if (latest.current !== next) return;

      latest.current = shown.current;
      toast.error("Those Pokémon couldn't be read. Try again.");
    }
  };

  /* A change that takes something away says so, with Undo. */
  const changeWithUndo = (toNext: SidesChange, message: string) => {
    const before = latest.current;

    void change(toNext);
    toast(message, {
      action: { label: "Undo", onClick: () => void change(() => before) },
    });
  };

  return { ...setup, change, changeWithUndo };
};
