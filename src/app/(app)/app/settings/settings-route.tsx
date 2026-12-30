"use client";

import { useSearchParams } from "next/navigation";

import { findSettingsSection } from "@/config/settings-sections";
import { useAppAccount } from "@/features/app-shell/components/app-account-provider";
import { useAskLogOut } from "@/features/app-shell/client/sign-out";
import { readUserPreferences } from "@/features/settings/client/preferences-query";
import { readProfileIconChoices } from "@/features/settings/client/profile-icon-choices-query";
import { readProfileSettings } from "@/features/settings/client/profile-settings-query";
import { SettingsPage } from "@/features/settings/components/settings-page";
import { useLocalPageRead } from "@/platform/local-db/local-db-context";

import { useEndAfterDelete } from "../../use-end-after-delete";

/* Settings, read on this device; the account part only when signed in. */
export const SettingsRoute = () => {
  const section = findSettingsSection(useSearchParams().get("section"));
  const account = useAppAccount();
  const signOutAction = useAskLogOut();
  const endAfterDelete = useEndAfterDelete();
  const [profile, preferences, choices] = useLocalPageRead(
    "settings",
    (client) =>
      Promise.all([
        readProfileSettings(),
        readUserPreferences(),
        readProfileIconChoices(client),
      ]),
    undefined,
    { showsLast: true },
  );

  return (
    <SettingsPage
      choices={choices}
      defaultTrainerName={profile.defaultTrainerName}
      displayName={profile.displayName}
      iconFormId={profile.iconFormId}
      email={account.email}
      lookAndFeel={{
        motion: preferences.motion,
        searchFilters: preferences.searchFilters,
      }}
      newPlayDefaults={preferences.newPlayDefaults}
      onDeleted={endAfterDelete}
      section={section?.key ?? null}
      signOutAction={signOutAction}
      trainerSince={account.trainerSince}
    />
  );
};
