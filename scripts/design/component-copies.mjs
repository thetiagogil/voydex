/*
 * Finds the pieces that redo a job another piece already has. Three rules:
 *
 * - `own version`: a screen part named like a job (…Sheet, …Dialog, …Card,
 *   …Menu, …Head) draws that job's shared piece, itself or through a part it
 *   uses.
 * - `own look`: such a part never draws a box by hand (corners with a fill
 *   or an edge). The box is the shared piece's.
 * - `twins`: two pieces put together from the same shared parts in the same
 *   shape are one piece written twice.
 */

import { baseClass } from "./class-strings.mjs";
import { flattenElements } from "./component-parts.mjs";

/* What a screen part named like a job is built on. */
export const jobPieces = {
  Card: [
    "Card",
    "CheckboxCard",
    "CompactPokemonCard",
    "DetailSectionCard",
    "FavouritePokemonCard",
    "GameShelfCard",
    "OfferCard",
    "PickCard",
    "PlayRow",
    "PokemonCard",
    "PokemonCollectorCard",
    "PokemonWideCard",
    "RadioCard",
  ],
  Dialog: ["ConfirmDialog", "NameDialog", "OverlayDialog"],
  Head: [
    "PageBand",
    "PageHeader",
    "PhoneBarTools",
    "PhoneTitleBar",
    "RangeHeading",
    "SectionHead",
  ],
  Menu: [
    "Combobox",
    "DropdownMenu",
    "NavigationMenuItem",
    "OwnedActionsMenu",
    "Popover",
  ],
  Sheet: ["OverlaySheet"],
};
/* A `tile` is the box inside a card, listed in the catalogue as a class. */
const tileClasses = new Set(["tile", "tile-link"]);

const jobOf = (name) => {
  const job = name.match(/(Sheet|Dialog|Card|Menu|Head)(?:er)?$/)?.[1];
  return job && name !== job ? job : null;
};

/* Corners a box has: a disc or a pill is a mark, not a box. */
const cornerClass = /^rounded(?!-(?:full|none|\[50%\])$)/;
const fillClass = /^(?:bg-(?!transparent$|none$)|border(?:-|$)|shadow|ring)/;
const boxClasses = new Set(["bubble", "card-frame", "plain-card", "sticker"]);

const isRaw = (tag) => /^[a-z]/.test(tag) || tag === "Link";

const boxOf = ({ classes, tag }) => {
  if (!isRaw(tag)) return [];

  const looks = classes.filter((token) => {
    const base = baseClass(token);
    return (
      cornerClass.test(base) || fillClass.test(base) || boxClasses.has(base)
    );
  });
  const has = (test) => looks.some((token) => test(baseClass(token)));

  return has((base) => boxClasses.has(base)) ||
    (has((base) => cornerClass.test(base)) &&
      has((base) => fillClass.test(base)))
    ? looks
    : [];
};

const findOwnVersions = (parts, shared) => {
  const byName = Map.groupBy(parts, ({ name }) => name);

  const draws = (part, job, seen = new Set()) => {
    if (seen.has(part)) return false;
    seen.add(part);

    return flattenElements(part.elements).some(
      ({ classes, tag }) =>
        (shared.has(tag) && jobPieces[job].includes(tag)) ||
        (job === "Card" && classes.some((token) => tileClasses.has(token))) ||
        (!shared.has(tag) &&
          (byName.get(tag) ?? []).some((other) => draws(other, job, seen))),
    );
  };

  return parts.flatMap((part) => {
    const job = part.isShared ? null : jobOf(part.name);
    if (!job) return [];

    return [
      ...(draws(part, job)
        ? []
        : [
            {
              detail: `built on none of ${jobPieces[job].join(", ")}`,
              pieces: [part],
              rule: "own version",
            },
          ]),
      ...flattenElements(part.elements).flatMap((element) => {
        const looks = boxOf(element);
        return looks.length
          ? [
              {
                detail: `<${element.tag}> on line ${element.line} draws a box: ${looks.join(" ")}`,
                pieces: [part],
                rule: "own look",
              },
            ]
          : [];
      }),
    ];
  });
};

/* Fewer joints than this is any two pieces side by side, not a shape. */
const leastJoints = 5;
/* How much of two shapes is the same before they are one. */
const twinLikeness = 0.8;

/*
 * A shape is its joints: which shared part sits in which. Raw elements are
 * looked through, and what a screen puts in a `filled` part is its own.
 */
const jointsOf = (elements, shared, filled, parent = "") =>
  elements.flatMap(({ children, tag }) => {
    if (!shared.has(tag)) return jointsOf(children, shared, filled, parent);

    return [
      `${parent}>${tag}`,
      ...(filled.has(tag) ? [] : jointsOf(children, shared, filled, tag)),
    ];
  });

const likeness = (first, second) => {
  const both = first.intersection(second).size;
  return both / (first.size + second.size - both);
};

const findTwins = (parts, shared, filled) => {
  /* A piece's whole shape, and each shared part in it with what it holds. */
  const shapes = parts
    /* A primitive is put together from its own parts. */
    .filter(({ file }) => !file.includes("shared/components/ui/"))
    .flatMap((part) =>
      [
        part.elements,
        ...flattenElements(part.elements)
          .filter(({ tag }) => shared.has(tag))
          .map((element) => [element]),
      ]
        .map((elements) => new Set(jointsOf(elements, shared, filled)))
        .filter((joints) => joints.size >= leastJoints)
        .map((joints) => ({ joints, part })),
    );
  const twins = new Map();

  shapes.forEach((first, index) => {
    for (const second of shapes.slice(index + 1)) {
      if (first.part === second.part) continue;

      const alike = likeness(first.joints, second.joints);
      if (alike < twinLikeness) continue;

      const key = [first.part, second.part]
        .map(({ file, name }) => `${file} ${name}`)
        .join("|");
      if ((twins.get(key)?.alike ?? 0) >= alike) continue;

      const both = [...first.joints.intersection(second.joints)];
      twins.set(key, {
        alike,
        detail: `both put together ${[...new Set(both.map((joint) => joint.split(">")[1]))].join(", ")}`,
        pieces: [first.part, second.part],
        rule: "twins",
      });
    }
  });

  return [...twins.values()];
};

/*
 * Every copy the list doesn't answer for, and the lines of the list that
 * answer for nothing any more.
 */
export const findCopies = ({ parts, shared }, { alike, filled, known }) => {
  const filledTags = new Set(filled.flatMap(({ pieces }) => pieces));
  const groups = [...known, ...alike].map((group) => ({
    names: new Set(group.pieces),
    used: new Set(),
  }));

  const copies = [
    ...findOwnVersions(parts, shared),
    ...findTwins(parts, shared, filledTags),
  ].filter(({ pieces, rule }) => {
    /* A reason to be alike is no reason for a look of its own. */
    const answering = groups
      .slice(0, rule === "own look" ? known.length : groups.length)
      .filter(({ names }) => pieces.every(({ name }) => names.has(name)));

    for (const { used } of answering) {
      for (const { name } of pieces) used.add(name);
    }
    return !answering.length;
  });

  return {
    copies,
    stale: [
      ...groups.flatMap(({ names, used }) => [...names.difference(used)]),
      ...[...filledTags].filter((tag) => !shared.has(tag)),
    ],
  };
};
