import type {
  PublicBadge,
  PublicPokemon,
  PublicSamplePlay,
  PublicTypeSlug,
} from "@/config/public-art";
import { frontShelfGames } from "@/features/site/data/front-shelf";
import {
  samplePlay,
  samplePlayBadges,
  samplePlayProgress,
  samplePlayTeam,
} from "@/features/site/data/sample-play";

/*
 * An example Play of every game on the front page's shelf, each late in its
 * story. A team holds only Pokémon that game has without a trade from
 * another one, in the types they have there. Every name and number is the
 * example's, drawn as copy; none of it is anyone's data.
 */
export type ExamplePlay = {
  play: PublicSamplePlay;
  progress: readonly { label: string; percent: number }[];
  team: readonly PublicPokemon[];
  trophies: ExampleTrophies;
};

/*
 * What the Play has won, in order: a gym's badge or an Alola trial's
 * Z-Crystal, or in the Legends games, which have neither, the Pokémon that
 * stand in for the gyms.
 */
export type ExampleTrophies =
  | {
      badges: readonly (PublicBadge & { name: string })[];
      kind: "badges";
      said: string;
    }
  | { kind: "pokemon"; pokemon: readonly PublicPokemon[]; said: string };

/* A Pokémon by its slug and types, the first its colour. */
type Written = `${string}:${string}`;

const toWords = (slug: string) =>
  slug
    .replace(/^(hisuian|mega)-/, "$1 ")
    .replace(/(^| )[a-z]/g, (letter) => letter.toUpperCase());

const toPokemon = (written: Written): PublicPokemon => {
  const [slug, types] = written.split(":");

  return {
    name: toWords(slug),
    slug,
    types: types.split("/") as PublicTypeSlug[],
  };
};

/* Badges by their name and type, such as `boulder:rock`. */
const badges = (written: string): ExampleTrophies => ({
  badges: written.split(" ").map((badge) => {
    const [slug, type] = badge.split(":");

    return {
      name: `${slug} badge`,
      spriteSlug: `${slug}-badge`,
      type: type as PublicTypeSlug,
    };
  }),
  kind: "badges",
  said: "All eight gym badges",
});

const kantoBadges = badges(
  "boulder:rock cascade:water thunder:electric rainbow:grass soul:poison marsh:psychic volcano:fire earth:ground",
);
const johtoBadges = badges(
  "zephyr:flying hive:bug plain:normal fog:ghost storm:fighting mineral:steel glacier:ice rising:dragon",
);
const hoennBadges = badges(
  "stone:rock knuckle:fighting dynamo:electric heat:fire balance:normal feather:flying mind:psychic rain:water",
);
const paldeaBadges = badges(
  "paldea-bug:bug paldea-grass:grass paldea-electric:electric paldea-water:water paldea-normal:normal paldea-ghost:ghost paldea-psychic:psychic paldea-ice:ice",
);
const alolaCrystals: ExampleTrophies = {
  badges: (
    [
      ["normalium-z", "normal"],
      ["fightinium-z", "fighting"],
      ["waterium-z", "water"],
      ["firium-z", "fire"],
      ["grassium-z", "grass"],
      ["rockium-z", "rock"],
      ["electrium-z", "electric"],
      ["ghostium-z", "ghost"],
    ] as const
  ).map(([spriteSlug, type]) => ({ name: spriteSlug, spriteSlug, type })),
  kind: "badges",
  said: "Eight Z-Crystals",
};

type Region = {
  /*
   * Each game's partner, which stands on its Play and leads its team, then
   * its hours and minutes played, its Story and its Pokédex.
   */
  games: Record<string, [Written, number, number, number, number]>;
  region: string;
  /* The rest of the team, the same in each of these games. */
  team: readonly Written[];
  trophies: ExampleTrophies;
};

const regions: readonly Region[] = [
  {
    games: {
      blue: ["blastoise:water", 31, 5, 91, 58],
      yellow: ["pikachu:electric", 26, 40, 86, 64],
      firered: ["arcanine:fire", 33, 18, 88, 55],
      leafgreen: ["venusaur:grass/poison", 35, 2, 92, 61],
    },
    region: "Kanto",
    team: [
      "nidoking:poison/ground",
      "lapras:water/ice",
      "snorlax:normal",
      "gengar:ghost/poison",
      "dragonite:dragon/flying",
    ],
    trophies: kantoBadges,
  },
  {
    games: {
      "lets-go-pikachu": ["pikachu:electric", 24, 36, 87, 72],
      "lets-go-eevee": ["eevee:normal", 27, 11, 90, 69],
    },
    region: "Kanto",
    team: [
      "nidoking:poison/ground",
      "lapras:water/ice",
      "snorlax:normal",
      "starmie:water/psychic",
      "dragonite:dragon/flying",
    ],
    trophies: kantoBadges,
  },
  {
    games: {
      gold: ["typhlosion:fire", 34, 5, 88, 48],
      silver: ["meganium:grass", 30, 52, 85, 51],
      heartgold: ["togekiss:normal/flying", 42, 20, 91, 57],
      soulsilver: ["umbreon:dark", 39, 44, 89, 60],
    },
    region: "Johto",
    team: [
      "ampharos:electric",
      "espeon:psychic",
      "heracross:bug/fighting",
      "lapras:water/ice",
      "dragonite:dragon/flying",
    ],
    trophies: johtoBadges,
  },
  {
    games: { crystal: ["feraligatr:water", 36, 28, 90, 54] },
    region: "Johto",
    team: [
      "suicune:water",
      "espeon:psychic",
      "heracross:bug/fighting",
      "crobat:poison/flying",
      "dragonite:dragon/flying",
    ],
    trophies: johtoBadges,
  },
  {
    games: {
      ruby: ["blaziken:fire/fighting", 32, 47, 86, 49],
      sapphire: ["swampert:water/ground", 35, 16, 88, 52],
      emerald: ["sceptile:grass", 41, 30, 93, 71],
    },
    region: "Hoenn",
    team: [
      "gardevoir:psychic",
      "aggron:steel/rock",
      "milotic:water",
      "flygon:ground/dragon",
      "manectric:electric",
    ],
    trophies: hoennBadges,
  },
  {
    games: {
      "omega-ruby": ["blaziken:fire/fighting", 37, 9, 87, 66],
      "alpha-sapphire": ["swampert:water/ground", 38, 55, 90, 63],
    },
    region: "Hoenn",
    team: [
      "gardevoir:psychic/fairy",
      "aggron:steel/rock",
      "milotic:water",
      "flygon:ground/dragon",
      "manectric:electric",
    ],
    trophies: hoennBadges,
  },
  {
    games: {
      diamond: ["torterra:grass/ground", 40, 12, 87, 53],
      pearl: ["empoleon:water/steel", 43, 38, 89, 56],
      "brilliant-diamond": ["torterra:grass/ground", 33, 25, 91, 67],
      "shining-pearl": ["empoleon:water/steel", 34, 50, 88, 62],
    },
    region: "Sinnoh",
    team: [
      "luxray:electric",
      "garchomp:dragon/ground",
      "lucario:fighting/steel",
      "roserade:grass/poison",
      "floatzel:water",
    ],
    trophies: badges(
      "coal:rock forest:grass cobble:fighting fen:water relic:ghost mine:steel icicle:ice beacon:electric",
    ),
  },
  {
    games: { platinum: ["infernape:fire/fighting", 46, 48, 92, 59] },
    region: "Sinnoh",
    team: [
      "luxray:electric",
      "garchomp:dragon/ground",
      "lucario:fighting/steel",
      "roserade:grass/poison",
      "floatzel:water",
    ],
    trophies: badges(
      "coal:rock forest:grass relic:ghost cobble:fighting fen:water mine:steel icicle:ice beacon:electric",
    ),
  },
  {
    games: {
      black: ["samurott:water", 36, 14, 89, 58],
      white: ["serperior:grass", 34, 41, 86, 55],
    },
    region: "Unova",
    team: [
      "excadrill:ground/steel",
      "chandelure:ghost/fire",
      "krookodile:ground/dark",
      "haxorus:dragon",
      "archeops:rock/flying",
    ],
    trophies: badges(
      "trio:normal basic:normal insect:bug bolt:electric quake:ground jet:flying freeze:ice legend:dragon",
    ),
  },
  {
    games: {
      "black-2": ["zoroark:dark", 38, 33, 91, 61],
      "white-2": ["emboar:fire/fighting", 40, 7, 88, 64],
    },
    region: "Unova",
    team: [
      "excadrill:ground/steel",
      "chandelure:ghost/fire",
      "krookodile:ground/dark",
      "haxorus:dragon",
      "archeops:rock/flying",
    ],
    trophies: badges(
      "basic:normal toxic:poison insect:bug bolt:electric quake:ground jet:flying legend:dragon wave:water",
    ),
  },
  {
    games: {
      x: ["greninja:water/dark", 32, 26, 90, 47],
      y: ["delphox:fire/psychic", 30, 19, 87, 50],
    },
    region: "Kalos",
    team: [
      "talonflame:fire/flying",
      "sylveon:fairy",
      "goodra:dragon",
      "tyrantrum:rock/dragon",
      "noivern:flying/dragon",
    ],
    trophies: badges(
      "bug:bug cliff:rock rumble:fighting plant:grass voltage:electric fairy:fairy psychic:psychic iceberg:ice",
    ),
  },
  {
    games: {
      sun: ["incineroar:fire/dark", 35, 57, 82, 56],
      moon: ["decidueye:grass/ghost", 37, 22, 84, 59],
      "ultra-sun": ["primarina:water/fairy", 41, 8, 81, 62],
      "ultra-moon": ["incineroar:fire/dark", 39, 46, 83, 65],
    },
    region: "Alola",
    team: [
      "vikavolt:bug/electric",
      "salazzle:poison/fire",
      "tsareena:grass",
      "kommo-o:dragon/fighting",
      "palossand:ghost/ground",
    ],
    trophies: alolaCrystals,
  },
  {
    games: { sword: ["cinderace:fire", 29, 34, 88, 60] },
    region: "Galar",
    team: [
      "corviknight:flying/steel",
      "dragapult:dragon/ghost",
      "toxtricity:electric/poison",
      "grimmsnarl:dark/fairy",
      "hatterene:psychic/fairy",
    ],
    trophies: badges(
      "galar-grass:grass galar-water:water galar-fire:fire galar-fighting:fighting galar-fairy:fairy galar-rock:rock galar-dark:dark galar-dragon:dragon",
    ),
  },
  {
    games: { shield: ["inteleon:water", 31, 49, 90, 57] },
    region: "Galar",
    team: [
      "corviknight:flying/steel",
      "dragapult:dragon/ghost",
      "toxtricity:electric/poison",
      "grimmsnarl:dark/fairy",
      "hatterene:psychic/fairy",
    ],
    trophies: badges(
      "galar-grass:grass galar-water:water galar-fire:fire galar-ghost:ghost galar-fairy:fairy galar-ice:ice galar-dark:dark galar-dragon:dragon",
    ),
  },
  {
    games: {
      "legends-arceus": ["hisuian-samurott:water/dark", 44, 15, 86, 74],
    },
    region: "Hisui",
    team: [
      "wyrdeer:normal/psychic",
      "ursaluna:ground/normal",
      "hisuian-goodra:steel/dragon",
      "hisuian-zoroark:normal/ghost",
      "luxray:electric",
    ],
    trophies: {
      kind: "pokemon",
      pokemon: (
        [
          "kleavor:bug/rock",
          "hisuian-lilligant:grass/fighting",
          "hisuian-arcanine:fire/rock",
          "hisuian-electrode:electric/grass",
          "hisuian-avalugg:ice/rock",
        ] as const
      ).map(toPokemon),
      said: "All five Nobles calmed",
    },
  },
  {
    games: {
      scarlet: ["meowscarada:grass/dark", 45, 30, 87, 63],
      violet: ["skeledirge:fire/ghost", 47, 3, 90, 66],
    },
    region: "Paldea",
    team: [
      "tinkaton:fairy/steel",
      "baxcalibur:dragon/ice",
      "kingambit:dark/steel",
      "garganacl:rock",
      "pawmot:electric/fighting",
    ],
    trophies: paldeaBadges,
  },
  {
    games: { "legends-za": ["emboar:fire/fighting", 38, 27, 85, 68] },
    region: "Kalos",
    team: [
      "lucario:fighting/steel",
      "gardevoir:psychic/fairy",
      "tyranitar:rock/dark",
      "gyarados:water/flying",
      "ampharos:electric",
    ],
    trophies: {
      kind: "pokemon",
      pokemon: (
        [
          "mega-absol:dark",
          "mega-slowbro:water/psychic",
          "mega-camerupt:fire/ground",
          "mega-victreebel:grass/poison",
          "mega-beedrill:bug/poison",
          "mega-hawlucha:fighting/flying",
          "mega-banette:ghost",
          "mega-mawile:steel/fairy",
        ] as const
      ).map(toPokemon),
      said: "Eight Rogue Mega Evolutions beaten",
    },
  },
];

const redPlay: ExamplePlay = {
  play: samplePlay,
  progress: samplePlayProgress,
  team: samplePlayTeam,
  trophies: {
    badges: samplePlayBadges,
    kind: "badges",
    said: "All eight gym badges",
  },
};

const findExamplePlay = (game: (typeof frontShelfGames)[number]) => {
  if (game.slug === samplePlay.game.slug) return redPlay;

  const region = regions.find(({ games }) => game.slug in games);

  if (!region) {
    throw new Error(`The front page has no example Play of ${game.name}`);
  }

  const [partner, hours, minutes, story, pokedex] = region.games[game.slug];

  return {
    play: {
      ...samplePlay,
      game: { ...game, region: region.region },
      name: `${region.region} playthrough`,
      playtimeMinutes: hours * 60 + minutes,
    },
    progress: [
      { label: "Story", percent: story },
      { label: "Pokédex", percent: pokedex },
    ],
    team: [partner, ...region.team].map(toPokemon),
    trophies: region.trophies,
  } satisfies ExamplePlay;
};

/* One for each game, in the shelf's order. */
export const examplePlays: readonly ExamplePlay[] =
  frontShelfGames.map(findExamplePlay);

/* The games the front page shows by itself: one of each generation. */
export const frontTurns = [
  "red",
  "gold",
  "emerald",
  "platinum",
  "black",
  "x",
  "sun",
  "sword",
  "scarlet",
];
