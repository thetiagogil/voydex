import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import type { PGlite } from "@electric-sql/pglite";

import {
  addTestGameData,
  createTestDevice,
} from "@/platform/local-db/local-db-test-support";
import { createLocalQueryClient } from "@/platform/local-db/local-query-client";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

const readMomentContext = vi.hoisted(() => vi.fn());

vi.mock(
  "@/modules/mainline/features/plays/shared/client/play-moment-context-reader",
  () => ({ readMainlinePlayMomentContext: readMomentContext }),
);

import {
  readMainlineMomentsSince,
  readMainlinePlayPokemonMoments,
  readMainlinePlayTimelinePreview,
} from "./play-timeline-reader";

const visibleRows = [
  {
    event_id: "event-2",
    event_type_slug: "note",
    pokemon_refs: [],
    team_snapshots: [],
  },
  {
    event_id: "event-1",
    event_type_slug: "milestone_completed",
    pokemon_refs: [],
    team_snapshots: [],
  },
];

/* Records each filter of the one timeline read, then returns its rows. */
const createTimelineClient = () => {
  const query = {
    contains: vi.fn(() => query),
    eq: vi.fn(() => query),
    in: vi.fn(() => query),
    limit: vi.fn(() => Promise.resolve({ data: visibleRows, error: null })),
    not: vi.fn(() => query),
    order: vi.fn(() => query),
    /* The form slugs a moment's Pokémon art needs. */
    range: vi.fn(() =>
      Promise.resolve({ data: [{ id: 25, slug: "pikachu" }], error: null }),
    ),
    select: vi.fn(() => query),
  };
  const client = {
    schema: vi.fn(() => ({ from: vi.fn(() => query) })),
  } as unknown as ServerSupabaseClient;

  return { client, query };
};

describe("readMainlinePlayTimelinePreview", () => {
  it("reads every kind of moment, status changes included", async () => {
    const { client, query } = createTimelineClient();

    const events = await readMainlinePlayTimelinePreview(client, "play-1", 6);

    expect(query.not).not.toHaveBeenCalled();
    expect(query.limit).toHaveBeenCalledWith(6);
    expect(events.map((event) => event.event_id)).toEqual([
      "event-2",
      "event-1",
    ]);
  });

  it("reads the latest moments by when they happened, not by when they were logged", async () => {
    const { client, query } = createTimelineClient();

    await readMainlinePlayTimelinePreview(client, "play-1");

    expect(query.order.mock.calls).toEqual([
      ["happened_at", { ascending: false, nullsFirst: false }],
      ["timeline_order", { ascending: false }],
    ]);
  });

  it("keeps why the read failed, so the server log names the cause", async () => {
    const { client, query } = createTimelineClient();
    const cause = { code: "57014", message: "canceling statement" };

    query.limit.mockResolvedValueOnce({ data: null, error: cause } as never);

    await expect(
      readMainlinePlayTimelinePreview(client, "play-1"),
    ).rejects.toMatchObject({
      cause,
      message: "Unable to load Mainline play timeline preview.",
    });
  });
});

describe("readMainlinePlayPokemonMoments", () => {
  const pikachuRef = { form_id: 25, play_pokemon_id: "pokemon-3" };
  const context = {
    badgeByMilestoneId: [],
    trophyMilestoneIds: [],
    typeSlugsByFormId: [[25, ["electric"]]] as [number, "electric"[]][],
  };
  const row = (eventId: string, refs: unknown[] = []) => ({
    event_id: eventId,
    pokemon_refs: refs,
  });

  beforeEach(() => {
    readMomentContext.mockReset().mockResolvedValue(context);
  });

  it("gives each Pokémon its own newest moments, however many each has", async () => {
    const { client, query } = createTimelineClient();

    query.limit
      .mockResolvedValueOnce({
        data: [row("a-2"), row("a-1")],
        error: null,
      } as never)
      .mockResolvedValueOnce({ data: [], error: null } as never)
      .mockResolvedValueOnce({
        data: [row("c-1", [pikachuRef])],
        error: null,
      } as never);

    const moments = await readMainlinePlayPokemonMoments(client, {
      generationId: 7,
      limit: 3,
      playId: "play-1",
      playPokemonIds: ["pokemon-1", "pokemon-2", "pokemon-3"],
    });

    expect(query.eq).toHaveBeenCalledWith("play_id", "play-1");
    expect(query.contains.mock.calls).toEqual([
      ["pokemon_refs", '[{"play_pokemon_id":"pokemon-1"}]'],
      ["pokemon_refs", '[{"play_pokemon_id":"pokemon-2"}]'],
      ["pokemon_refs", '[{"play_pokemon_id":"pokemon-3"}]'],
    ]);
    /* Never the team snapshots, which only History draws. */
    expect(query.select).toHaveBeenCalledWith(
      expect.not.stringContaining("team_snapshots"),
    );
    expect(query.order.mock.calls.slice(0, 2)).toEqual([
      ["happened_at", { ascending: false, nullsFirst: false }],
      ["timeline_order", { ascending: false }],
    ]);
    expect(query.limit).toHaveBeenCalledWith(3);
    expect(
      Object.fromEntries(
        Object.entries(moments.byPokemonId).map(([id, events]) => [
          id,
          events.map((event) => event.event_id),
        ]),
      ),
    ).toEqual({
      "pokemon-1": ["a-2", "a-1"],
      "pokemon-2": [],
      "pokemon-3": ["c-1"],
    });
    /* The art's form slug survives the split. */
    expect(moments.byPokemonId["pokemon-3"][0].pokemon_refs).toEqual([
      expect.objectContaining({ form_id: 25, slug: "pikachu" }),
    ]);
    expect(moments.context).toBe(context);
    expect(readMomentContext).toHaveBeenCalledWith(client, {
      events: expect.any(Array),
      generationId: 7,
      playId: "play-1",
    });
  });

  it("reads no context when nothing names them", async () => {
    const { client, query } = createTimelineClient();

    query.limit.mockResolvedValueOnce({ data: [], error: null } as never);

    await expect(
      readMainlinePlayPokemonMoments(client, {
        generationId: 7,
        playId: "play-1",
        playPokemonIds: ["pokemon-1"],
      }),
    ).resolves.toEqual({
      byPokemonId: { "pokemon-1": [] },
      context: {
        badgeByMilestoneId: [],
        milestoneById: [],
        trophyMilestoneIds: [],
        typeSlugsByFormId: [],
      },
    });
    expect(readMomentContext).not.toHaveBeenCalled();
  });

  it("fails loudly when a read fails", async () => {
    const { client, query } = createTimelineClient();

    query.limit.mockResolvedValueOnce({
      data: null,
      error: { message: "nope" },
    } as never);

    await expect(
      readMainlinePlayPokemonMoments(client, {
        generationId: 7,
        playId: "play-1",
        playPokemonIds: ["pokemon-1"],
      }),
    ).rejects.toThrow("Unable to load the Pokémon's latest moments.");
  });
});

const red = "10000000-0000-4000-8000-000000000001";
const blue = "10000000-0000-4000-8000-000000000002";
const other = "10000000-0000-4000-8000-000000000003";

/*
 * The read the activity history makes, against the real device schema and
 * its timeline view: which moments count from when.
 */
describe("readMainlineMomentsSince", () => {
  let db: PGlite;
  let client: ServerSupabaseClient;

  beforeAll(async () => {
    db = await createTestDevice();
    await addTestGameData(db);
    client = createLocalQueryClient(db) as unknown as ServerSupabaseClient;
    await db.exec(`
      SET session_replication_role = replica;
      INSERT INTO gameplay.mainline_play_event_types (id, slug, name, sort_order)
        VALUES (9, 'status_change', 'Status Change', 9);
      SET session_replication_role = origin;
      INSERT INTO gameplay.mainline_plays (id, user_id, game_id, version_group_id, name)
        VALUES ('${red}', auth.uid(), 1, 1, 'Red run'),
               ('${blue}', auth.uid(), 1, 1, 'Blue run'),
               ('${other}', auth.uid(), 1, 1, 'Not asked for');
      INSERT INTO gameplay.mainline_play_events
        (play_id, event_type_id, event_origin_id, title, timeline_order, happened_at, created_at)
      VALUES
        ('${red}', 1, 1, 'Recent', 1, NULL, '2026-11-18T10:00:00Z'),
        ('${red}', 1, 1, 'Dated recently, recorded later', 2, '2026-11-17T09:00:00Z', '2026-11-19T09:00:00Z'),
        ('${red}', 1, 1, 'Dated long ago, recorded recently', 3, '2025-01-01T09:00:00Z', '2026-11-19T10:00:00Z'),
        ('${red}', 1, 1, 'Long ago', 4, NULL, '2025-01-01T09:00:00Z'),
        ('${red}', 1, 1, 'Recorded long ago, dated recently', 6, '2026-11-16T09:00:00Z', '2025-01-01T09:00:00Z'),
        ('${red}', 9, 1, 'Paused', 5, NULL, '2026-11-18T11:00:00Z'),
        ('${blue}', 1, 1, 'Blue moment', 1, '2026-11-18T12:00:00Z', '2026-11-18T12:00:00Z'),
        ('${other}', 1, 1, 'Other Play', 1, NULL, '2026-11-18T12:00:00Z');
    `);
  });

  afterAll(() => db.close());

  const since = new Date("2026-11-01T00:00:00Z");

  it("reads the asked Plays' moments since a time, status changes left out", async () => {
    const events = await readMainlineMomentsSince(client, [red, blue], since);

    expect(events.map((event) => event.title).sort()).toEqual([
      "Blue moment",
      "Dated long ago, recorded recently",
      "Dated recently, recorded later",
      "Recent",
      "Recorded long ago, dated recently",
    ]);
    /* The calendar drops one dated before its weeks by its own date. */
    expect(
      events.find(
        (event) => event.title === "Dated long ago, recorded recently",
      )?.happened_at,
    ).toMatch(/^2025-01-01/);
  });

  it("brings what a moment card needs, without the team snapshots", async () => {
    const [event] = await readMainlineMomentsSince(client, [blue], since);

    expect(event).toMatchObject({
      event_type_slug: "note",
      play_id: blue,
      pokemon_refs: [],
      team_snapshots: [],
      title: "Blue moment",
    });
  });

  it("reads nothing without Plays", async () => {
    await expect(readMainlineMomentsSince(client, [], since)).resolves.toEqual(
      [],
    );
  });
});
