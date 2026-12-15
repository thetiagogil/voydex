-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Yellow walkthrough (the order the story passes each
-- place and reaches each beat), with its location pages for the places, and
-- the pret pokeyellow map scripts for what Yellow does differently from Red /
-- Blue (Oak's Pikachu, Jessie & James, the Summer Beach House on Route 19).
-- Scope: Pokémon Yellow Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Yellow's Story roadmap, step by step, in Red / Blue's pattern: a place the
-- walkthrough passes (location_id) or a milestone (milestone_id), which sits
-- at its own place. Yellow walks the same Kanto in the same order, so the
-- steps match Red / Blue's and the notes change only where Yellow does: Oak
-- catches the Pokémon he gives you, Brock's Pokémon shrug off Electric moves,
-- Jessie & James stand in for the Team Rocket Grunts at Mt. Moon, the Rocket
-- Hideout and Pokémon Tower, and Route 19 has the Pikachu's Beach house.
-- Places repeat where the walkthrough comes back, every Yellow milestone is
-- one step where the walkthrough reaches it, and only the way the story takes
-- gets places (no Route 10 for the Power Plant).
-- A place step carries a note on what happens there. It shows in the place's
-- detail only, and never lists the Pokémon found there, which the detail
-- already shows.
-- ============================================================================
INSERT INTO tracking.mainline_roadmap_steps (
  version_group_id,
  sort_order,
  location_id,
  milestone_id,
  note,
  game_id,
  battle_id
) VALUES
  -- 1: Pallet Town
  (2, 1, 30, NULL, 'Your home town, where the journey starts. Walk toward the tall grass north of town and Professor Oak stops you. A wild Pokémon jumps out, he catches it, and he takes you back to his lab.', NULL, NULL),
  -- 2: Receive Pikachu (milestone)
  (2, 2, NULL, 20001, NULL, NULL, NULL),
  -- 3: Route 1
  (2, 3, 38, NULL, 'The first route out of Pallet Town, with ledges you can only hop down. A Poké Mart clerk hands you a free Potion on the way to Viridian City.', NULL, NULL),
  -- 4: Viridian City
  (2, 4, 76, NULL, 'The Poké Mart clerk asks you to take Oak''s Parcel back to Professor Oak, and you can''t shop until you do. An old man blocks the road north. The Gym is locked for now.', NULL, NULL),
  -- 5: Route 1
  (2, 5, 38, NULL, 'Back south to Pallet Town with Oak''s Parcel. Hopping down the ledges makes the trip quicker this way.', NULL, NULL),
  -- 6: Pallet Town
  (2, 6, 30, NULL, 'Bring the Parcel back to Professor Oak. He gives you and Blue a Pokédex each and asks you to fill it. Blue''s sister Daisy gives you a Town Map next door.', NULL, NULL),
  -- 7: Receive Pokédex (milestone)
  (2, 7, NULL, 20002, NULL, NULL, NULL),
  -- 8: Route 1
  (2, 8, 38, NULL, 'North again toward Viridian City, now with a Pokédex to fill.', NULL, NULL),
  -- 9: Viridian City
  (2, 9, 76, NULL, 'The old man has had his coffee and shows you how to catch a Pokémon. The road north is open, and the Poké Mart now sells Poké Balls.', NULL, NULL),
  -- 10: Route 22
  (2, 10, 52, NULL, 'West of Viridian City. If you come here before beating Brock, Blue walks up and battles you, with no way to refuse. Stay away until then and you skip it. Further west, the gate to the Pokémon League turns you away until you have the Boulder Badge.', NULL, NULL),
  -- 11: Blue (battle)
  (2, 11, 52, NULL, NULL, NULL, 2002),
  -- 12: Route 2
  (2, 12, 49, NULL, 'Leads north into Viridian Forest. The trees and houses on its east side need Cut, so you''ll come back later.', NULL, NULL),
  -- 13: Viridian Forest
  (2, 13, 77, NULL, 'A maze of trees full of Bug Catchers, a good test before Brock. Its far exit opens straight onto Pewter City.', NULL, NULL),
  -- 14: Pewter City
  (2, 14, 104, NULL, 'A quiet town of stone. Brock''s Gym uses Rock types that are part Ground, so Electric moves do nothing to them. Water, Grass and Fighting moves work best. The Museum of Science costs 50 Pokédollars to visit. A boy won''t let you leave east until you''ve beaten the Gym.', NULL, NULL),
  -- 15: Boulder Badge (milestone)
  (2, 15, NULL, 20003, NULL, NULL, NULL),
  -- 16: Route 3
  (2, 16, 56, NULL, 'A long line of trainers on the way to Mt. Moon. A Pokémon Center stands at the cave''s mouth, so heal up before you go in.', NULL, NULL),
  -- 17: Mt. Moon
  (2, 17, 27, NULL, 'A cave of three floors where Team Rocket digs for fossils. There''s a Moon Stone to find on the way through. Jessie & James wait near the end.', NULL, NULL),
  -- 18: Choose Fossil (milestone)
  (2, 18, NULL, 20004, NULL, NULL, NULL),
  -- 19: Route 4
  (2, 19, 57, NULL, 'Out of Mt. Moon, ledges lead down to Cerulean City. You can''t climb back up this way.', NULL, NULL),
  -- 20: Cerulean City
  (2, 20, 9, NULL, 'Misty''s Gym uses Water types. A Team Rocket Grunt has robbed a house here, and a police officer guards it until you''ve met Bill. The Bike Shop''s Bicycle costs far too much for now. Blue waits at the north exit.', NULL, NULL),
  -- 21: Blue (battle)
  (2, 21, 9, NULL, NULL, NULL, 2005),
  -- 22: Cascade Badge (milestone)
  (2, 22, NULL, 20005, NULL, NULL, NULL),
  -- 23: Route 24
  (2, 23, 54, NULL, 'Nugget Bridge. Beat five trainers in a row, then a Team Rocket Grunt gives you a Nugget and asks you to join. Say no and he battles you. A boy on the hill past the bridge gives you his Charmander.', NULL, NULL),
  -- 24: Route 25
  (2, 24, 55, NULL, 'Trainers line the path east along the cape. Bill''s Sea Cottage sits at the very end.', NULL, NULL),
  -- 25: Bill's Sea Cottage (milestone)
  (2, 25, NULL, 20027, NULL, NULL, NULL),
  -- 26: Route 24
  (2, 26, 54, NULL, 'Back over Nugget Bridge to Cerulean City.', NULL, NULL),
  -- 27: Cerulean City
  (2, 27, 9, NULL, 'Back in town, the police officer has gone. Go through the robbed house and beat the Team Rocket Grunt in the back yard for TM28 Dig. A girl in the house next to the Pokémon Center gives you a Bulbasaur if Pikachu likes you enough.', NULL, NULL),
  -- 28: Route 5
  (2, 28, 58, NULL, 'South of Cerulean City. A thirsty guard keeps you out of Saffron City, so take the Underground Path south instead. The Day Care here raises one Pokémon for you.', NULL, NULL),
  -- 29: Underground Path (Kanto Routes 5-6)
  (2, 29, 73, NULL, 'A long tunnel that runs under Saffron City from Route 5 to Route 6.', NULL, NULL),
  -- 30: Route 6
  (2, 30, 59, NULL, 'Leads south to Vermilion City. Its gate into Saffron City has a guard who''s just as thirsty.', NULL, NULL),
  -- 31: Vermilion City
  (2, 31, 74, NULL, 'A port town. Show the S.S. Ticket at the harbour to board the S.S. Anne. Lt. Surge''s Gym sits behind a small tree that needs Cut. The Pokémon Fan Club''s chairman gives you a Bike Voucher, and a fisherman the Old Rod. After the Thunder Badge, a police officer by the Poké Mart gives you a Squirtle.', NULL, NULL),
  -- 32: S.S. Anne (milestone)
  (2, 32, NULL, 20019, NULL, NULL, NULL),
  -- 33: Thunder Badge (milestone)
  (2, 33, NULL, 20006, NULL, NULL, NULL),
  -- 34: Route 11
  (2, 34, 40, NULL, 'Leads east from Vermilion City, past Diglett''s Cave. In the gate at its end, Oak''s aide gives you an Itemfinder once you''ve caught 30 kinds.', NULL, NULL),
  -- 35: Diglett's Cave
  (2, 35, 13, NULL, 'A long tunnel running from Route 11 back to Route 2, near Pewter City. It''s the quickest way back west.', NULL, NULL),
  -- 36: Route 2
  (2, 36, 49, NULL, 'Cut through the trees on the east side. In the gate, Oak''s aide gives you HM05 Flash once you''ve caught 10 kinds.', NULL, NULL),
  -- 37: Pewter Museum of Science
  (2, 37, 105, NULL, 'Cut round to the museum''s back door. A scientist there gives you the Old Amber. Cinnabar Lab can revive it later.', NULL, NULL),
  -- 38: Cerulean City
  (2, 38, 9, NULL, 'Back again, through Mt. Moon or Diglett''s Cave. Swap the Bike Voucher for a Bicycle at the Bike Shop. Cut the small tree on the east side of town to reach Route 9.', NULL, NULL),
  -- 39: Route 9
  (2, 39, 62, NULL, 'East from Cerulean City. Cut the tree to get through, then a long line of trainers leads to Route 10.', NULL, NULL),
  -- 40: Route 10
  (2, 40, 39, NULL, 'A Pokémon Center stands at the mouth of Rock Tunnel. The Power Plant sits further down the river, reached later with Surf.', NULL, NULL),
  -- 41: Rock Tunnel
  (2, 41, 37, NULL, 'A two-floor cave, pitch dark without Flash. Hikers and Pokémaniacs wait inside, and Lavender Town is at the far end.', NULL, NULL),
  -- 42: Lavender Town
  (2, 42, 23, NULL, 'A small, quiet town. Pokémon Tower is full of ghosts you can''t see without the Silph Scope, and Mr. Fuji has gone missing. Blue waits on the tower''s second floor. Battle him now or when you come back.', NULL, NULL),
  -- 43: Route 8
  (2, 43, 61, NULL, 'Leads west toward Saffron City, whose guard still won''t let you in. Take the Underground Path to Route 7 instead.', NULL, NULL),
  -- 44: Underground Path (Kanto Routes 7-8)
  (2, 44, 809, NULL, 'Another tunnel under Saffron City, this time from Route 8 to Route 7.', NULL, NULL),
  -- 45: Route 7
  (2, 45, 60, NULL, 'A short road west to Celadon City.', NULL, NULL),
  -- 46: Celadon City
  (2, 46, 6, NULL, 'A big city. Buy a drink on the department store''s roof and give it to one of Saffron''s guards. Erika''s Gym sits behind a tree that needs Cut. Jessie & James guard their boss inside the Game Corner.', NULL, NULL),
  -- 47: Celadon Condominiums
  (2, 47, 7, NULL, 'A side trip to the Celadon Mansion. Its back door leads up to the roof, where an Eevee waits in a Poké Ball.', NULL, NULL),
  -- 48: Rainbow Badge (milestone)
  (2, 48, NULL, 20007, NULL, NULL, NULL),
  -- 49: Rocket Hideout (milestone)
  (2, 49, NULL, 20020, NULL, NULL, NULL),
  -- 50: Route 7
  (2, 50, 60, NULL, 'Back east with the Silph Scope.', NULL, NULL),
  -- 51: Underground Path (Kanto Routes 7-8)
  (2, 51, 809, NULL, 'The same tunnel under Saffron City, the way you came.', NULL, NULL),
  -- 52: Route 8
  (2, 52, 61, NULL, 'East again to Lavender Town.', NULL, NULL),
  -- 53: Lavender Town
  (2, 53, 23, NULL, 'Back with the Silph Scope, you can see the ghosts at last. Climb Pokémon Tower to find Mr. Fuji. Jessie & James hold him at the top.', NULL, NULL),
  -- 54: Pokémon Tower (milestone)
  (2, 54, NULL, 20021, NULL, NULL, NULL),
  -- 55: Route 8
  (2, 55, 61, NULL, 'West to Saffron City''s gate. The guard lets you through for a drink.', NULL, NULL),
  -- 56: Saffron City
  (2, 56, 133, NULL, 'Give any guard a drink to get in. Team Rocket has taken over the city and Silph Co. The Fighting Dojo sits beside Sabrina''s Gym. Beat its master and he gives you a Hitmonlee or a Hitmonchan. A Silph Co. worker on 7F gives you a Lapras once you have beaten Blue there.', NULL, NULL),
  -- 57: Silph Co. (milestone)
  (2, 57, NULL, 20022, NULL, NULL, NULL),
  -- 58: Choose Dojo Pokémon (milestone)
  (2, 58, NULL, 20010, NULL, NULL, NULL),
  -- 59: Marsh Badge (milestone)
  (2, 59, NULL, 20009, NULL, NULL, NULL),
  -- 60: Route 7
  (2, 60, 60, NULL, 'West out of Saffron City.', NULL, NULL),
  -- 61: Celadon City
  (2, 61, 6, NULL, 'Through town to its west exit, where Route 16 begins.', NULL, NULL),
  -- 62: Route 16
  (2, 62, 45, NULL, 'West of Celadon City. A sleeping Snorlax blocks the road. Wake it with the Poké Flute. A girl in a house behind a tree gives you HM02 Fly.', NULL, NULL),
  -- 63: Route 17
  (2, 63, 46, NULL, 'Cycling Road, a long ride downhill over the sea. You need the Bicycle, and bikers wait along the way.', NULL, NULL),
  -- 64: Route 18
  (2, 64, 47, NULL, 'The end of Cycling Road, leading east to Fuchsia City.', NULL, NULL),
  -- 65: Fuchsia City
  (2, 65, 18, NULL, 'Koga''s Gym uses Poison types and hides invisible walls. The Safari Zone is at the top of town. Its Warden lost his gold teeth in there, and he gives you HM04 Strength for them. A fisherman in a house here gives you the Good Rod.', NULL, NULL),
  -- 66: Soul Badge (milestone)
  (2, 66, NULL, 20008, NULL, NULL, NULL),
  -- 67: Safari Zone (milestone)
  (2, 67, NULL, 20028, NULL, NULL, NULL),
  -- 68: Zapdos (milestone)
  (2, 68, NULL, 20023, NULL, NULL, NULL),
  -- 69: Lavender Town
  (2, 69, 23, NULL, 'Fly back here and go south onto the pier, for the long way down the coast to Fuchsia City.', NULL, NULL),
  -- 70: Route 12
  (2, 70, 41, NULL, 'Another sleeping Snorlax blocks the road south of Lavender Town. Wake it with the Poké Flute. A fisherman in a house here gives you the Super Rod.', NULL, NULL),
  -- 71: Route 13
  (2, 71, 42, NULL, 'A maze of fences along the coast, packed with trainers.', NULL, NULL),
  -- 72: Route 14
  (2, 72, 43, NULL, 'Trainers line the way south toward Route 15.', NULL, NULL),
  -- 73: Route 15
  (2, 73, 44, NULL, 'Leads west to Fuchsia City. In the gate, Oak''s aide gives you an Exp. All once you''ve caught 50 kinds.', NULL, NULL),
  -- 74: Fuchsia City
  (2, 74, 18, NULL, 'Back in Fuchsia City with Surf and Strength. Head south from the beach to cross the sea.', NULL, NULL),
  -- 75: Route 19
  (2, 75, 48, NULL, 'Surf south from Fuchsia City''s beach. Swimmers fill the water. The beach house here has a surfing minigame, Pikachu''s Beach, for a Pikachu that knows Surf.', NULL, NULL),
  -- 76: Route 20
  (2, 76, 50, NULL, 'Surf west toward Cinnabar Island. The Seafoam Islands sit halfway.', NULL, NULL),
  -- 77: Articuno (milestone)
  (2, 77, NULL, 20024, NULL, NULL, NULL),
  -- 78: Route 20
  (2, 78, 50, NULL, 'Surf on west from the Seafoam Islands to Cinnabar Island.', NULL, NULL),
  -- 79: Cinnabar Island
  (2, 79, 11, NULL, 'A volcanic island. Blaine''s Gym is locked, and the Secret Key that opens it is in the Pokémon Mansion next door.', NULL, NULL),
  -- 80: Cinnabar Lab
  (2, 80, 12, NULL, 'A scientist here revives your fossil and the Old Amber. Step outside for a moment and come back to collect them.', NULL, NULL),
  -- 81: Pokémon Mansion (milestone)
  (2, 81, NULL, 20029, NULL, NULL, NULL),
  -- 82: Volcano Badge (milestone)
  (2, 82, NULL, 20011, NULL, NULL, NULL),
  -- 83: Route 21
  (2, 83, 51, NULL, 'Surf north from Cinnabar Island back to Pallet Town. Fishermen and Swimmers line the way.', NULL, NULL),
  -- 84: Pallet Town
  (2, 84, 30, NULL, 'Home again, on the way back to Viridian City. Your mom heals your team for free.', NULL, NULL),
  -- 85: Route 1
  (2, 85, 38, NULL, 'North once more to Viridian City.', NULL, NULL),
  -- 86: Viridian City
  (2, 86, 76, NULL, 'Viridian City''s Gym is open at last. Its leader is the last badge between you and the League.', NULL, NULL),
  -- 87: Earth Badge (milestone)
  (2, 87, NULL, 20012, NULL, NULL, NULL),
  -- 88: Route 22
  (2, 88, 52, NULL, 'Blue waits here one last time before the League, and you can''t avoid this battle. Past him, the gate opens to Route 23.', NULL, NULL),
  -- 89: Blue (battle)
  (2, 89, 52, NULL, NULL, NULL, 2024),
  -- 90: Route 23
  (2, 90, 53, NULL, 'A long road north where guards check your badges, one gate at a time. Victory Road waits at the end.', NULL, NULL),
  -- 91: Moltres (milestone)
  (2, 91, NULL, 20025, NULL, NULL, NULL),
  -- 92: Indigo Plateau
  (2, 92, 21, NULL, 'The last Pokémon Center and Poké Mart before the League. Stock up on healing items. Once you face the Elite Four, there''s no way out until you win or lose.', NULL, NULL),
  -- 93: Pokémon League (milestone)
  (2, 93, NULL, 20017, NULL, NULL, NULL),
  -- 94: Mewtwo (milestone)
  (2, 94, NULL, 20026, NULL, NULL, NULL);
