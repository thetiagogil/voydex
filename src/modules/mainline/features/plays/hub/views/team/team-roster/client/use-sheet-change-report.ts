"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import type { ChangeReport } from "../data/team-member-quick-edit";

/* A change said in a toast, its Undo as the toast's action. */
export const toastReport: ChangeReport = {
  failed: (message) => toast.error(message),
  saved: (message, undo) =>
    toast.success(
      message,
      undo ? { action: { label: "Undo", onClick: undo } } : undefined,
    ),
};

/* The last change made in the sheet, as its footer says it. */
export type SheetChange = {
  message: string;
  tone: "failed" | "saved";
  undo?: () => void;
};

/*
 * Where a sheet that saves each change at once says what changed: in its
 * own footer while that shows (`isShown`), as a toast would sit under the
 * sheet. A save that lands once it has gone (a typed field left as it
 * closed) is said in a toast.
 */
export const useSheetChangeReport = (isShown: boolean) => {
  const [last, setLast] = useState<SheetChange | null>(null);
  const shownRef = useRef(isShown);

  useEffect(() => {
    shownRef.current = isShown;
  });

  const report: ChangeReport = {
    failed: (message) => {
      if (shownRef.current) {
        setLast({ message, tone: "failed" });
      } else {
        toastReport.failed(message);
      }
    },
    saved: (message, undo) => {
      if (shownRef.current) {
        setLast({
          message,
          tone: "saved",
          undo: undo
            ? () => {
                setLast(null);
                undo();
              }
            : undefined,
        });
      } else {
        toastReport.saved(message, undo);
      }
    },
  };

  /* As the footer goes: what lands from now on is a toast. */
  const leave = () => {
    shownRef.current = false;
    setLast(null);
  };

  return { last, leave, report };
};
