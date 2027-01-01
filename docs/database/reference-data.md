# Reference Data

## Purpose And Scope

Reference data supports Voydex's play, team, planning, Pokedex, and history
workflows. It is curated for mainline-style playthroughs through the current
Generation IX and modeled Pokémon Legends: Z-A scope. It is not intended to be a
complete general-purpose Pokémon encyclopedia.

## Source Hierarchy

Use sources in this order when they disagree:

1. Official Pokémon material and game data.
2. Serebii.
3. Bulbapedia.
4. Pokémon Database.
5. PokeAPI CSV snapshots for machine-readable sanity checks only.

PokeAPI is useful for coverage and consistency detection, but curated historical
sources remain authoritative for game-specific mechanics and availability.

## Curation Rules

- Every seed file declares its source and file scope in comments.
- Source labels and research notes stay in SQL comments or this document, not
  product-facing table columns.
- Base content scopes seed base facts. Child/DLC scopes seed additions: a
  row only ever adds, so there is no marker for an override or a removal.
- Availability distinguishes game/version group, content scope, method, and
  useful condition summary; places and encounters live in their own tables
  (below), story gates do not exist yet.
- Learnsets preserve game/version context, method, level, machine, and source
  item where applicable.
- Legendary and mythical level-up and TM/HM/TR rows (every game) and tutor rows
  (Sword / Shield, Legends: Arceus) were checked against each game's own data,
  read from PKHeX's learnset and personal tables, with Bulbapedia and Serebii
  as the second source. Where they disagree the game wins: Dawn Wings Necrozma
  learns Autotomize and Prismatic Laser at 60 and 66 in Sword / Shield, and
  Rapid Strike Urshifu has no Metal Claw TM in Scarlet / Violet. Left as is on
  purpose: Poison Arceus in Brilliant Diamond / Shining Pearl has no Flash in
  the game files, but removing its plate makes it Normal, which learns it;
  Regigigas's Mega Punch flag in Scarlet / Violet sits in a slot no TM teaches;
  FireRed / LeafGreen share Emerald's TM flags in PKHeX, Dive included, but
  those games have no Dive HM.
- Every Scarlet / Violet form with its own rows has its TMs checked against
  PKHeX's personal table, so a form neither misses its DLC TMs nor keeps a
  sibling form's moves (Midday Lycanroc has no Fire Punch). TM001-TM171 sit in
  the base game, TM172-TM201 in The Teal Mask and TM202-TM229 in The Indigo
  Disk, except for Pokémon that only arrive in The Indigo Disk, whose Teal Mask
  TMs sit there too. Evolved Pokémon list their baby's egg moves, as Low Key
  Toxtricity lists Toxel's.
- A form with its own learnset rows in a version group carries level-up and
  machine rows there wherever its default does, and rows in each DLC scope
  where its default has them; otherwise it would lose moves its default keeps.
  Two exceptions match the game: Alolan Vulpix has no Isle of Armor tutor and
  female Indeedee no Teal Mask TM.
- Every game's learnsets, move numbers by generation, Pokémon details and
  evolutions were compared with that game's own data (the pret disassemblies
  for Red / Blue to Emerald, Platinum and HeartGold / SoulSilver, PKHeX's
  tables for the rest), with Serebii as the second reading and Bulbapedia as
  the third (#533, held by pgTAP 940). What follows from it: Emerald has its own level-up and tutor
  rows and does not share FireRed / LeafGreen's. Sun / Moon list no egg move
  that only Ultra Sun / Ultra Moon have. In Legends: Z-A a move only the Move
  Reminder teaches is a `reminder` row, and female Meowstic and Eternal Flower
  Floette have their own lists (Light of Ruin is Eternal Flower Floette's
  only). Through Ultra Sun / Ultra Moon an egg move sits only on the Pokémon
  that hatches with it, so Marill does not list Azurill's. From Sword / Shield
  on an evolved Pokémon lists its earlier stage's egg moves, Snorlax
  Munchlax's included. Headbutt is a tutor move in HeartGold / SoulSilver
  only, a form has only its own tutor moves in Black 2 / White 2, and Sandy
  and Trash Wormadam have their own lists in Brilliant Diamond / Shining
  Pearl. Kept on purpose where the game file says otherwise: FireRed /
  LeafGreen have no Dive, a signature move a tutor teaches stays a tutor row,
  Pichu's Volt Tackle is an egg move, and a form you only see in battle reads
  the form it comes from.
- Every Pokémon page of Serebii from Diamond / Pearl to Legends: Z-A (4,359
  pages: moves, base stats and evolutions) was read against these rows on
  2026-12-22, with the game's own data settling each difference (#575, held by
  pgTAP 970). What it fixed: Pikachu, Clefairy, Jigglypuff, Hitmonlee, Jynx,
  Electabuzz and Magmar no longer list their babies' egg moves in Generations
  V and VI, Altaria has no Dragon Dance egg move in Brilliant Diamond /
  Shining Pearl, and the evolved Pokémon that missed their earlier stage's egg
  moves have them (Jigglypuff and the Alolan, Galarian and Hisuian evolutions
  in Scarlet / Violet, Alolan Exeggutor, Alolan Marowak and Gourgeist's sizes
  in Sword / Shield). Kept where Serebii reads otherwise, because the game
  file agrees with us: Magic Coat as a HeartGold / SoulSilver tutor move for
  51 Pokémon the pages leave out, Silvally with no Pledge in Sun / Moon and
  Grass Pledge alone after, Hoopa Unbound and Sky Shaymin only in the games
  that have them, Eternal Flower Floette's rows only in Legends: Z-A, and
  Sunshine Cherrim's base stats (the page shows them with Flower Gift's
  boost). Only the eight Pokémon that can
  hatch as themselves (Chansey, Chimecho, Mantine, Marill, Mr. Mime, Roselia,
  Snorlax, Sudowoodo) list egg moves beside their baby through Ultra Sun /
  Ultra Moon.
- Moves a Pokémon only has from where it came are listed since #575 (held by
  pgTAP 1000), read from the games' own encounter, gift and event tables
  (PKHeX), with Serebii's special move lists and Pokémon Showdown's event
  sources as the second and third reading. An `event` row is a move handed out
  with an official event Pokémon or a linked game or service (Stadium,
  Colosseum, XD, My Pokémon Ranch, the Dream World), in every game of that
  generation that can hold that Pokémon. A `special` row is a move a Pokémon
  has when you get it in that game (a gift, a set encounter, the Pokéwalker,
  an Island Scan, a Tera Raid) or that a form brings with it (Heat Rotom's
  Overheat, Dusk Mane Necrozma's Sunsteel Strike). The Zygarde Cube's moves
  are `tutor` rows, and the Ninjask move Shedinja can keep in Generations III
  and IV is an `evolution` row. A row exists only where that form has no other
  way to the move in that game, it always says where it comes from, it sits on
  the Pokémon that was handed out and not on its evolutions, and a form that
  only looks different (Spiky-eared Pichu) keeps it on the default form with
  the form named. Not listed on purpose: moves that only come from an older
  game by transfer (`transfer` has no rows, they follow from the older game's
  own list), moves kept through a form change (Attack Deoxys with Spikes, Sky
  Shaymin with Aromatherapy), moves that only exist in battle (Behemoth Blade,
  Behemoth Bash, Nihil Light), and handouts only one source knows (Fearow and
  Rapidash with Pay Day, Magikarp with Dragon Rage and Pikachu with Fly in
  Generation I, Alolan Sandshrew, Alolan Grimer and Chansey with Celebrate and
  Eevee with Happy Hour in Sun / Moon).
- TM numbers in Scarlet / Violet (229) and Legends: Z-A (160) and every
  Pokémon's egg cycles were compared with the game's own data in the same
  check. Only one thing differs: Marill and Azumarill take 20 egg cycles in
  Gold / Silver and Crystal and 10 from Ruby / Sapphire on, and
  `pokemon_species.egg_cycles` holds one value for all games, the later one.
- Forms used by teams require a valid species/form pair and game-era support.
- Pokédex entries (`reference.pokemon_pokedex_texts`) are each game's own
  words about a form, verbatim and keyed by version (Sword and Shield never
  share a text; Red and Blue always do), from the games' text data: the
  PokeAPI snapshot of it for Red / Blue to Scarlet / Violet (species rows),
  and the text files of Ultra Sun / Ultra Moon, Let's Go, Sword / Shield,
  Brilliant Diamond / Shining Pearl (which reword 189 of Diamond / Pearl's
  493), Legends: Arceus, Scarlet / Violet (as released) and Legends: Z-A
  (Mega Dimension included), whose Z-A rows are the per-form ones (Megas
  included). Sun / Moon's per-form entries and the ones The Teal Mask and The
  Indigo Disk added come from Bulbapedia's and Serebii's per-form listings. A
  species-level text lands on the default form, unless the game never hands
  that form out (Kantonian Growlithe in Legends: Arceus): then it sits on the
  form the game has. A form without its own row reads its species' default
  form.
- Every text was read again on 2026-12-22 (#575, part 5): Red to SoulSilver
  against the games' decompiled text, the games above against their text
  files, and Diamond to Legends: Z-A against Serebii, with Bulbapedia as the
  third reading where two disagreed. How a text is written follows the game:
  a hyphen where the game breaks the line joins without a space, curly quotes
  from Ruby / Sapphire on, and a missing final period stays missing (Froslass
  in SoulSilver, Kalos Cap Pikachu in Shield). Kept on purpose:
  - Platinum and Black 2 / White 2 have one entry per species, so Origin
    Forme Giratina and Black or White Kyurem read their species' entry.
  - Koraidon and Miraidon have a second entry in Scarlet / Violet for their
    other build. Voydex has one form of each, with the first entry.
  - The females of Unfezant (Sword), Frillish (Shield) and Jellicent (both)
    have their own entry. Voydex has no form for them, so the male's shows.
  - Mew and Mewtwo have no entry in Sword / Shield's text file, so they have
    no row there.
- A Pokédex entry's `display_form_id` is the form the dex shows: in the
  dex's own version group, a regional variant that the game hands out better
  than the default (wild or set encounters, starters and raids over gifts,
  evolution and breeding, over in-game trades; transfers and events don't
  count), the dex's own region first on a tie; another kind of form only
  when the default isn't there at all. `set_display_forms` in the slice's
  notes derived the 140 values from the availability rows.
- Training values (`reference.pokemon_training_attributes`: EV yield, catch
  rate, base friendship, base experience and growth rate) come from each
  game's own personal data (the tables PKHeX reads), one row per form at
  every version group that changed a value, read in release order; a game
  takes the latest row at or before it. A form has rows from the generation
  it arrived in. A form without its own entry in a game's data reads its
  base form's values there only when the game has the form (a Gigantamax
  form in Sword / Shield, Castform's weathers), so a Mega has no row from
  Sword / Shield or Scarlet / Violet and a Hisuian form none before Legends:
  Arceus; a game with part of the roster (Let's Go, Legends: Arceus) has
  rows only for the forms it hands out. EVs are NULL where the games have
  none (Generation I and
  II, Let's Go, Legends: Arceus) and base friendship in Generation I.
  Terapagos's Terastal Form yields four EVs in the games, so the yield limit
  is six, not three. `reference.growth_rates` holds the six curves and their
  level 100 totals. Bulbapedia is the second reading for the values that
  moved between games.
- Species carry their Pokédex category, egg cycles and gender ratio (in
  eighths female, NULL when genderless), and every form its height and
  weight, from the PokeAPI species snapshot, spot-checked against
  Bulbapedia's species pages on 2026-11-03; the Megas the snapshot lacks
  (Mega Meowstic, Mega Tatsugiri) come from Bulbapedia, which also corrected the snapshot's Bloodmoon Ursaluna, Mega Garchomp Z and Mega Lucario Z; Mega Greninja has no published size and stays NULL. A form whose
  category differs from its species' (30: the Hisuian and Galarian forms
  that changed, Galarian Darmanitan in both modes, Mega Darkrai, Hoopa
  Unbound and others) carries its own, from Bulbapedia's Pokémon category
  list. A form that is always one gender says which (`gender`: Meowstic,
  Indeedee, Basculegion and Oinkologne's two forms, the Cap and Cosplay
  Pikachu, Battle Bond and Ash-Greninja), and the entry reads it over the
  species' ratio. The Gigantamax forms' weights, Eternamax Eternatus's
  weight and the Starmobiles' sizes stay NULL: the games give none.
- Every Gym Leader, kahuna and Champion names its `place` (where the battle
  is fought: the Gym's town, the grand trial's site, the League), read from
  Bulbapedia's Gym, island kahuna and trainer pages on 2026-11-02; the region
  and version group descriptions are Voydex's own words.
- Opponent teams from Red / Blue to Emerald (every Story battle and legendary
  encounter in those seven version groups) were checked row by row on
  2026-10-29 against each game's own trainer data in the pret disassemblies:
  the trainer parties, the set moves the game gives a trainer's Pokémon, and
  the default moveset the game builds from a Pokémon's level-up learnset
  when it gives none. Species, levels, held items and moves all matched.
  Every Story point of a battle type names the opponent you fight there; the
  seed audit refuses one that does not.
- Diamond / Pearl, Platinum and HeartGold / SoulSilver (147 battles) were
  checked the same way on 2026-10-29 against the pret decompilations' trainer
  data and matched row by row. Black / White to Omega Ruby / Alpha Sapphire
  (287 battles) have no game dump to read, so every row was checked against
  Bulbapedia's trainer and location pages and, wherever the two disagreed,
  against Serebii; seven move rows that both sites agreed on were corrected
  (Bianca's Route 8 monkeys, Burgh's Swadloon, Hugh's Samurott in Undella
  Town, Maxie's and Archie's Weezing and Crobat), and Korrina's Geosenge Town
  battle and the Delta Episode battles with Zinnia at Granite Cave and
  Wallace were added. Where only one site differs from the seed (a fourth
  move present or not for N's Purrloin, the Striaton Gym, Roxie's Koffing,
  Elesa's Emolga and Flaaffy and Colress's Elgyem; Mud Shot or Mud Bomb on
  the rival's Marshtomp; the party order of Cheren, Grimsley, Caitlin,
  Siebold and Drasna) the seed keeps Serebii's reading, and a move's slot
  order within a Pokémon follows Serebii too. Sun / Moon onwards are the last
  slice of the per-game audit (#115).
  The pgTAP file `350_gen4_6_story_audit.sql` pins the corrected rows and the
  added battles.
- Opponent teams from Sun / Moon to Z-A Mega Dimension (thirteen version
  groups) were compared row by row on 2026-10-29 with Bulbapedia's trainer and
  encounter pages, read through its API, with Serebii as the second reading and
  PokéWiki where those two disagree. The rows matched except a dozen (Necrozma's
  Ultranecrozium Z at Mount Lanakila, Hop's Wooloo's Defense Curl, Mustard's
  Urshifu signature moves, the Crowned Zacian and Zamazenta of the post-game
  episode, Dondozo's Order Up), and 61 battles the story forces were missing
  and are now seeded: the evil-team admins and bosses (Faba, Plumeria, the
  Ultra Recon Squad, the Rainbow Rocket bosses, Archer, Jessie & James, Oleana,
  Sordward and Shielbert, Mars, Jupiter and Saturn), the Alola trial captains'
  own battles, the Galar Champion Cup finals, and the Legends: Arceus wardens,
  clan leaders and Miss Fortunes. Every Alola totem is its own `totem`
  opponent, as Totem Kommo-o was. An opponent fought twice on one Story point
  is one opponent with a battle each time (Faba, Sordward, Shielbert, Hop in
  the Slumbering Weald), since #311. Team Star's five Starmobiles are battle forms of Revavroom with
  Bulbapedia's type and ability and Revavroom's base stats, since the game
  scripts their stats per boss. The audit refuses a team row whose form is
  shown only while holding an item (the Crowned forms, Ogerpon's masks,
  Silvally's memories) when it holds none; Giratina's Origin Forme is exempt
  because Ramanas Park and Hisui show it without the Griseous Orb. Optional
  battles both sites confirm were added too: Red at Indigo Plateau in Let's
  Go, Perrin in Mossui Town, and Mega Dimension's Special Scan legendaries,
  the rogue Mega Zeraora and Magearna's gift; the Mystery-Gift-gated Diancie
  and Mewtwo missions stay out. Kept against
  a single site: the totem allies' levels (Bulbapedia), the Freezington steeds,
  Arceus and the lake guardians (game data), Barry's Roselia (Serebii and
  PokéWiki), Legends: Z-A (Serebii). This is the last slice of the per-game
  audit (#115).
- Every Story battle team was compared again on 2026-12-21 (#575, held by
  pgTAP 960). Red / Blue to HeartGold / SoulSilver were read against the pret
  trainer data with the games' special moves (the Gen 1 Gym Leader, Elite Four
  and Champion moves, Yellow's set moves) and the default moveset the game
  builds when it sets none, skipping a move the Pokémon already knows. All
  590 teams matched but three: Proton's Golbat in Gold / Silver and Crystal
  has Supersonic, not Leech Life, and Proton's first Koffing and the Dragon's
  Den Multi Battle (Clair & Lance, and Silver beside you) now keep the game's
  move order. Black / White to Z-A Mega Dimension were compared with
  Bulbapedia's party tables (its API) and Serebii's trainer tables, and every
  one-Pokémon battle with the games' set encounters in PKHeX. Fixed: a move
  order both sites agree on (Colress in the Giant Chasm, Hugh at Victory Road,
  Marshal, Iris, Maxie's and Archie's Mightyena and Crobat, Hau's first
  starter, Guzma's three Ultra Sun / Ultra Moon teams), and the game's order
  for N's Zekrom and Reshiram in Black 2 / White 2 and Rogue Mega Zeraora.
  Kept where the seed matches the game or one of the two sites: Giratina in
  Legends: Arceus, the catchable Koraidon and Miraidon's signature move and
  Terapagos's Tera Starstorm (game data); the Titans' fourth move, Hop's
  Wooloo's Defense Curl, Barry's Big Root Roserade, Mustard's Focus Sash
  Kubfu, the Special Scan Latias and Latios with no Mega Stone, and the Z-A
  partners' teams in the rogue Mega battles (Bulbapedia; Serebii lists the
  partner's own battle there); Hugh's and Cheren's early teams with no fourth
  move, Drasna's Noivern and Wally's first Ralts (Bulbapedia, against
  Serebii); the rival's Marshtomp with Mud Shot and Colress's Elgyem with
  three moves (Serebii, against Bulbapedia). Where the two sites disagree on
  a move's order only, the seed keeps its order.
- The Story redo (#155) placed every battle by the beat rule in the
  [Progress contract](../product/feature-contract/progress.md#story-progression):
  on the beat at whose place it is fought, or on the beat a road battle leads
  to. It seeded the beats the rule needs (the Cave of Origin in Ruby /
  Sapphire and Omega Ruby / Alpha Sapphire, the Mossdeep Space Center and
  waking Rayquaza in Emerald, the Iki Town festival, Let's Go's Pokémon Tower,
  X / Y's Kiloude City and Black 2 / White 2's Hugh in Undella Town), moved
  Battle AZ after the Hall of Fame, added Jessie & James on Route 17 in Let's
  Go, and dropped two rematches (Wally at Victory Road, Colress at the P2
  Laboratory). Every chapter carries its kind and side content its
  `opens-after` link. `430_story_chapters.sql` pins the chapters and the
  moved beats.
- The forced battles that review left out are seeded too (#196), each on its
  beat by the same rule: Yellow's four Jessie & James fights (Mt. Moon on the
  fossil choice, the Rocket Hideout, the Pokémon Tower and Silph Co.), the
  Gold / Silver / Crystal Rocket Executives at the Team Rocket HQ and the
  Radio Tower (the games call them Executive; the HeartGold / SoulSilver
  names Bulbapedia applies back are used, and the Slowpoke Well is led by a
  Grunt there, so it has no Executive battle), the Ruby / Sapphire admins
  (Tabitha and Courtney, Matt and Shelly) at Mt. Chimney, the Weather
  Institute, the Lilycove hideout and the Seafloor Cavern, Emerald's Tabitha,
  Shelly and Matt, the two FireRed / LeafGreen Rocket Warehouse admins on the
  way to Cerulean Cave (the game names neither, so each is told apart by its
  lead Pokémon), Dulse and Soliera at Seaward Cave and Paniola Ranch, N at
  N's Castle before Dragonspiral Tower (his seasonal teams are rematches and
  stay out), and the Dragon's Den Multi Battle beside Silver against Clair
  and Lance, which gets its own side-content beat after the Boulder Badge.
  Gen 1-3 teams come from the pret disassemblies, with Bulbapedia as the
  second reading; a party with no set moves gets the game's default in the
  game's order (the pret learnsets, deduplicated and shifted as the games do),
  and where Bulbapedia reads a default differently (Tabitha's Poochyena at
  Mt. Chimney in Ruby) the game wins. The later games rest on Bulbapedia's
  trainer pages. `440_remaining_story_battles.sql` pins them.
- The evil-team admin battles the story forces in Diamond / Pearl, Platinum
  and HeartGold / SoulSilver (#187) come from each game's own trainer data in
  the pret decompilations, cross-checked with Bulbapedia's trainer pages: the
  Galactic Commanders (Mars, Jupiter and Saturn, and Mars & Jupiter's Multi
  Battle at Spear Pillar with Barry beside you) and the Rocket Executives
  (Proton, Petrel, Ariana and Archer, and Ariana's Double Battle with a Grunt
  at the Team Rocket HQ with Lance beside you). Platinum's Stark Mountain
  battles with Mars and Jupiter are in too, since both sources have them.
  Where the two differ the game wins: the Grunt's Drowzee knows Hypnosis,
  Petrel's last Radio Tower Koffing knows Smog, and move order follows the
  game. Barry's and Lance's partner teams rest on the game data alone.
  At the Team Galactic HQ you beat Cyrus before Saturn, in Brilliant
  Diamond / Shining Pearl too, whose order is corrected here.
  `360_gen4_admin_battles.sql` pins the battles.
- Black 2 / White 2, X / Y and Omega Ruby / Alpha Sapphire have no game dump
  to read, so their admin battles (#187) come from Bulbapedia's trainer
  pages, cross-checked with Serebii's Pokéarth for species, levels and items:
  Zinzolin and the three Shadows of the Shadow Triad (Hugh beside you at
  Lacunosa Town and on the Plasma Frigate), the Team Flare scientists Aliana,
  Celosia, Bryony, Mable and Xerosic (Serena / Calem beside you at the Poké
  Ball Factory), and each Hoenn game's own Admins: Tabitha and Courtney in
  Omega Ruby, Shelly and Matt in Alpha Sapphire, with Brendan / May beside you
  at Meteor Falls and Steven at Southern Island and the Delta Episode's Space
  Center. Black 2 / White 2 levels are Normal Mode's (Serebii lists the
  Challenge Mode level for the Lacunosa Grunt). An Admin fought twice before
  one badge gets a second battle (Courtney and Matt at the hideouts).
  Rood's optional battle in Driftveil City and the post-game Shadow Triad
  rematches in Icirrus City are left out. `370_gen5_6_admin_battles.sql` pins
  the battles.
- Every non-default form's rule carries its `form_class`: `variant` (caught
  and kept), `form` (switched on a Play) or `battle`. The seed audit holds the
  list of switchable forms; every other curated form is a variant.
- `is_cosmetic` marks a form that changes only looks (the audit holds the
  list). Such forms repeat their default's attribute change points and have no
  learnset rows: a form with no learnset rows in a version group learns its
  default's. Alcremie is modelled by cream only; the sweet is a per-Pokémon
  detail not yet recorded.
- Battle forms (Megas, Primals, Gigantamax and in-battle changes) are seeded as
  non-team-selectable forms whose rule names their `battle_mechanic`. A trigger
  refuses them as a Play or Plan member's form; opponent teams store the form a
  Pokémon battles in. Megas new to Legends: Z-A have no ability, because that
  game has none. Wild rogue Megas and Primals hold no Mega Stone or orb. Hyperspace shows
  bosses above Lv. 100, so those are stored at the level you catch them at.
- Z-Moves come from `reference.z_move_sources` (a type crystal and the move's
  type, or an exclusive crystal, Pokémon and move); G-Max Moves from
  `reference.g_max_move_sources`. A damaging move's Max Move is the Max Move of
  its type, and a status move's is Max Guard.
- `reference.pokemon_battle_form_bases` names the stored forms that reach each
  Mega, Primal, Ultra Burst and Gigantamax form (Low Key Toxtricity reaches
  only its own Gigantamax form; Ultra Necrozma comes from Dusk Mane or Dawn
  Wings; only Eternal Flower Floette reaches Mega Floette; each Magearna
  reaches its own Mega). A battle form with no row is one no player's Pokémon
  reaches (Eternamax Eternatus). Which games have each mechanic is the
  exact-game capability contract's, not this table's.
- A battle form's held item is bounded to the games where a player's Pokémon
  uses it: the Primal orbs from Omega Ruby / Alpha Sapphire to Ultra Sun /
  Ultra Moon and again in Mega Dimension (the Rogue Primals are bosses), and
  Ultranecrozium Z only in Ultra Sun / Ultra Moon.
- `reference.tera_types` holds the 18 types (same id and slug as
  `reference.types`) from Scarlet / Violet, plus Stellar (id 19, no type) from
  The Indigo Disk. `reference.pokemon_fixed_tera_types` lists the forms whose
  Tera Type never changes (each Ogerpon mask, Terapagos as Stellar); a trigger
  refuses any other Tera Type on a Play member of that form.
- Eternal Flower Floette and Original Color Magearna are stored forms with
  their own attribute rows. Original Color Magearna's availability covers only
  the HOME transfers into Sword / Shield and Scarlet / Violet.
- Evolution edges, mechanics, move/ability attributes, and type matchups retain
  generation boundaries when behavior changed. A change row starts in the
  first generation that has the new value (Flamethrower 90 starts in
  Generation VI). Let's Go and Legends: Arceus values that differ from their
  generation are version-group overrides, never generation rows.
- Base stats follow the same rule: where one game differs from its
  generation, `reference.pokemon_version_group_attributes` holds that game's
  six stats, on its base version group (an expansion reads its base game's).
  Legends: Z-A raises Meditite's Attack to 56 and Medicham's to 84, where
  Scarlet / Violet keeps 40 and 60 (each game's own personal data, pgTAP 995).
- The Primals' training values have their own Legends: Z-A rows (catch rate
  45, base experience 385), since Mega Dimension brings them back. Rows start
  at a base group, so they sit on Legends: Z-A.
- Legends: Arceus moves have three styles in `reference.move_style_attributes`
  (game data, every value checked against Bulbapedia): power and accuracy per
  style, what each adds to the user's and the target's wait for their next
  turn, the added effect's chance and turns, crit stage, drain or recoil and
  healing or HP cost. The standard row repeats the game's own move row (pgTAP
  920). Teleport, Mimic and Splash can never be mastered and have only the
  standard row.
- Legends: Z-A moves have a cooldown instead of PP. Every move it lets you use
  has a row in `reference.move_real_time_attributes` (game data, every value
  checked against Bulbapedia): base cooldown in seconds, wind-up and execution
  in frames (30 a second), hits per use and how long a timed effect lasts
  (pgTAP 930). Its own power, type and category are version-group overrides
  from Bulbapedia, where the game's dumped move table still holds the Scarlet
  / Violet numbers. Plus Moves are left out.
- The boss versions of Legends: Z-A moves (move id + 2000 in the game, used by
  rogue Megas, Zygarde and the Mega Dimension legendaries) are in
  `reference.move_boss_attributes` (game data, every value checked against
  Bulbapedia's rogue rows): their own power, wind-up, execution and hits, and a
  cooldown only where the game sets one (the boss's attack pattern times the
  rest). Each boss's strength is in
  `tracking.mainline_opponent_boss_strengths`, one row per boss team member:
  its stat multipliers from the game's boss encounter data (read through the
  "LZA Boss Battles" spreadsheet), and its damage cuts (0.3× from moves that
  aren't Plus Moves in the rogue Mega arena, a further 0.63× from 4× hits;
  endgame rogue Megas have neither, Zygarde only the second). The final
  Zygarde's three phases are one row, HP added up. The Mega Dimension bosses
  are stored at the level you catch them (75–85), not the 105–200 the battle
  shows (pgTAP 930).
- An evolution edge keeps what it takes in `requirements`: the lines the
  app shows, finished words with their mark ("Friendship 220+" with
  friendship, "Level up at night" with a level-up), one per thing, all
  needed at once. The app shows them as they are, never rewording them
  (#539). The seed audit holds the marks to the ones the app draws.
- Evolution edges that only exist in some games (regional forms, location
  methods) are scoped to those version groups. A game reads, for each
  Pokémon evolving into a species, the rows scoped to its version group (an
  expansion included) when there are any, otherwise the unscoped rows of the
  newest generation at or before its own; an edge into a form the game never
  hands out is dropped. `selectEvolutionEdgesInForce` in the `reference`
  module is that rule, and Codex, the Planner and the Team editor share it.
  Every edge was checked against each game's own evolution data on
  2026-11-03: Sinnoh's and Kalos's places are scoped to the games that have
  them (HeartGold / SoulSilver have none; Ultra Sun / Ultra Moon add Blush
  Mountain beside Vast Poni Canyon), Brilliant Diamond / Shining Pearl
  keep the rocks and Mt. Coronet (a Thunder Stone for Magneton, none for
  Nosepass, no Ice Stone, Beauty instead of a Prism Scale), Legends: Arceus
  has the stones beside its places and trades beside the Linking Cord, Let's
  Go evolves Alolan Meowth at level 28, Ultra Sun / Ultra Moon evolve a
  Pokémon that came through an Ultra Wormhole into its Kantonian form, and
  Legends: Z-A has its own Kleavor, Runerigus and Overqwil rows. Alcremie's
  nine creams and roaming Gimmighoul have their own edges.
- A friendship evolution needs 220 through Generation VII and 160 from
  Generation VIII on, so each one has two unscoped rows and a game reads the
  newer one from Sword / Shield on (#575, pgTAP 970). Serebii's pages still
  say 220 for every game.
- Places and encounters (`reference.locations`, `location_version_groups`,
  `encounter_ways`, `pokemon_encounters`): one place per real location across
  the games that share it, named as the game names it (Route 1); each version
  group lists its places in the order the story reaches them (an expansion
  orders its own); one encounter row per form, place, game and way with the
  level range, and no game when every version of the group meets it there the
  same way, and a short condition where it only shows at some times of day,
  seasons or weather ("Night", "Winter", "In rain"), during a swarm ("During
  a swarm") or on a weekly event night ("On Monday nights", Mt. Moon
  Square's Clefairy); no odds. The ways follow the games' own terms (tall
  grass, ground for sand, snow and marsh, cave, indoors, overworld for the
  games with visible spawns, then surfing, the rods and the rest); shaking
  spots cover rustling grass and dust clouds, while rippling water counts
  under the way it takes (Surfing or the Super Rod) with "In rippling water"
  when the Pokémon comes only there; a swarm in Black / White and Black 2 /
  White 2 is a Swarm row; raid dens take their levels from the star ranks. Fishing names the rod it takes, with
  that rod's own levels and time of day: Old, Good and Super Rod through
  Generation IV, X / Y, Omega Ruby / Alpha Sapphire and Brilliant Diamond /
  Shining Pearl; the Super Rod alone in Black / White and Black 2 / White 2;
  one Fishing Rod from Sun / Moon to Sword / Shield. The rods are checked
  against PokeAPI (Generation I to IV) and the games' own encounter tables
  (X / Y to Brilliant Diamond / Shining Pearl); Gold / Silver / Crystal's
  Route 45 gives Lv 10 with every rod, as its map's fishing group says.
  Red / Blue to Black 2 / White 2 were checked row by row against the games'
  own data (#575, held by pgTAP 950): the wild tables, each map's fishing
  group and water tiles, the tree and rock tables, honey trees, the GBA-slot
  and radio tables, the Safari Zone and Bug-Catching Contest tables and the
  map scripts for the set encounters. What follows from it: a Pokémon you
  meet once on the map (Snorlax, the legendaries, the red Gyarados, Team
  Rocket's Electrode) is a Special row at its set level. A Pokémon you only
  get from an event item is a row with "Event only" in its condition (the
  Regis in Platinum, Deoxys, Lugia and Ho-Oh on Navel Rock, Mew, Darkrai,
  Shaymin, Victini, Latias and Latios in HeartGold / SoulSilver), and each
  place only an event opens is a step at the end of its game's route that
  names the event item. FireRed / LeafGreen's rows add that the Switch
  release hands out the tickets after the Hall of Fame. The Bug-Catching Contest
  rows say "During the Bug-Catching Contest", GBA-slot rows name the game
  in the slot, HeartGold / SoulSilver Safari Zone rows that need placed
  objects say so, and N's Pokémon in Black 2 / White 2 say they need a
  Memory Link. Places only an event opens have their own place (Faraway
  Island, Navel Rock, Birth Island, Newmoon Island, Flower Paradise,
  Liberty Garden, Sinjoh Ruins) and so do the Regis' chambers (Desert
  Ruins, Island Cave, Ancient Tomb, Rock Peak Ruins, Iceberg Ruins, Iron
  Ruins). Hidden Grottoes keep only their levelless rows, and the dive
  Pokémon of Routes 124 and 126 and Mirage Island's Wynaut have one row
  each. Kept on purpose where the game data says otherwise: one walking
  table per map is split into tall grass, cave and indoors; a Gold / Silver
  / Crystal map whose fishing group or tree table is never used (no water
  you can stand next to, no tree to Headbutt, no rock in Slowpoke Well) has
  no rows; Crystal has no fishing in Cerulean City, Cerulean Gym, Route 4
  and Celadon City; the S.S. Anne dock is part of Vermilion City and Lost
  Tower keeps its own place; Altering Cave lists only Zubat, since its other
  tables needed an event that was never held; Route 119's Feebas takes the
  fishing code's Lv 20 to 25; Emerald's Battle Pike Pokémon take their
  level from your team; a swarm, Poké Radar or GBA-slot slot that repeats a
  Pokémon the normal table has adds no row; a Gold / Silver National Park
  row folds the contest and normal levels into one range; one row for both
  versions holds the widest range where they differ by a level; dark grass
  counts as tall grass; Route 8 and Moor of Icirrus swarm rows keep "Spring,
  summer and autumn" and the Castelia Sewers water "Spring and summer"; the
  ghost Marowak, the catching lesson Pokémon and Burned Tower's leftover
  Entei are not rows.
  A roaming Pokémon (#580, held by pgTAP 955) is a Roaming row at the region
  it moves around: Johto, Kanto, Hoenn, Sinnoh, Unova, or the Crown Tundra,
  the Wild Area and the Isle of Armor for the Galarian birds. It has its set
  level and says what sets it free ("Once you wake it in the Burned Tower"),
  with the starter or the TV colour that picks it where one does. A region
  place comes last in its game's order (in Emerald before Southern Island, the
  event place of the same Pokémon), holds only Roaming rows and is not a
  Story stop: the Pokémon's own milestone is. X / Y's legendary bird always
  flees until it settles, so its one row stays at Sea Spirit's Den. The
  levels come from each game's own data. What starts them was read in the
  game scripts for Gold / Silver to HeartGold / SoulSilver except Diamond /
  Pearl, and comes from a second source for Diamond / Pearl, Black / White,
  Brilliant Diamond / Shining Pearl and The Crown Tundra.
  X / Y to Let's Go were checked the same way, read through PKHeX. Hordes
  are their own rows at the horde level, Pokémon you only find hidden with
  the DexNav say "Hidden Pokémon, after you catch or beat Groudon or
  Kyogre", Island Scan Pokémon name their day, and X / Y's legendary bird
  names the starter it follows. Places the game has and we lacked are added
  with their Story step or milestone: Sea Spirit's Den, the Altars of the
  Sunne and Moone, Team Rocket's Castle, and Ultra Warp Ride's worlds
  (Ultra Space Wilds and the seven Ultra Beast worlds, grouped under one
  optional milestone). Ultra Space Wilds rows name the wormhole colour and
  the two Pokémon some legendaries need in your party. Kept on purpose:
  SOS allies and the Pokémon that drop from a ceiling, come out of the
  ground or hide in a berry pile are not rows; the Magma and Aqua Hideout
  tables stay per version; Mirage spots keep their names by direction;
  unused Alola fossil slots have no row; and Let's Go's Chansey keeps its
  wide range.
  Brilliant Diamond / Shining Pearl and Sword / Shield were checked the same
  way, read through PKHeX. Honey tree rows come from the game's tables,
  Floaroma Meadow included. A Grand Underground Pokémon starts at the
  lowest level you can meet it at and says when it starts to appear (after
  you can use Strength, Defog or Waterfall, after the Icicle Badge, or after
  the National Pokédex, from Lv 58). Ramanas Park lists each Pokémon of
  legend with the slate that calls it and the trio you catch first, and the
  Hall of Origin's Arceus names the Azure Flute from a Legends: Arceus save.
  In Sword / Shield every Max Raid den row takes its level from the den's
  stars (Lv 15 to 20 for one star up to Lv 55 to 60 for five), a wild
  Pokémon that only shows in some of its place's weathers says which, and
  in the Wild Area a weather that only starts later says when (snowstorms
  and sandstorms once you reach Hammerlocke, heavy fog after you become
  Champion). Meowstic and Indeedee are male in Sword and female in Shield.
  Kept on purpose: tall grass covers both the Pokémon you see and the ones
  hidden in the grass; Overworld is a Pokémon that stands or wanders in one
  spot; Route 3's Trubbish stays in tall grass; the Tower Summit's Zacian and
  Zamazenta keep the Crowned form; Potbottom Desert keeps a level range per
  version; Stony Wilderness has no berry tree; curry rows stay as they are;
  Wedgehurst Station's Slowpoke is under Wedgehurst; and a Grand Underground
  room keeps one row per Pokémon, not one per badge step.
  Legends: Arceus, Scarlet / Violet with its expansions and Legends: Z-A
  with Mega Dimension were checked the same way (held by pgTAP 951), with
  Serebii's Hisui, Paldea, Kitakami, Terarium and Lumiose City pages as the
  second source. A Pokémon sits at the place the game names when you catch
  it: a Hisui sub-area, a Lumiose sector, plaza or boulevard, and West
  Province (Area Two) for Colonnade Hollow, which is a landmark. A set
  encounter inside a smaller spot the app has no place for (Acuity Cavern,
  Lava Dome Sanctum, the Old Building, Magenta Sector 8, Hyperspace
  Primordial Sea) sits at the place around it and names the spot. Kitakami
  rows give the first-visit levels and add the levels after The Way Home
  ("Lv. 63 to 72 after The Way Home"). The Indigo Disk legendaries are rows
  of The Indigo Disk at the Paldea place they return to, with the treat or
  photo that calls them, and those places sit under the optional
  Snacksworth milestone. Timeless Woods, the Dreaded Den and the Great
  Crater of Paldea are places of their own. Kept on purpose: random alphas
  and massive mass outbreaks are not rows; Legends: Arceus outbreak rows no
  game table shows stay, since the game draws normal outbreaks from the
  area's Pokémon; a Hisui row the game only tags with a big area (Crimson
  Mirelands) stays where it is; Scarlet / Violet Pokémon only the game's
  area tables hold (they also hold Pokémon that wander in from the next
  area) are not added; Gimmighoul chests stay, and so do the few set
  Pokémon Bulbapedia lists that the game's fixed spawn table does not hold
  (Wingull, Fletchling and Squawkabilly on the first routes, Great Tusk and
  Iron Treads in the Asado Desert); Tera Raid Battles are not rows; levels above the game's top level in
  Paldea, Kitakami and the hyperspace type zones stay, since the game's
  tables do not say which zone or spot; Z-A fossils revive at Lv 20, or Lv 35 when the Pokémon comes out an alpha;
  the street Pokémon of Rouge Sector 1, Bleu Sector 6 and Coulant Waterway
  wait for those places to join Z-A's own route; and these set encounters
  wait for a source that says how you catch them: Paras, Stunky and Snover
  (Legends: Arceus requests), Tatsugiri Lv 45 at Casseroya Lake, Ariados
  Lv 65 in the Timeless Woods, and Garchomp and Magnezone on the Great
  Crater's walls.
  Source: Bulbapedia's location pages for the rows and its walkthroughs for
  the story order (Scarlet / Violet's and Legends: Arceus's stop partway and
  the expansions have none, so those tails and Kitakami, Blueberry Academy and
  the Mega Dimension are ordered by hand; Hisui's sub-areas follow the region
  pages); PokeAPI's encounter tables (Generation I to Sword / Shield) as the
  cross-check and the fill for the gifts, fixed encounters, in-game trades and
  honey trees Bulbapedia keeps on other pages. SOS-only allies, Max Lair
  Pokémon and sub-areas Bulbapedia folds into a city page are not rows.
- Hand-overs (#322): a Pokémon someone hands you is an encounter row on a
  hand-over way (gift, in-game trade, fossil, Egg, Prize for a Game Corner
  prize, Bought for one you pay for) that also says who gives it (`giver`:
  a named character, or who and where when the game leaves them unnamed),
  what a trade asks for (`trade_for_form_id`), the nickname and held item it
  comes with, a prize's or a bought Pokémon's `price`, and in `condition`
  when it is offered ("After you get the Thunder Badge"). A trade that takes
  any Pokémon of yours asks for none and says so in its condition. Every
  game's hand-overs live in the `*_handovers_gen*.sql` files: Generations I
  to III from the games' own data (the disassemblies' trade tables, map
  scripts and prize lists), Generations IV to IX from Bulbapedia's gift and
  in-game trade lists and Game Corner pages, Bulbapedia also naming the
  givers the games leave unnamed. A trader is named by the Original Trainer
  the game gives the Pokémon. The seed audit and pgTAP 880 hold every trade
  to its ask (or its condition) and every hand-over to a giver or a
  condition. Held items outside the item catalogue (Mail, X Attack,
  Stardust, Tiny Mushroom, Berry Juice, Heart Scale, Max Elixir, Yellow
  Shard, Balm Mushroom, Upgrade) stay empty until it holds them (#317).
  A set you pick one Pokémon from is a Story choice (a decision milestone
  where the game opens it), never only gifts at a place, so a later set
  never lists under an earlier beat at the same place (#548). A milestone
  shows only what its own beat hands over: its `handover` Pokémon refs
  (`06_mainline_milestone_refs/048_handover_refs.sql`), each a gift or trade
  at its own place. A place lists every gift and trade found there. A
  decision option's ID is written in its seed row (the milestone ID followed
  by two digits) and a Play's saved choice points at it, so a new option
  takes the milestone's next free number and an ID is never reused. An Egg
  says what hatches from it and whether that is at random. pgTAP 880 holds
  these.
- Story places: each Red / Blue milestone names the place it happens at
  (`location_id`), a badge its Gym, and a battle fought elsewhere sits on
  its own roadmap step after that place (Blue on Route 22 before the Boulder
  Badge and before Victory Road, and in Cerulean City before Nugget Bridge). Once a version group's milestones
  are placed, its place list also holds the places with no wild Pokémon the
  story stops at (Pewter City, the S.S. Anne, the Pewter Museum of Science,
  Lavender Town, the Underground Path between Routes 7 and 8, the Rocket
  Hideout, Saffron City and the Gyms), in walkthrough order. A Gym or the
  League lists only its own battles; a rival met on the way sits on the place
  where you meet them. Red / Blue's
  Main Story follows the walkthrough (Silph Co. and the Marsh Badge before
  the Soul Badge, Bill's Sea Cottage, the Safari Zone and the Pokémon Mansion
  as their own beats) and ends with one Pokémon League milestone (Champion
  type, snapshot recommended): Blue on Route 22, the Elite Four and Champion
  Blue are its six battles, fought back to back, and the team enters the Hall
  of Fame, so Red / Blue has no League chapter and no separate Elite Four or
  Hall of Fame milestones. Cerulean Cave is post-game. Source: Bulbapedia's
  Red / Blue walkthrough and location pages. `590_story_places.sql` pins
  them and `580_rb_pokemon_league.sql` pins the League.
- Red / Blue's review against the game's own data (the pret pokered
  disassembly) found every seeded team right and no other named trainer, so
  the opponents stay Blue, Giovanni, the Gym Leaders, the Elite Four and the
  legendaries, plus one: the ghost Marowak on Pokémon Tower's sixth floor
  (level 30, the game's default moves), the only battle with a Pokémon the
  story makes you win. A Snorlax is not a battle: only one of the two has to
  be woken and it can be caught, beaten or run from, so the Route 12 and
  Route 16 notes carry it. Red / Blue has no collectible set, since nothing
  in the game is scattered, counted and rewarded the way Zygarde Cells are.
  `600_rb_story_review.sql` pins the Marowak battle and the Pokédex's place.
- Story roadmap (`tracking.mainline_roadmap_steps`): the walkthrough step by
  step, copied from Bulbapedia's walkthrough for the version group, so a
  place shows each time the story comes back to it (Red / Blue passes Pallet
  Town three times). Every milestone of the version group is one step, side
  content and post-game included, where the walkthrough reaches it. A step's
  `id` is written in its seed row and never changes (the version group's id
  times 1000 plus a number), since a Play's passed places point at it: a step
  added in the middle takes the group's next free number and only
  `sort_order` moves. In Red / Blue and Yellow every place you walk through
  is a step, the way back included, so each can be ticked, and the seed audit
  fails on two steps in a row that aren't next to each other unless the note
  says how you are carried there (`rules/story-routes.mjs`). The other games
  join that list as their routes are filled in.
  `570_story_roadmap_steps.sql` pins Red / Blue's.
- When a wild Pokémon can first be met or caught
  (`17_mainline_encounter_unlocks`): a row sits on the step that gives the
  tool, or on the badge where the move needs one. Swarms, the radio and the
  like count from when they can first happen. A row can also name a place, a
  species or a lowest level: a place across water, the upper floors of
  Mt. Coronet, each roaming Pokémon on the step that sets it free (its place
  is a whole region, so an expansion's has its own row), and in Sword / Shield
  each raid star, the highest level each badge lets you catch, and the Pokémon
  only in dens on the water. Raid stars are read from the encounter's lowest
  level (15, 25, 35, 45 and 55).
- The Story pattern, for every game as its review reaches it (Red / Blue
  first, then Yellow; `610_story_pattern.sql` holds every game with a roadmap
  to it):
  - Each milestone is at a place (`location_id`), a badge at its Gym, and is
    one roadmap step. The main story is one chapter (Main Story), never
    split by theme, with Post Game and Side Content beside it. A place step
    is somewhere you move to: the short walk
    back between two far places is steps too, a long way back is said in the
    note of the place you arrive at, and a town you are already standing in
    gets no step of its own. A battle fought elsewhere names its own place, and
    Story then shows it on that place instead of on the milestone. So the
    place has to be a step on the way to the milestone, and the milestone a
    required one. A battle fought somewhere the route reaches only after its
    milestone stays on the milestone, with the place in its note
    (`615_story_battle_places.sql`).
  - Main Story follows the walkthrough's order. Only what the game forces is
    required; optional beats sit where the story meets them (or right after
    the beat that opens them).
  - The route walks every place the game offers, optional or not. A side
    place sits where the game opens it, its note starts "A side trip" and the
    last note of the trip says the way back. A place found in only one game
    of the pair is a step with that game (`game_id`). Places that move
    around or change daily (Mirage spots, Hyperspace Wild Zones, the Grand
    Underground's hideaways) are one optional milestone each.
  - These rules are checked on every change: `870_story_review_rules.sql`
    (every place on its route, every battle with a team and moves, every
    gift Pokémon named, no "other"), and the seed audit walks each route on
    the region's map (`scripts/database/seed-audit/data/place-links.json`)
    and fails a long or roadless move its note doesn't explain. Open-world
    games are left out of the map walk.
  - The Pokémon League is one milestone that closes Main Story (Champion
    type, snapshot recommended), with the last rival battle, the Elite Four
    and the Champion as its battles. There is no League chapter and no
    separate Elite Four or Hall of Fame milestone. Merged milestones get an
    entry in `database/game-data/id-changes.json`.
  - Opponents are the story's own characters (Leaders, the Elite Four,
    rivals, villain bosses and their admins) and the Pokémon the story makes
    you beat. Plain trainers stay out even where the game names them or
    forces the fight (Sprout Tower's Elder, the Kimono Girls), and so does a
    blocker you can catch, beat or run from (a Snorlax, Sudowoodo, the red
    Gyarados). Teams and moves come from the game's own data.
  - A Play is one game, so nothing in its Story names the other game of
    its pair (#542, `876_story_text_per_game.sql`). Where a shared
    milestone's or place step's words differ between the two games, each
    game gets its own (`15_mainline_milestone_game_texts`,
    `16_mainline_roadmap_step_game_notes`), split from the shared text with
    nothing added. A battle's note never tags its game.
  - A description says what to do, then what you get or unlock, and a badge
    names what it does outside battle. A place step's note says who gives you
    what, what a path needs, what blocks the way and the Gym's type, up to
    300 characters. Both use short full sentences with no semicolon, say
    "Team Rocket Grunt" rather than "a Rocket", and a note never names the
    wild Pokémon found there. A Pokémon someone hands you is the exception:
    the note of its place names it, who gives it and what it asks for (an
    Egg by what hatches from it). Prizes and Pokémon you pay for stay out.
  - A milestone's name says what it is, the same way in every game
    (`875_milestone_names.sql`): its prize for a badge ("Boulder Badge");
    who you face when it is one fight, a Pokémon ("Mewtwo", "Roaming
    Raikou", or in each game its own where the version decides: "Kyogre" in
    HeartGold, "Groudon" in SoulSilver) or a person
    ("Red", "Champion Alder", "Commander Kamado"); whose it is for a trial
    ("Ilima's Trial", "Hala's Grand Trial", "Lord Kleavor"); its place when
    it is a story beat with more to do than one fight ("Silph Co.", "Spear
    Pillar"); and "Choose", "Receive" or "Arrive" with what, for a choice, a
    gift or the way into an expansion. Never an action ("Defeat Red") or a
    quest's name: a mission's own name goes in the description ("In the
    mission The Plate of Firespit Island, ..."). The slug follows the name.
  - A legendary Pokémon you go and find is its own milestone (kind
    Legendary Pokémon), at its own place, roaming or not: Uxie at Lake
    Acuity and Azelf at Lake Valor, never one "Lake Guardians". What opens
    a set is its own story beat when there is one (the Sealed Chamber before
    Regirock, Regice and Registeel), and the three open after it. A
    Pokémon only one version has is one milestone with each game's own name
    and words, or one for each game where they wait in different places
    (HeartGold's Lugia, SoulSilver's Ho-Oh). A legendary the story makes you face at its climax
    stays a Boss on that beat (Cave of Origin, Eternatus). Only a feature
    that hands out many is one milestone (Ramanas Park, the Ultra Beast
    missions, Snacksworth's treats, the Special Scans, Perrin's photos), and
    a roamer that follows your starter is one (FireRed / LeafGreen's beast).
    A split milestone gets an entry in `database/game-data/id-changes.json`,
    and so does a milestone that counts added to a game that shipped (an
    `added` entry), so Plays already past it stay complete.
  - What History says of a milestone, in the past tense, is a rule of its
    kind wherever one fits (see the
    [History contract](../product/feature-contract/history-and-settings.md)).
    `history_title` holds the line by hand only for what no rule can word:
    a story beat at a place ("Beat Giovanni at Silph Co.", "Got HM01 Cut on
    the S.S. Anne"), a gift ("Got the Pokédex from Professor Oak"), a set
    ("Called the legends in Ramanas Park"). Sister games use the same line
    for the same beat.
  - A battle against a named character on the way to a Story point belongs
    to that Story point and names the place it is fought at.
  - A collectible set is something scattered that the game counts and
    rewards. A game without one has none. Forms the Pokédex counts as one
    species qualify when the game keeps its own count of them and rewards
    the full set (Unown's 26 forms in Gold / Silver).
- Yellow follows Red / Blue step for step (the same Kanto, the same 90
  roadmap steps and place list). What differs comes from Yellow's own data
  (the pret pokeyellow disassembly): Receive Pikachu is not a choice, Jessie
  & James are fought at Mt. Moon once a Fossil is taken, in the Rocket
  Hideout, on Pokémon Tower's seventh floor and in Silph Co., the ghost
  Marowak knows Bone Club, Tail Whip, Headbutt and Leer, Brock's Pokémon are
  immune to Electric moves, and Route 19 has the Pikachu's Beach house (a
  note, not a milestone, like the gift Bulbasaur, Charmander and Squirtle,
  which show under their places). Its four Elite Four milestones and Hall of
  Fame merged into the Pokémon League milestone through the ID changes list.
- Gold / Silver in the pattern (`620_gs_story.sql`): Main Story is Johto in
  walkthrough order, with the beats the game forces between badges as their
  own milestones (the Slowpoke Well, which opens Azalea Gym, Ilex Forest for
  Cut, Olivine Lighthouse for the SecretPotion, the Lake of Rage and Team
  Rocket HQ, which open Mahogany Gym, and the Radio Tower), and ends at the
  one Pokémon League milestone (Silver in Victory Road, the Elite Four and
  Lance). Post Game is Kanto: its eight badges in the order the walkthrough
  reaches them, the Power Plant beat (the EXPN Card it leads to wakes the
  Snorlax in front of Diglett's Cave, the only way west), then Red. The
  Burned Tower is optional in these games, so it is Side Content with the
  three Pokémon that flee it (placed at the Burned Tower, where they start),
  the Tin Tower and the Whirl Islands. The roadmap has 138 steps, sourced
  from all 29 parts of Bulbapedia's walkthrough. The game's own data (the
  pret pokegold disassembly) confirmed every seeded team and showed that the
  red Gyarados, Sudowoodo, the hideout's Electrode and Snorlax all leave
  whether caught, beaten or fled, so they are notes. The Executives keep the
  names HeartGold / SoulSilver gave them (the games only say Executive).
  Known gap: the Tin Tower's place is the row named Bell Tower.
- Crystal walks Gold / Silver's route (`630_crystal_story.sql`; 140 steps),
  read from its own walkthrough against Gold / Silver's and checked on the
  pret pokecrystal disassembly. What differs: the Burned Tower is a required
  Main Story beat (Ecruteak Gym is closed until it), the Radio Tower hands
  over the Clear Bell, the Rising Badge needs the elder's quiz, Suicune is
  its own optional beat at the Tin Tower after the Radio Tower (the Wise
  Trio are plain trainers and stay in its text), the Tin Tower beat is
  Ho-Oh's and opens after the Hall of Fame, the Whirl Islands open after the
  Boulder Badge (the Silver Wing), and Eusine, who is not seeded for any
  later game yet, battles you in Cianwood City (optional, role `boss` until
  a better label exists). Crystal has the same Unown set.
- Ruby / Sapphire in the pattern (`640_rs_story.sql`; 108 steps from all 23
  parts of Bulbapedia's walkthrough, teams checked on the pret pokeruby
  disassembly): Main Story adds the beats the game forces between badges
  (Rusturf Tunnel, the Oceanic Museum, Meteor Falls, the Weather Institute,
  Mt. Pyre and the hideout at Lilycove City) to Mt. Chimney, the Seafloor
  Cavern and the Cave of Origin, and ends at the one Pokémon League milestone
  (Wally in Victory Road, the Elite Four and Steven). The hideout is one
  milestone for both versions, placed at Lilycove City, because Team Magma's
  and Team Aqua's hideouts are different place rows. The Admins moved off
  the Feather and Mind Badges onto the Weather Institute and the hideout.
  The roaming Latios or Latias is Post Game (placed at Littleroot Town, where
  the news report starts it). The fossil choice, the Sealed Chamber with
  its three golems and the Sky Pillar's Rayquaza are Side Content. The Sky Pillar sits after the League, where
  the walkthrough reaches it, without claiming the game locks it until then.
  The invisible Pokémon on Route 120 is a blocker and stays a note. Ruby /
  Sapphire has no collectible set.
- FireRed / LeafGreen in the pattern (`650_frlg_story.sql`; from all 20 parts
  of Bulbapedia's walkthrough, teams checked on the pret pokefirered
  disassembly): Main Story is Red / Blue's in this walkthrough's order (the
  Soul Badge and the Safari Zone before Silph Co. and the Marsh Badge), its
  route notes kept where the remake plays the same and changed where it does
  not (the Tea, the Teachy TV, the Running Shoes, the Vs. Seeker, the aides'
  gifts, the Marsh and Volcano Badges' field moves), plus the first Sevii
  Islands errand as the Berry Forest beat after the Volcano Badge. Post Game
  is the Sevii Islands quest for Celio (the Ruby Path, Icefall Cave, the
  Dotted Hole and the Rocket Warehouse), which counts so its islands show on
  the route, then Cerulean Cave and the roaming legendary Pokémon, which are
  optional. The remake adds two battles: the ghost Marowak (level 30,
  Headbutt, Leer, Focus Energy, Bonemerang) and Gideon in the Rocket
  Warehouse. The warehouse's two Admins have no names and stay out. Moltres
  is on Mt. Ember. Seven Island, the Tanoby Ruins and the second round of
  the Elite Four are not beats. FireRed / LeafGreen has no collectible set
  (the game keeps no count of Unown forms).
- Emerald in the pattern (`660_emerald_story.sql`; from all 21 parts of
  Bulbapedia's walkthrough, teams checked on the pret pokeemerald
  disassembly): Ruby / Sapphire's route with Emerald's own story. Team Aqua
  is the one you meet first, Team Magma takes the Meteorite, and both
  hideouts are beats: Mt. Pyre hands you the Magma Emblem, the Magma Hideout
  opens on Jagged Pass, then the Aqua Hideout at Lilycove City. After the
  Mind Badge come the Mossdeep Space Center (the Multi Battle beside Steven,
  three Pokémon), the Seafloor Cavern and waking Rayquaza on the Sky Pillar,
  then Juan's Rain Badge and the League with Champion Wallace. The rival
  battles five times (Rustboro City and Lilycove City can be skipped). Post
  Game is the roaming Latias or Latios, Steven in Meteor Falls and Birch's
  Johto starters in his lab once the Hoenn Pokédex is complete. Side
  Content is the fossil in Mirage Tower, Rayquaza back on the Sky Pillar, the
  Sealed Chamber, Terra Cave and Marine Cave. The Battle Frontier's symbols
  are won in battle facilities, not found, so Emerald has no collectible set.
- Diamond / Pearl in the pattern (`670_dp_story.sql`; from all 30 parts of
  Bulbapedia's walkthrough): Main Story follows the walkthrough through
  Sinnoh. The beats the game forces between badges are their own milestones:
  the Valley Windworks (Mars), Team Galactic's Eterna building (Jupiter),
  Celestic Town (the Grunt at the ruins, HM03 Surf and Cyrus), Lake Valor
  (Saturn), Lake Verity (Mars), Team Galactic HQ (Cyrus, then Saturn) and the
  Spear Pillar (Mars and Jupiter beside Barry, Cyrus, then Dialga or Palkia).
  Barry battles on Route 203, in Hearthome City, in Pastoria City (after the
  Fen Badge, so it leads to Celestic Town), in Canalave City and in the
  League's lobby. Plain Grunt battles (Jubilife City, the Veilstone
  warehouse, Iron Island) are notes. Post Game is the Battle Zone: the Fight
  Area, then Stark Mountain with Buck, both optional. Side Content is the
  lake Pokémon (Uxie at Lake Acuity, Azelf at Lake Valor, roaming Mesprit
  from Lake Verity), Giratina in Turnback Cave, Cresselia and Regigigas in
  Snowpoint Temple. Diamond / Pearl has no collectible set.
- Platinum in the pattern (`680_platinum_story.sql`; from all 26 parts of
  Bulbapedia's walkthrough): Diamond / Pearl's route and notes with
  Platinum's own story. You pick your starter from Professor Rowan on Route
  201 and Barry battles you there. Fantina is third, Maylene fourth and
  Crasher Wake fifth, so the Relic Badge gives Defog and the Fen Badge Surf.
  Barry battles in front of Pastoria Gym, not after it. Cyrus is fought in
  the Celestic Town ruins. HM04 Strength comes from Riley on Iron Island.
  Looker opens Team Galactic HQ. Mars and Jupiter are fought on the Spear
  Pillar (their battle names that place) and the beat itself is the
  Distortion World: Cyrus, then Giratina. Post Game is Stark Mountain (Mars,
  Jupiter, Charon's arrest, Heatran). Side Content is the lake Pokémon (roaming
  Mesprit on its own), Cresselia, Snowpoint Temple, Dialga and Palkia back on the Spear Pillar and
  the three roaming birds, placed at Eterna City where Professor Oak sets
  them off. The Fight Area's Multi Battle against Flint and Volkner is not a
  beat. Platinum has no collectible set.
- HeartGold / SoulSilver in the pattern (`690_hgss_story.sql`; from all 32
  parts of Bulbapedia's walkthrough): Gold / Silver's route and notes with
  the remake's own story. Proton is fought in the Slowpoke Well, the Burned
  Tower is a forced beat before the Fog Badge, Eusine battles in Cianwood
  City, the Team Rocket HQ battle with Ariana is a Multi Battle beside Lance,
  and the Kimono Girls' ritual comes before the League: the five are one
  opponent with their five Pokémon in the order they are fought (the pret
  pokeheartgold trainer data), the beat is placed at the Ecruteak Dance
  Theater for both versions, and Ho-Oh or Lugia stays on that beat with the
  Bell Tower or the Whirl Islands in its note, since those places come after
  it on the route. Post Game is Kanto and Red, which count, with the Machine
  Part beat, and the Kanto and Hoenn starters handed out after Red, which are
  optional. Side Content is every other legendary Pokémon and the Dragon's
  Den Multi Battle. The Zephyr Badge gives Rock Smash, and Whirlpool and Rock
  Climb are HM05 and HM08. Unown's 28 forms are a collectible set here too:
  the Unown Report counts them, and the ! and ? forms come last.
- Black / White in the pattern (`700_bw_story.sql`; from all 18 parts of
  Bulbapedia's walkthrough): Main Story follows the walkthrough through
  Unova. Team Plasma's forced beats are their own milestones even where only
  Grunts are fought: the Dreamyard, Pinwheel Forest, the Cold Storage,
  Dragonspiral Tower and the Relic Castle. Bianca, Cheren and N battle on the
  way to most badges, and each battle names its place. A battle fought right
  after a badge leads to the next beat (Bianca in Castelia City and in
  Driftveil City, Cheren on Route 5). The Pokémon League is one milestone
  that runs on into N's Castle: Cheren on Route 10, the Elite Four, Reshiram
  or Zekrom, N and Ghetsis. Champion Alder is Post Game and holds the Hall of
  Fame. Side Content is the Swords of Justice, the roaming Tornadus or
  Thundurus, Kyurem and Landorus. The Seven Sages are not battles. Black /
  White has no collectible set.
- Black 2 / White 2 in the pattern (`710_b2w2_story.sql`; from all 22 parts
  of Bulbapedia's walkthrough): Main Story follows the walkthrough from
  Aspertia City. The forced beats between badges are their own milestones:
  the Castelia Sewers, the Pokémon World Tournament (Hugh and Colress, three
  Pokémon each, with the first raid on the Plasma Frigate at the pier),
  Team Plasma's attack on Opelucid City (Zinzolin and one of the Shadow
  Triad), the Plasma Frigate (Zinzolin and a Grunt beside Hugh off Route 21,
  then Zinzolin and Colress in the Giant Chasm) and Defeat Ghetsis (the
  Shadow Triad, the fused Kyurem and Ghetsis). Hugh's battle in Undella Town
  and the Multi Battle in Lacunosa Town lead to the Legend Badge. Cheren's
  round in the Driftveil Tournament and the old Team Plasma member in
  Driftveil City have no seeded team, so they are notes. Post Game is Hugh in
  Undella Town. Side Content is the legendary Pokémon, with the Swords of
  Justice on the way from Route 13. Black 2 / White 2 has no collectible set
  (Medals are awards, not things found).
- X / Y in the pattern (`720_xy_story.sql`; from all 17 parts of Bulbapedia's
  walkthrough): Main Story follows the walkthrough through Kalos. Team
  Flare's forced beats are their own milestones, each with its scientist:
  the Kalos Power Plant (Aliana), the Poké Ball Factory (Celosia and Bryony
  beside Serena or Calem), Frost Cavern (Mable), Lysandre Labs and Team Flare
  Secret HQ. The Kanto starter at the professor's lab and the fossil in
  Glittering Cave stay Main Story choices. Korrina's battle in Geosenge Town
  and the battle for the Mega Ring lead to the Rumble Badge. The Pokémon
  League is one milestone that takes in AZ at the parade. Professor
  Sycamore's two battles (Lumiose City and Couriway Town) and the successor
  battle on the Tower of Mastery have no seeded team, so they are notes. Post
  Game is Kiloude City and the Looker Bureau. Side Content is Zygarde, Mewtwo
  and the roaming bird, placed at Azure Bay. X / Y has no collectible set.
- Omega Ruby / Alpha Sapphire in the pattern (`730_oras_story.sql`; from all
  25 parts of Bulbapedia's walkthrough): Ruby / Sapphire's route and notes
  with the remake's own story. Its forced beats are milestones, each with the
  battle fought there: Rusturf Tunnel, the Oceanic Museum, Meteor Falls (the
  Admin and a Grunt beside your rival), Mt. Chimney, Southern Island (the
  Admin and a Grunt beside Steven, then the Mega Bracelet), the Weather
  Institute, Mt. Pyre (the Admin), the hideout at Lilycove City, the Seafloor
  Cavern and the Cave of Origin (the Primal Pokémon). Team Magma's battles
  are Omega Ruby's and Team Aqua's are Alpha Sapphire's. The Delta Episode is
  Post Game, one milestone placed at the Sky Pillar with its ten battles in
  order. Birch's later starters are three Post Game choices on Route 101, in
  the order they open: Johto after the League, Unova after the Delta
  Episode, Sinnoh after the second Hall of Fame. Side Content is the fossil, the Sealed Chamber and the legendary
  Pokémon, each Mirage spot at its own place and the two sky encounters at
  Soaring in the sky. New Mauville and the Safari Zone's old rules are gone
  from the notes. Omega Ruby / Alpha Sapphire has no collectible set.
- Sun / Moon in the pattern (`740_sm_story.sql`; from Bulbapedia's
  walkthrough): the island challenge is the Main Story, so the Island
  Challenge chapter is gone along with the League chapter. Each trial is at
  its site with its Totem Pokémon and the battles on the way (Ilima in
  Hau'oli City, Hau, Gladion, the Battle Royal with one Pokémon, Plumeria,
  Guzma, Molayne). The forced beats between trials are milestones: the Iki
  Town festival, the first visit to Aether Paradise (Nihilego), Po Town
  (Plumeria on Route 15, Guzma in the Shady House), the raid on Aether
  Paradise and Ultra Space. Gladion's battle at the Aether House leads to
  Nanu's grand trial. The Pokémon League is one milestone:
  Gladion and Hau on Mount Lanakila, the Elite Four, Professor Kukui and Tapu
  Koko after the Hall of Fame. Post Game is the Ultra Beast missions. Side
  Content is the three guardians left and Necrozma. The Zygarde Cells and
  Cores set is unchanged.
- Ultra Sun / Ultra Moon in the pattern (`750_usum_story.sql`; from
  Bulbapedia's walkthrough): Sun / Moon's route, notes and descriptions with
  these games' own story. The Ultra Recon Squad's battles sit on the way to
  Hala (Seaward Cave), to Lana's trial (Paniola Ranch), in the raid on
  Aether Paradise and on the way up Vast Poni Canyon. Ultra Necrozma is one
  milestone at Megalo Tower: Dusk Mane or Dawn Wings Necrozma at the altar,
  then Ultra Necrozma. Mina's trial comes after it and lists the captains it
  sends you to, each with its place in the note. The Pokémon League is one
  milestone: Gladion on Mount Lanakila, the Elite Four with Molayne, then
  Hau. Post Game is Team Rainbow Rocket, placed at Aether Paradise. Side
  Content is the legendary Pokémon and Ilima's bonus trial. The Totem
  Stickers set is unchanged.
- Let's Go, Pikachu! / Let's Go, Eevee! in the pattern (`760_lgpe_story.sql`;
  from all 18 parts of Bulbapedia's walkthrough): Main Story follows the
  walkthrough through Kanto, with new beats for Bill's Sea Cottage and the
  Pokémon Mansion. Its notes are written for these games (Secret Techniques
  in place of HMs, the Gyms' entry conditions, the Tea), not copied from Red
  / Blue. Trace's battle in Pokémon Tower comes before Celadon City, so it
  leads to the Rainbow Badge. Jessie and James on Route 17 lead to the Soul
  Badge. The Marsh Badge follows Silph Co., as the walkthrough plays it. The
  Pokémon League is one milestone: Trace on Route 22, the Elite Four, then
  Champion Trace. Post Game is Blue, Green and Red. Side Content is the
  Fighting Dojo's Hitmonlee or Hitmonchan, the three birds and Mewtwo. The
  fossil in Mt. Moon is a note, since these seeds have
  no choice for it. Let's Go has no collectible set.
- Sword / Shield in the pattern (`770_swsh_story.sql`; from Bulbapedia's
  walkthrough): Main Story follows the walkthrough through Galar. A badge is
  won at its Stadium, so the pattern's Gym rule takes Stadium names too. The
  fourth and sixth Gyms are one milestone per version. Hop, Bede and Marnie
  battle on the way to most badges, and each battle names its place. Marnie's
  first battle moved from the Grass Badge to the Fire Badge, where her level
  24 to 26 team belongs. Main Story ends with three milestones, since the
  game does not run them back to back: the Champion Cup (semifinals, Oleana
  in Rose Tower, finals), Defeat Eternatus and Champion Leon, which holds the
  Hall of Fame. Post Game is the Sordward and Shielbert episode. Sword /
  Shield has no collectible set in the base game.
- The Isle of Armor and the Crown Tundra in the pattern
  (`780_swsh_ioa_story.sql`, `790_swsh_ct_story.sql`; from Bulbapedia's story
  and location pages): each keeps its DLC Story chapter. On the Isle of
  Armor, the two towers share one place, the Towers of Two Fists, and the
  rival's battles name the Fields of Honor and the Warm-Up Tunnel. In the
  Crown Tundra, Peony's battle at the station comes before Freezington, the
  three sealed ruins (Regirock, Regice, Registeel) come before the
  Split-Decision Ruins (Regieleki or Regidrago), and the steed's battle names
  Freezington. The Alolan Diglett set is unchanged.
- Brilliant Diamond / Shining Pearl in the pattern (`800_bdsp_story.sql`): the
  remakes follow Diamond / Pearl beat for beat, so their milestones,
  descriptions, battles and route are generated from Diamond / Pearl's. The
  old HMs are named as the TMs the remakes hand out (TM93 Cut to TM100 Rock
  Climb), and the notes are rewritten where the remakes differ (no Fashion
  Case, Seal Case or Game Corner, the Grand Underground, the Nursery).
  Ramanas Park is Post Game with its legendary Pokémon by room. Brilliant
  Diamond / Shining Pearl has no collectible set.
- Legends: Arceus in the pattern (`810_pla_story.sql`; from Bulbapedia's
  walkthrough, with its mission and location pages for the last parts): the game has no Gyms and no League, so Main
  Story is the five nobles, each at its arena, the banishment and the Temple
  of Sinnoh. A noble is quelled, not battled, and comes last on its
  milestone, after the wardens and clan leaders who test you on the way. The
  walkthrough's forced battles that had no row are added with the teams from
  the characters' own pages: Akari or Rei three times, Mai on Deertrack Path,
  Coin for the Wall Fragment and Gaeric at Avalugg's Legacy. Irida's second
  battle is at the camp in the Cobalt Coastlands, so it leads to Arcanine.
  Hisui's big areas are not place rows, so the route names the part each
  mission goes through. Post Game is the plates, Volo and Arceus. Side
  Content is Manaphy, Giratina and the forces of nature. The wisps set is
  unchanged.
- Scarlet / Violet in the pattern (`820_sv_story.sql`; from Bulbapedia's
  walkthrough, whose recommended route orders all 27 parts, with the story
  and location pages for the parts not written yet): the three stories
  (Victory Road, Starfall Street, Path of Legends) and The Way Home are one
  Main Story chapter, since a main story is never split into chapters. The
  roadmap weaves the three together in the walkthrough's order, from the
  easier challenges to the harder ones, through every place it passes, and
  the game's free order is the version group's (open world). The Pokédex app comes with the
  starter, so the second beat is the Treasure Hunt at the academy, which is
  Naranja in Scarlet and Uva in Violet, so its beats are placed at Mesagoza.
  A badge is at its Gym, a crew at its base and a Titan in its area. The
  Pokémon League is one milestone: the Elite Four, Geeta, then Nemona in
  Mesagoza. Director Clavell and Penny are one beat, fought back to back. A
  shrine sits after the last beat in the part of Paldea its stakes are in.
  The Gym tests are in the descriptions. The Ominous Stakes sets are
  unchanged.
- The Teal Mask in the pattern (`830_sv_tm_story.sql`; from Bulbapedia's
  story page, with the places its walkthrough index lists for Kitakami): the
  route follows the school trip through Kitakami's places. Kieran's battle at
  the last signboard is the Three Signboards beat. Kieran's last battle comes
  right before Ogerpon's, so the two are one beat, and Carmine's last battle
  is on it too. Battles on the way name their place (Kieran outside the
  Dreaded Den and at Loyalty Plaza, two of the Loyal Three). Side Content is
  Bloodmoon Ursaluna and the Loyal Three at their normal size.
- The Indigo Disk in the pattern (`840_sv_id_story.sql`; from Bulbapedia's
  story pages and its location pages for the Terarium): the route goes from
  the academy to the League Club Room, round the four biomes for the
  Blueberry Elite Four (four beats, since each is met in its own biome after
  its Elite Trial, as bosses), back for Champion Kieran, then down through
  Area Zero and the Zero Lab to the Underdepths. Arriving in the Underdepths
  and Terapagos are one beat. Side Content is Mochi Mayhem, Meloetta, Perrin's
  photos and Snacksworth's treats.
- Legends: Z-A in the pattern (`850_za_story.sql`; from all 29 parts of
  Bulbapedia's walkthrough): the route follows the Main Missions through
  Lumiose City, where a place is a street, a sector, a building or a Wild
  Zone. Arriving merges into Choose Starter, entering the Royale into Reach
  Rank Y and Lysandre Labs into Reach Rank A, so no two beats ask to be
  recorded with nothing between them. A promotion match is at the place it
  is fought, and a Rogue Mega Evolution in its sector. The Z-A Royale, the
  Rogue Mega Evolutions and the finale were chapters of their own and are
  now one Main Story chapter. The battles
  against named characters on the way (Emma, Naveen, Lida, Tarragon, Gwynn,
  Philippe, Lebanne and Griselle) sit on the Story point they lead to, with
  teams from each character's Bulbapedia page (one source). Lida and Naveen
  are rivals, since they battle you and fight beside you. Mable's Kanto
  starters (side mission 22) are a Side Content choice at the Pokémon
  Research Lab, opened after Rank V.
- Mega Dimension in the pattern (`860_za_md_story.sql`; from Bulbapedia's
  story page and its Hyperspace and side mission pages): the route follows
  the story from Coulant Waterway through the arenas of Hyperspace Lumiose,
  each a place of its own, to Hyperspace Newmoon Nightmare and Hyperspace
  Sky Pillar. The opening is one beat, and the seven Special Scans are one
  optional beat with seven battles, as Snacksworth's treats are. Korrina's
  test before she joins and the two Multi Battles (Lebanne and Gwynn at
  Hotel Z, Jacinthe and Griselle at Hotel Richissime) are battles on the
  Rogue Mega they lead to. Their Multi Battle teams are stored at the lower
  of the two levels the game uses.
- Seed comments stay plain and line by line so the owner can read every row.
- Item coverage is limited to held items and items needed for Pokémon biography
  or mechanics, such as balls, evolution/form items, fossils, berries, Mega
  Stones, and Z-Crystals.
- Every held item has a `reference.items.effect_summary`: one short sentence in
  our own words on what it does in the newest games that have it. Items that are
  never held (Poké Balls, evolution stones, fossils) leave it empty. It never
  names a generation: a game that has the item and gives a clearly different
  number or effect has its own text in
  `reference.item_version_group_effects`, which replaces the item's for that
  version group only (the seed audit and pgTAP 997 check both). That covers (type
  boosters at 10% in Generations II and III, Power items at 4 EVs through
  Generation VI, the Figy family's smaller heal). The small odds changes of
  Generation II (Quick Claw, Focus Band, King's Rock, Bright Powder) and the
  finer battle rules are left out.
- Every `reference.move_attributes` row has an `effect_summary`: one short
  sentence in our own words on what the move does from that row's generation,
  worded the same way for the same effect. It never names another generation:
  when behaviour changes without a numeric change, the move gets a new row from
  that generation on (the seed audit and pgTAP 996 reject a "Gen X" note).
- A game whose moves work differently from its generation has its own texts in
  `reference.move_version_group_effects`, which replace the generation's for
  that version group only: every move of Legends: Arceus and Legends: Z-A, and
  Let's Go's Teleport. They are our own words for the game's own move
  descriptions, with the chances, turns, seconds and hits from its data.
- A Poké Ball is available in a game when that game's item data has it, so
  event-only balls (the Cherish Ball) and balls that only arrive on transferred
  or traded Pokémon count; their rows say so in `notes`. Park Ball and Strange
  Ball stay out of the catalog, and Legends: Arceus lists only its own balls.
  Let's Go lists only the balls a Pokémon there can be in, plus the Cherish
  Ball.
- Any other item is available in a game when the game's own item list has it
  and the player can get it there without trading: a shop, a place, a gift, a
  Pokémon handed over holding it, or a wild Pokémon that can hold it (read from
  each game's own held-item data, checked 2026-12-22 against two references).
  When every Pokémon that holds it is in one version, the row names that
  version (Sacred Ash in Omega Ruby, Dragon Fang in Pearl). What only the
  Pokéwalker gives counts for HeartGold / SoulSilver and the row says so. An
  item that only arrives by trade stays listed with an `external_trade` or
  `transfer_only` method and a note (Up-Grade in Ruby / Sapphire / Emerald, the
  Deep Sea items in FireRed / LeafGreen, Prism Scale in Omega Ruby / Alpha
  Sapphire, Polkadot Bow in Generation II).
- Kept on purpose: an item that is a Key Item in a game is not listed for it
  (Exp. Share from X / Y, the Red and Blue Orbs in Ruby / Sapphire and
  HeartGold / SoulSilver). An event-only item other than a ball is not listed
  (Sacred Ash from Emerald's Navel Rock), but FireRed / LeafGreen lists it
  because the Switch release gives the ticket. Items keep their newest name in
  every game, so the Leek is listed for the games that call it Stick, and the
  Sport Ball for Gold / Silver / Crystal, where it is the Park Ball. Brilliant
  Diamond / Shining Pearl have no Ice Stone. Legends: Arceus has no held
  items, so its evolutions that need one elsewhere have their own row that
  uses the item (Razor Claw, Razor Fang, Oval Stone).
- Every collectible set (`tracking.mainline_collectibles`) has a
  `reward_summary`: one short line in our own words saying what completing the
  whole set rewards. Each was checked on two references where both cover it
  (the seed header names them): Zygarde's Power Construct at 100 Cells and Cores and the five Core
  moves, the Totem-size Pokémon at each Totem Sticker count (Ribombee in Ultra
  Sun, Kommo-o in Ultra Moon at 100), the Isle of Armor Diglett gifts with an
  Alolan Diglett at 150, the shrine and Treasure of Ruin each stake colour
  unseals, and Vessa's items with Spiritomb at level 60 for all 107 wisps.
  Gold / Silver's Unown set (26 forms, each with the Ruins of Alph puzzle
  that wakes it) rewards the Pokédex's Unown Mode at three forms and the
  researchers' printer at 26, read from the pret pokegold disassembly; it
  has no art yet.
  Only one reference names the stake colour of each shrine; the other confirms
  which Treasure of Ruin each shrine holds.

- Sun / Moon and Ultra Sun / Ultra Moon have no badges, so each island trial
  and Grand Trial hands out its Z-Crystal as a badge-like row of kind
  `z-crystal` (#21), in the Z-Crystal's type: Normalium Z for Ilima, Waterium
  Z for Lana, Firium Z for Kiawe, Grassium Z for Mallow, Electrium Z for
  Sophocles, Ghostium Z for Acerola, Dragonium Z for the Vast Poni Canyon
  trial and Fairium Z for Mina (Ultra Sun / Ultra Moon), and Fightinium,
  Rockium, Darkinium and Groundium Z for the kahunas Hala, Olivia, Nanu and
  Hapu. Each was checked on two references (the seed header names them).
  Ilima's bonus trial hands out none. `380_alola_trial_stamps.sql` pins them.
  Each crystal's `sprite_slug` is its own slug and names its picture on the
  assets site (`badges/normalium-z.webp`), the larger drawing Bulbapedia
  keeps, not the small bag sprite in `items/`.

- `reference.pokemon_availability_groups` and its members list the Pokémon a
  save hands out only one of (#25), by form: `one-per-save` (Kubfu and both
  Urshifu, Calyrex in any form, each Galarian bird and each Kantonian bird
  from Dynamax Adventures) or `pick-one` (Glastrier
  or Spectrier, with the Calyrex rider forms that need them; Regieleki or
  Regidrago), each with a short note the Team check shows. Bulbapedia's
  availability lists mark each "Only one" and the picks as choices; Serebii
  confirms where each is found. The seed audit refuses a group with no
  members, a pick-one group with fewer than two, and a member its version
  group doesn't hand out. `400_availability_groups.sql` pins them.

- Scarlet / Violet's Ominous Stakes follow each shrine's own list of eight
  stakes: purple (Wo-Chien's Grasswither Shrine) around South Province, yellow
  (Chien-Pao's Icerend Shrine) in West Province (Area One), Cascarrafa and the
  south-west, green (Ting-Lu's Groundblight Shrine) around Casseroya Lake and
  West Province, light blue (Chi-Yu's Firescourge Shrine) mostly in North Province, plus
  Glaseado Mountain and East Province (Area Two).
  Each stake's area comes from Bulbapedia's shrine pages, which mark the lists
  incomplete; Serebii's per-shrine summaries agree on the areas. The old rows
  had the yellow and light-blue stakes swapped and some purple and green ones
  in the wrong area. `420_ominous_stake_locations.sql` pins them.

## Audit Contract

The seed audit parses every authored insert and verifies:

- File/folder ordering and source headers.
- Table and column existence.
- Exact lookup slugs and stable ordering.
- Duplicate and relationship constraints that can be checked offline.
- Curated rowset fingerprints and expected coverage.
- Cross-table availability, learnset, evolution, Pokedex, tracking, and content
  scope consistency.

Audit expectations are executable code under `scripts/database/seed-audit`,
grouped by data responsibility. Documentation explains policy; it does not copy
large expected rowsets or per-game fingerprints.

## Known Gaps

These are deliberate future domains, not defects in the current app contract:

- Story-gate availability: which milestone opens each place (the places and
  encounters themselves are seeded).
- Platform/rerelease-specific availability changes.
- Richer breeding/training facts such as hatch cycles and catch rate.
- HOME/living-dex workflows and non-mainline product-family reference models.

When a product slice requires one of these areas, define its user behavior and
source rules before expanding the schema or seed corpus.
