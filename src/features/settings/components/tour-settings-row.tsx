"use client";

import { useRouter } from "next/navigation";

import { appRoutes } from "@/config/routes";
import { startTour, tourTarget } from "@/config/tour";
import { SettingsRow } from "@/shared/components/rows/settings-row";
import { Button } from "@/shared/components/ui/button";

/* The first tour, from the start again, on Home. */
export const TourSettingsRow = () => {
  const router = useRouter();

  return (
    <SettingsRow
      title="Tour"
      description="A short note on each part of Voydex, as you get there"
    >
      <Button
        type="button"
        variant="secondary"
        {...tourTarget("settings-tour")}
        onClick={() => {
          startTour();
          router.push(appRoutes.mainline);
        }}
      >
        Take the tour
      </Button>
    </SettingsRow>
  );
};
