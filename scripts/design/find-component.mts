#!/usr/bin/env node

/*
 * Finds the shared component for a job in the catalogue, by the job, a
 * component's name or an option, and says where its file is:
 *
 *   npm run components:find "pick one of a few"
 */

import path from "node:path";
import { fileURLToPath } from "node:url";

import { catalogue } from "@/features/system/catalogue/data/catalogue";
import { searchCatalogue } from "@/features/system/catalogue/utils/search-catalogue";

import { describeSearch } from "./component-finder.mjs";
import { readSharedComponents } from "./shared-components.mjs";

const query = process.argv.slice(2).join(" ").trim();

if (!query) {
  console.error('Say the job: npm run components:find "pick one of a few"');
  process.exit(1);
}

const files = readSharedComponents(
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."),
);

console.log(
  describeSearch({
    catalogue,
    fileOf: (name) => files.get(name),
    matches: searchCatalogue(catalogue, query),
    query,
  }),
);
