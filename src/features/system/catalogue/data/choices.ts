import type { CatalogueFamily } from "../types";

export const choices: CatalogueFamily = {
  id: "choices",
  title: "Option pickers",
  intro:
    "Picking among a few things you can see at once. 36px pills. The pick is filled, never bolder.",
  entries: [
    {
      id: "segmented-control",
      job: "One of a few",
      also: ["tabs", "switcher"],
      names: ["SegmentedControl"],
      options: [
        "`pills` separate white pills (filters, scope pickers)",
        "`segment` one track with the pick filled",
        "`tabs` and `quiet-tabs` for switching views. 36px",
        "`segment` `md` sits in a 48px track beside fields",
        "the same heights on phones, the tap reaching past",
      ],
      phone:
        "The same heights, their tap reaching 44px below 768px. `phoneScroll` keeps the pills on one row that scrolls edge to edge below 640px. `phoneFit` shares the row below 768px and drops the counts at 380px and under.",
      never: ["A hand-built row of pill buttons", "a toggle group"],
    },
    {
      id: "choice-chip",
      job: "One or several of a set, with an add chip",
      names: ["ChoiceChip"],
      options: [
        "`choice` (picked: the selected tint and a check), `add` (dashed, adds one more)",
        "`md` 36px, `lg` 48px beside fields",
      ],
      phone: "`md` stays 36px with a 44px tap below 768px.",
      never: ["A `Badge` or `TagLabel` used as a control"],
    },
    {
      id: "checkbox-card",
      job: "A choice with words under it",
      names: ["CheckboxCard"],
      options: ["Card with its box showing", "`compact` 48px"],
      phone: "Same on a phone.",
      never: ["A hand-built choice card"],
    },
    {
      id: "radio-group",
      job: "A choice of radio rows",
      names: ["RadioGroup", "RadioGroupItem"],
      options: ["Plain radios in a list"],
      phone: "Drawn the same, with a 44px tall tap below 768px.",
      never: ["Radios drawn by hand"],
    },
    {
      id: "checkbox",
      job: "Tick one thing",
      names: ["Checkbox"],
      options: ["16px box"],
      phone: "Drawn the same, with a 44px tall tap below 768px.",
      never: ["A hand-drawn tick box"],
    },
    {
      id: "switch",
      job: "On or off",
      also: ["toggle"],
      names: ["Switch"],
      options: [
        "Pill switch, the blue when on",
        "in a row use `SettingsSwitchRow`",
      ],
      phone: "Drawn the same, with a 44px tall tap below 768px.",
      never: ["A button pair for on and off"],
    },
    {
      id: "slot-picker",
      job: "A team slot, 1 to 6",
      names: ["SlotPicker"],
      options: ["Sprite and number per slot (being moved onto pills in #515)"],
      phone: "Same on a phone.",
      never: ["Another slot row"],
    },
    {
      id: "pokemon-type-filter",
      job: "A Pokémon type filter",
      names: ["PokemonTypeFilter"],
      from: "reference",
      options: ["One dot per type", "picking one fades the others"],
      phone:
        "The same dots. In a `FilterToolbar` they sit in the Filters sheet below 1280px.",
      never: ["A hand-built type row"],
    },
    {
      id: "game-shelf-picker",
      job: "A game from covers",
      names: ["GameShelfPicker"],
      from: "reference",
      options: [
        "`coverSize` `md` 118px or `lg` 150px",
        "`layout` `list` on a phone: a search and picker rows, newest generation first",
      ],
      phone:
        '`layout="list"` is the phone\'s version: a search, then a row per game. The shelf swipes and hides its arrows and the word Generation below 640px.',
      never: ["A hand-built cover row"],
    },
    {
      id: "pokemon-form-menu",
      job: "A Pokémon's form",
      names: ["PokemonFormMenu"],
      from: "reference",
      options: ["Rows with art, name, class and types"],
      phone:
        "Opens as a sheet from the bottom below 768px, as `SelectControl`.",
      never: ["A select of form names"],
    },
    {
      id: "challenge-rules-field",
      job: "A Play's challenge rules or a Library choice",
      names: [
        "ChallengeRulesField",
        "ChallengeRuleOptionsForm",
        "LibraryChoiceField",
        "BundleTip",
      ],
      from: "mainline/shared",
      options: ["The Library picker with presets first"],
      phone:
        "The picker opens as a sheet from the bottom below 768px, or as a step inside the sheet it was opened from.",
      never: ["A per-screen rule picker"],
    },
    {
      id: "picture-choice",
      job: "One picture from a row of them (your icon)",
      names: ["PictureChoice"],
      options: [
        "48px disc, `tint` on a type's wash, the pick ringed in the blue",
      ],
      phone: "Same on a phone.",
      never: ["A raw `<button>` with a ring"],
    },
  ],
};
