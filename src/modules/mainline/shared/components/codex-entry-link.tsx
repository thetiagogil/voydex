"use client";

import { useSyncExternalStore } from "react";

import { isInstalled } from "@/platform/local-db/storage";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Link } from "@/shared/components/actions/link";
import { buttonVariants } from "@/shared/components/ui/button";

const noChange = () => () => undefined;

/*
 * "Open in Codex" from a sheet you are filling in (Add Pokémon): in a
 * browser it opens in a new tab, so what you typed stays; in the
 * installed app it opens in place, since a new tab would leave the app.
 */
export const CodexEntryLink = ({ href }: { href: string }) => {
  /* Drawn in place until the page knows how it was opened. */
  const newTab = useSyncExternalStore(
    noChange,
    () => !isInstalled(),
    () => false,
  );

  return (
    <Link
      href={href}
      className={buttonVariants({ variant: "secondary" })}
      {...(newTab ? { rel: "noopener", target: "_blank" } : {})}
    >
      <AppIcon icon={appIcons.modules.codex} inline="start" />
      Open in Codex
      {newTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </Link>
  );
};
