import type { FamilyLevelId } from "../../catalogue/utils/family-levels";

type Params = Pick<URLSearchParams, "get">;

const toHref = (params: Record<string, string>) =>
  `/gallery?${new URLSearchParams(params)}`;

/* One family's pieces, at a level of its own or the ones to use first. */
export const toFamilyHref = (family: string, level: FamilyLevelId = "first") =>
  toHref(level === "first" ? { family } : { family, level });

/* One piece open, on a page of its own. */
export const toPieceHref = (piece: string) => toHref({ piece });

/* One look of a piece alone, which the phone window opens. */
export const toFrameHref = (frame: string, look?: string) =>
  toHref(look ? { frame, look } : { frame });

export const readAddress = (params: Params) => ({
  family: params.get("family"),
  frame: params.get("frame"),
  level: params.get("level"),
  look: params.get("look") ?? undefined,
  piece: params.get("piece"),
});
