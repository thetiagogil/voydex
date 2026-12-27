#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { databaseDir } from "./context.mjs";
import { collectSqlFiles, relativePath as toRelativePath } from "./files.mjs";

const schemaRoot = path.join(databaseDir, "schema");
const retiredIndexesRoot = path.join(databaseDir, "indexes");

function relativePath(filePath) {
  return toRelativePath(databaseDir, filePath);
}

const errors = [];
const schemaFiles = collectSqlFiles(schemaRoot).sort((a, b) =>
  relativePath(a).localeCompare(relativePath(b)),
);
const retiredIndexFiles = collectSqlFiles(retiredIndexesRoot);

if (schemaFiles.length === 0) {
  errors.push("No Voydex schema SQL files were found.");
}

if (retiredIndexFiles.length > 0) {
  errors.push(
    `Retired secondary-index source contains SQL: ${retiredIndexFiles
      .map(relativePath)
      .join(", ")}. Move validated indexes beside their owning table schema.`,
  );
}

const tablePattern =
  /\bCREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-z_][\w$]*)\.([a-z_][\w$]*)/gi;
const indexPattern =
  /\bCREATE\s+(?:UNIQUE\s+)?INDEX\s+(?:CONCURRENTLY\s+)?(?:IF\s+NOT\s+EXISTS\s+)?([a-z_][\w$]*)\s+ON\s+(?:ONLY\s+)?([a-z_][\w$]*)\.([a-z_][\w$]*)/gi;
const indexStatementPattern =
  /\bCREATE\s+(?:UNIQUE\s+)?INDEX\s+(?:CONCURRENTLY\s+)?/gi;

/* A table's name and body, for the indexes its keys and constraints make. */
const tableBodyPattern =
  /\bCREATE\s+TABLE\s+([a-z_][\w$]*\.[a-z_][\w$]*)\s*\((.*?)\n\);/gis;
const keyConstraintPattern =
  /\b(?:PRIMARY\s+KEY|UNIQUE(?:\s+NULLS\s+NOT\s+DISTINCT)?)\s*\(([^)]*)\)/gi;
const columnKeyPattern =
  /^\s*([a-z_][\w$]*)\s.*\b(?:PRIMARY\s+KEY|UNIQUE)\b(?!.*\()/i;
/* An index on plain columns, and whether it covers every row. */
const plainIndexPattern =
  /\bCREATE\s+(UNIQUE\s+)?INDEX\s+([a-z_][\w$]*)\s+ON\s+([a-z_][\w$]*\.[a-z_][\w$]*)\s+\(([^()]*)\)([^;]*);/gi;

const splitColumns = (list) =>
  list.split(",").map((column) => column.trim().toLowerCase());

const tables = new Set();
/* What each table is already sorted by, over all its rows. */
const orderings = [];
const indexes = [];
let indexStatementCount = 0;

for (const filePath of schemaFiles) {
  const sql = fs.readFileSync(filePath, "utf8");

  for (const match of sql.matchAll(tablePattern)) {
    tables.add(`${match[1].toLowerCase()}.${match[2].toLowerCase()}`);
  }

  for (const match of sql.matchAll(indexPattern)) {
    indexes.push({
      filePath,
      indexName: match[1].toLowerCase(),
      relation: `${match[2].toLowerCase()}.${match[3].toLowerCase()}`,
      schemaName: match[2].toLowerCase(),
    });
  }

  for (const [, table, body] of sql.matchAll(tableBodyPattern)) {
    const relation = table.toLowerCase();

    for (const [, columns] of body.matchAll(keyConstraintPattern)) {
      orderings.push({ columns: splitColumns(columns), relation });
    }

    for (const line of body.split("\n")) {
      const column = /^\s*CONSTRAINT\b/i.test(line)
        ? null
        : columnKeyPattern.exec(line.replace(/\bREFERENCES\b.*?\)/i, ""));

      if (column) {
        orderings.push({ columns: [column[1].toLowerCase()], relation });
      }
    }
  }

  for (const match of sql.matchAll(plainIndexPattern)) {
    if (match[5].trim()) continue;

    orderings.push({
      columns: splitColumns(match[4]),
      indexName: match[2].toLowerCase(),
      isUnique: Boolean(match[1]),
      relation: match[3].toLowerCase(),
    });
  }

  indexStatementCount += [...sql.matchAll(indexStatementPattern)].length;
}

if (indexes.length !== indexStatementCount) {
  errors.push(
    `Parsed ${indexes.length} of ${indexStatementCount} CREATE INDEX statements. Use unquoted, schema-qualified index targets or update the audit parser.`,
  );
}

const indexesByQualifiedName = new Map();

for (const index of indexes) {
  const qualifiedName = `${index.schemaName}.${index.indexName}`;
  const previous = indexesByQualifiedName.get(qualifiedName);

  if (previous) {
    errors.push(
      `Duplicate index name ${qualifiedName}: ${relativePath(previous.filePath)} and ${relativePath(index.filePath)}.`,
    );
  } else {
    indexesByQualifiedName.set(qualifiedName, index);
  }

  if (!tables.has(index.relation)) {
    errors.push(
      `Index ${qualifiedName} targets missing table ${index.relation} in ${relativePath(index.filePath)}.`,
    );
  }
}

/*
 * An index that is only the start of another one on the same table answers
 * nothing new, and still takes room and time on every save.
 */
for (const [position, index] of orderings.entries()) {
  if (!index.indexName || index.isUnique) continue;

  const isDoubled = orderings.some(
    (other, otherPosition) =>
      other.relation === index.relation &&
      otherPosition !== position &&
      index.columns.every((column, at) => other.columns[at] === column) &&
      (other.columns.length > index.columns.length ||
        !other.indexName ||
        other.isUnique ||
        otherPosition < position),
  );

  if (isDoubled) {
    errors.push(
      `Index ${index.indexName} on ${index.relation} repeats the start of another index or key there. Remove it.`,
    );
  }
}

if (errors.length > 0) {
  for (const error of errors) {
    console.error(`- ${error}`);
  }

  process.exit(1);
}

console.log(
  `Verified ${schemaFiles.length} schema files, ${tables.size} tables, and ${indexes.length} schema-owned indexes.`,
);
