"use client";

import { useCallback } from "react";

import { useEndOnFrontPage } from "@/features/app-shell/client/sign-out";
import { clearPlanDraft } from "@/modules/mainline/features/plans/planner/client/use-plan-draft";
import { localUserId } from "@/platform/local-db/device-schema";

/*
 * Where deleting your account or your data ends: the Plan you hadn't saved,
 * which the browser keeps apart from the device database, goes too, and the
 * front page opens.
 */
export const useEndAfterDelete = () => {
  const endOnFrontPage = useEndOnFrontPage();

  return useCallback(async () => {
    clearPlanDraft(localUserId);
    await endOnFrontPage();
  }, [endOnFrontPage]);
};
