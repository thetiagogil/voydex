#!/usr/bin/env node

/*
 * Writes the component list agents read, one file per family in the
 * voydex-components skill, from the catalogue the gallery draws:
 *
 *   npm run components:build
 *
 * With `--check` (in `npm run components:check`) it writes nothing and fails
 * when a file is out of date, edited by hand or not in the catalogue, and
 * when a row sits in another family than its component's folder.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { format, resolveConfig } from "prettier";

import { catalogue } from "@/features/system/catalogue/data/catalogue";

import { listDir, renderFamilyMarkdown } from "./component-list.mjs";
import { findMisplaced } from "./component-homes.mjs";
import { readSharedComponents } from "./shared-components.mjs";

const args = process.argv.slice(2);
const isCheck = args.includes("--check");
/* Another folder than this project's, for its own test. */
const givenDir = args.find((arg) => !arg.startsWith("--"));
const rootDir = givenDir
  ? path.resolve(givenDir)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const files = await Promise.all(
  catalogue.map(async (family) => {
    const file = path.join(listDir, `${family.id}.md`);
    const filepath = path.join(rootDir, file);

    return {
      file,
      text: await format(renderFamilyMarkdown(family, catalogue), {
        ...(await resolveConfig(filepath)),
        filepath,
      }),
    };
  }),
);

const read = (file: string) => {
  const target = path.join(rootDir, file);

  return fs.existsSync(target) ? fs.readFileSync(target, "utf8") : null;
};
const outdated = files.filter(({ file, text }) => read(file) !== text);
const known = new Set(files.map(({ file }) => path.basename(file)));
const strays = fs
  .readdirSync(path.join(rootDir, listDir))
  .filter((name) => name.endsWith(".md") && !known.has(name))
  .map((name) => path.join(listDir, name));

/* The code is this project's own, also when the files are another folder's. */
const misplaced = findMisplaced(
  catalogue,
  readSharedComponents(
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."),
  ),
);

if (isCheck) {
  if (outdated.length || strays.length || misplaced.length) {
    if (outdated.length) {
      console.error(
        "The component list is out of date with src/features/system/catalogue (run npm run components:build):",
      );
      for (const { file } of outdated) console.error(`  ${file}`);
    }

    if (strays.length) {
      console.error("Component list files no family in the catalogue gives:");
      for (const file of strays) console.error(`  ${file}`);
    }

    if (misplaced.length) {
      console.error(
        "Rows in another family than their component's folder (move the row to the family whose `home` holds the file, and point to it with `seeAlso`):",
      );
      for (const { family, file, name } of misplaced) {
        console.error(`  ${name}  in ${family}, its file is ${file}`);
      }
    }

    process.exit(1);
  }

  console.log(
    `Component list: ${files.length} family files, up to date with the catalogue.`,
  );
} else {
  for (const { file, text } of outdated) {
    fs.writeFileSync(path.join(rootDir, file), text);
    console.log(`Wrote ${file}`);
  }

  if (!outdated.length) console.log("Component list: already up to date.");

  for (const file of strays) {
    console.warn(`Not in the catalogue, delete it by hand: ${file}`);
  }
}
