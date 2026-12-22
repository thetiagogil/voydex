/*
 * What `check-component-copies.mjs` finds and lets through, each with its
 * answer. A name that is no longer found fails, so a merge removes its line.
 */

/* Copies from before the check, each group with the issue that merges it. */
export const known = [
  {
    issue: 591,
    pieces: [
      "LibraryDeleteDialog",
      "PlanActionsMenu",
      "PlannerRemoveDialog",
      "PlannerSlotSheet",
      "PlannerSwitchDialog",
      "PlannerUnlockDialog",
      "PlaySettingsDangerSection",
      "StartFreshButton",
    ],
  },
  { issue: 592, pieces: ["PokemonDetailHead", "SiteSectionHead"] },
  { issue: 593, pieces: ["PlanActionsMenu", "PlayActionsMenu"] },
  { issue: 594, pieces: ["AreaHead"] },
  /* A choice with a radio, words and a line under them, written five times. */
  {
    issue: 607,
    pieces: [
      "PlayStatusDialog",
      "PlayStatusRadioGroup",
      "SettingsAccountRestoreDialog",
      "SettingsImportDialog",
      "StoryMilestoneDecisionRadioGroup",
    ],
  },
];

/* Pieces that look like copies and aren't, with why. */
export const alike = [
  {
    why: "Menus of different things, whose rows share no action. The shared part is `DropdownMenu`.",
    pieces: [
      "AreaMenu",
      "PlayActionsMenu",
      "PokedexProgressEntrySection",
      "StoryMilestoneActions",
      "TeamMemberQuickSheet",
    ],
  },
  {
    why: "One names a new tag, preset or rule, the other shows a rule you have, with where it is used and Delete.",
    pieces: ["LibraryNameDialog", "LibraryRuleDetails"],
  },
  {
    why: "One asks for a name, the other shows a tag you have, with where it is used and Delete.",
    pieces: ["LibraryTagDetails", "NameDialog"],
  },
  {
    why: "The two Pokémon a comparison is about, side by side: no title to give a `SectionHead`.",
    pieces: ["TeamPlanCompareHead"],
  },
  {
    why: "The label over a group of a picker's options.",
    pieces: ["PokemonDetailSpeciesSelectorGroupHeader"],
  },
  {
    why: "Folds the Play's head away on a phone. It draws nothing itself.",
    pieces: ["PlayPhoneHead"],
  },
  {
    why: "A stop's mark on the timeline's line, beside the `RangeHeading` it is given.",
    pieces: ["PlayTimelineHead"],
  },
];

/* Shared parts made to be filled: what a screen puts in one is its own. */
export const filled = [
  {
    why: "A tip's parts are its words, and each tip is about another thing.",
    pieces: ["TipCard"],
  },
  {
    why: "Each list has its own filters.",
    pieces: ["FilterToolbar"],
  },
];
