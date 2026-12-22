import type { CollectionGame } from "@/modules/mainline/shared/data/collection-games-model";
import type {
  TrainerPlay,
  TrainerPokemonEntry,
  TrainerPokemonMember,
} from "@/modules/mainline/shared/data/trainer-pokemon-model";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";

import { sampleGames } from "./sample-games";
import { samplePlays } from "./sample-plays";
import { samplePokemon } from "./sample-pokemon";

const { umbreon } = samplePokemon;

const eeveeImageUrl = getPokemonFormImageUrl({ name: "Eevee", slug: "eevee" });

const toMember = (
  play: TrainerPlay,
  member: Partial<TrainerPokemonMember>,
): TrainerPokemonMember => ({
  evolvedFrom: [],
  id: `${play.id}-umbreon`,
  imageUrl: umbreon.imageUrl,
  isCurrent: true,
  isShiny: false,
  level: 62,
  name: "Umbreon",
  play,
  speciesName: "Umbreon",
  typeSlug: "dark",
  ...member,
});

/* A Pokémon of yours: on one team now, and on another before. */
export const umbreonEntry: TrainerPokemonEntry = {
  evolutionFamilyId: 1,
  firstUsedAt: "2025-03-14T12:00:00Z",
  gameNames: [samplePlays.sword.gameName, samplePlays.platinum.gameName],
  imageUrl: umbreon.imageUrl,
  lastUsedAt: "2026-06-01T12:00:00Z",
  members: [
    toMember(samplePlays.sword, {
      evolvedFrom: ["Eevee"],
      isShiny: true,
      name: "Midnight",
    }),
    toMember(samplePlays.platinum, { isCurrent: false, level: 45 }),
  ],
  momentIdByPlayId: {},
  name: "Umbreon",
  nationalNumber: 197,
  onTeamNow: true,
  playIds: [samplePlays.sword.id, samplePlays.platinum.id],
  plays: [samplePlays.sword, samplePlays.platinum],
  shiny: true,
  speciesId: 197,
  speciesSlug: "umbreon",
  types: umbreon.types,
};

/* The one it evolved from, which joined a Play and stayed as it was. */
export const eeveeEntry: TrainerPokemonEntry = {
  ...umbreonEntry,
  gameNames: [samplePlays.crystal.gameName],
  imageUrl: eeveeImageUrl,
  members: [
    toMember(samplePlays.crystal, {
      id: "eevee",
      level: 24,
      name: "Eevee",
      imageUrl: eeveeImageUrl,
      speciesName: "Eevee",
      typeSlug: "normal",
    }),
  ],
  name: "Eevee",
  nationalNumber: 133,
  playIds: [samplePlays.crystal.id],
  plays: [samplePlays.crystal],
  shiny: false,
  speciesId: 133,
  speciesSlug: "eevee",
  types: [{ name: "Normal", slug: "normal" }],
};

export const swordInCollection: CollectionGame = {
  game: sampleGames.sword,
  plays: [
    { archived: false, detail: ["46h 12m"], play: samplePlays.sword },
    {
      archived: true,
      detail: ["31h"],
      play: { ...samplePlays.sword, id: "sword-first", name: "First try" },
    },
  ],
};
