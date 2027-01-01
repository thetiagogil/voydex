/*
 * A Story route is walked on the region's map. Each move goes to a
 * neighbouring place, or one place back through somewhere already visited.
 * A longer way, or a move the map has no road for, must be said in the note
 * of the place you arrive at (a flight, a ship, a walk back) or at the end of
 * the side trip you leave ("Then back to Mossdeep City"). A game whose route
 * has every place, so each can be ticked, is held to more: see
 * EVERY_PLACE_VERSION_GROUP_SLUGS.
 *
 * The links (data/place-links.json, pairs of place ids) come from each
 * place's own page: its north, south, east and west exits, what it gives
 * access to, and a building or cave counted as inside its town. Open-world
 * games are left out, since their pages name few directions.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dataPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "data",
  "place-links.json",
);

const OPEN_WORLD_VERSION_GROUP_SLUGS = new Set([
  "swsh-ioa",
  "pla",
  "sv",
  "sv-tm",
  "sv-id",
  "za",
  "za-md",
]);

const TRAVEL =
  /\b(Fly|fly|flies|flight|ship|ferry|boat|Seagallop|[Ss]ail|train|Train|taxi|Taxi|warp|Teleport|[Bb]ack|[Rr]eturn|drops you|takes you|brings you|carries you|leads you|sends you|rides?|Ride|Corviknight|Surf (?:east|west|north|south|back|across|down|up)|through|via|home|wake up|phones?)\b/;
const CARRIED =
  /\b(boat|ferry|ship|[Ss]ails?|train|Train|takes you|brings you|drops you|carries you|flies you|S\.S\.)\b|Then (?:back|fly|Fly)|back (?:down|to|through)/;

function readPlaceLinks(filePath = dataPath) {
  const links = new Map();
  for (const [a, b] of JSON.parse(readFileSync(filePath, "utf8"))) {
    if (!links.has(a)) links.set(a, new Set());
    if (!links.has(b)) links.set(b, new Set());
    links.get(a).add(b);
    links.get(b).add(a);
  }
  return links;
}

/*
 * The games whose route names every place you walk through, so each one can
 * be ticked (a game joins the list once its route is checked place by
 * place). There a move goes next door and nowhere further: no way through
 * places already visited, and only a note that says you are carried (Fly, a
 * ship) explains a jump.
 */
const EVERY_PLACE_VERSION_GROUP_SLUGS = new Set(["rb", "yellow"]);

const CARRIED_THERE =
  /\b(Fly|fly|flies|flight|ship|ferry|boat|[Ss]ails?|train|Train|Teleport|warp)\b/;

/* The shortest way from a to b through places already visited. */
function findWay(links, from, to, visited) {
  if (from === to) return [from];
  const previous = new Map([[from, null]]);
  const queue = [from];
  while (queue.length) {
    const place = queue.shift();
    for (const next of links.get(place) ?? []) {
      if (previous.has(next) || (next !== to && !visited.has(next))) continue;
      previous.set(next, place);
      if (next === to) {
        const way = [to];
        while (way[way.length - 1] !== from) {
          way.push(previous.get(way[way.length - 1]));
        }
        return way.reverse();
      }
      queue.push(next);
    }
  }
  return null;
}

/* The long or roadless moves of one route that its notes don't explain. */
export function findUnsaidMoves({ steps, milestonesById, placeNames, links }) {
  const unsaid = [];
  let current = null;
  let milestonePlace = null;
  let previousNote = "";
  const visited = new Set();
  for (const step of steps) {
    let place;
    let note;
    let kind;
    if (step.milestone_id === null) {
      place = step.location_id;
      note = step.note ?? "";
      kind = "place";
    } else {
      const milestone = milestonesById.get(step.milestone_id);
      if (!milestone?.is_required_for_completion || !milestone.location_id) {
        continue;
      }
      place = milestone.location_id;
      note = milestone.description ?? "";
      kind = "milestone";
    }
    if (current !== null && place !== current && place !== milestonePlace) {
      const starts =
        milestonePlace === null ? [current] : [milestonePlace, current];
      const ways = starts
        .map((start) => findWay(links, start, place, visited))
        .filter(Boolean);
      const way = ways.sort((a, b) => a.length - b.length)[0] ?? null;
      const seenNames = [...visited, current].map((id) =>
        (placeNames.get(id) ?? "").replace(/ \(.*/, ""),
      );
      const said =
        TRAVEL.test(note) ||
        CARRIED.test(previousNote) ||
        seenNames.some((name) => name.length > 5 && note.includes(name));
      const sameTown =
        (placeNames.get(current) ?? "").split(" ")[0] ===
        (placeNames.get(place) ?? "").split(" ")[0];
      if (!said && ((way === null && !sameTown) || (way && way.length > 3))) {
        unsaid.push({
          from: placeNames.get(milestonePlace ?? current) ?? String(current),
          sortOrder: step.sort_order,
          to: placeNames.get(place) ?? String(place),
        });
      }
    }
    if (kind === "milestone") milestonePlace = place;
    else {
      current = place;
      milestonePlace = null;
      previousNote = note;
    }
    visited.add(place);
  }
  return unsaid;
}

/*
 * The moves of one route that skip a place. Two places are next door when
 * the map links them. A place with one door (a Gym, a tower, a forest off a
 * road) is inside the place it opens onto: you walk out of it into that
 * place, so the route goes on from there, but you only get in from there.
 */
export function findSkippedPlaces({
  steps,
  milestonesById,
  placeNames,
  links,
}) {
  const nextDoor = (from, to) => {
    if (from === to || links.get(from)?.has(to)) return true;
    const doors = [...(links.get(from) ?? [])];
    return doors.length === 1 && Boolean(links.get(doors[0])?.has(to));
  };
  const skipped = [];
  let current = null;
  let milestonePlace = null;
  for (const step of steps) {
    let place;
    let note = "";
    if (step.milestone_id === null || step.milestone_id === undefined) {
      place = step.location_id;
      note = step.note ?? "";
    } else {
      const milestone = milestonesById.get(step.milestone_id);
      if (!milestone?.is_required_for_completion || !milestone.location_id) {
        continue;
      }
      place = milestone.location_id;
    }
    const starts = [milestonePlace, current].filter((start) => start !== null);
    if (
      starts.length &&
      !starts.some((start) => nextDoor(start, place)) &&
      !CARRIED_THERE.test(note)
    ) {
      skipped.push({
        from: placeNames.get(starts[0]) ?? String(starts[0]),
        sortOrder: step.sort_order,
        to: placeNames.get(place) ?? String(place),
      });
    }
    if (step.milestone_id === null || step.milestone_id === undefined) {
      current = place;
      milestonePlace = null;
    } else {
      milestonePlace = place;
    }
  }
  return skipped;
}

/* A region's links between the places one version group has. */
function linksWithin(links, places) {
  const within = new Map();
  for (const place of places) {
    within.set(
      place,
      new Set([...(links.get(place) ?? [])].filter((next) => places.has(next))),
    );
  }
  return within;
}

export function assertStoryRouteMoves(
  context,
  tableRows,
  links = readPlaceLinks(),
) {
  const slugById = new Map(
    (tableRows.get("reference.version_groups") ?? []).map(({ row }) => [
      row.id,
      row.slug,
    ]),
  );
  const placeNames = new Map(
    (tableRows.get("reference.locations") ?? []).map(({ row }) => [
      row.id,
      row.name,
    ]),
  );
  const milestonesById = new Map(
    (tableRows.get("tracking.mainline_milestones") ?? []).map(({ row }) => [
      row.id,
      row,
    ]),
  );
  const stepsByVersionGroup = new Map();
  for (const { row } of tableRows.get("tracking.mainline_roadmap_steps") ??
    []) {
    if (!stepsByVersionGroup.has(row.version_group_id)) {
      stepsByVersionGroup.set(row.version_group_id, []);
    }
    stepsByVersionGroup.get(row.version_group_id).push(row);
  }
  const placesByVersionGroup = new Map();
  for (const { row } of tableRows.get("reference.location_version_groups") ??
    []) {
    if (!placesByVersionGroup.has(row.version_group_id)) {
      placesByVersionGroup.set(row.version_group_id, new Set());
    }
    placesByVersionGroup.get(row.version_group_id).add(row.location_id);
  }
  for (const [versionGroupId, steps] of stepsByVersionGroup) {
    const slug = slugById.get(versionGroupId) ?? String(versionGroupId);
    if (OPEN_WORLD_VERSION_GROUP_SLUGS.has(slug)) continue;
    steps.sort((a, b) => a.sort_order - b.sort_order);
    if (EVERY_PLACE_VERSION_GROUP_SLUGS.has(slug)) {
      for (const move of findSkippedPlaces({
        links: linksWithin(
          links,
          placesByVersionGroup.get(versionGroupId) ?? new Set(),
        ),
        milestonesById,
        placeNames,
        steps,
      })) {
        context.errors.push(
          `tracking.mainline_roadmap_steps: ${slug} step ${move.sortOrder} goes from ${move.from} to ${move.to}, which aren't next to each other. Add the places walked through between them, or say in the note how you are carried there.`,
        );
      }
    }
    for (const move of findUnsaidMoves({
      links,
      milestonesById,
      placeNames,
      steps,
    })) {
      context.errors.push(
        `tracking.mainline_roadmap_steps: ${slug} step ${move.sortOrder} goes from ${move.from} to ${move.to}, a long way or no road on the map. Say how you get there in the note.`,
      );
    }
  }
}
