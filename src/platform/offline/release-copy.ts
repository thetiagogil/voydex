import {
  metaCacheName,
  releaseCacheName,
  releasesKey,
} from "@/platform/offline/offline-rules";

/*
 * Lets go of the app's own copy on this device, so the next page load comes
 * from the server: for an app older than the data here, which would
 * otherwise open from that copy again. Offline, the copy is all there is,
 * so it stays.
 */
export const forgetReleaseCopy = async () => {
  if (typeof caches === "undefined" || !navigator.onLine) return;

  const saved = await (await caches.open(metaCacheName)).match(releasesKey);
  const releases = (await saved?.json()) as { current?: unknown } | undefined;

  if (typeof releases?.current === "string") {
    await caches.delete(releaseCacheName(releases.current));
  }
};
