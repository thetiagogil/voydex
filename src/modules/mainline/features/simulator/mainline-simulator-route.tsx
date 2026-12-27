"use client";

import { simulatorPageRead } from "@/modules/mainline/features/simulator/client/simulator-page-query";
import { MainlineSimulatorPage } from "@/modules/mainline/features/simulator/mainline-simulator-page";
import { useLocalPageData } from "@/modules/mainline/shared/client/use-local-page-data";

/*
 * The Simulator on the version in the address, or the one you left. Another
 * version starts the page over on its own setup.
 */
export const MainlineSimulatorRoute = ({
  versionGameSlug,
}: {
  versionGameSlug: string | null;
}) => {
  const { keep, key, read } = simulatorPageRead(versionGameSlug);
  const data = useLocalPageData(key, read, keep);

  return <MainlineSimulatorPage key={data.versionGameSlug} data={data} />;
};
