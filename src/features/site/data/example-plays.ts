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

/* The names a slug can't spell. */
const names: Record<string, string> = { sirfetchd: "Sirfetch’d" };

const toWords = (slug: string) =>
  names[slug] ??
  slug
    .replace(/^(hisuian|mega)-/, "$1 ")
    .replace(/(^| )[a-z]/g, (letter) => letter.toUpperCase());

/* A Pokémon by its slug and types, such as `gengar:ghost/poison`. */
const toPokemon = (written: string): PublicPokemon => {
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
  games: Record<
    string,
    {
      /* Hours and minutes. */
      played: [number, number];
      pokedex: number;
      story: number;
      /*
       * Six Pokémon by their slugs and types, the partner that stands on the
       * Play first. No other game here has them, but for the Pikachu that
       * Yellow and Let's Go, Pikachu! are named for.
       */
      team: string;
    }
  >;
  region: string;
  trophies: ExampleTrophies;
};

const regions: readonly Region[] = [
  {
    games: {
      blue: {
        played: [31, 5],
        pokedex: 58,
        story: 91,
        team: "blastoise:water nidoking:poison/ground hypno:psychic ninetales:fire victreebel:grass/poison aerodactyl:rock/flying",
      },
      yellow: {
        played: [26, 40],
        pokedex: 64,
        story: 86,
        team: "pikachu:electric vileplume:grass/poison starmie:water/psychic primeape:fighting scyther:bug/flying kangaskhan:normal",
      },
      firered: {
        played: [33, 18],
        pokedex: 55,
        story: 88,
        team: "arcanine:fire electabuzz:electric cloyster:water/ice nidoqueen:poison/ground fearow:normal/flying rhydon:ground/rock",
      },
      leafgreen: {
        played: [35, 2],
        pokedex: 61,
        story: 92,
        team: "venusaur:grass/poison slowbro:water/psychic magmar:fire pinsir:bug sandslash:ground gyarados:water/flying",
      },
      "lets-go-pikachu": {
        played: [24, 36],
        pokedex: 72,
        story: 87,
        team: "pikachu:electric golduck:water dugtrio:ground dodrio:normal/flying marowak:ground tangela:grass",
      },
      "lets-go-eevee": {
        played: [27, 11],
        pokedex: 69,
        story: 90,
        team: "eevee:normal rapidash:fire weezing:poison kingler:water electrode:electric clefable:fairy",
      },
    },
    region: "Kanto",
    trophies: kantoBadges,
  },
  {
    games: {
      gold: {
        played: [34, 5],
        pokedex: 48,
        story: 88,
        team: "typhlosion:fire ampharos:electric heracross:bug/fighting mantine:water/flying espeon:psychic ursaring:normal",
      },
      silver: {
        played: [30, 52],
        pokedex: 51,
        story: 85,
        team: "meganium:grass umbreon:dark skarmory:steel/flying donphan:ground misdreavus:ghost quagsire:water/ground",
      },
      heartgold: {
        played: [42, 20],
        pokedex: 57,
        story: 91,
        team: "togekiss:normal/flying azumarill:water houndoom:dark/fire forretress:bug/steel mamoswine:ice/ground miltank:normal",
      },
      soulsilver: {
        played: [39, 44],
        pokedex: 60,
        story: 89,
        team: "tyranitar:rock/dark noctowl:normal/flying poliwrath:water/fighting hitmontop:fighting jynx:ice/psychic magneton:electric/steel",
      },
      crystal: {
        played: [36, 28],
        pokedex: 54,
        story: 90,
        team: "feraligatr:water suicune:water crobat:poison/flying jumpluff:grass/flying sudowoodo:rock granbull:normal",
      },
    },
    region: "Johto",
    trophies: johtoBadges,
  },
  {
    games: {
      ruby: {
        played: [32, 47],
        pokedex: 49,
        story: 86,
        team: "blaziken:fire/fighting gardevoir:psychic mawile:steel zangoose:normal solrock:rock/psychic walrein:ice/water",
      },
      sapphire: {
        played: [35, 16],
        pokedex: 52,
        story: 88,
        team: "swampert:water/ground sableye:dark/ghost aggron:steel/rock altaria:dragon/flying lunatone:rock/psychic seviper:poison",
      },
      emerald: {
        played: [41, 30],
        pokedex: 71,
        story: 93,
        team: "sceptile:grass flygon:ground/dragon manectric:electric milotic:water absol:dark slaking:normal",
      },
      "omega-ruby": {
        played: [37, 9],
        pokedex: 66,
        story: 87,
        team: "latios:dragon/psychic salamence:dragon/flying camerupt:fire/ground breloom:grass/fighting cradily:rock/grass crawdaunt:water/dark",
      },
      "alpha-sapphire": {
        played: [38, 55],
        pokedex: 63,
        story: 90,
        team: "latias:dragon/psychic wailord:water armaldo:rock/bug claydol:ground/psychic ludicolo:water/grass banette:ghost",
      },
    },
    region: "Hoenn",
    trophies: hoennBadges,
  },
  {
    games: {
      diamond: {
        played: [40, 12],
        pokedex: 53,
        story: 87,
        team: "torterra:grass/ground luxray:electric rampardos:rock honchkrow:dark/flying gastrodon:water/ground medicham:fighting/psychic",
      },
      pearl: {
        played: [43, 38],
        pokedex: 56,
        story: 89,
        team: "empoleon:water/steel staraptor:normal/flying bastiodon:rock/steel mismagius:ghost lopunny:normal drapion:poison/dark",
      },
      "brilliant-diamond": {
        played: [33, 25],
        pokedex: 67,
        story: 91,
        team: "gallade:psychic/fighting skuntank:poison/dark floatzel:water vespiquen:bug/flying hippowdon:ground leafeon:grass",
      },
      "shining-pearl": {
        played: [34, 50],
        pokedex: 62,
        story: 88,
        team: "glaceon:ice purugly:normal gliscor:ground/flying carnivine:grass toxicroak:poison/fighting bronzong:steel/psychic",
      },
    },
    region: "Sinnoh",
    trophies: badges(
      "coal:rock forest:grass cobble:fighting fen:water relic:ghost mine:steel icicle:ice beacon:electric",
    ),
  },
  {
    games: {
      platinum: {
        played: [46, 48],
        pokedex: 59,
        story: 92,
        team: "infernape:fire/fighting garchomp:dragon/ground lucario:fighting/steel roserade:grass/poison weavile:dark/ice froslass:ice/ghost",
      },
    },
    region: "Sinnoh",
    trophies: badges(
      "coal:rock forest:grass relic:ghost cobble:fighting fen:water mine:steel icicle:ice beacon:electric",
    ),
  },
  {
    games: {
      black: {
        played: [36, 14],
        pokedex: 58,
        story: 89,
        team: "samurott:water excadrill:ground/steel mandibuzz:dark/flying chandelure:ghost/fire haxorus:dragon leavanny:bug/grass",
      },
      white: {
        played: [34, 41],
        pokedex: 55,
        story: 86,
        team: "serperior:grass krookodile:ground/dark braviary:normal/flying archeops:rock/flying jellicent:water/ghost galvantula:bug/electric",
      },
    },
    region: "Unova",
    trophies: badges(
      "trio:normal basic:normal insect:bug bolt:electric quake:ground jet:flying freeze:ice legend:dragon",
    ),
  },
  {
    games: {
      "black-2": {
        played: [38, 33],
        pokedex: 61,
        story: 91,
        team: "zoroark:dark eelektross:electric volcarona:bug/fire swanna:water/flying cofagrigus:ghost vanilluxe:ice",
      },
      "white-2": {
        played: [40, 7],
        pokedex: 64,
        story: 88,
        team: "emboar:fire/fighting reuniclus:psychic sawsbuck:normal/grass seismitoad:water/ground bisharp:dark/steel scolipede:bug/poison",
      },
    },
    region: "Unova",
    trophies: badges(
      "basic:normal toxic:poison insect:bug bolt:electric quake:ground jet:flying legend:dragon wave:water",
    ),
  },
  {
    games: {
      x: {
        played: [32, 26],
        pokedex: 47,
        story: 90,
        team: "greninja:water/dark talonflame:fire/flying tyrantrum:rock/dragon florges:fairy heliolisk:electric/normal clawitzer:water",
      },
      y: {
        played: [30, 19],
        pokedex: 50,
        story: 87,
        team: "delphox:fire/psychic sylveon:fairy goodra:dragon aurorus:rock/ice pangoro:fighting/dark noivern:flying/dragon",
      },
    },
    region: "Kalos",
    trophies: badges(
      "bug:bug cliff:rock rumble:fighting plant:grass voltage:electric fairy:fairy psychic:psychic iceberg:ice",
    ),
  },
  {
    games: {
      sun: {
        played: [35, 57],
        pokedex: 56,
        story: 82,
        team: "incineroar:fire/dark vikavolt:bug/electric turtonator:fire/dragon passimian:fighting ribombee:bug/fairy toxapex:poison/water",
      },
      moon: {
        played: [37, 22],
        pokedex: 59,
        story: 84,
        team: "decidueye:grass/ghost salazzle:poison/fire drampa:normal/dragon oranguru:normal/psychic mudsdale:ground bruxish:water/psychic",
      },
      "ultra-sun": {
        played: [41, 8],
        pokedex: 62,
        story: 81,
        team: "primarina:water/fairy kommo-o:dragon/fighting palossand:ghost/ground bewear:normal/fighting golisopod:bug/water tsareena:grass",
      },
      "ultra-moon": {
        played: [39, 46],
        pokedex: 65,
        story: 83,
        team: "mimikyu:ghost/fairy lurantis:grass crabominable:fighting/ice araquanid:water/bug toucannon:normal/flying togedemaru:electric/steel",
      },
    },
    region: "Alola",
    trophies: alolaCrystals,
  },
  {
    games: {
      sword: {
        played: [29, 34],
        pokedex: 60,
        story: 88,
        team: "cinderace:fire corviknight:flying/steel flapple:grass/dragon sirfetchd:fighting copperajah:steel boltund:electric",
      },
    },
    region: "Galar",
    trophies: badges(
      "galar-grass:grass galar-water:water galar-fire:fire galar-fighting:fighting galar-fairy:fairy galar-rock:rock galar-dark:dark galar-dragon:dragon",
    ),
  },
  {
    games: {
      shield: {
        played: [31, 49],
        pokedex: 57,
        story: 90,
        team: "inteleon:water appletun:grass/dragon toxtricity:electric/poison grimmsnarl:dark/fairy dragapult:dragon/ghost frosmoth:ice/bug",
      },
    },
    region: "Galar",
    trophies: badges(
      "galar-grass:grass galar-water:water galar-fire:fire galar-ghost:ghost galar-fairy:fairy galar-ice:ice galar-dark:dark galar-dragon:dragon",
    ),
  },
  {
    games: {
      "legends-arceus": {
        played: [44, 15],
        pokedex: 74,
        story: 86,
        team: "hisuian-samurott:water/dark wyrdeer:normal/psychic ursaluna:ground/normal hisuian-goodra:steel/dragon hisuian-zoroark:normal/ghost hisuian-braviary:psychic/flying",
      },
    },
    region: "Hisui",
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
      scarlet: {
        played: [45, 30],
        pokedex: 63,
        story: 87,
        team: "meowscarada:grass/dark tinkaton:fairy/steel armarouge:fire/psychic garganacl:rock pawmot:electric/fighting cetitan:ice",
      },
      violet: {
        played: [47, 3],
        pokedex: 66,
        story: 90,
        team: "skeledirge:fire/ghost baxcalibur:dragon/ice kingambit:dark/steel kilowattrel:electric/flying clodsire:poison/ground glimmora:rock/poison",
      },
    },
    region: "Paldea",
    trophies: paldeaBadges,
  },
  {
    games: {
      "legends-za": {
        played: [38, 27],
        pokedex: 68,
        story: 85,
        team: "chesnaught:grass/fighting aegislash:steel/ghost malamar:dark/psychic pyroar:fire/normal dragalge:poison/dragon emolga:electric/flying",
      },
    },
    region: "Kalos",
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

  const { played, pokedex, story, team } = region.games[game.slug];
  const [hours, minutes] = played;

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
    team: team.split(" ").map(toPokemon),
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
