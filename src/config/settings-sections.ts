/*
 * Settings' sections, in the order a phone lists them: Your data (install
 * and backups) first. A phone opens each as its own page
 * (`/app/settings?section=look`), whose name the title bar shows; from
 * 768px Settings is one page and the address only says where to scroll.
 */
export const settingsSections = [
  { anchor: "your-data", key: "data", title: "Your data" },
  { anchor: "profile", key: "profile", title: "Profile" },
  { anchor: "look", key: "look", title: "Look and feel" },
  { anchor: "new-play-defaults", key: "defaults", title: "New Play defaults" },
  { anchor: "account", key: "account", title: "Account" },
  { anchor: "about", key: "about", title: "About Voydex" },
] as const;

export type SettingsSection = (typeof settingsSections)[number];

export type SettingsSectionKey = SettingsSection["key"];

export const findSettingsSection = (
  key: string | null | undefined,
): SettingsSection | null =>
  settingsSections.find((section) => section.key === key) ?? null;
