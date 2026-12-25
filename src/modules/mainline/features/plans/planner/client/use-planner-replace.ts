"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import type { PlannerPokemon } from "@/modules/mainline/features/plans/types";
import { glideTo } from "@/shared/utils/glide";

const replaceToastId = "planner-replace";

/*
 * A full team: the team's Pokémon wiggle until one is tapped (`place`), the
 * team comes into view, and a toast says what to do until it is done or
 * cancelled.
 */
export const usePlannerReplace = ({
  byId,
  onCancel,
  putInSlot,
}: {
  byId: Map<number, PlannerPokemon>;
  /* Cancelling also ends a slot swap waiting on a pick. */
  onCancel: () => void;
  putInSlot: (index: number, pokemon: PlannerPokemon) => void;
}) => {
  const [replacingId, setReplacingId] = useState<number | null>(null);

  const cancelReplace = () => {
    toast.dismiss(replaceToastId);
    setReplacingId(null);
    onCancel();
  };

  const askWhichToReplace = (pokemon: PlannerPokemon) => {
    setReplacingId(pokemon.formId);
    toast(`Team is full`, {
      action: { label: "Cancel", onClick: () => cancelReplace() },
      description: `Tap the Pokémon ${pokemon.name} should replace.`,
      duration: Infinity,
      id: replaceToastId,
    });

    const team = document.getElementById("planner-team");

    if (team) glideTo(team, { block: "center" });
  };

  /* The toast waits on this page only. */
  useEffect(
    () => () => {
      toast.dismiss(replaceToastId);
    },
    [],
  );

  const place = (index: number) => {
    const pokemon = replacingId === null ? undefined : byId.get(replacingId);

    if (pokemon) putInSlot(index, pokemon);
    toast.dismiss(replaceToastId);
    setReplacingId(null);
  };

  return {
    askWhichToReplace,
    cancelReplace,
    place,
    replacing: replacingId === null ? null : (byId.get(replacingId) ?? null),
    replacingId,
  };
};
