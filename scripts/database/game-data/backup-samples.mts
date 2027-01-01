import fs from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";

import type { PGlite } from "@electric-sql/pglite";

import { backupFormat, readBackupFile } from "@/platform/local-db/backup-file";
import { makeBackupFile, restoreBackup } from "@/platform/local-db/backups";
import { recordIdChanges } from "@/platform/local-db/device-id-changes";
import { localUserId } from "@/platform/local-db/device-schema";
import type { IdChange } from "@/platform/local-db/id-changes";
import { userTables } from "@/platform/local-db/user-data";

import { databaseDir } from "../context.mjs";

/*
 * The backup samples: files older versions of Voydex saved, kept for good in
 * database/backup-samples/ with what each one holds (`<name>.expected.json`).
 * Every game data check opens them all with today's app and data, and what
 * comes back must be exactly what was saved. They come from the local test
 * accounts, never from a person.
 */

const backupSamplesDir = path.join(databaseDir, "backup-samples");

const utc = (column: string) => `${column} AT TIME ZONE 'UTC'`;

/*
 * What a trainer saved, in names and slugs rather than IDs, so a tick or a
 * choice that quietly became another one shows. `rows` counts every table of
 * yours, so nothing goes missing where the rest doesn't look. Change records
 * aren't here: backups.test.ts and backup-file.test.ts cover those.
 */
const summarySql = `SELECT jsonb_build_object(
  'profile', (SELECT jsonb_build_object(
      'name', profile.display_name,
      'trainerName', profile.default_trainer_name,
      'icon', icon.slug)
    FROM public.profiles profile
    LEFT JOIN reference.pokemon_forms icon ON icon.id = profile.icon_form_id),
  'preferences', (SELECT to_jsonb(preferences) - '{user_id,created_at,updated_at}'::text[]
    FROM public.user_preferences preferences),
  'rows', jsonb_build_object(${userTables
    .map(
      ({ name, where }) =>
        `'${name}', (SELECT count(*) FROM ${name}${where ? ` WHERE ${where}` : ""})`,
    )
    .join(", ")}),
  'favourites', (SELECT jsonb_agg(form.slug ORDER BY form.slug)
    FROM gameplay.user_favourite_pokemon favourite
    JOIN reference.pokemon_forms form ON form.id = favourite.form_id),
  'plays', (SELECT jsonb_agg(jsonb_build_object(
      'name', play.name,
      'game', game.slug,
      'status', status.slug,
      'archivedAt', ${utc("play.archived_at")},
      'createdAt', ${utc("play.created_at")},
      'startedOn', play.started_on,
      'completedOn', play.completed_on,
      'platform', platform.slug,
      'trainerName', play.trainer_name,
      'playtimeMinutes', play.playtime_minutes,
      'notes', play.notes,
      'settings', jsonb_build_object(
        'story', play.story_tracking_enabled,
        'pokedex', play.pokedex_tracking_enabled,
        'pokedexMode', play.pokedex_mode,
        'collectibles', play.collectibles_tracking_enabled,
        'pokedexCounts', play.include_pokedex_in_completion,
        'collectiblesCount', play.include_collectibles_in_completion,
        'optionalPokedexesCount', play.include_optional_pokedexes_in_completion,
        'optionalEntriesCount', play.include_optional_pokedex_entries_in_completion),
      'milestones', (SELECT jsonb_object_agg(milestone.slug || ' ' || milestone.version_group_id,
          concat_ws(', ', ${utc("done.completed_at")}, done.notes))
        FROM gameplay.mainline_play_milestone_progress done
        JOIN tracking.mainline_milestones milestone ON milestone.id = done.milestone_id
        WHERE done.play_id = play.id),
      'collectibles', (SELECT string_agg(entry.collectible_id || '/' || entry.slug, ' '
          ORDER BY entry.collectible_id, entry.slug)
        FROM gameplay.mainline_play_collectible_entry_progress done
        JOIN tracking.mainline_collectible_entries entry ON entry.id = done.collectible_entry_id
        WHERE done.play_id = play.id),
      'passed', (SELECT string_agg(step.id || ' ' || place.slug, ', ' ORDER BY step.id)
        FROM gameplay.mainline_play_roadmap_step_progress done
        JOIN tracking.mainline_roadmap_steps step ON step.id = done.roadmap_step_id
        JOIN reference.locations place ON place.id = step.location_id
        WHERE done.play_id = play.id),
      'caught', (SELECT string_agg(species.slug, ' ' ORDER BY species.slug)
        FROM gameplay.mainline_play_pokedex_species_progress entry
        JOIN reference.pokemon_species species ON species.id = entry.species_id
        WHERE entry.play_id = play.id AND entry.is_caught),
      'seenOnly', (SELECT string_agg(species.slug, ' ' ORDER BY species.slug)
        FROM gameplay.mainline_play_pokedex_species_progress entry
        JOIN reference.pokemon_species species ON species.id = entry.species_id
        WHERE entry.play_id = play.id AND NOT entry.is_caught),
      'choices', (SELECT jsonb_object_agg(milestone.slug, choice.slug)
        FROM gameplay.mainline_play_milestone_decisions decision
        JOIN tracking.mainline_milestones milestone ON milestone.id = decision.milestone_id
        JOIN tracking.mainline_milestone_decision_options choice ON choice.id = decision.decision_option_id
        WHERE decision.play_id = play.id),
      'rules', (SELECT jsonb_agg(rule.name ORDER BY rule.name)
        FROM gameplay.mainline_play_challenge_rules used
        JOIN gameplay.mainline_challenge_rules rule ON rule.id = used.challenge_rule_id
        WHERE used.play_id = play.id),
      'tags', (SELECT jsonb_agg(tag.name ORDER BY tag.name)
        FROM gameplay.mainline_play_tags used
        JOIN public.tags tag ON tag.id = used.tag_id
        WHERE used.play_id = play.id),
      'history', (SELECT jsonb_agg(jsonb_build_object(
          'title', event.title,
          'body', event.body,
          'kind', kind.slug,
          'happenedAt', ${utc("event.happened_at")},
          'pinned', event.is_pinned,
          'about', (SELECT string_agg(concat_ws(' ', about.role, form.slug, about.nickname, about.level), ', '
              ORDER BY about.sort_order, form.slug)
            FROM gameplay.mainline_play_event_pokemon_refs about
            JOIN reference.pokemon_forms form ON form.id = about.form_id
            WHERE about.event_id = event.id),
          'team', (SELECT string_agg(concat_ws(' ', form.slug, member.nickname, member.level, item.slug,
                (SELECT string_agg(move.slug, '/' ORDER BY known.slot)
                  FROM gameplay.mainline_play_event_team_snapshot_moves known
                  JOIN reference.moves move ON move.id = known.move_id
                  WHERE known.snapshot_id = member.id)), ', ' ORDER BY member.position)
            FROM gameplay.mainline_play_event_team_snapshots member
            JOIN reference.pokemon_forms form ON form.id = member.form_id
            LEFT JOIN reference.items item ON item.id = member.held_item_id
            WHERE member.event_id = event.id))
          ORDER BY event.timeline_order, event.title)
        FROM gameplay.mainline_play_events event
        JOIN gameplay.mainline_play_event_types kind ON kind.id = event.event_type_id
        WHERE event.play_id = play.id),
      'pokemon', (SELECT jsonb_agg(jsonb_build_object(
          'form', form.slug,
          'nickname', pokemon.nickname,
          'level', pokemon.level,
          'gender', pokemon.gender,
          'shiny', pokemon.is_shiny,
          'notes', pokemon.personal_notes,
          'metAt', pokemon.met_location_label,
          'metLevel', pokemon.met_level,
          'teraType', tera.slug,
          'roster', roster.slug,
          'slot', pokemon.slot,
          'nature', nature.slug,
          'ability', ability.slug,
          'item', item.slug,
          'ball', ball.slug,
          'moves', (SELECT jsonb_agg(move.slug ORDER BY known.slot)
            FROM gameplay.mainline_play_pokemon_moves known
            JOIN reference.moves move ON move.id = known.move_id
            WHERE known.play_pokemon_id = pokemon.id))
          ORDER BY roster.slug, pokemon.slot, form.slug, pokemon.id)
        FROM gameplay.mainline_play_pokemon pokemon
        JOIN gameplay.mainline_play_pokemon_roster_states roster ON roster.id = pokemon.roster_state_id
        JOIN reference.pokemon_forms form ON form.id = pokemon.form_id
        LEFT JOIN reference.natures nature ON nature.id = pokemon.nature_id
        LEFT JOIN reference.abilities ability ON ability.id = pokemon.ability_id
        LEFT JOIN reference.items item ON item.id = pokemon.held_item_id
        LEFT JOIN reference.items ball ON ball.id = pokemon.ball_item_id
        LEFT JOIN reference.tera_types tera ON tera.id = pokemon.tera_type_id
        WHERE pokemon.play_id = play.id))
      ORDER BY play.name, play.id)
    FROM gameplay.mainline_plays play
    JOIN reference.games game ON game.id = play.game_id
    JOIN gameplay.mainline_play_statuses status ON status.id = play.status_id
    LEFT JOIN reference.platforms platform ON platform.id = play.platform_id),
  'plans', (SELECT jsonb_agg(jsonb_build_object(
      'name', plan.name,
      'game', game.slug,
      'archived', plan.archived_at IS NOT NULL,
      'notes', plan.notes,
      'followedBy', (SELECT jsonb_agg(play.name ORDER BY play.name)
        FROM planning.mainline_play_plan_links link
        JOIN gameplay.mainline_plays play ON play.id = link.play_id
        WHERE link.team_plan_id = plan.id),
      'pokemon', (SELECT jsonb_agg(jsonb_build_object(
          'form', form.slug,
          'nature', nature.slug,
          'ability', ability.slug,
          'item', item.slug,
          'moves', (SELECT jsonb_agg(move.slug ORDER BY planned.slot)
            FROM planning.mainline_team_plan_member_moves planned
            JOIN reference.moves move ON move.id = planned.move_id
            WHERE planned.team_plan_member_id = member.id))
          ORDER BY member.slot)
        FROM planning.mainline_team_plan_members member
        JOIN reference.pokemon_forms form ON form.id = member.target_form_id
        LEFT JOIN reference.natures nature ON nature.id = member.nature_id
        LEFT JOIN reference.abilities ability ON ability.id = member.ability_id
        LEFT JOIN reference.items item ON item.id = member.held_item_id
        WHERE member.team_plan_id = plan.id))
      ORDER BY plan.name, plan.id)
    FROM planning.mainline_team_plans plan
    JOIN reference.games game ON game.id = plan.game_id)
) AS summary`;

const readSavedSummary = async (db: Pick<PGlite, "query">) => {
  const { rows } = await db.query<{ summary: unknown }>(summarySql);

  return rows[0].summary;
};

const shorten = (value: unknown) => {
  const text = JSON.stringify(value) ?? "nothing";

  return text.length > 160 ? `${text.slice(0, 160)}...` : text;
};

/*
 * Where what came back differs from what was saved, as
 * "plays.0.choices.first-partner: a, now b". What a sample doesn't name, such
 * as a setting that came later, isn't compared.
 */
const findDifferences = (
  before: unknown,
  now: unknown,
  at: string[] = [],
): string[] => {
  if (isDeepStrictEqual(before, now)) return [];

  if (
    typeof before !== "object" ||
    typeof now !== "object" ||
    before === null ||
    now === null
  ) {
    return [`${at.join(".")}: ${shorten(before)}, now ${shorten(now)}`];
  }

  const left = before as Record<string, unknown>;
  const right = now as Record<string, unknown>;

  const keys = Array.isArray(before)
    ? new Set([...Object.keys(left), ...Object.keys(right)])
    : Object.keys(left);

  return [...keys].flatMap((key) =>
    findDifferences(left[key], right[key], [...at, key]),
  );
};

/* Every table of yours counts, a table that came after the sample as empty. */
const withEveryTable = (expected: Record<string, unknown>) => ({
  ...expected,
  rows: {
    ...Object.fromEntries(userTables.map(({ name }) => [name, 0])),
    ...(expected.rows as Record<string, number>),
  },
});

export type BackupSample = {
  bytes: Uint8Array<ArrayBuffer>;
  expected: Record<string, unknown>;
  name: string;
};

const sampleNamePattern = /^format-([0-9]+)-[a-z0-9-]+$/;

const formatOf = ({ name }: Pick<BackupSample, "name">) => {
  const match = sampleNamePattern.exec(name);

  if (!match) {
    throw new Error(
      `Backup sample "${name}" needs a name like format-4-journey.`,
    );
  }

  return Number(match[1]);
};

const samplePaths = (name: string) => ({
  backup: path.join(backupSamplesDir, `${name}.json.gz`),
  expected: path.join(backupSamplesDir, `${name}.expected.json`),
});

/* Every sample, oldest format first. */
export const readBackupSamples = (): BackupSample[] =>
  fs
    .readdirSync(backupSamplesDir)
    .filter((file) => file.endsWith(".json.gz"))
    .map((file) => {
      const name = file.replace(/\.json\.gz$/, "");
      const paths = samplePaths(name);

      return {
        bytes: new Uint8Array(fs.readFileSync(paths.backup)),
        expected: JSON.parse(fs.readFileSync(paths.expected, "utf8")) as Record<
          string,
          unknown
        >,
        name,
      };
    })
    .sort((left, right) => formatOf(left) - formatOf(right));

export const writeBackupSamples = (samples: readonly BackupSample[]) => {
  for (const { bytes, expected, name } of samples) {
    const paths = samplePaths(name);

    fs.writeFileSync(paths.backup, bytes);
    fs.writeFileSync(paths.expected, `${JSON.stringify(expected, null, 2)}\n`);
  }
};

/*
 * Makes the seeded database a device with every game: its local user, and
 * the ID changes its game data has had. Opening a sample replaces your rows
 * on it, so nothing reads the seeds from it after.
 */
export const prepareSampleDevice = async (
  db: PGlite,
  idChanges: readonly IdChange[],
) => {
  await db.query("INSERT INTO auth.users (id) VALUES ($1)", [localUserId]);
  await recordIdChanges(db, idChanges);
};

const openSample = async (db: PGlite, { bytes }: BackupSample) =>
  restoreBackup(db, await readBackupFile(bytes), {
    ensureGames: () => Promise.resolve(),
  });

/*
 * Opens each sample the way a device restores it, and reports the ones that
 * don't open or don't bring back what they held.
 */
export const findBackupSampleProblems = async (
  db: PGlite,
  samples: readonly BackupSample[],
) => {
  const problems: string[] = [];

  for (const sample of samples) {
    try {
      await openSample(db, sample);
    } catch (error) {
      const { cause, message } = error as Error;

      problems.push(
        `Backup sample ${sample.name} doesn't open: ${message}${cause instanceof Error ? ` (${cause.message})` : ""}`,
      );
      continue;
    }

    let saved: unknown;

    try {
      saved = await readSavedSummary(db);
    } catch (error) {
      problems.push(
        `Backup samples can't be compared: ${(error as Error).message}. Bring summarySql in scripts/database/game-data/backup-samples.mts up to the schema.`,
      );
      break;
    }

    const differences = findDifferences(withEveryTable(sample.expected), saved);

    if (differences.length) {
      problems.push(
        `Backup sample ${sample.name} opens but isn't what was saved (${differences.length}): ${differences.slice(0, 10).join("; ")}`,
      );
    }
  }

  return problems;
};

/* The formats no sample covers. */
export const findMissingFormats = (samples: readonly BackupSample[]) => {
  const formats = new Set(samples.map(formatOf));
  const problems: string[] = [];

  for (let format = 1; format <= backupFormat; format += 1) {
    if (!formats.has(format)) {
      problems.push(
        `No backup sample of format ${format}. Run npm run game-data:build -- --release to save one.`,
      );
    }
  }

  return problems;
};

/*
 * The samples today's format needs when it has none: the newest older ones,
 * opened and saved again by today's app, expected to hold the same.
 */
export const makeBackupSamples = async (
  db: PGlite,
  samples: readonly BackupSample[],
) => {
  const newest = Math.max(...samples.map(formatOf));
  const made: BackupSample[] = [];

  if (newest >= backupFormat) return made;

  for (const sample of samples.filter((item) => formatOf(item) === newest)) {
    await openSample(db, sample);
    made.push({
      bytes: (await makeBackupFile(db)).bytes,
      expected: sample.expected,
      name: sample.name.replace(/^format-[0-9]+/, `format-${backupFormat}`),
    });
  }

  return made;
};
