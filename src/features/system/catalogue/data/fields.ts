import type { CatalogueFamily } from "../types";

export const fields: CatalogueFamily = {
  id: "fields",
  title: "Fields and selects",
  intro:
    "Every field shares one surface (`ui/field-surface.ts`): white with a 1.5px outline, the same on the wall and inside a card, sheet or dialog. 48px pill in a form, 36px inside a filter bar (`FilterBarControls` sets it).",
  entries: [
    {
      id: "field",
      job: "A field with its label, note and error",
      names: [
        "Field",
        "FieldLabel",
        "FieldDescription",
        "FieldError",
        "FieldGroup",
        "FieldLegend",
        "FieldSet",
        "FieldContent",
      ],
      options: ["Lays out a field's words around its control"],
      phone: "Same on a phone.",
      never: ["A hand-built label stack"],
    },
    {
      id: "field-grid",
      job: "Lay a form's fields out",
      names: ["FieldGrid"],
      options: [
        "Two columns from 640px, one on a phone, 16px apart: a field, a select or a `segment` switch with `fullWidth` takes one column",
      ],
      phone: "One column below 640px.",
      never: ["A `flex-wrap` row, or a field alone across the row"],
    },
    {
      id: "label",
      job: "A bare label",
      names: ["Label"],
      options: ["For a control outside a `Field`"],
      phone: "Same on a phone.",
      never: ["A styled `span` as a label"],
    },
    {
      id: "input",
      job: "Type a line",
      also: ["text field", "text box"],
      names: ["Input"],
      options: [
        "48px pill",
        "16px words on phones, 15px from 640px",
        "read-only it turns quiet (ink-2, no caret)",
      ],
      phone:
        "16px words below 640px, so the phone doesn't zoom in, and 15px above.",
      never: ["A raw `input` with its own corner or height"],
    },
    {
      id: "password-input",
      job: "Type a password",
      names: ["PasswordInput"],
      options: ["An `Input` with a Show toggle"],
      phone: "16px words below 640px, as `Input`.",
      never: ["A second password field look"],
    },
    {
      id: "textarea",
      job: "Type a paragraph",
      also: ["multiline text field"],
      names: ["Textarea"],
      options: [
        "Grows with its words from 96px, 24px corners",
        '`size="lg"` starts at 128px for a note written at length',
      ],
      phone: "16px words below 640px, as `Input`.",
      never: ["A raw `textarea`"],
    },
    {
      id: "input-group",
      job: "Search, or a field with a button inside",
      names: [
        "InputGroup",
        "InputGroupAddon",
        "InputGroupButton",
        "InputGroupInput",
      ],
      options: [
        "One outlined pill holding the field and its icon, unit or button",
        "`size` `default` 48px, `sm` 36px, `sm-phone` 36px on phones and 48px from 768px",
      ],
      phone:
        "16px words below 640px. `sm-phone` is 36px below 768px and 48px above.",
      never: [
        "An icon laid over an `Input` by hand",
        "a unit or icon laid over an `Input` with padding",
      ],
    },
    {
      id: "search-control",
      job: "A list's search",
      names: ["SearchControl"],
      options: [
        "36px in a filter bar and on phones, 48px elsewhere",
        "clear button inside",
      ],
      phone: "36px below 768px everywhere, its field taking a 44px tap.",
      never: ["A separate search field look"],
    },
    {
      id: "select-control",
      job: "Choose one from a list",
      also: ["dropdown"],
      names: ["SelectControl"],
      options: [
        "Options with `icon`, `description`, `info`",
        "a search inside from 10 options",
        "`size` `default` 48px or `sm` 36px (automatic in a filter bar)",
        "trigger variants `default`, `ghost` (a filter that shows when it is changed), `card` (a tall picker card), `paper` (a pill on a picture), `trail` (a picker in the page trail)",
      ],
      phone:
        'The list opens as a sheet from the bottom below 768px, or as a step inside the sheet it was opened from. A 36px trigger gets a 44px tap. An option\'s `info` opens from an "i" at its end, not on hover.',
      never: ["A raw `Select` built per screen", "a hand-drawn trigger"],
    },
    {
      id: "select",
      job: "The select primitive",
      names: [
        "Select",
        "SelectTrigger",
        "SelectValue",
        "SelectContent",
        "SelectGroup",
        "SelectItem",
        "SelectLabel",
        "SelectScrollUpButton",
        "SelectScrollDownButton",
      ],
      options: [
        "Used inside `SelectControl` and the few pickers that need their own rows",
      ],
      phone:
        "The list opens as a sheet from the bottom below 768px, or as a step inside the sheet it was opened from.",
      never: ["A trigger with its own corner, height or fill"],
    },
    {
      id: "combobox",
      job: "Choose from a long list with typing",
      also: ["autocomplete", "typeahead"],
      names: [
        "Combobox",
        "ComboboxTrigger",
        "ComboboxInput",
        "ComboboxContent",
        "ComboboxList",
        "ComboboxItem",
        "ComboboxGroup",
        "ComboboxLabel",
        "ComboboxCollection",
        "ComboboxEmpty",
        "ComboboxValue",
      ],
      options: ["The field surface, 48px pill like a select"],
      phone:
        "The list opens as a sheet from the bottom below 768px, with room for a long list, or as a step inside the sheet it was opened from.",
      never: ["A `ComboboxTrigger` given its own box"],
    },
    {
      id: "hover-info",
      job: "A picked value's details on hover",
      names: ["HoverInfo"],
      options: ["Wraps a field", "shows the value's card on hover only"],
      phone:
        'Hover only, so a touch screen never shows it. The list\'s own "i" says the same.',
      never: ["A tooltip built per field"],
    },
    {
      id: "move-slot-select",
      job: "A move in one of four slots",
      names: ["MoveSlotSelect", "MoveSlotGrid"],
      from: "mainline/shared",
      options: ["The four moves of a build"],
      phone:
        "The four slots stack in one column below 640px. Each list opens as a sheet or a step, as `SelectControl`.",
      never: ["Another move picker"],
    },
    {
      id: "pokemon-build-section",
      job: "A Pokémon's build in a sheet",
      names: ["PokemonBuildSection"],
      from: "mainline/shared",
      options: [
        '"Add build details" opens ability, nature, gender, held item and four moves in place',
        "`known` for what the sheet has before the rest loads",
        "Add Pokémon and a Plan's slot",
      ],
      phone: "Its fields stack in one column below 640px.",
      never: ["Build fields laid out per sheet"],
    },
    {
      id: "nature-effect",
      job: "Choose a nature or an item",
      names: ["NatureEffect"],
      use: "`NatureEffect` for the line, the options from `toNatureOptions` and `toItemOptions`",
      options: ["Feed `SelectControl`"],
      phone:
        "The line is the same. The list it is picked from opens as a sheet or a step, as `SelectControl`.",
      never: ["A hand-built nature list"],
    },
    {
      id: "date-picker",
      job: "A day",
      names: ["DatePicker"],
      use: "`DatePicker`, built on `Calendar`",
      options: ["Clearable field that opens a calendar"],
      phone:
        "Below 1024px the calendar opens in a sheet from the bottom, its 44px days filling the width.",
      never: ["A raw date input"],
    },
    {
      id: "number-stepper",
      job: "A whole number",
      names: ["NumberStepper"],
      options: ["Field with − and +"],
      phone:
        "Stays 36px. The number and both buttons get a 44px tap below 768px.",
      never: ["A raw number input"],
    },
    {
      id: "edited-mark",
      job: "A field changed but not saved",
      names: ["EditedMark"],
      options: [
        "A dot on the label",
        "`UnsavedChangesFooter` lists the changes",
      ],
      phone: "Same on a phone.",
      never: ["A coloured label"],
    },
  ],
};
