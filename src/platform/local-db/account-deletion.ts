import { backupsBucket } from "@/platform/local-db/account-backups";
import { LocalDbError } from "@/platform/local-db/local-db";
import type { BrowserSupabaseClient } from "@/platform/supabase/browser-client";

/*
 * Deleting the account on Supabase: its login, its backups and their files.
 * One database function deletes it (`public.delete_account`), and refuses
 * while a backup file is left, because only the Storage API can remove
 * those. So the function is asked first (when it can't answer, nothing is
 * touched), then the files go and it is asked again.
 */

/* Another device may still be uploading: a file can appear once more. */
const deletionTries = 4;

const failed = (cause: unknown) =>
  new LocalDbError(
    "Your account wasn't deleted. Check your connection, then try again.",
    { cause },
  );

export const deleteAccountOnline = async (
  supabase: Pick<BrowserSupabaseClient, "rpc" | "storage">,
  { userId }: { userId: string },
) => {
  const files = supabase.storage.from(backupsBucket);

  for (let tries = 0; tries < deletionTries; tries += 1) {
    const { data: deleted, error } = await supabase.rpc("delete_account");

    if (error) throw failed(error);
    if (deleted) return;

    const { data: left, error: listError } = await files.list(userId);

    if (listError) throw failed(listError);

    const { error: removeError } = await files.remove(
      left.map((file) => `${userId}/${file.name}`),
    );

    if (removeError) throw failed(removeError);
  }

  throw failed(new Error("Backup files kept appearing."));
};
