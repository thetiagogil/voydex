import { useRef } from "react";

/* Finds where focus goes when what opened a sheet has left the page. */
export type FocusWhenGone = () => HTMLElement | null | undefined;

/*
 * Gives focus back to what opened a sheet, or to what `getFocusWhenGone`
 * finds when a save took it away meanwhile (an open slot filled, a Pokémon
 * let go): `noteOpener` as it opens, `finalFocus` for the sheet.
 */
export const useSheetFocus = (getFocusWhenGone?: FocusWhenGone) => {
  const opener = useRef<Element | null>(null);

  return {
    finalFocus: () =>
      opener.current?.isConnected ? true : (getFocusWhenGone?.() ?? true),
    noteOpener: () => {
      opener.current = document.activeElement;
    },
  };
};
