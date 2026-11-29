"use client";

import { useSyncExternalStore } from "react";

import { isAppRoute } from "@/config/routes";
import type { NotFoundPokemon } from "@/features/system/utils/not-found-copy";
import { PublicAppShell } from "@/features/app-shell/components/public-app-shell";
import { ProtectedNotFoundPage } from "@/features/system/components/protected-not-found-page";
import { PublicNotFoundPage } from "@/features/system/components/public-not-found-page";

const subscribe = () => () => undefined;
const readInApp = () => isAppRoute(window.location.pathname);
const readOutside = () => false;

/*
 * Every address nobody answers gets the same file, so the page itself looks
 * at where it is: under `/app` it wears the app's bar and leads back into
 * the app, anywhere else the site's. The file is built for the site, so an
 * address in the app swaps its bar right after it opens.
 */
export const NotFoundFrame = ({ pokemon }: { pokemon?: NotFoundPokemon }) => {
  const inApp = useSyncExternalStore(subscribe, readInApp, readOutside);

  return (
    <PublicAppShell frame={inApp ? "app" : "site"}>
      {inApp ? (
        <ProtectedNotFoundPage pokemon={pokemon} />
      ) : (
        <PublicNotFoundPage pokemon={pokemon} />
      )}
    </PublicAppShell>
  );
};
