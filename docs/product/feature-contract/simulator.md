# Simulator

Part of the [Feature Contract](../feature-contract.md). `/app/simulator`,
opened from Plans.

Set up any battle and see how often your side wins, with the same battle
estimate Story uses.

- **One game.** Both sides use one version's Pokémon, moves, items and rules,
  picked in the page's path. The other version of the same games takes the
  setup along. Any other game starts over, and asks first when that would lose
  something you made and didn't save.
- **Two sides, one to six Pokémon each.** A side takes a whole team or single
  Pokémon from your Plays and Plans in that game, its opponents (each battle's
  team, and each starter's where it depends on your choice), or any Pokémon
  the game has. The page opens on the setup you left, or with your last
  Play's team on your side. Taking something away offers Undo.
- **Build details.** Level, ability, nature, held item, four moves, IVs and
  EVs, and the order they come out in, as far as the game has them. Generations
  I and II offer no IVs or EVs, as theirs work another way.
- **What isn't set is assumed, and said.** The level of the strongest
  Pokémon across (else beside it, else 50), one usual hit of each of its types,
  half the fights with each ability, a neutral nature, IVs of 15 and no EVs.
  "What it assumes" lists each one with whose it is.
- **The answer.** The whole battle's chance, then every pair one on one from
  full HP, to the nearest 5% and never as a sure thing. Your side uses its
  strongest hit and sends its best answer next. Their side keeps its order,
  and an opponent of the game picks moves as its trainer does. Only the
  game's own opponents Mega Evolve, Terastallize, Dynamax or use Z-Moves.
- **Left out.** A Legends: Z-A boss whose strength Voydex doesn't have, since
  it would read far too easy. Double battles, switching mid-fight, online
  rules and games Voydex doesn't have.
- **Saved setups** stay in this browser, with Rename and Delete. See
  [Data Ownership](../data-ownership.md#where-data-lives).
