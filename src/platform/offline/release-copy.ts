import {
  metaCacheName,
  releaseCacheName,
  releasesKey,
} from "@/platform/offline/offline-rules";

/*
 * Whether the server has a newer release than the copy this device opens
 * from: one that is still installing here, or that this look finds. A
 * newer one already installed is that copy.
 */
const isNewerOnItsWay = async () => {
  const registration = await navigator.serviceWorker?.getRegistration();

  if (!registration) return false;

  await registration.update();

  return Boolean(registration.installing ?? registration.waiting);
};

/*
 * Lets go of the app's own copy on this device, so the next page load comes
 * from the server. Only when a newer release is on its way: the newest one
 * is copied once, so letting go of it would leave nothing to open offline.
 */
const forgetOlderCopy = async () => {
  if (typeof caches === "undefined" || !(await isNewerOnItsWay())) return;

  const saved = await (await caches.open(metaCacheName)).match(releasesKey);
  const releases = (await saved?.json()) as { current?: unknown } | undefined;

  if (typeof releases?.current === "string") {
    await caches.delete(releaseCacheName(releases.current));
  }
};

/*
 * Loads the page again with the newest Voydex, never from an older copy on
 * the device: for an app too old for the data it has to open. With no
 * answer from the server, the copy stays and opens again.
 */
export const reloadNewest = async () => {
  await forgetOlderCopy().catch(() => undefined);
  window.location.reload();
};
