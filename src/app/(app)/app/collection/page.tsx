"use client";

import { useSearchParams } from "next/navigation";

import { MainlineCollectionRoute } from "@/modules/mainline/features/collection/mainline-collection-route";
import { AddToTeamButton } from "@/modules/mainline/features/plays/hub/components/add-to-team-button";

export default function Page() {
  const query = useSearchParams();
  const view = query.get("view");

  return (
    <MainlineCollectionRoute
      initialSpeciesSlug={query.get("species")}
      renderAddToTeam={(playId) => <AddToTeamButton playId={playId} />}
      view={view === "games" || view === "favourites" ? view : "pokemon"}
    />
  );
}
