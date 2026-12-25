import type { CatalogueFamily } from "../types";

export const choices: CatalogueFamily = {
  id: "choices",
  title: "Option pickers",
  intro:
    "Picking among a few things you can see at once. 36px pills. The pick is filled, never bolder.",
  home: "src/shared/components/choices",
  guides: [
    {
      question: "Which picker?",
      picks: [
        { when: "One of a few, or a page's views", id: "segmented-control" },
        { when: "One or several of a set", id: "choice-chip" },
        {
          when: "Tick a choice that needs a line to explain it",
          id: "checkbox-card",
        },
        {
          when: "One of a list of rows, each with room to explain it",
          id: "radio-card",
        },
        { when: "On or off", id: "switch" },
        { when: "Too many to show at once", id: "select-control" },
      ],
    },
  ],
  seeAlso: [
    "pokemon-type-filter",
    "game-shelf-picker",
    "pokemon-form-menu",
    "challenge-rules-field",
  ],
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
      id: "radio-card",
      job: "One of a list of rows, its radio showing",
      also: ["radio group", "radio list"],
      names: ["RadioGroup", "RadioCard"],
      use: "`RadioGroup` with `RadioCard` for each choice",
      options: [
        "48px, taller with a `description`",
        '`size="lg"` 64px, for words side by side',
        "`picture` above the title, the radio in the corner, for pictures side by side",
      ],
      phone: "Same on a phone. The whole row is the tap.",
      never: ["A radio, its words and a line under them put together by hand"],
    },
    {
      id: "radio",
      level: "inside",
      job: "The radio's dot",
      names: ["RadioGroupItem"],
      options: ["18px ring that fills once picked"],
      phone: "Drawn the same, with a 44px tall tap below 768px.",
      never: ["Radios drawn by hand"],
    },
    {
      id: "checkbox",
      level: "inside",
      job: "Tick one thing",
      names: ["Checkbox"],
      options: ["18px box"],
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
      level: "special",
      job: "A team slot, 1 to 6",
      names: ["SlotPicker"],
      options: ["Sprite and number per slot, a pill 60px tall, six to a row"],
      phone: "Same on a phone.",
      never: ["Another slot row"],
    },
    {
      id: "picture-choice",
      level: "special",
      job: "One picture from a row of them (your icon)",
      names: ["PictureChoice"],
      options: [
        "48px disc, `tint` on a type's wash, the pick ringed in the blue",
        "`sm` 32px, for a row beside other things (who fights, one on one)",
        "`still` the same disc with nothing to pick (who is out, in a whole battle)",
      ],
      phone: "`sm` gets a 44px tap below 768px.",
      never: ["A raw `<button>` with a ring"],
    },
  ],
};
