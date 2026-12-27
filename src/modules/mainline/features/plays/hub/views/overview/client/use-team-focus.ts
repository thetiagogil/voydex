import { useCallback, useEffect, useRef } from "react";

import { useFocusWhenLost } from "@/modules/mainline/features/plays/hub/client/use-focus-when-lost";
import type { MainlinePlayTeamPreviewMember } from "@/modules/mainline/features/plays/hub/types";

import { getChangedTeamPlace } from "../data/changed-team-place";

/*
 * Where focus goes once a change to the team takes away the slot or the card
 * that had it: what stands in that place now (the new Pokémon, or the slot
 * one left when it adds the next), else the first of the team. `placesRef`
 * goes on the element that holds the six places. `getFocus` is for a sheet that
 * closes once the change shows already.
 */
export const useTeamFocus = (team: MainlinePlayTeamPreviewMember[]) => {
  const places = useRef<HTMLElement | null>(null);
  const placesRef = useCallback((element: HTMLElement | null) => {
    places.current = element;
  }, []);
  const shown = useRef(team);
  const changedPlace = useRef(1);

  const getFocus = () => {
    const place = places.current?.children.item(changedPlace.current - 1);

    return (
      (place instanceof HTMLButtonElement
        ? place
        : place?.querySelector("button")) ??
      places.current?.querySelector("button")
    );
  };

  useEffect(() => {
    changedPlace.current =
      getChangedTeamPlace(shown.current, team) ?? changedPlace.current;
    shown.current = team;
  }, [team]);

  useFocusWhenLost(
    team.map((member) => member.play_pokemon_id).join(" "),
    getFocus,
  );

  return { getFocus, placesRef };
};
