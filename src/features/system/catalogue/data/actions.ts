import type { CatalogueFamily } from "../types";

export const actions: CatalogueFamily = {
  id: "actions",
  title: "Actions and links",
  intro:
    "Something you press that does or opens something. Words that only go somewhere are a link, never a button.",
  home: "src/shared/components/actions",
  guides: [
    {
      question: "Which button or link?",
      picks: [
        { when: "The page's one main action", id: "main-button" },
        { when: "Any other action", id: "button" },
        { when: "Words that only go somewhere", id: "text-link" },
        {
          when: "Goes somewhere, but has to look like a button",
          id: "button-link",
        },
        { when: "Back to where you came from", id: "back-link" },
      ],
    },
  ],
  seeAlso: ["section-more-link"],
  entries: [
    {
      id: "main-button",
      job: "The page's main action",
      names: ["Button"],
      use: "`Button` (`ui/button.tsx`)",
      options: [
        "`default`: solid red on a soft shadow, words 15px, 36px",
        "`lg` 48px only beside fields",
      ],
      phone: "Drawn the same. Its tap reaches 44px below 768px.",
      never: [
        "Two red buttons in one place",
        "a red button that isn't the main action",
      ],
    },
    {
      id: "button",
      job: "Any other action",
      names: ["Button"],
      options: [
        "`secondary` the quiet outlined action (and a switch with `aria-pressed`)",
        "`destructive` an action that removes, words in wine",
        "`quiet` a small tool beside a section's title or at a list's foot",
        "`inverse` an action on the red top bar",
        "`ghost` bare words or icon inside something that already has an outline",
        "`trail` a picker in the page trail",
        "`bar` a white icon on the phone's red title bar (use `PhoneBarButton` or `PhoneBarLink`)",
        "sizes `default` 36px, `lg` 48px, `icon` 36px, `icon-xs` 28px, `icon-lg` 48px (only the + in a Play's phone bottom bar), all pills, their tap reaching 44px on phones",
        "`wrap` lets a long label (a milestone's name) wrap on phones",
        "`pending` while its action runs: presses ignored at once, then after 200ms a `Spinner` in its icon's place, words unchanged and at full strength (never pale)",
      ],
      phone:
        "Drawn the same. Every size under 48px gets a 44px tap below 768px (`trail` reaches 12px past its words). `wrap` lets the label wrap below 640px only.",
      never: [
        "A raw `button` with its own corner, fill or height",
        "a height, corner or padding class on a `Button`",
        'a spinner or "Saving…" put in by hand',
      ],
    },
    {
      id: "button-link",
      job: "A link styled as a button",
      names: ["Button"],
      use: "`Button` with `render={<Link />}`, or `buttonVariants()` on a `Link`",
      options: ["The same variants and sizes as `Button`"],
      phone: "Drawn the same, with a button's 44px tap below 768px.",
      never: ["Typing the button's classes by hand"],
    },
    {
      id: "button-group",
      level: "special",
      job: "Buttons that belong together",
      names: ["ButtonGroup"],
      options: ["Joins its buttons into one outlined group"],
      phone: "Same on a phone. Its buttons keep their own 44px tap.",
      never: ["A hand-built row with shared borders"],
    },
    {
      id: "text-link",
      job: "Words that go somewhere",
      names: ["TextLink"],
      options: [
        "`tone` `action` or `quiet`",
        '`arrow="forward"` for onward',
        "`standalone` on its own line, 36px tall",
        '`size="sm"` 13px for a short link alone in a tight place (beside a field\'s label, in a tip)',
        '`tone="inherit"` takes the sentence\'s colour (a warning), underlined',
      ],
      phone:
        "`standalone` gets a 44px tap below 768px. In a sentence it stays as it is.",
      never: [
        '`Button` `variant="link"` (`design:check` fails on it)',
        "a bare `a` with its own colour",
        "a text size or colour set on a `TextLink`",
      ],
    },
    {
      id: "back-link",
      job: "The way back",
      names: ["BackLink"],
      options: [
        "Outlined button with the back arrow that says where it leads",
        "`lg` beside a form's `lg` action",
      ],
      phone:
        "Drawn the same, with a 44px tap below 768px (`lg` is 48px already).",
      never: ['A link reading only "Back"'],
    },
    {
      id: "link",
      level: "special",
      job: "An app link",
      names: ["Link"],
      use: "`Link` (`shared/components/actions/link.tsx`)",
      options: ["The app's own link with its prefetch rules"],
      phone: "Same on a phone.",
      never: ["Next.js's `Link` imported directly"],
    },
    {
      id: "corner-remove-button",
      level: "special",
      job: "Remove a card from a set",
      names: ["CornerRemoveButton"],
      options: [
        "The × on a card's or tag's top-right corner: the `secondary` `icon-xs` button (28px), centred 4px in from the corner, shown on hover, focus and touch",
      ],
      phone:
        "A touch screen has no hover, so the × is always shown, with a tap of about 44px.",
      never: ["A hand-drawn × bubble"],
    },
    {
      id: "reset-list-button",
      level: "special",
      job: "Put a list back as it opens",
      names: ["ResetListButton"],
      options: ["Quiet button in an empty list and under the toolbar"],
      phone: "Drawn the same, with a 44px tap below 768px.",
      never: ["A hand-built Clear filters button"],
    },
    {
      id: "avatar-button",
      level: "special",
      job: "A button that is a picture (your icon on the bar)",
      names: ["AvatarButton"],
      options: [
        "36px sticker in its white band",
        "the picture dims through `group-hover/avatar`",
      ],
      phone: "Same on a phone.",
      never: ["A raw `<button>` round an avatar"],
    },
    {
      id: "plain-button",
      level: "special",
      job: "Words or marks that open something, where a pill is too loud",
      names: ["PlainButton"],
      options: [
        "`inline` quiet text in a line (a Play's trainer, playtime), padding pulled back",
        "`marks` a few marks that open a tip, 28px with a 44px reach on phones",
      ],
      phone:
        "`marks` stays 28px and gets a 44px tap below 768px. `inline` stays as it is.",
      never: ["A raw `<button>` with a tint"],
    },
    {
      id: "tile-button",
      level: "special",
      job: "A grey tile you can press (a region in Statistics)",
      names: ["TileButton"],
      options: [
        "Words stacked in the middle",
        "an open place beside it is an `empty-slot` box",
      ],
      phone: "Same on a phone.",
      never: ["A raw `<button>` drawn as a tile"],
    },
  ],
};
