"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type Looks = {
  /* A card's picture: the look alone, with no words under it. */
  isCover: boolean;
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

/* Draws one look of the sample inside it, the first unless `look` names one. */
export const OneLook = ({
  children,
  isCover = false,
  labels,
  look,
  register,
}: ReturnType<typeof useLookLabels> & {
  children: ReactNode;
  isCover?: boolean;
  look?: string;
}) => (
  <LooksContext
    value={{
      isCover,
      register,
      shown: look && labels.includes(look) ? look : labels[0],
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

  return looks.isCover ? "cover" : "open";
};
