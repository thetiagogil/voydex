/*
 * The browser's own databases (IndexedDB) by name: whether one is there,
 * and deleting one. PGlite keeps a whole Postgres database in each.
 */

/*
 * Whether the browser holds a database under this name. Opening one that
 * isn't there would make it, so that is called off before it does. Fails
 * when the browser can't say, never guesses.
 */
export const databaseExists = (name: string) =>
  new Promise<boolean>((resolve, reject) => {
    const request = indexedDB.open(name);
    let missing = false;

    request.onupgradeneeded = () => {
      missing = true;
      request.transaction?.abort();
    };
    request.onsuccess = () => {
      request.result.close();
      resolve(true);
    };
    request.onerror = () => {
      if (missing) resolve(false);
      else reject(request.error);
    };
  });

/* How long a tab that is still closing can hold a delete up. */
const blockedLimitMs = 5_000;

/*
 * Deletes a database, closed first on this page. Another tab that has it
 * open holds the delete up, so it says to close it.
 */
export const deleteDatabase = (name: string) =>
  new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);
    let timer: ReturnType<typeof setTimeout> | undefined;

    request.onsuccess = () => {
      clearTimeout(timer);
      resolve();
    };
    request.onerror = () => {
      clearTimeout(timer);
      reject(request.error);
    };
    request.onblocked = () => {
      timer = setTimeout(
        () => reject(new Error("Close Voydex in your other tabs first.")),
        blockedLimitMs,
      );
    };
  });
