import type { PublicGame, PublicPokemon } from "@/config/public-art";

/*
 * One Play, told by its partner, one for each step of How it works:
 * Charmander on day one, Charmeleon along the way, Charizard months later.
 */
export const stepPartners = {
  dayOne: { name: "Charmander", slug: "charmander", types: ["fire"] },
  alongTheWay: { name: "Charmeleon", slug: "charmeleon", types: ["fire"] },
  monthsLater: {
    name: "Charizard",
    slug: "charizard",
    types: ["fire", "flying"],
  },
} as const satisfies Record<string, PublicPokemon>;

/* The games on the "Pick a game" shelf; the example Play's game is the one picked. */
export const introGamePicks: readonly PublicGame[] = [
  { name: "Pokémon Red", slug: "red" },
  { name: "Pokémon HeartGold", slug: "heartgold" },
  { name: "Pokémon X", slug: "x" },
  { name: "Pokémon Sword", slug: "sword" },
  { name: "Pokémon Violet", slug: "violet" },
];

/* A Plan in the making: three picks and two open slots. */
export const introPlan: {
  name: string;
  picks: readonly PublicPokemon[];
  slots: number;
} = {
  name: "Kanto sweep",
  picks: [
    { name: "Gengar", slug: "gengar", types: ["ghost", "poison"] },
    { name: "Lapras", slug: "lapras", types: ["water", "ice"] },
    { name: "Dragonite", slug: "dragonite", types: ["dragon", "flying"] },
  ],
  slots: 5,
};

/* A few Codex entries, as its list draws them. */
export const introCodexEntries: readonly PublicPokemon[] = [
  { name: "Arcanine", slug: "arcanine", types: ["fire"] },
  { name: "Eevee", slug: "eevee", types: ["normal"] },
  { name: "Mewtwo", slug: "mewtwo", types: ["psychic"] },
  { name: "Bulbasaur", slug: "bulbasaur", types: ["grass", "poison"] },
];
