"use client";

import { useSearchParams } from "next/navigation";

import { MainlineSimulatorRoute } from "@/modules/mainline/features/simulator/mainline-simulator-route";

export default function Page() {
  return (
    <MainlineSimulatorRoute
      versionGameSlug={useSearchParams().get("version")}
    />
  );
}
