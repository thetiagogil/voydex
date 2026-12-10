import type { TeamAnalysisTipRow } from "@/modules/mainline/features/plays/hub/views/team/team-analysis/types";
import type { Type } from "@/modules/reference/types";

export type TeamHealthTipPart =
  | { kind: "note"; text: string }
  | { kind: "rows"; rows: TeamAnalysisTipRow[] }
  | {
      kind: "types";
      title: string;
      types: Type[];
    };

/*
 * The rows as parts: types that all say the same thing ("Harder to beat
 * than the rest") become one line of type badges under those words, every
 * one of them (a tip never cuts its list) and the words once, even where
 * other words came between them, other words alone are a note,
 * and everything else stays a row with its picture.
 */
export const getTeamHealthTipParts = (
  rows: TeamAnalysisTipRow[],
): TeamHealthTipPart[] => {
  const parts: TeamHealthTipPart[] = [];

  for (const row of rows) {
    const last = parts.at(-1);

    if ("type" in row.subject && row.detail && !row.chip) {
      /* Wherever the same words came before, so each title shows once. */
      const same = parts.find(
        (part) => part.kind === "types" && part.title === row.detail,
      );

      if (same?.kind === "types") {
        same.types.push(row.subject.type);
      } else {
        parts.push({
          kind: "types",
          title: row.detail,
          types: [row.subject.type],
        });
      }
    } else if ("text" in row.subject && !row.chip && !row.detail) {
      /* Words alone are a note, not a thing in your team. */
      parts.push({ kind: "note", text: row.subject.text });
    } else if (last?.kind === "rows") {
      last.rows.push(row);
    } else {
      parts.push({ kind: "rows", rows: [row] });
    }
  }

  return parts;
};
