"use client";

import { motionPreferenceOptions } from "@/config/motion-preference";
import { searchFiltersPreferenceOptions } from "@/config/search-filters-preference";
import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { SettingsChoiceSection } from "@/shared/components/rows/settings-choice-section";
import { SettingsRow } from "@/shared/components/rows/settings-row";
import { SettingsSwitchRow } from "@/shared/components/rows/settings-switch-row";
import { useListKeySetting } from "@/shared/hooks/use-list-key";

import {
  saveLookAndFeelAction,
  type LookAndFeel,
} from "../client/preferences-actions";

/*
 * The list key (`/`), on or off. It is a small setting kept on this device,
 * like a page's view, so it changes at once and has no Save.
 */
const ListKeyRow = () => {
  const [setting, choose] = useListKeySetting();

  return (
    <SettingsSwitchRow
      /* A phone has no keys to press. */
      className="max-md:hidden"
      title="Slash key on lists"
      description="Press / on a list's page to open its search and filters. Turn it off if a single key gets pressed by accident, such as with voice control. Kept on this device."
      checked={setting === "on"}
      onCheckedChange={(checked) => choose(checked ? "on" : "off")}
    />
  );
};

/*
 * Look and feel: Motion and Search and filters (not on a phone), saved and
 * shown on every page, and the list key's switch. Mode and Colour theme get
 * their rows when the dark look exists (#38): a row with nothing behind it
 * is left out, not shown as a promise.
 */
export const SettingsLookSection = ({
  lookAndFeel,
}: {
  lookAndFeel: LookAndFeel;
}) => (
  <SettingsChoiceSection
    id="look"
    title="Look and feel"
    initialValue={lookAndFeel}
    isEqual={(left, right) =>
      left.motion === right.motion && left.searchFilters === right.searchFilters
    }
    onSave={saveLookAndFeelAction}
    renderField={({ disabled, onChange, value }) => (
      <>
        <SettingsRow
          title="Motion"
          description="Stamps, pops and little lifts. Full still holds back when your device asks for reduced motion. None stops them all."
        >
          <SegmentedControl
            ariaLabel="Motion"
            options={motionPreferenceOptions.map((option) => ({
              ...option,
              disabled,
            }))}
            value={value.motion}
            onValueChange={(motion) => onChange({ ...value, motion })}
            variant="segment"
          />
        </SettingsRow>
        {/* A phone keeps a list's search and Filters on its band, always. */}
        <SettingsRow
          className="max-md:hidden"
          title="Search and filters"
          description="Folded keeps a list's search and filters under its filter button. Always open shows them on every list."
        >
          <SegmentedControl
            ariaLabel="Search and filters"
            options={searchFiltersPreferenceOptions.map((option) => ({
              ...option,
              disabled,
            }))}
            value={value.searchFilters}
            onValueChange={(searchFilters) =>
              onChange({ ...value, searchFilters })
            }
            variant="segment"
          />
        </SettingsRow>
        <ListKeyRow />
      </>
    )}
  />
);
