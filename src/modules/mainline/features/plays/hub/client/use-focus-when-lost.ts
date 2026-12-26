import { useEffect, useRef } from "react";

/*
 * A save can take away the very thing you pressed (an open slot filled, a
 * Pokémon let go), and the focus with it. Once `shown` changes with the
 * focus lost, it goes on to what `getFocus` finds, instead of the top of the
 * page.
 */
export const useFocusWhenLost = (
  shown: string,
  getFocus: () => HTMLElement | null | undefined,
) => {
  const before = useRef(shown);

  useEffect(() => {
    if (before.current === shown) return;

    before.current = shown;

    if (document.activeElement === document.body) {
      getFocus()?.focus({ preventScroll: true });
    }
  });
};
