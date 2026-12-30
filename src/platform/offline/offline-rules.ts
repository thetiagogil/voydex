/*
 * What the service worker (`service-worker.ts`) keeps for offline use, and
 * how it answers each request. Pure rules, so they can be tested without a
 * browser.
 *
 * A release is one build of the app. Its files are kept together in one
 * cache, filled in full before the release takes over, so a visit always
 * gets pages and scripts from the same build. They come from that copy
 * online too, so the app opens without waiting for the network: a new
 * deploy installs in the background and shows the next time the app opens.
 */

/* What the build tells the worker about its release (`build-service-worker.mts`). */
export type OfflineRelease = {
  /* A hash of every kept file: the same build gives the same release. */
  id: string;
  /* The addresses kept before the release takes over. */
  files: string[];
  /*
   * Each kept file's SHA-256 (hex, cut to `hashLength`), except the build's
   * scripts, whose names already change with their content: the install
   * checks every page and data file is the one this release was built with.
   */
  hashes: Record<string, string>;
  hashLength: number;
  /* The page shown for a page that isn't kept, offline. */
  offlinePage: string;
  /* The images site's origin (`NEXT_PUBLIC_ASSETS_URL`); null without one. */
  imagesOrigin: string | null;
};

const cachePrefix = "voydex-";

/* The files a release keeps when it installs. */
export const releaseCacheName = (releaseId: string) =>
  `${cachePrefix}release-${releaseId}`;

/* Pages and Codex files kept as they are opened (the Codex has thousands). */
export const visitedCacheName = (releaseId: string) =>
  `${cachePrefix}visited-${releaseId}`;

/* Remembers which release is current and which came before it. */
export const metaCacheName = `${cachePrefix}meta`;

/*
 * Pokémon images and the rest of the images site's pictures, kept as they
 * are shown and by the background download (`offline-images.ts`). They
 * don't belong to a release: every release uses the same pictures.
 */
export const imagesCacheName = `${cachePrefix}images`;

/*
 * A newer game data release, downloaded in the background for the next open
 * to put in (`next-game-data.ts`). The page fills and empties it.
 */
export const nextGameDataCacheName = `${cachePrefix}next-game-data`;
export const releasesKey = "/__voydex-offline/releases";

/* How many opened pages and Codex files a release keeps, newest kept. */
export const visitedLimit = 400;

export type Releases = { current: string | null; previous: string | null };

/*
 * The releases to keep once `next` takes over: itself and the one before it,
 * so a tab still open on the old release can load the scripts it asks for
 * later (the server only has the new release's files).
 */
export const nextReleases = (known: Releases, next: string): Releases => ({
  current: next,
  previous: known.current === next ? known.previous : known.current,
});

/* The caches no kept release uses: older releases and failed installs. */
export const cachesToDelete = (names: string[], keep: Releases) => {
  const kept = new Set(
    [keep.current, keep.previous]
      .filter((id): id is string => Boolean(id))
      .flatMap((id) => [releaseCacheName(id), visitedCacheName(id)]),
  );

  return names.filter(
    (name) =>
      name.startsWith(cachePrefix) &&
      name !== metaCacheName &&
      name !== imagesCacheName &&
      name !== nextGameDataCacheName &&
      !kept.has(name),
  );
};

export type OfflineRequest = {
  /* How the page asked the browser to use its cache (`Request.cache`). */
  cache?: string;
  /* Asked for ahead of a tap (`isPrefetch`), not opened. */
  isPrefetch: boolean;
  method: string;
  mode: string;
  url: string;
};

/*
 * Next.js marks the data it fetches ahead of a tap with its own headers;
 * browsers mark prefetched pages with `Sec-Purpose`.
 */
export const isPrefetch = (headers: Pick<Headers, "get">) =>
  headers.get("Next-Router-Prefetch") !== null ||
  headers.get("Next-Router-Segment-Prefetch") !== null ||
  /prefetch/i.test(headers.get("Sec-Purpose") ?? headers.get("Purpose") ?? "");

/*
 * Whether the page asked for the server's own copy of a file (`fetch` with
 * `cache: "no-cache"`, `"no-store"` or `"reload"`). Opening a page is never
 * that, a reload neither: its kept copy is as good as the server's.
 */
export const wantsFresh = ({ cache, mode }: OfflineRequest) =>
  mode !== "navigate" &&
  (cache === "no-cache" || cache === "no-store" || cache === "reload");

/*
 * Build files: their names change with their content. PGlite's gzipped
 * bundle (`/local-db/engine/`) is named the same way.
 */
export const isBuildFile = (path: string) =>
  path.startsWith("/_next/static/") || path.startsWith("/local-db/engine/");

/*
 * How the worker answers a request:
 * - `pass`: not touched; the browser asks the network as if no worker ran.
 * - `script`: a build file whose name changes with its content, so a kept
 *   copy is always right: kept copy first, network if there is none.
 * - `page`: a page; the release's copy first. A page outside the release
 *   (a Codex entry) comes from the network the first time and from its kept
 *   copy after that, until a new release takes over; offline, from the copy
 *   the release before kept, then the offline page.
 * - `file`: any other file of the app (page data, icons, Codex files, the
 *   device schema in /local-db/), answered the same way without the offline
 *   page.
 * - `image`: a picture the page shows from the images site: the kept copy
 *   first (a changed picture comes with the next background download),
 *   else the network, and kept from then on.
 *
 * The device schema is kept with its release on purpose: a release that
 * took over in the background finds the schema its code was built for, and
 * updates the device before any screen reads it (`prepare-device.ts`). So
 * is the game data list, which names the game data that schema fits.
 */
export type RequestRule = "pass" | "script" | "page" | "file" | "image";

/*
 * Never kept:
 * - /game-data/, except the release's own list: the files go into the
 *   device database, which is what makes an installed game work offline, so
 *   a second copy would only use room. Asked for with `no-cache`, the list
 *   is the one the server has now (`fetchGameDataVersions`), which says
 *   whether newer game data came out.
 * - the worker itself, which the browser checks for updates on its own.
 * - `_headers`, Cloudflare's own settings, which it never serves.
 * - PGlite's own bundle (`pglite.<hash>.data`, 6 MB as the host sends it):
 *   the device database reads the build's gzipped copy in /local-db/engine/.
 */
const gameDataPath = "/game-data/";
const gameDataListPath = `${gameDataPath}versions.json`;

export const ruleFor = (
  request: OfflineRequest,
  origin: string,
  imagesOrigin: string | null = null,
): RequestRule => {
  if (request.method !== "GET") return "pass";

  const url = new URL(request.url);

  /*
   * A picture an <img> asks for (without CORS). The background download
   * asks with CORS and keeps its own copies (`offline-images.ts`).
   */
  if (url.origin === imagesOrigin) {
    return url.pathname.endsWith(".webp") && request.mode !== "cors"
      ? "image"
      : "pass";
  }

  if (url.origin !== origin) return "pass";
  if (url.pathname === "/sw.js") return "pass";
  if (url.pathname === gameDataListPath) {
    return request.cache === "no-cache" ? "pass" : "file";
  }
  if (url.pathname.startsWith(gameDataPath)) return "pass";
  if (request.mode === "navigate") return "page";
  if (isBuildFile(url.pathname)) return "script";

  return "file";
};

/*
 * The address a kept copy is filed under, without its query: a page reads
 * its query in the browser (a Play's id), and Next.js adds `?_rsc=<hash>`
 * to a page's data file (`/app.txt`) only to dodge shared caches.
 */
export const cacheKeyFor = (url: string) => {
  const { origin, pathname } = new URL(url);
  const path =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;

  return `${origin}${path}`;
};

/*
 * The release's file list as the build reads `out/`: every page that
 * isn't one Codex entry among thousands, with the data files Next.js reads
 * to move between pages (`app.txt`, `app/__next._tree.txt`), the
 * build's scripts, the device schema, the game data list, the shared
 * pre-built files (the game catalogue Home and New Play read, the Codex's
 * lists) and the app's own small files. `path` is relative to `out/`, with forward slashes.
 */
export const keptAddressFor = (path: string): string | null => {
  if (`/${path}` === gameDataListPath) return gameDataListPath;
  if (`/${path}`.startsWith(gameDataPath)) return null;
  if (path === "sw.js" || path === "_headers") return null;
  if (isPgliteRawBundle(path)) return null;
  if (isCodexEntry(path) || isCodexEntryFile(path)) return null;
  if (path.endsWith(".html")) return pageAddress(path.slice(0, -5));

  return `/${path}`;
};

/* `index` is the folder's own page; `app/plays` is `/app/plays`. */
const pageAddress = (path: string) => {
  if (path === "index") return "/";
  if (path.endsWith("/index")) return `/${path.slice(0, -6)}`;

  return `/${path}`;
};

const isPgliteRawBundle = (path: string) =>
  /^_next\/static\/media\/pglite\.[^/]+\.data$/.test(path);

/*
 * One page per Pokémon, base game and Pokédex, with its data files: kept as
 * they are opened. Their lists (`app/codex/pokemon`, `app/codex/games`) are
 * kept with the release, the list's own data files
 * (`app/codex/pokemon/__next.*`)
 * included.
 */
const isCodexEntry = (path: string) =>
  /^app\/codex\/(pokemon|games)\/(?!__next\.)/.test(path);

/* An entry's pre-built file (`codex-data/pokemon/pikachu.json.gz`). */
const isCodexEntryFile = (path: string) =>
  /^codex-data\/(pokemon|games)\//.test(path);
