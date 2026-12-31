"use client";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { IconTip } from "@/shared/components/tips/icon-tip";
import { Button } from "@/shared/components/ui/button";
import { setAppSearchOpen } from "@/shared/hooks/use-app-search";
import { useQuickKeyName } from "@/shared/hooks/use-quick-key";

const openSearch = () => setAppSearchOpen(true);

/*
 * The app's search on the top bar. From 1280px a pill that says so with its
 * quick key (⌘K, Ctrl+K off a Mac); under it, where the sections need the
 * room, the magnifier alone, the key in its tip.
 * A darker red pill (`well`): white is for the page you are on.
 */
export const AppSearchButton = () => {
  const quickKey = useQuickKeyName();

  return (
    <>
      <Button
        type="button"
        variant="well"
        aria-haspopup="dialog"
        aria-keyshortcuts={quickKey.shortcut}
        className="max-xl:hidden"
        onClick={openSearch}
      >
        <AppIcon icon={appIcons.actions.search} inline="start" />
        Search
        <span aria-hidden className="flex gap-1">
          {quickKey.keys.map((key) => (
            <kbd key={key} className="key-cap copy-mark">
              {key}
            </kbd>
          ))}
        </span>
      </Button>
      <IconTip
        keys={quickKey.keys}
        label="Search"
        side="bottom"
        trigger={
          <Button
            type="button"
            variant="well"
            size="icon"
            aria-haspopup="dialog"
            aria-keyshortcuts={quickKey.shortcut}
            aria-label="Search"
            className="xl:hidden"
            onClick={openSearch}
          >
            <AppIcon icon={appIcons.actions.search} />
          </Button>
        }
      />
    </>
  );
};
