# Mainline pieces

From `src/modules/mainline/shared/components`, shared by Plays, Plans,
Collection and Statistics. Product modules never import each other, so a
piece two of them need moves here.

| Job                                          | Component                                                        | Variants and sizes                                      | Never                        |
| -------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------- | ---------------------------- |
| A Play as a row                              | `PlayRow`                                                        | A link that opens the Play, or a plain tile             | A hand-built Play row        |
| Plays with their current teams               | `PlayTeamList`                                                   | Each a card that opens the Play                         | Another list of Plays        |
| A team's six slots at a glance               | `TeamStrip`                                                      | `strip` six in a row; open slots dashed                 | Avatars laid out by hand     |
| The "⋯" menu on a card you open              | `CardMenuSlot`                                                   | `foot` or `top`                                         | A menu button placed by hand |
| A Pokémon's sheet head                       | `PokemonSheetArt`                                                | Art on its tint, title beside it, its actions under     | A hand-built sheet head      |
| A favourite Pokémon                          | `FavouritePokemonCard`                                           | Opens its sheet, or the Codex if it was never on a team | Another favourite card       |
| A Pokémon in a matchup chart                 | `MatchupMemberSprite`                                            | Plain art, the first letter without it                  | A sticker in the chart       |
| The defensive matchups, as a table or a list | `DefensiveMatchupsTable`, `DefensiveMatchupsList`                | Table from tablets, list on phones                      | A second matchup table       |
| One cell of a matchup chart                  | `TypeMatchupCell`, `TypeMatchupLegend`, `TypeMatchupPressureTag` | Meaning tints, 4× singled out                           | Cells coloured by hand       |
| One type in a team's coverage                | `TypeCoverageChip`                                               | The type's chip, or dashed for a gap                    | A coverage chip by hand      |
| A type named in a sentence or heading a row  | `TypeName`                                                       | `sm` in a sentence, `md` heading a row                  | A dot and a word by hand     |
| A type's tally as a strip                    | `TypeTallyStrip`                                                 | Weak in wine, resists in green                          | A bar by hand                |
| What this browser risks for your data        | `DataNote`                                                       | In-app browsers and Safari without the Home Screen      | A warning per page           |
