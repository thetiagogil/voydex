#!/usr/bin/env node

/*
 * Voydex text never uses a semicolon: two sentences, a comma or "and"
 * instead. Fails on a semicolon in any text a seed gives the app (the words
 * between quotes, not the SQL around them) and in the app's own words (its
 * strings and JSX text, not its code). Pokédex entries are the games' own
 * words and stay as the games wrote them.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const rootDir = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/* The games' own words, quoted as they are. */
const quotedTables = new Set(["reference.pokemon_pokedex_texts"]);

const listFiles = (dir, keep) => {
  const absolute = path.join(rootDir, dir);
  if (!fs.existsSync(absolute)) return [];

  return fs
    .readdirSync(absolute, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && keep(entry.name))
    .map((entry) => path.join(entry.parentPath, entry.name))
    .sort();
};

const lineOf = (text, index) => text.slice(0, index).split("\n").length;

/*
 * Each quoted string in a seed file, with the table its INSERT fills.
 * Comments and dollar-quoted bodies are code, not text, and are skipped.
 */
const seedStrings = (sql) => {
  const strings = [];
  let table = null;
  let index = 0;

  while (index < sql.length) {
    const rest = sql.slice(index, index + 200);
    const insert = /^INSERT\s+INTO\s+([\w.]+)/i.exec(rest);
    const dollar = /^\$(\w*)\$/.exec(rest);

    if (sql.startsWith("--", index)) {
      const end = sql.indexOf("\n", index);
      index = end < 0 ? sql.length : end;
    } else if (sql.startsWith("/*", index)) {
      const end = sql.indexOf("*/", index);
      index = end < 0 ? sql.length : end + 2;
    } else if (dollar) {
      const end = sql.indexOf(dollar[0], index + dollar[0].length);
      index = end < 0 ? sql.length : end + dollar[0].length;
    } else if (insert) {
      table = insert[1].toLowerCase();
      index += insert[0].length;
    } else if (sql[index] === "'") {
      let end = index + 1;

      while (end < sql.length) {
        if (sql[end] === "'" && sql[end + 1] === "'") end += 2;
        else if (sql[end] === "'") break;
        else end += 1;
      }

      strings.push({ index, table, text: sql.slice(index + 1, end) });
      index = end + 1;
    } else {
      if (sql[index] === ";") table = null;
      index += 1;
    }
  }

  return strings;
};

/*
 * A semicolon in words: one between two words ("this; that") or one that
 * opens a piece of text ("; database"). An HTML entity (&apos;) is no
 * semicolon to a reader, and one in CSS or in code inside a string is not
 * followed by a space.
 */
const hasProseSemicolon = (raw) => {
  const text = raw.replace(/&(?:[a-z]+|#x?[\da-f]+);/gi, "'");

  return /[^\s;]; +(?:\S|$)/.test(text) || /^\s*; /.test(text);
};

const appStrings = (file) => {
  const text = fs.readFileSync(file, "utf8");
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const found = [];

  const visit = (node) => {
    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node) ||
      ts.isJsxText(node)
    ) {
      if (hasProseSemicolon(node.text)) {
        found.push({ line: lineOf(text, node.getStart()), text: node.text });
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return found;
};

const problems = [];

for (const file of listFiles("database/seeds", (name) =>
  name.endsWith(".sql"),
)) {
  const sql = fs.readFileSync(file, "utf8");

  for (const { index, table, text } of seedStrings(sql)) {
    if (text.includes(";") && !quotedTables.has(table)) {
      problems.push(
        `${path.relative(rootDir, file)}:${lineOf(sql, index)}: ${text}`,
      );
    }
  }
}

for (const file of listFiles(
  "src",
  (name) => /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name),
)) {
  for (const { line, text } of appStrings(file)) {
    problems.push(`${path.relative(rootDir, file)}:${line}: ${text.trim()}`);
  }
}

if (problems.length) {
  console.error(
    `Voydex text never uses a semicolon. Use two sentences, a comma or "and":\n${problems.join("\n")}`,
  );
  process.exitCode = 1;
} else {
  console.log("No semicolons in app or seed text.");
}
