import type { CatalogueFamily } from "../types";

export const pokemonAndGames: CatalogueFamily = {
  id: "pokemon-and-games",
  title: "Pokémon and games",
  intro:
    "From `src/modules/reference`. Two Pokémon cards, by whose it is: one you look up is a `PokemonCard`, and one that is yours is a `PokemonCollectorCard`.",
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
        "`missing`, `past` and pending states",
      ],
      phone:
        "A narrow card says its name at 13px and its types as icons alone. A team's grid is three across from 360px, two below that. The Collection's is two across, three from 640px, then as many as fit from 768px.",
      never: ["A `PokemonCard` for one of yours"],
    },
    {
      id: "collector-card-root",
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
        "a link or a button",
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
        "an open slot is a dashed ring of the same size",
      ],
      phone:
        "`PokemonAvatarTile` gets a tap 4px past its edge below 768px, so six across still reach 44px.",
      never: ["A round picture by hand"],
    },
    {
      id: "pokemon-picture",
      job: "The bare round picture",
      names: ["PokemonPicture", "PokemonPictureSlot"],
      options: ["Drawn by the avatar and the tip"],
      phone: "Same on a phone.",
      never: ["A second round picture"],
    },
    {
      id: "pokemon-portrait",
      job: "A big picture where words say its name and types",
      names: ["PokemonPortrait"],
      options: ["Art on its type tint, the first letter without art"],
      phone: "Same on a phone.",
      never: ["A portrait that opens a tip"],
    },
    {
      id: "pokemon-tile",
      job: "A small tile in a list (Planner)",
      names: ["PokemonTile"],
      options: ["Name and number, its tip"],
      phone: "Same on a phone.",
      never: ["Another small Pokémon tile"],
    },
    {
      id: "pokemon-shown-name",
      job: "A name that shows less than it means",
      names: ["PokemonShownName"],
      options: ["Reads the form's full name"],
      phone: "Same on a phone.",
      never: ["Two names typed by hand"],
    },
    {
      id: "gender-icon",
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
        "the whole row opens its `MoveTip`",
      ],
      phone: "One column below 640px, two above.",
      never: ["Move rows or a tip trigger drawn per screen"],
    },
    {
      id: "opponent-avatar",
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
  ],
};
