import type { CatalogueFamily } from "../types";

export const pokemonAndGames: CatalogueFamily = {
  id: "pokemon-and-games",
  title: "Pokémon and games",
  intro:
    "From `src/modules/reference`. Two Pokémon cards, by whose it is: one you look up is a `PokemonCard`, and one that is yours is a `PokemonCollectorCard`.",
  home: "src/modules/reference",
  guides: [
    {
      question: "Which Pokémon card?",
      picks: [
        { when: "One you look up", id: "pokemon-card" },
        { when: "One you look up, opening its page", id: "pokemon-card-link" },
        { when: "One that is yours", id: "pokemon-collector-card" },
        {
          when: "One that is yours, with everything recorded on it",
          id: "pokemon-wide-card",
        },
        { when: "A place still open", id: "pokemon-empty-slot" },
      ],
    },
    {
      question: "Which Pokémon picture?",
      picks: [
        { when: "Small, almost everywhere", id: "pokemon-avatar" },
        { when: "Small, with its name and number", id: "pokemon-tile" },
        {
          when: "Big, with its name in words beside it",
          id: "pokemon-portrait",
        },
      ],
    },
  ],
  entries: [
    {
      id: "pokemon-card",
      job: "A Pokémon you look up (Codex, Planner pool)",
      names: ["PokemonCard"],
      options: ["White with a thin line", "marks on the number line"],
      phone: "Same on a phone.",
      never: ["A collector card for a Pokémon that isn't yours"],
    },
    {
      id: "pokemon-card-link",
      job: "A Pokémon card that opens its page, and their grid",
      names: ["PokemonCardLink", "PokemonCardGrid"],
      options: [
        "`md` in a list, `sm` where room is short",
        "the grid fades cards in on scroll",
      ],
      phone:
        "The grid is three across below 640px, then as many 128px columns as fit.",
      never: ["A `Link` wrapped round a card by hand"],
    },
    {
      id: "pokemon-collector-card",
      job: "A Pokémon that is yours (Collection, a Play's team, a Plan's team)",
      names: ["PokemonCollectorCard"],
      options: [
        "All in its type's colour",
        "`colour` the whole card in another colour, its side's in a battle (its type badges keep theirs)",
        "`missing`, `past` and pending states",
      ],
      phone:
        "A narrow card says its name at 13px and its types as icons alone. A team's grid is three across from 360px, two below that. The Collection's is two across, three from 640px, then as many as fit from 768px.",
      never: ["A `PokemonCard` for one of yours"],
    },
    {
      id: "pokemon-wide-card",
      level: "special",
      job: "A Pokémon that is yours with its facts and moves on the card (Team's Compact view)",
      names: ["PokemonWideCard"],
      options: [
        "The collector card's frame and colour, laid on its side",
        "slots for a ball, a line, marks, facts and moves",
        "the whole card opens it, and tips on it keep working",
      ],
      phone:
        "Not used on a phone, where a team is collector cards. Under 480px wide its moves stand under its facts.",
      never: ["A row or a table of a team's details drawn on a screen"],
    },
    {
      id: "collector-card-root",
      level: "inside",
      job: "The face every collector card shares",
      names: [
        "CollectorCardRoot",
        "CollectorCardFace",
        "CollectorCardName",
        "CollectorCardGlint",
        "CollectorCardGhost",
      ],
      use: "`CollectorCardRoot`, `CollectorCardFace`, `CollectorCardName`, `CollectorCardGlint`, `CollectorCardGhost` (an open slot's unseen size)",
      options: [
        "Frame, container and glint for Pokémon and game collector cards",
      ],
      phone:
        "The name is 13px where the card is under 120px wide, as three across on a phone.",
      never: ["A frame drawn by hand"],
    },
    {
      id: "pokemon-empty-slot",
      job: "An open team or Plan slot",
      names: ["PokemonEmptySlot"],
      options: [
        "Dashed tile, as tall as a collector card",
        "`size` `wide` beside a `PokemonWideCard`",
        "a button when it adds one",
      ],
      phone:
        "As tall as the collector cards beside it, so it follows their size.",
      never: ["A dashed box by hand"],
    },
    {
      id: "pokemon-avatar",
      job: "The one small Pokémon",
      names: ["PokemonAvatar", "PokemonAvatarTile", "PokemonAvatarSlot"],
      options: [
        "Art on a round pale tint of its first type",
        "`colour` the tint in another colour, its side's in a battle",
        "`PokemonAvatarTile` is a button that opens it over the page, or adds it to a team (`disabled` while it can't)",
        "an open slot is a dashed ring of the same size",
        '`ground="none"` for the bare art, a mark in a line',
      ],
      phone:
        "`PokemonAvatarTile` gets a tap 4px past its edge below 768px, so six across still reach 44px.",
      never: ["A round picture by hand"],
    },
    {
      id: "pokemon-picture",
      level: "inside",
      job: "The bare round picture",
      names: ["PokemonPicture", "PokemonPictureSlot"],
      options: ["Drawn by the avatar and the tip"],
      phone: "Same on a phone.",
      never: ["A second round picture"],
    },
    {
      id: "pokemon-portrait",
      level: "special",
      job: "A big picture where words say its name and types",
      names: ["PokemonPortrait"],
      options: ["Art on its type tint, the first letter without art"],
      phone: "Same on a phone.",
      never: ["A portrait that opens a tip"],
    },
    {
      id: "pokemon-tile",
      level: "special",
      job: "A small tile in a list (Planner)",
      names: ["PokemonTile"],
      options: ["Name and number, its tip"],
      phone: "Same on a phone.",
      never: ["Another small Pokémon tile"],
    },
    {
      id: "pokemon-shown-name",
      level: "inside",
      job: "A name that shows less than it means",
      names: ["PokemonShownName"],
      options: ["Reads the form's full name"],
      phone: "Same on a phone.",
      never: ["Two names typed by hand"],
    },
    {
      id: "gender-icon",
      level: "special",
      job: "A Pokémon's gender",
      names: ["GenderIcon"],
      options: ["`labelled` to read the word"],
      phone: "Same on a phone.",
      never: ["♂ and ♀ as text"],
    },
    {
      id: "pokemon-type-icon",
      job: "A type's icon, mark or badge",
      names: ["PokemonTypeIcon", "PokemonTypeMark", "PokemonTypeBadge"],
      options: ["In the current text colour"],
      phone: "Same on a phone.",
      never: ["A type colour typed by hand"],
    },
    {
      id: "pokemon-type-list",
      job: "A Pokémon's types",
      names: ["PokemonTypeList"],
      options: ["In slot order"],
      phone: "Same on a phone.",
      never: ["Badges mapped by hand"],
    },
    {
      id: "move-category-icon",
      level: "special",
      job: "A move's category",
      names: ["MoveCategoryIcon"],
      options: [
        "Voydex's own wide icon in the kind's colour, its name in a tip",
      ],
      phone: "Same on a phone.",
      never: ["The category typed as words with a colour"],
    },
    {
      id: "move-rows",
      job: "A Pokémon's moves to read (Team, a Story opponent)",
      names: ["MoveRows"],
      options: [
        "One 52px row per move on its type's tint, 14px corners",
        "`sm` 36px, as many across as fit, on a card that shows a whole team",
        "the whole row opens its `MoveTip`",
      ],
      phone: "One column below 640px, two above.",
      never: ["Move rows or a tip trigger drawn per screen"],
    },
    {
      id: "opponent-avatar",
      level: "special",
      job: "A trainer you battle",
      names: ["OpponentAvatar"],
      options: [
        "Portrait on a disc tinted by their type, initials without one",
      ],
      phone: "Same on a phone.",
      never: ["A portrait by hand"],
    },
    {
      id: "game-cover",
      job: "A game's box",
      names: ["GameCover"],
      options: ["Keeps each platform's shape", "a 3:4 stand-in"],
      phone:
        "Smaller below 640px: `header` 72px tall (100px above), `token` 80px (96px), `shelf` 90px (124px). `hero` is 110px wide below 768px, 284px tall above. `row` takes the small corner below 768px. `bar` is only for the phone's title bar.",
      never: ["A raw image"],
    },
    {
      id: "game-option-cover",
      level: "special",
      job: "A game's box in a picker option",
      names: ["GameOptionCover"],
      options: ["For `SelectControlOption.icon`"],
      phone: "Same on a phone.",
      never: ["A cover sized by hand in a list"],
    },
    {
      id: "game-shelf-card",
      job: "A game card, and their grid",
      names: ["GameShelfCard", "GameShelfGrid"],
      options: ["With `count`, a collector card for a game you played"],
      phone:
        "The cover's stage is 120px tall below 640px, 148px above. The grid is two across below 640px.",
      never: ["A hand-built game card"],
    },
    {
      id: "pokemon-type-filter",
      job: "A Pokémon type filter",
      names: ["PokemonTypeFilter"],
      options: ["One dot per type", "picking one fades the others"],
      phone:
        "The same dots. In a `FilterToolbar` they sit in the Filters sheet below 1280px.",
      never: ["A hand-built type row"],
    },
    {
      id: "game-shelf-picker",
      level: "special",
      job: "A game from covers",
      names: ["GameShelfPicker"],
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
      level: "special",
      job: "A Pokémon's form",
      names: ["PokemonFormMenu"],
      options: ["Rows with art, name, class and types"],
      phone:
        "Opens as a sheet from the bottom below 768px, as `SelectControl`.",
      never: ["A select of form names"],
    },
    {
      id: "nature-effect",
      level: "special",
      job: "Choose a nature or an item",
      names: ["NatureEffect"],
      use: "`NatureEffect` for the line, the options from `toNatureOptions` and `toItemOptions`",
      options: ["Feed `SelectControl`"],
      phone:
        "The line is the same. The list it is picked from opens as a sheet or a step, as `SelectControl`.",
      never: ["A hand-built nature list"],
    },
    {
      id: "pokemon-tip",
      job: "A Pokémon's tip",
      names: ["PokemonTip", "PokemonTipCard"],
      options: [
        "Picture, name, number or level, types, on its first type's colour",
      ],
      phone:
        "Hover and focus only, so a touch screen doesn't show it: a tap opens what the picture opens.",
      never: ["A Pokémon tip built per screen"],
    },
    {
      id: "region-map",
      level: "special",
      job: "A region's map with a journey on it",
      names: ["RegionMap"],
      options: [
        "Walked roads blue, tunnels dotted, the open place red with its name",
        "Names are off at first: only where you are, the open place and the lit ones wear theirs. The Names button on its corner shows every name, and the device remembers it for every map",
        "`tip` on a place shows a tip card about it under the pointer and on focus",
        "A town is a round picture: buildings for a city, houses for the rest, blue once you've been there",
        "`marks` on a place in a white pill, in place of its picture. With `marksName` (Milestones) they are off at first and a button by Names shows them, kept on the device",
        "`tags` for what is inside the open town",
        "`litSlugs` lights places in a soft red that fades out and back",
        "`here` stands a picture over where you are",
        "`shownSlug` moves the map to a place picked in a list beside it",
        "A map of two regions (Johto, then Kanto) draws them side by side, joined by the road between them, with a switch on its corner that slides from one to the other: it opens on your region, a place opened or shown slides to its region, and the switch counts each region's lit places",
        "`pointedSlug` draws a place pointed at in a list as the open one, without moving the map",
        "A `plain` place is drawn with its name and is no button (a map that only shows where things are)",
      ],
      phone:
        "Never drawn smaller than 640px wide for each region (wider for one with more squares across, such as Hoenn): in less room it opens centred on `here`, or with no `here` on the lit places, drags, and a round button comes back to `here`. A touch shows no tip: a tap opens the place.",
      never: ["A map drawn per screen", "A game's own map image"],
    },
    {
      id: "move-tip",
      level: "special",
      job: "A move's tip",
      names: ["MoveTip"],
      options: ["As the game plays it"],
      phone: "The same card. `MoveRows` opens it on a tap.",
      never: ["A move tip built per screen"],
    },
  ],
};
