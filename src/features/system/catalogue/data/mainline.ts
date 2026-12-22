import type { CatalogueFamily } from "../types";

export const mainline: CatalogueFamily = {
  id: "mainline",
  title: "Mainline pieces",
  intro:
    "From `src/modules/mainline/shared/components`, shared by Plays, Plans, Collection and Statistics. Product modules never import each other, so a piece two of them need moves here.",
  entries: [
    {
      id: "play-row",
      job: "A Play as a row",
      names: ["PlayRow"],
      options: ["A link that opens the Play, or a plain tile"],
      phone:
        "The cover takes the small corner below 768px. Nothing else changes.",
      never: ["A hand-built Play row"],
    },
    {
      id: "play-row-more",
      job: "The last row of a short list of Plays, opening them all",
      names: ["PlayRowMore"],
      options: ["Laid out like `PlayRow`, a round mark in the cover's slot"],
      phone: "Same on a phone.",
      never: ['A hand-built "See all" tile'],
    },
    {
      id: "play-team-list",
      job: "Plays with their current teams",
      names: ["PlayTeamList"],
      options: ["Each a card that opens the Play"],
      phone: "Same on a phone.",
      never: ["Another list of Plays"],
    },
    {
      id: "team-strip",
      job: "A team's six slots at a glance",
      names: ["TeamStrip"],
      options: ["`strip` six in a row", "open slots dashed"],
      phone:
        "`strip` stays six across, 6px apart. `board` stays three across, 6px apart below 640px and 8px above.",
      never: ["Avatars laid out by hand"],
    },
    {
      id: "card-menu-slot",
      job: 'The "⋯" menu on a card you open',
      names: ["CardMenuSlot"],
      options: ["`foot` or `top`"],
      phone: "Same on a phone.",
      never: ["A menu button placed by hand"],
    },
    {
      id: "pokemon-sheet-art",
      job: "A Pokémon's sheet head",
      names: ["PokemonSheetArt"],
      options: ["Art on its tint, title beside it, its actions under"],
      phone:
        "80px below 640px, 110px above. `inset`, the bottom sheet's, is 84px.",
      never: ["A hand-built sheet head"],
    },
    {
      id: "favourite-pokemon-card",
      job: "A favourite Pokémon",
      names: ["FavouritePokemonCard"],
      options: ["Opens its sheet", '"No Plays yet" if it was never on a team'],
      phone: "Same on a phone.",
      never: ["Another favourite card"],
    },
    {
      id: "matchup-member-sprite",
      job: "A Pokémon in a matchup chart",
      names: ["MatchupMemberSprite"],
      options: ["Plain art, the first letter without it"],
      phone: "Same on a phone.",
      never: ["A sticker in the chart"],
    },
    {
      id: "defensive-matchups-table",
      job: "The defensive matchups, as a table or a list",
      names: ["DefensiveMatchupsTable", "DefensiveMatchupsList"],
      options: ["Table from tablets, list on phones"],
      phone:
        "The list takes the table's place below 768px: a row per type to watch, each opening in place, and See all for the rest.",
      never: ["A second matchup table"],
    },
    {
      id: "type-matchup-cell",
      job: "One cell of a matchup chart",
      names: ["TypeMatchupCell", "TypeMatchupLegend", "TypeMatchupPressureTag"],
      options: ["Meaning tints, 4× singled out"],
      phone: "Same on a phone.",
      never: ["Cells coloured by hand"],
    },
    {
      id: "type-coverage-chip",
      job: "One type in a team's coverage",
      names: ["TypeCoverageChip"],
      options: ["The type's chip, or dashed for a gap"],
      phone: "Same on a phone.",
      never: ["A coverage chip by hand"],
    },
    {
      id: "type-name",
      job: "A type named in a sentence or heading a row",
      names: ["TypeName"],
      options: ["`sm` in a sentence, `md` heading a row"],
      phone: "Same on a phone.",
      never: ["A dot and a word by hand"],
    },
    {
      id: "type-tally-strip",
      job: "A type's tally as a strip",
      names: ["TypeTallyStrip"],
      options: ["Weak in wine, resists in green"],
      phone: "Phones only, in each row of `DefensiveMatchupsList`.",
      never: ["A bar by hand"],
    },
    {
      id: "data-note",
      job: "What this browser risks for your data",
      names: ["DataNote"],
      options: ["In-app browsers and Safari without the Home Screen"],
      phone:
        "Safari's warning shows only on an iPhone or iPad without the Home Screen app.",
      never: ["A warning per page"],
    },
    {
      id: "codex-entry-link",
      job: "Open a Pokémon's Codex entry from a sheet you fill in",
      names: ["CodexEntryLink"],
      options: [
        "A `secondary` button in Add Pokémon's head: a new tab in a browser, in place in the installed app",
      ],
      phone:
        "In the installed app it opens in place. A phone's browser opens a new tab, as a computer does.",
      never: ["A plain link that drops what was typed"],
    },
  ],
};
