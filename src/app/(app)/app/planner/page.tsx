"use client";

import { useSearchParams } from "next/navigation";

import { MainlinePlannerRoute } from "@/modules/mainline/features/plans/planner/mainline-planner-route";

export default function Page() {
  const searchParams = useSearchParams();

  return (
    <MainlinePlannerRoute
      planId={null}
      versionGameSlug={searchParams.get("version")}
      versionGroupSlug={searchParams.get("vg")}
    />
  );
}
