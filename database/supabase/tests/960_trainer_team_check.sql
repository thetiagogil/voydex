CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Story battle teams were compared with each game's own trainer data (Red / Blue
-- to HeartGold / SoulSilver) and, from Black / White on, with two sources and
-- the game's set encounters (#575). One check for each team that was fixed, so
-- a row that came back would fail here.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (19);
CREATE TEMP VIEW team_moves AS
SELECT
    members.battle_id,
    members.ally_opponent_id,
    COALESCE(members.decision_option_slug, games.slug, '') AS option,
    members.slot,
    STRING_AGG(moves.slug, ',' ORDER BY member_moves.slot) AS moves
FROM
    tracking.mainline_opponent_team_members AS members
    LEFT JOIN reference.games ON games.id = members.game_id
    JOIN tracking.mainline_opponent_team_member_moves AS member_moves ON member_moves.team_member_id = members.id
    JOIN reference.moves ON moves.id = member_moves.move_id
GROUP BY
    members.battle_id,
    members.ally_opponent_id,
    members.decision_option_slug,
    games.slug,
    members.slot;
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 3018
                AND ally_opponent_id IS NULL
                AND slot IN (1)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('', 1, 'supersonic,bite,confuse-ray,wing-attack') $$, 'Gold / Silver: Proton''s Golbat has Supersonic, the game''s default, not Leech Life');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 4018
                AND ally_opponent_id IS NULL
                AND slot IN (1)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('', 1, 'supersonic,bite,confuse-ray,wing-attack') $$, 'Crystal: Proton''s Golbat has Supersonic, the game''s default, not Leech Life');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 10003
                AND ally_opponent_id IS NULL
                AND slot IN (1, 2)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('', 1, 'leech-life,supersonic'), ('', 2, 'poison-gas,tackle,smog,smokescreen') $$, 'HeartGold / SoulSilver: Proton''s first Koffing keeps the game''s move order');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 10054
                AND ally_opponent_id IS NULL
                AND slot IN (1, 2, 3, 4, 5, 6)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('', 1, 'thunder-wave,dragon-rush,thunderbolt,flamethrower'), ('', 2, 'yawn,hydro-pump,ice-beam,dragon-breath'), ('', 3, 'thunder,protect,dragon-breath,hyper-beam'), ('', 4, 'thunder-wave,ice-fang,waterfall,dragon-dance'), ('', 5, 'flamethrower,air-slash,dragon-claw,hyper-beam'), ('', 6, 'fire-punch,safeguard,draco-meteor,hyper-beam') $$, 'HeartGold / SoulSilver: Clair and Lance in Dragon''s Den keep the game''s move order');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 10054
                AND ally_opponent_id IS NOT NULL
                AND slot IN (1, 2, 3)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('chikorita', 1, 'rollout,flamethrower,will-o-wisp,swift'), ('chikorita', 2, 'toxic,bite,confuse-ray,air-cutter'), ('chikorita', 3, 'dark-pulse,sludge-bomb,shadow-ball,confuse-ray'), ('cyndaquil', 1, 'crunch,aqua-tail,slash,ice-fang'), ('cyndaquil', 2, 'toxic,bite,confuse-ray,air-cutter'), ('cyndaquil', 3, 'dark-pulse,sludge-bomb,shadow-ball,confuse-ray'), ('totodile', 1, 'petal-dance,body-slam,light-screen,synthesis'), ('totodile', 2, 'toxic,bite,confuse-ray,air-cutter'), ('totodile', 3, 'dark-pulse,sludge-bomb,shadow-ball,confuse-ray') $$, 'HeartGold / SoulSilver: Silver beside you in Dragon''s Den keeps the game''s move order');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 12023
                AND ally_opponent_id IS NULL
                AND slot IN (1, 2, 3, 4, 5)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('', 1, 'volt-switch,flash-cannon,tri-attack,thunder-wave'), ('', 2, 'meteor-mash,zen-headbutt,rock-slide,agility'), ('', 3, 'psychic,energy-ball,calm-mind,recover'), ('', 4, 'discharge,flash-cannon,explosion,thunder-wave'), ('', 5, 'gear-grind,thunderbolt,giga-impact,shift-gear') $$, 'Black 2 / White 2: Colress at the Plasma Frigate keeps the move order both sources give');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 12029
                AND ally_opponent_id IS NULL
                AND slot IN (1, 2, 3, 4)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('oshawott', 1, 'facade,aerial-ace,u-turn,swagger'), ('oshawott', 2, 'rock-slide,crunch,brick-break,flamethrower'), ('oshawott', 3, 'head-charge,wild-charge,megahorn,earthquake'), ('oshawott', 4, 'giga-drain,leaf-blade,dragon-tail,coil'), ('snivy', 1, 'facade,aerial-ace,u-turn,swagger'), ('snivy', 2, 'rock-slide,crunch,brick-break,surf'), ('snivy', 3, 'head-charge,wild-charge,megahorn,earthquake'), ('snivy', 4, 'flamethrower,rock-slide,brick-break,scald'), ('tepig', 1, 'facade,aerial-ace,u-turn,swagger'), ('tepig', 2, 'rock-slide,crunch,brick-break,energy-ball'), ('tepig', 3, 'head-charge,wild-charge,megahorn,earthquake'), ('tepig', 4, 'surf,x-scissor,ice-beam,revenge') $$, 'Black 2 / White 2: Hugh at Victory Road keeps the move order both sources give');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 12033
                AND ally_opponent_id IS NULL
                AND slot IN (1, 2, 3, 4)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('', 1, 'storm-throw,bulldoze,rock-tomb,payback'), ('', 2, 'brick-break,retaliate,rock-slide,payback'), ('', 3, 'high-jump-kick,u-turn,bounce,retaliate'), ('', 4, 'hammer-arm,retaliate,bulk-up,stone-edge') $$, 'Black 2 / White 2: Marshal keeps the move order both sources give');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 12034
                AND ally_opponent_id IS NULL
                AND slot IN (1, 2, 3, 4, 5, 6)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('', 1, 'flamethrower,charge-beam,dragon-pulse,surf'), ('', 2, 'rock-slide,flamethrower,dragon-tail,focus-blast'), ('', 3, 'acrobatics,rock-slide,dragon-claw,endeavor'), ('', 4, 'earthquake,double-edge,rock-slide,autotomize'), ('', 5, 'surf,ice-beam,thunderbolt,sing'), ('', 6, 'earthquake,x-scissor,dual-chop,dragon-dance') $$, 'Black 2 / White 2: Iris keeps the move order both sources give');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 12041
                AND ally_opponent_id IS NULL
                AND slot IN (1)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('black-2', 1, 'zen-headbutt,fusion-bolt,dragon-claw,imprison'), ('white-2', 1, 'extrasensory,fusion-flare,dragon-pulse,imprison') $$, 'Black 2 / White 2: N''s legendary keeps the game''s default move order');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 14010
                AND ally_opponent_id IS NULL
                AND slot IN (1, 2, 3)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('', 1, 'roar,snarl,swagger,assurance'), ('', 2, 'wing-attack,confuse-ray,air-cutter,swift'), ('', 3, 'flame-burst,amnesia,lava-plume,earth-power') $$, 'Omega Ruby / Alpha Sapphire: Maxie''s first Mightyena keeps the move order both sources give');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 14012
                AND ally_opponent_id IS NULL
                AND slot IN (1, 2, 3)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('', 1, 'roar,snarl,swagger,assurance'), ('', 2, 'wing-attack,confuse-ray,air-cutter,swift'), ('', 3, 'assurance,screech,swagger,ice-fang') $$, 'Omega Ruby / Alpha Sapphire: Archie''s first Mightyena keeps the move order both sources give');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 14027
                AND ally_opponent_id IS NULL
                AND slot IN (1, 2, 3, 4)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('', 1, 'scary-face,take-down,taunt,embargo'), ('', 2, 'haze,double-hit,sludge-bomb,explosion'), ('', 3, 'poison-fang,mean-look,acrobatics,haze'), ('', 4, 'curse,take-down,rock-slide,yawn') $$, 'Omega Ruby / Alpha Sapphire: Maxie''s Crobat keeps the move order both sources give');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 14028
                AND ally_opponent_id IS NULL
                AND slot IN (1, 2, 3, 4)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('', 1, 'scary-face,take-down,taunt,embargo'), ('', 2, 'sludge-wave,screech,venom-drench,gunk-shot'), ('', 3, 'poison-fang,mean-look,acrobatics,haze'), ('', 4, 'scary-face,slash,poison-fang,crunch') $$, 'Omega Ruby / Alpha Sapphire: Archie''s Crobat keeps the move order both sources give');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 16001
                AND ally_opponent_id IS NULL
                AND slot IN (1)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('litten', 1, 'tackle,leafage,growl'), ('popplio', 1, 'scratch,ember,growl'), ('rowlet', 1, 'pound,water-gun,growl') $$, 'Ultra Sun / Ultra Moon: Hau''s first starter keeps the game''s move order');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 16022
                AND ally_opponent_id IS NULL
                AND slot IN (1, 2)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('', 1, 'sucker-punch,razor-shell,first-impression'), ('', 2, 'air-slash,bug-buzz,icy-wind') $$, 'Ultra Sun / Ultra Moon: Guzma at Malie Garden keeps the move order both sources give');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 16026
                AND ally_opponent_id IS NULL
                AND slot IN (1, 2, 3)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('', 1, 'sucker-punch,razor-shell,first-impression'), ('', 2, 'air-slash,bug-buzz,icy-wind'), ('', 3, 'throat-chop,storm-throw,x-scissor') $$, 'Ultra Sun / Ultra Moon: Guzma in the Shady House keeps the move order both sources give');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 16031
                AND ally_opponent_id IS NULL
                AND slot IN (1, 2, 3, 4)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('', 1, 'sucker-punch,razor-shell,first-impression'), ('', 2, 'air-slash,bug-buzz,icy-wind'), ('', 3, 'throat-chop,storm-throw,x-scissor,stone-edge'), ('', 4, 'flash-cannon,thunderbolt,bug-buzz,energy-ball') $$, 'Ultra Sun / Ultra Moon: Guzma at Aether Paradise keeps the move order both sources give');
SELECT
    results_eq ($$
        SELECT
            option::text, slot, moves FROM team_moves
            WHERE
                battle_id = 27027
                AND ally_opponent_id IS NULL
                AND slot IN (1)
            ORDER BY option COLLATE "C", slot $$, $$
            VALUES ('', 1, 'plasma-fists,dynamic-punch,electroweb,wild-charge') $$, 'Mega Dimension: Rogue Mega Zeraora keeps the game''s move order');
SELECT
    *
FROM
    finish ();
ROLLBACK;
