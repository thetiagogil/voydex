"use client";

import { homePageRead } from "@/modules/mainline/features/home/client/home-page-query";
import { useLocalPageData } from "@/modules/mainline/shared/client/use-local-page-data";
import { readYouSummary } from "@/modules/mainline/features/stats/client/you-summary-query";
import { useLocalRead } from "@/platform/local-db/local-db-context";

/*
 * Mainline's public entry for the You page (a global feature that can't
 * import a module): its route reads these figures on the device and passes
 * them in. Undefined while they're read; null when they couldn't be.
 */
export const useYouSummary = () => {
  const summary = useLocalRead("you-summary", () => readYouSummary());

  if (summary.status === "loading") return undefined;

  return summary.status === "ready" ? summary.data : null;
};

/* Your trainer profile's parts: Home shows them from 768px, You on a phone. */
export {
  TrainerFigures,
  TrainerProfileSections,
} from "@/modules/mainline/features/home/components/trainer-profile";

const profileRead = homePageRead(null);

/*
 * Your trainer profile, for You on a phone: the read Home makes, so the two
 * show the same figures and the app has it ready before the tab opens.
 */
export const useTrainerProfile = () =>
  useLocalPageData(profileRead.key, profileRead.read).data.profile;
