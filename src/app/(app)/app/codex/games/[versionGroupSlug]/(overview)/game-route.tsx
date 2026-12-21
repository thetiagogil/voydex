"use client";

import { useSearchParams } from "next/navigation";

import { GameDetailPage } from "@/modules/mainline/features/codex/games/detail/game-detail-page";

/*
 * A version group's page, the game picked in its version switch read from
 * the address (`?version=`).
 */
export const GameRoute = ({
  versionGroupSlug,
}: {
  versionGroupSlug: string;
}) => {
  const versionSlug = useSearchParams().get("version") ?? undefined;

  return (
    <GameDetailPage
      versionGroupSlug={versionGroupSlug}
      versionSlug={versionSlug}
    />
  );
};
