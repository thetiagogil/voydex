import { tourTarget } from "@/config/tour";
import type { PlayTracking } from "@/config/play-tracking";
import type { LookAndFeel } from "@/features/settings/client/preferences-actions";
import type { ProfileIconChoice } from "@/features/settings/types";
import { SettingsAboutSection } from "@/features/settings/components/settings-about-section";
import { SettingsAccountSection } from "@/features/settings/components/settings-account-section";
import { PageBand } from "@/shared/components/page/page-band";
import { SettingsDataSection } from "@/features/settings/components/settings-data-section";
import { SettingsLookSection } from "@/features/settings/components/settings-look-section";
import { SettingsNewPlayDefaultsSection } from "@/features/settings/components/settings-new-play-defaults-section";
import { SettingsProfileSection } from "@/features/settings/components/settings-profile-section";
import { PageHeader } from "@/shared/components/page/page-header";
import { appRoutes } from "@/config/routes";
import {
  findSettingsSection,
  settingsSections,
  type SettingsSectionKey,
} from "@/config/settings-sections";
import {
  appIcons,
  type AppIconComponent,
} from "@/shared/components/labels/app-icon";
import { PageRow, PageRows } from "@/shared/components/rows/page-rows";
import { cn } from "@/shared/utils/cn";

type SettingsPageProps = {
  /* The Pokémon you can pick as your icon. */
  choices: readonly ProfileIconChoice[];
  defaultTrainerName: string | null;
  displayName: string | null;
  /* The signed-in account's email; null when you haven't signed in. */
  email: string | null;
  iconFormId: number | null;
  /* Motion, and whether lists keep search and filters open. */
  lookAndFeel: LookAndFeel;
  /* What a new Play starts tracking. */
  newPlayDefaults: PlayTracking;
  /* Where the app goes once your account, or this device's data, is deleted. */
  onDeleted: () => Promise<void>;
  /* The section a phone opens as its own page; null lists them all. */
  section: SettingsSectionKey | null;
  /* The route's log out action, shared with the app shell's account menu. */
  signOutAction: () => Promise<void>;
  /* "November 2024"; null when it couldn't be read. */
  trainerSince: string | null;
};

/* Each section's row on a phone: its icon and what it holds. */
const sectionRows: Record<
  SettingsSectionKey,
  {
    description: (props: { email: string | null }) => string;
    icon: AppIconComponent;
  }
> = {
  about: {
    description: () => "The tour, How it works, Privacy and Terms",
    icon: appIcons.status.info,
  },
  account: {
    description: ({ email }) => email ?? "Log in to back up your Plays online",
    icon: appIcons.devices.account,
  },
  data: {
    description: ({ email }) =>
      email
        ? "Install, back up, export and import"
        : "Install, export and import",
    icon: appIcons.actions.install,
  },
  defaults: {
    description: () => "What a new Play keeps track of",
    icon: appIcons.product.play,
  },
  look: {
    description: () => "Motion",
    icon: appIcons.product.activity,
  },
  profile: {
    description: () => "Your icon and names",
    icon: appIcons.product.trainer,
  },
};

/* The rows the tour points at: a phone lists the sections. */
const settingsTour: Partial<
  Record<SettingsSectionKey, ReturnType<typeof tourTarget>>
> = {
  about: tourTarget("settings-tour"),
  data: tourTarget("settings-data"),
  defaults: tourTarget("settings-defaults"),
  profile: tourTarget("settings-profile"),
};

/*
 * Settings: one column, the trainer card on the band (it is the profile
 * form), then quiet sections: Look and feel, New Play defaults, Account,
 * Your data and About Voydex. A phone lists the sections as rows, Your data
 * (install and backups) first, and opens each as a page of its own
 * (`section`), whose name the title bar says.
 */
export const SettingsPage = ({
  choices,
  defaultTrainerName,
  displayName,
  email,
  iconFormId,
  lookAndFeel,
  newPlayDefaults,
  onDeleted,
  section,
  signOutAction,
  trainerSince,
}: SettingsPageProps) => {
  /* On a phone, only the open section shows; from 768px every one does. */
  const onPhone = (key: SettingsSectionKey) =>
    cn(
      section !== key && "max-md:hidden",
      /* The title bar names the section, so its own title is for screen readers. */
      "max-md:[&>section>[data-slot=section-head]]:sr-only",
    );

  return (
    <div className="mx-auto flex w-full max-w-189 flex-col">
      {section && section !== "profile" ? (
        /* The page's name on a phone, where the band shows only for Profile. */
        <h1 className="sr-only md:hidden">
          {findSettingsSection(section)?.title}
        </h1>
      ) : null}
      {/* A phone shows the band, which is the profile form, on Profile alone. */}
      <div className={cn(section !== "profile" && "max-md:hidden")}>
        <PageBand className="max-w-[calc(47.25rem+2*var(--page-gutter))]">
          <PageHeader
            title="Settings"
            quietOnPhones
            description="How Voydex looks and behaves for you"
          />
          <div
            id="profile"
            className="mt-5 max-md:mt-0"
            {...tourTarget("settings-profile")}
          >
            <SettingsProfileSection
              choices={choices}
              defaultTrainerName={defaultTrainerName}
              displayName={displayName}
              email={email}
              iconFormId={iconFormId}
              trainerSince={trainerSince}
            />
          </div>
        </PageBand>
      </div>
      {section ? null : (
        <>
          {/* The band names the page on a computer; a phone's title bar does here. */}
          <h1 className="sr-only md:hidden">Settings</h1>
          <PageRows label="Settings" className="md:hidden">
            {settingsSections.map((row) => (
              <PageRow
                key={row.key}
                href={appRoutes.settingsSection(row.key)}
                icon={sectionRows[row.key].icon}
                title={row.title}
                description={sectionRows[row.key].description({ email })}
                {...settingsTour[row.key]}
              />
            ))}
          </PageRows>
        </>
      )}
      <div className="mt-6 flex flex-col gap-6 max-md:mt-0">
        <div className={onPhone("look")}>
          <SettingsLookSection lookAndFeel={lookAndFeel} />
        </div>
        <div
          className={onPhone("defaults")}
          {...tourTarget("settings-defaults")}
        >
          <SettingsNewPlayDefaultsSection defaults={newPlayDefaults} />
        </div>
        <div id="account" className={onPhone("account")}>
          <SettingsAccountSection email={email} signOutAction={signOutAction} />
        </div>
        <div className={cn(onPhone("data"), "max-md:order-first")}>
          <SettingsDataSection
            onDeleted={onDeleted}
            signedIn={email !== null}
          />
        </div>
        <div id="about" className={onPhone("about")}>
          <SettingsAboutSection />
        </div>
      </div>
    </div>
  );
};
