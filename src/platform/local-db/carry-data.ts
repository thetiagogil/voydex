import {
  installDeviceSchema,
  type DeviceSchemaSql,
} from "@/platform/local-db/device-schema";
import { runQuery, type LocalDb } from "@/platform/local-db/local-db";

/*
 * Everything in one device database, to put in another: your data, the game
 * data and the device's own notes, table by table as Postgres's own text
 * (`COPY`), which every version of it reads. Nothing is downloaded again.
 * Both have the same schema, so only the rows travel.
 */

type CarriedTable = { columns: string[]; name: string; rows: Blob | null };
type CarriedSequence = { lastValue: string; name: string };

export type CarriedData = {
  sequences: CarriedSequence[];
  tables: CarriedTable[];
};

/* Every table of the app's, with the columns a row can set. */
const tablesSql = `
  SELECT format('%I.%I', schemas.nspname, tables.relname) AS name,
    array_agg(quote_ident(columns.attname) ORDER BY columns.attnum) AS columns
  FROM pg_class tables
  JOIN pg_namespace schemas ON schemas.oid = tables.relnamespace
  JOIN pg_attribute columns ON columns.attrelid = tables.oid
  WHERE tables.relkind = 'r'
    AND schemas.nspname <> 'information_schema'
    AND schemas.nspname NOT LIKE 'pg\\_%'
    AND columns.attnum > 0
    AND NOT columns.attisdropped
    AND columns.attgenerated = ''
  GROUP BY 1
  ORDER BY 1`;

/* Counters that have counted; one that hasn't starts as a new one does. */
const sequencesSql = `
  SELECT format('%I.%I', schemaname, sequencename) AS name,
    last_value::text AS "lastValue"
  FROM pg_sequences
  WHERE last_value IS NOT NULL
  ORDER BY 1`;

/*
 * Reads it all, one query at a time, from a database nothing else is using
 * (a transaction would send each query as a dozen messages to its worker,
 * and take seconds longer: `worker-queries.ts`).
 */
export const readCarriedData = async (
  db: Pick<LocalDb, "query">,
): Promise<CarriedData> => {
  const tables: CarriedTable[] = [];

  for (const { columns, name } of await runQuery<{
    columns: string[];
    name: string;
  }>(db, tablesSql)) {
    const { blob } = await db.query(
      `COPY ${name} (${columns.join(", ")}) TO '/dev/blob'`,
    );

    /* An empty table gives no text at all. */
    tables.push({ columns, name, rows: blob ?? null });
  }

  return {
    sequences: await runQuery<CarriedSequence>(db, sequencesSql),
    tables,
  };
};

/*
 * Puts the data in a new, empty database, with the schema, in one
 * transaction: a database that says it has the schema has all of the data.
 * The rows go in as they were, so nothing checks, stamps or records them
 * on the way.
 */
export const writeCarriedData = (
  db: LocalDb,
  schema: DeviceSchemaSql,
  { sequences, tables }: CarriedData,
) =>
  db.transaction(async (tx) => {
    await installDeviceSchema(tx, schema);
    await tx.exec("SET LOCAL session_replication_role = replica");
    /* What the schema starts a new device with came along too. */
    await tx.exec(`TRUNCATE ${tables.map(({ name }) => name).join(", ")}`);

    for (const { columns, name, rows } of tables) {
      if (!rows) continue;

      await tx.query(
        `COPY ${name} (${columns.join(", ")}) FROM '/dev/blob'`,
        [],
        { blob: rows },
      );
    }

    for (const { lastValue, name } of sequences) {
      await tx.query("SELECT setval($1::text::regclass, $2::text::bigint)", [
        name,
        lastValue,
      ]);
    }
  });
