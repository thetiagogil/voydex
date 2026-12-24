/* Why a team link shows no team. */
export type TeamShareProblem = "broken" | "empty" | "newer" | "unread";

type ProblemWords = { description: string; title: string };

/*
 * What a link that shows no team says: what is wrong, then what to do. The
 * share page, Import and the Planner's paste field all say it this way.
 */
export const teamShareProblems: Record<TeamShareProblem, ProblemWords> = {
  broken: {
    description:
      "Part of it is missing or changed. Ask for the link again and open all of it.",
    title: "This team link is broken",
  },
  empty: {
    description:
      "The team is in the end of the link, after the # sign. Ask for the link again and open all of it.",
    title: "No team in this link",
  },
  newer: {
    description:
      "It was made with a newer Voydex than this one. Close Voydex, open it again and try the link once more.",
    title: "This link needs a newer Voydex",
  },
  unread: {
    description: "Check your connection, then try again.",
    title: "The team didn't load",
  },
};
