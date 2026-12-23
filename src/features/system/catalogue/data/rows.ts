import type { CatalogueFamily } from "../types";

export const rows: CatalogueFamily = {
  id: "rows",
  title: "Rows, lists and toolbars",
  home: "src/shared/components/rows",
  guides: [
    {
      question: "A list's search and filters: which one?",
      picks: [
        {
          when: "A page that is a list, with its head",
          id: "list-filters",
          use: "`ListBand`",
        },
        {
          when: "A list further down a page",
          id: "list-filters",
        },
        {
          when: "The line of search, filters and order inside either",
          id: "filter-toolbar",
        },
        { when: "A control or two with no toolbar", id: "filter-bar-controls" },
      ],
    },
  ],
  entries: [
    {
      id: "settings-row",
      job: "A setting and its control",
      names: ["SettingsRow"],
      options: [
        "Words on the left, a button, switch, chips or pending marker at the end",
      ],
      phone:
        "The control drops under the words below 640px, a button as wide as the row.",
      never: ["A hand-built flex row in Settings"],
    },
    {
      id: "settings-switch-row",
      job: "A setting that is on or off",
      names: ["SettingsSwitchRow"],
      options: ["The row's words name the switch"],
      phone: "The switch drops under the words below 640px, as `SettingsRow`.",
      never: ["A `Switch` in a row by hand"],
    },
    {
      id: "settings-choice-section",
      level: "special",
      job: "A Settings card of choices that saves",
      names: ["SettingsChoiceSection"],
      options: ["Saves with a toast or a card error"],
      phone:
        "The same, in a card with 20px of padding below 640px. Its `aside` hides under 560px.",
      never: ["Its own save logic"],
    },
    {
      id: "unsaved-changes-footer",
      level: "special",
      job: "Unsaved changes in a section",
      names: ["UnsavedChangesFooter"],
      options: ["Shown only while there are changes, along the card's bottom"],
      phone:
        "Follows the card's 20px padding below 640px. Nothing else changes.",
      never: ["A floating Save button"],
    },
    {
      id: "page-rows",
      job: "A page's list of links (You, Settings)",
      names: ["PageRows", "PageRow", "PageRowButton"],
      options: ["Icon, title, a line under it"],
      phone: "Same on a phone.",
      never: ["A hand-built list of links"],
    },
    {
      id: "filter-toolbar",
      job: "A list's toolbar that folds into a sheet on small screens",
      names: ["FilterToolbar", "FilterSheetRow"],
      options: [
        "One white card on a single line: the search, the filters, then the order, a hairline between each",
        "`bare` drops the card where it already sits in a bar (a phone)",
        "The Filters button counts what is set",
        "`pinned` keeps a tap-mode switch on the line below 1280px",
      ],
      phone:
        "Below 1280px the line is the search and a Filters button that opens the rest in a sheet from the bottom. Below 768px that button is its icon alone, with the count beside it once filters are set.",
      never: ["A second filters sheet", "a hand-built row of controls"],
    },
    {
      id: "filter-bar-controls",
      level: "special",
      job: "A search or a switch over a list, with no toolbar card",
      names: ["FilterBarControls"],
      options: [
        "Makes every field, select and segment inside 36px. `FilterToolbar` does it already",
      ],
      phone: "The same 36px, their taps reaching 44px below 768px.",
      never: ["Heights set per control"],
    },
    {
      id: "list-filters",
      job: "A list's search and filters that fold under the head",
      names: ["ListFilters", "ListBand"],
      options: [
        "The fold from 768px, a pinned search on phones",
        "`ListBand` a list page's whole band, its head included",
        "`ListFilters` the same for a list further down a page",
      ],
      phone:
        "Below 768px it is one row pinned under the red title bar, with no fold. The count shows only while a search, a filter or another order is on.",
      never: ["Another fold for filters"],
    },
    {
      id: "filter-results-line",
      level: "inside",
      job: '"Showing X of Y"',
      names: ["FilterResultsLine"],
      options: ["Says when the order or grouping is changed"],
      phone: "Same on a phone.",
      never: ["A count typed by hand"],
    },
    {
      id: "load-more-trigger",
      job: "A long list that grows on scroll",
      names: ["LoadMoreTrigger"],
      options: ["Asks for the next batch near the view"],
      phone: "Same on a phone.",
      never: ["Paging buttons"],
    },
    {
      id: "range-heading",
      job: "A heading over a range of a list",
      names: ["RangeHeading"],
      options: ["Count line and quiet actions such as Mark all"],
      phone:
        '`size="sm"` is one tight line for a phone\'s long list, `countBelow` puts the count under a long title. The rest only wraps.',
      never: ["A hand-built list heading"],
    },
  ],
};
