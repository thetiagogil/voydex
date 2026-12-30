import { describe, expect, it } from "vitest";

import { examplePlays, frontTurns } from "./example-plays";
import { frontShelfGames } from "./front-shelf";

describe("the front page's example Plays", () => {
  it("has a whole one for every game on the shelf", () => {
    expect(examplePlays.map(({ play }) => play.game.slug)).toEqual(
      frontShelfGames.map(({ slug }) => slug),
    );

    for (const { play, team, trophies } of examplePlays) {
      const slugs = team.map(({ slug }) => slug);

      expect(new Set(slugs).size, play.game.name).toBe(6);
      expect(
        trophies.kind === "badges"
          ? trophies.badges.length
          : trophies.pokemon.length,
        play.game.name,
      ).toBe(play.game.slug === "legends-arceus" ? 5 : 8);
    }
  });

  it("repeats no Pokémon, but for the Pikachu two games are named for", () => {
    const gamesByPokemon = new Map<string, string[]>();

    for (const { play, team } of examplePlays) {
      for (const { slug } of team) {
        gamesByPokemon.set(slug, [
          ...(gamesByPokemon.get(slug) ?? []),
          play.game.slug,
        ]);
      }
    }

    const repeated = [...gamesByPokemon].filter(([, games]) => games[1]);

    expect(repeated).toEqual([["pikachu", ["yellow", "lets-go-pikachu"]]]);
  });

  it("names a form the way people do", () => {
    const names = examplePlays.flatMap(({ team }) =>
      team.map(({ name }) => name),
    );

    expect(names).toContain("Hisuian Samurott");
    expect(names).toContain("Kommo-o");
    expect(names).toContain("Sirfetch’d");
  });

  it("takes turns only through games on the shelf, from the one it opens with", () => {
    const slugs = frontShelfGames.map(({ slug }) => slug);

    expect(frontTurns[0]).toBe("red");
    expect(frontTurns.filter((slug) => !slugs.includes(slug))).toEqual([]);
  });
});
