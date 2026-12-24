import type { CatalogueFamily } from "../types";

export const tips: CatalogueFamily = {
  id: "tips",
  title: "Tips",
  intro:
    "What shows for the thing under the pointer. Never the browser's `title` attribute or an SVG `<title>`. A tip says what the screen doesn't already show.",
  home: "src/shared/components/tips",
  guides: [
    {
      question: "Which tip?",
      picks: [
        { when: "The name of an icon", id: "icon-tip" },
        { when: "More to say about the thing itself", id: "tip-card" },
        { when: "Words that need explaining", id: "explanatory-tip" },
        { when: "The rest of a cut list", id: "more-tip" },
        { when: "A Pokémon", id: "pokemon-tip" },
      ],
    },
  ],
  seeAlso: ["pokemon-tip", "move-tip"],
  entries: [
    {
      id: "icon-tip",
      job: "A bare name or short reason on hover and focus",
      also: ["tooltip"],
      names: ["IconTip"],
      options: [
        "A white tag",
        "`keys` adds the quick key that does the same, each key drawn as one after the label",
      ],
      phone:
        "Hover and focus only, so a touch screen doesn't show it. The trigger keeps its own name.",
      never: ["`title` (`design:check` fails on it)"],
    },
    {
      id: "tip-card",
      job: "More to say: a card in the colour of what it is about",
      names: [
        "TipCard",
        "TipHead",
        "TipTitle",
        "TipBody",
        "TipText",
        "TipNote",
        "TipScroll",
        "TipRule",
        "TipLine",
        "TipMarks",
        "TipRows",
        "TipRow",
        "TipJoin",
        "TipFigures",
        "TipRating",
        "TipNamed",
        "TipChip",
      ],
      use: "`TipCard` with `TipHead`, `TipTitle`, `TipBody`, `TipText`, `TipNote`, `TipScroll`, `TipRule`, `TipLine`, `TipMarks`, `TipRows`, `TipRow`, `TipJoin`, `TipFigures`, `TipRating`, `TipNamed`, `TipChip`",
      options: [
        "One strength of colour: a type, a verdict's tone, else the blue",
      ],
      phone:
        "The same card. One as wide as its words stops at 288px below 768px, 384px above.",
      never: ["A popover with hand-built content"],
    },
    {
      id: "tooltip",
      level: "special",
      job: "What opens a tip card",
      names: ["Tooltip", "TooltipTrigger", "TooltipContent", "TooltipProvider"],
      options: [
        "Opens a `TipCard` from anything: `Tooltip`, `TooltipTrigger`, then the card",
        "shared delay, no arrow",
      ],
      phone:
        "Hover and focus only, so a touch screen doesn't show it. What must be read there goes in an `ExplanatoryTip`.",
      never: ["Its own look per screen"],
    },
    {
      id: "explanatory-tip",
      job: 'An "i" that explains',
      names: ["ExplanatoryTip", "TipWords"],
      use: "`ExplanatoryTip`, `TipWords` (a name in a line that opens a tip), `TipWordsButton` (words that are a control)",
      options: [
        "Plain words become a card with only an inside",
        "inside a list row it never takes focus",
        "`triggerVariant` `mark` for a small picture that stands for the words (a ball)",
      ],
      phone: "Opens on a tap. The words or the mark reach 44px below 768px.",
      never: ["A hand-drawn info dot"],
    },
    {
      id: "option-tip",
      level: "inside",
      job: "An option's tip in a list",
      names: ["OptionTip"],
      options: ["Quiet while the list scrolls under a still pointer"],
      phone:
        "The row's tap picks it, so the tip opens from a faint \"i\" at the row's end.",
      never: ["A tooltip per option"],
    },
    {
      id: "more-tip",
      level: "special",
      job: "The rest of a cut list in a tip",
      names: ["MoreTip"],
      options: ['"10 other types" opens a tip card'],
      phone: "Opens on a tap, the words reaching 44px tall below 768px.",
      never: ['A hand-built "+10"'],
    },
    {
      id: "tip-scope",
      level: "inside",
      job: "Inside a tip already",
      names: ["TipScope"],
      options: ["Stops a Pokémon inside a tip opening its own tip"],
      phone: "Same on a phone.",
      never: ["Nested tips"],
    },
  ],
};
