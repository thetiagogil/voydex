import type { PlayTeam } from "@/modules/mainline/shared/types";
import type { TrainerPlay } from "@/modules/mainline/shared/data/trainer-pokemon-model";
import type { TeamStripMember } from "@/modules/mainline/shared/components/team-strip";

import { sampleGames } from "./sample-games";
import { samplePokemon } from "./sample-pokemon";

const toPlay = (
  game: keyof typeof sampleGames,
  name: string,
  statusSlug: string,
): TrainerPlay => ({
  gameName: sampleGames[game].name,
  gameSlug: sampleGames[game].slug,
  id: game,
  label: `${sampleGames[game].shortName}, ${name}`,
  name,
  statusName: `${statusSlug[0].toUpperCase()}${statusSlug.slice(1)}`,
  statusSlug,
});

/* The Plays the gallery's samples are drawn with. */
export const samplePlays = {
  crystal: toPlay("crystal", "Johto again", "paused"),
  platinum: toPlay("platinum", "First Nuzlocke", "completed"),
  sword: toPlay("sword", "Late Journey", "playing"),
};

const toTeam = (pokemon: (keyof typeof samplePokemon)[]): TeamStripMember[] =>
  pokemon.map((key, index) => ({
    imageUrl: samplePokemon[key].imageUrl,
    name: samplePokemon[key].name,
    slot: index + 1,
    typeSlugs: samplePokemon[key].typeSlugs,
  }));

export const sampleTeam = toTeam([
  "corviknight",
  "toxtricity",
  "flapple",
  "dragapult",
  "umbreon",
]);

export const samplePlayTeams: PlayTeam[] = [
  {
    members: sampleTeam,
    playId: samplePlays.sword.id,
    playName: samplePlays.sword.name,
  },
  {
    members: toTeam(["charizard", "umbreon"]),
    playId: samplePlays.crystal.id,
    playName: samplePlays.crystal.name,
  },
];
