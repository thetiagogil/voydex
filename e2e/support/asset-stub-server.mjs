/*
 * Stands in for the voydex-assets site in the browser tests, on the port
 * `NEXT_PUBLIC_ASSETS_URL` names (playwright.config.ts starts it): every path
 * answers with the same 1px WebP, so images load without the tests calling
 * the real site, and `offline-images.json` lists three of them for the
 * background download. A game's cover is a blank picture of its stored size
 * instead, as the app lists it: a cover stands at that size before it loads,
 * and here, as on the real site, it stays that size once it has. Like the
 * real site, anyone may read it (CORS).
 */
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const port = Number(process.env.ASSET_STUB_PORT ?? 3999);
const pixel = Buffer.from(
  "UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==",
  "base64",
);

const coverSizes = JSON.parse(
  readFileSync(
    new URL(
      "../../src/modules/reference/features/games/domain/game-cover-sizes.json",
      import.meta.url,
    ),
    "utf8",
  ),
);

/* A cover the app lists, as a blank picture of that size. */
const coverPicture = (url) => {
  const slug = url?.match(/^\/games\/covers\/([^/.?]+)\.webp/)?.[1];
  const [width, height] = (slug && coverSizes[slug]) || [];

  return width && height
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"/>`
    : null;
};

const offlineImages = JSON.stringify({
  bytes: pixel.byteLength * 3,
  files: [
    ["pokemon/home/md/bulbasaur.webp", "000000000001"],
    ["pokemon/home/md/pikachu.webp", "000000000002"],
    ["pokemon/home/sm/pikachu.webp", "000000000003"],
  ],
});

createServer((request, response) => {
  if (request.url?.startsWith("/offline-images.json")) {
    response.writeHead(200, {
      "Access-Control-Allow-Origin": "*",
      "Content-Type": "application/json",
    });
    response.end(offlineImages);
    return;
  }

  const cover = coverPicture(request.url);

  response.writeHead(200, {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": cover ? "image/svg+xml" : "image/webp",
    "Cache-Control": "public, max-age=3600",
  });
  response.end(cover ?? pixel);
}).listen(port, "127.0.0.1");
