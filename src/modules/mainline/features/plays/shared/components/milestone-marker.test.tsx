import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { appIcons } from "@/shared/components/labels/app-icon";

import { MilestoneMarker } from "./milestone-marker";

const render = (props: Partial<Parameters<typeof MilestoneMarker>[0]> = {}) =>
  renderToStaticMarkup(
    <MilestoneMarker
      badge={null}
      sequence={4}
      state="todo"
      typeSlug="gym"
      {...props}
    />,
  );

describe("MilestoneMarker", () => {
  it("numbers a required milestone still ahead", () => {
    expect(render()).toContain(">4<");
  });

  it("shows an optional milestone's icon instead of a number", () => {
    const markup = render({ sequence: null, typeSlug: "decision" });

    expect(markup).toContain("<svg");
    expect(markup).not.toMatch(/>\d+</);
  });

  it("shows the badge it will wear, greyed, instead of a number with ahead=art", () => {
    const markup = render({
      ahead: "art",
      badge: {
        imageUrl: "https://assets.test/badges/boulder.webp",
        type: "rock",
      },
    });

    expect(markup).toContain("boulder.webp");
    expect(markup).toContain("grayscale");
    expect(markup).not.toMatch(/>4</);
  });

  it("shows its type's icon ahead when it has no badge picture, with ahead=art", () => {
    const markup = render({ ahead: "art" });

    expect(markup).toContain("<svg");
    expect(markup).not.toMatch(/>4</);
  });

  it("stamps a medallion down when it was just recorded", () => {
    expect(render({ popIn: true, state: "done" })).toContain(
      "animate-stamp-slap",
    );
  });

  it("pops a number back when it was just un-recorded", () => {
    expect(render({ popIn: true })).toContain("animate-marker-in");
  });

  it("wears a recorded gym's badge picture, its type icon held back", () => {
    const markup = render({
      badge: {
        imageUrl: "https://assets.test/badges/boulder-badge.webp",
        type: "rock",
      },
      state: "done",
    });

    expect(markup).toContain(
      'src="https://assets.test/badges/boulder-badge.webp"',
    );
    expect(markup).not.toContain("/icons/types/rock.svg");
    expect(markup).toContain(
      "--mf:color-mix(in oklab, var(--t) 16%, var(--surface))",
    );
  });

  it("wears the type icon for a badge without a picture", () => {
    const markup = render({
      badge: { imageUrl: null, type: "water" },
      state: "done",
    });

    expect(markup).not.toContain("<img");
    expect(markup).toContain("/icons/types/water.svg");
    expect(markup).toContain("--mf:var(--t)");
  });

  const lance = {
    kind: "trainer" as const,
    opponent: {
      name: "Lance",
      pokemon: null,
      portraitUrl: "https://assets.test/trainers/lance.webp",
      role: "champion",
      typeSlug: "dragon" as const,
    },
  };

  it("wears who a recorded milestone was about, as History does", () => {
    const markup = render({
      state: "done",
      subject: lance,
      typeSlug: "champion",
    });

    expect(markup).toContain('src="https://assets.test/trainers/lance.webp"');
    expect(markup).not.toContain("grayscale");
  });

  it("shows who waits ahead, greyed, with ahead=art", () => {
    const markup = render({
      ahead: "art",
      subject: lance,
      typeSlug: "champion",
    });

    expect(markup).toContain('src="https://assets.test/trainers/lance.webp"');
    expect(markup).toContain("grayscale");
  });

  it("shows a Pokémon that waits ahead, greyed, as the trigger of its tip", () => {
    const markup = render({
      ahead: "art",
      subject: {
        kind: "pokemon",
        pokemon: {
          imageUrl: "https://assets.test/pokemon/home/sm/mewtwo.webp",
          name: "Mewtwo",
          typeSlugs: ["psychic"],
        },
      },
      typeSlug: "legendary",
    });

    expect(markup).toContain(
      'src="https://assets.test/pokemon/home/sm/mewtwo.webp"',
    );
    expect(markup).toContain("grayscale");
    /* The tip's trigger, so pointing at it opens the Pokémon tip (#428). */
    expect(markup).toContain('data-slot="tooltip-trigger"');
  });

  it("keeps a milestone ahead to its number without ahead=art", () => {
    const markup = render({ subject: lance, typeSlug: "champion" });

    expect(markup).not.toContain("<img");
    expect(markup).toContain(">4<");
  });

  it("puts a recorded milestone with no picture on the quiet blue, never the solid one", () => {
    const markup = render({ state: "done", typeSlug: "story" });

    expect(markup).toContain("--mf:var(--select-soft)");
    expect(markup).not.toContain("--mf:var(--calm)");
    expect(markup).toContain("text-select-ink");
  });

  it("never moves on load", () => {
    expect(render({ state: "done" })).not.toContain("animate-");
  });

  it("shows the next one's own picture in colour inside its ring, with ahead=art", () => {
    const markup = render({
      ahead: "art",
      badge: {
        imageUrl: "https://assets.test/badges/boulder.webp",
        type: "rock",
      },
      state: "next",
    });

    expect(markup).toContain("boulder.webp");
    expect(markup).toContain("inset-ring-calm");
    expect(markup).not.toContain("grayscale");
  });

  it("holds the objective flag in the next ring without ahead=art", () => {
    expect(render({ state: "next" })).toContain("lucide-flag");
  });

  it("shows its place's mark ahead and once recorded", () => {
    const place = { icon: appIcons.places.haunted, kind: "place" as const };

    expect(
      render({ ahead: "art", subject: place, typeSlug: "story" }),
    ).toContain("lucide-ghost");
    expect(
      render({ state: "done", subject: place, typeSlug: "story" }),
    ).toContain("lucide-ghost");
  });

  it("is a round disc on a charted map, as a badge is: white ahead, your next one edged blue", () => {
    const ahead = render({ shape: "disc" });

    expect(ahead).toContain("rounded-full");
    expect(ahead).toContain("border-map-road");
    expect(ahead).not.toContain("rounded-xs");
    expect(render({ shape: "disc", state: "next" })).toContain("border-calm");
  });

  it("fills a recorded disc with the blue of a town you've been to", () => {
    const icon = render({ shape: "disc", state: "done", typeSlug: "story" });

    expect(icon).toContain("rounded-full");
    expect(icon).not.toContain("rounded-xs");
    const badge = render({
      badge: {
        imageUrl: "https://assets.test/badges/boulder.webp",
        type: "rock",
      },
      shape: "disc",
      state: "done",
    });

    /* No picture: its icon in white, straight on the blue. */
    expect(icon).toContain("bg-progress");
    expect(icon).toContain("text-white");
    expect(icon).not.toContain("--mf:");
    /* A badge keeps its own round ground inside the disc. */
    expect(badge).toContain("bg-progress");
    expect(badge).toContain("boulder.webp");
  });
});
