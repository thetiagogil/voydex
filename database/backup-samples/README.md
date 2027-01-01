# Backup Samples

Backup files that older versions of Voydex saved, kept for good. Each
`npm run game-data:check` and `npm run game-data:build` opens every one with
today's app and game data, the way a device restores it, and compares what
comes back with its `.expected.json`: the profile, preferences, Plays with
their settings, ticks, choices, History and Pokémon, Plans, and how many rows
each table holds. A sample that doesn't open, or opens with something
different, fails the check, so a change that would lock someone out of an
older backup can't merge.

They come from the local test accounts
([90_development](../seeds/90_development/README.md)), never from a person.
The app of each day wrote its own, after a few edits a trainer could make
(preferences off their defaults, a Play's settings, an archived Plan, a Play
with its optional details left out):

| Sample                       | Saved by the app of | What it covers                                                          |
| ---------------------------- | ------------------- | ----------------------------------------------------------------------- |
| `format-1-mixed`             | 10 November 2026    | Before change records: five Plays, six Plans, a Red and Blue League run |
| `format-2-mixed`             | 13 November 2026    | Before ID changes: the same Plays and Plans                             |
| `format-3-journey`           | 24 December 2026    | One full Play, with settings and Plan status in their old tables        |
| `format-3-plans`             | 24 December 2026    | Three Plays and six Plans, some archived                                |
| `format-3-plans-december-28` | 28 December 2026    | Format 3 with format 4's tables                                         |
| `format-4-journey`           | 29 December 2026    | Format 4                                                                |
| `format-4-plans`             | 29 December 2026    | Format 4                                                                |
| `format-4-passed-places`     | 1 January 2027      | `format-4-plans` with places of the Red Play's path ticked as passed    |

## Rules

- Never delete or rewrite a sample. A new backup format adds its own:
  `npm run game-data:build -- --release` saves them.
- An `.expected.json` holds what the older app's own database said, not what
  today's app makes of the file. Change one only for a change of game data
  that is meant to show in a Play, and say why below.
- A new saved table or setting needs no edit: what a sample doesn't name isn't
  compared, and a table it doesn't name must be empty. Once a trainer can fill
  it, add a sample that holds it.

## Expected Changes So Far

In `format-1-mixed` and `format-2-mixed`:

- The Elite Four, the Champion and the Hall of Fame became one Pokémon League
  milestone, and in Sword the first two Dojo milestones became one. Ticks on
  several of them are one tick now, with the time and notes of one of them.
- Milestones and two choices have today's names (`choose-tower`,
  `choose-fossil`), and a Hall of Fame moment is a Story milestone moment.
- Plays with no saved settings show the defaults they always had.

In every sample from before 28 December: no rows counted for the Games
wishlist and tags on a Pokémon, which no screen showed and the app no longer
keeps.
