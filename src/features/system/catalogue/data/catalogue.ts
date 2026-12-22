import { actions } from "./actions";
import { fields } from "./fields";
import { choices } from "./choices";
import { overlays } from "./overlays";
import { surfaces } from "./surfaces";
import { rows } from "./rows";
import { labels } from "./labels";
import { tips } from "./tips";
import { page } from "./page";
import { pokemonAndGames } from "./pokemon-and-games";
import { mainline } from "./mainline";
import type { CatalogueFamily } from "../types";

/*
 * Every shared component by the job it does, family by family. This is the
 * one list: the gallery draws it, and the component list agents read
 * (`.claude/skills/voydex-components/references`) and `npm run
 * components:find` come from it. A new component gets its row here, then
 * `npm run components:build`.
 */
export const catalogue: readonly CatalogueFamily[] = [
  actions,
  fields,
  choices,
  overlays,
  surfaces,
  rows,
  labels,
  tips,
  page,
  pokemonAndGames,
  mainline,
];
