"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

/*
 * Where a look is drawn: on its piece's page, as a card's picture, or filling
 * a window of its own (`framed`). The last two are the look with no words.
 */
type LookPlace = "cover" | "open" | "window";

type Looks = {
  place: LookPlace;
  register: (label: string) => () => void;
  shown?: string;
};

const LooksContext = createContext<Looks | null>(null);

/* The names of a sample's looks, in the order it draws them. */
export const useLookLabels = () => {
  const [labels, setLabels] = useState<readonly string[]>([]);
  const register = useCallback((label: string) => {
    setLabels((current) => [...current, label]);

    return () =>
      setLabels((current) => current.filter((other) => other !== label));
  }, []);

  return { labels, register };
};

/*
 * Draws one look of the sample inside it, the first unless `look` names one,
 * or none of them, for a sample that only has to name its looks.
 */
export const OneLook = ({
  children,
  labels,
  look,
  namesOnly = false,
  place = "open",
  register,
}: ReturnType<typeof useLookLabels> & {
  children: ReactNode;
  look?: string;
  namesOnly?: boolean;
  place?: LookPlace;
}) => (
  <LooksContext
    value={{
      place,
      register,
      shown: namesOnly
        ? undefined
        : look && labels.includes(look)
          ? look
          : labels[0],
    }}
  >
    {children}
  </LooksContext>
);

/* Where a specimen stands: alone on the page, or one look among a sample's. */
export const useLook = (label: string) => {
  const looks = useContext(LooksContext);
  const register = looks?.register;

  useEffect(() => register?.(label), [label, register]);

  if (!looks) return "listed";
  if (looks.shown !== label) return "hidden";

  return looks.place;
};
