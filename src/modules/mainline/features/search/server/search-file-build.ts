import { searchFiles } from "@/modules/mainline/features/search/search-files";
import { readSearchNames } from "@/modules/mainline/features/search/server/search-names-query";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

/* Writes one pre-built file; the build script owns where and how. */
type WriteSearchFile = (path: string, data: unknown) => Promise<void>;

/*
 * Search's file of names, read from a database holding every game data
 * file. Build only (`npm run codex:build`).
 */
export const buildSearchFile = async (
  supabase: ServerSupabaseClient,
  write: WriteSearchFile,
) => {
  const path = searchFiles.names();

  if (path === null) {
    throw new Error("Search's file has no name.");
  }

  await write(path, await readSearchNames(supabase));
};
