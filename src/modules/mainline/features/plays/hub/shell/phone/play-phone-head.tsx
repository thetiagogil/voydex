"use client";

import {
  createContext,
  useContext,
  useId,
  useState,
  type ReactNode,
} from "react";

import { usePathname } from "next/navigation";

import { cn } from "@/shared/utils/cn";

type PlayPhoneHeadState = {
  headId: string;
  open: boolean;
  toggle: () => void;
};

const PlayPhoneHeadContext = createContext<PlayPhoneHeadState | null>(null);

export const usePlayPhoneHead = () => {
  const state = useContext(PlayPhoneHeadContext);

  if (!state) {
    throw new Error("usePlayPhoneHead needs a PlayPhoneHeadProvider.");
  }

  return state;
};

/*
 * On phones a Play's head (its cover, facts and quick edits) is folded away
 * under the title bar, and the Play's name on the bar opens it. Changing
 * page folds it again.
 */
export const PlayPhoneHeadProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const headId = useId();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [seenPathname, setSeenPathname] = useState(pathname);

  if (seenPathname !== pathname) {
    setSeenPathname(pathname);
    setOpen(false);
  }

  return (
    <PlayPhoneHeadContext
      value={{ headId, open, toggle: () => setOpen((value) => !value) }}
    >
      {children}
    </PlayPhoneHeadContext>
  );
};

/* The head itself: always there from 768px, on phones only when opened. */
export const PlayPhoneHead = ({ children }: { children: ReactNode }) => {
  const { headId, open } = usePlayPhoneHead();

  return (
    <div id={headId} className={cn(!open && "max-md:hidden")}>
      {children}
    </div>
  );
};
