"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { appRoutes } from "@/config/routes";
import { myPlansPageRead } from "@/modules/mainline/features/plans/my-plans/client/my-plans-query";
import { splitMyPlans } from "@/modules/mainline/features/plans/my-plans/data/my-plans-model";
import { MainlineMyPlansPage } from "@/modules/mainline/features/plans/my-plans/mainline-my-plans-page";
import { useLocalPageData } from "@/modules/mainline/shared/client/use-local-page-data";
import { useIsMobile } from "@/shared/hooks/use-mobile";

/*
 * My Plans, read on the device. On a phone the Planner tab lands here, so
 * with no Plan yet it opens the blank Planner instead.
 */
export const MainlineMyPlansRoute = ({
  view,
}: {
  view: "active" | "archived";
}) => {
  const plans = useLocalPageData(myPlansPageRead.key, myPlansPageRead.read);
  const isPhone = useIsMobile();
  const router = useRouter();
  const opensPlanner =
    isPhone && view === "active" && !splitMyPlans(plans).active.length;

  useEffect(() => {
    if (opensPlanner) router.replace(appRoutes.mainlinePlanNew());
  }, [opensPlanner, router]);

  /* Nothing while the Planner opens, so the empty list never flashes. */
  if (opensPlanner) return null;

  return <MainlineMyPlansPage plans={plans} view={view} />;
};
