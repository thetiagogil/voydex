import type { Metadata } from "next";

import { PublicAppShell } from "@/features/app-shell/components/public-app-shell";
import { MainlineSharedTeamPage } from "@/modules/mainline/features/plans/shared-team/mainline-shared-team-page";

/* What a chat shows under the link: the same for every team. */
export const metadata: Metadata = {
  title: "Shared team | Voydex",
  description: "A Pokémon team shared from Voydex. Open it to see the team.",
};

export default function Page() {
  return (
    <PublicAppShell>
      <MainlineSharedTeamPage />
    </PublicAppShell>
  );
}
