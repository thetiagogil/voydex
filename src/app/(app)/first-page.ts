/*
 * Whether the app is opening on Home or Plays, the pages it gets ready
 * before the start screen gives way. Any other page (a Play's Story, a
 * Plan) reads its own data instead of waiting for theirs, and the tabs get
 * ready behind it.
 */
const firstPagePaths = new Set(["/app", "/app/plays"]);

export const opensOnFirstPage = (path: string) =>
  firstPagePaths.has(path.replace(/\/$/, ""));
