/*
 * When this device starts downloading the app's offline copy. A device that
 * already has one looks for a newer release at once. A new device waits
 * until the app has opened: the copy is hundreds of files, and on a slow
 * connection they would share the line with the few the app needs to
 * open. The copy is no use before that anyway: the app can't open offline
 * on a device that has never set up its data.
 */

let tellOpened: () => void = () => undefined;
const appOpened = new Promise<void>((resolve) => {
  tellOpened = resolve;
});

/* The app opened, or said why it can't: nothing it needs is downloading. */
export const tellAppOpened = () => tellOpened();

/* Registers the service worker, which downloads the copy as it installs. */
export const startOfflineCopy = async (
  container: Pick<ServiceWorkerContainer, "controller" | "register">,
) => {
  if (!container.controller) await appOpened;

  return container
    .register("/sw.js", { scope: "/", updateViaCache: "none" })
    .catch(() => null);
};
