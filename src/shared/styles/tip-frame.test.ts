import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/*
 * A tip card (`tip-frame`) is the colour of what it is about mixed into
 * white: a type's, a verdict's or the app's blue, all at one strength. It
 * floats over white cards and the pale wall, so every kind draws a thin
 * line in its own colour, a step deeper than its fill, outside the card so
 * no tip changes size. The words on the frame (a name in ink, a quiet line
 * in ink-tint) hold 4.5:1 on every kind.
 */
const read = (file: string) =>
  fs.readFileSync(path.join(process.cwd(), file), "utf8");
const utilities = read("src/shared/styles/app-utilities.css");
const tokens = `${read("src/shared/styles/app-tokens.css")}\n${read(
  "src/modules/reference/features/pokemon/styles/pokemon-type-tokens.css",
)}`;

const start = utilities.indexOf("@utility tip-frame {");
const frame = utilities.slice(
  start,
  utilities.indexOf("@utility tip-panel {", start),
);
const percentOf = (name: string) =>
  Number(new RegExp(`--${name}:\\s*(\\d+)%`).exec(frame)?.[1]);
/* The rules of one kind: the plain card's, or those under a selector. */
const kindOf = (selector?: string) => {
  if (!selector) return frame.slice(0, frame.indexOf("&["));

  const at = frame.indexOf(selector);

  return at < 0 ? "" : frame.slice(at, frame.indexOf("}", at));
};
const hexOf = (name: string) => {
  const value = new RegExp(`--${name}:\\s*(#[0-9a-f]{6});`, "i").exec(
    tokens,
  )?.[1];

  if (!value) throw new Error(`No colour for --${name}`);

  return value;
};

/* sRGB and OKLab, as the browser mixes them (`color-mix(in oklab, ...)`). */
type Rgb = [number, number, number];
const toRgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16) / 255,
  parseInt(hex.slice(3, 5), 16) / 255,
  parseInt(hex.slice(5, 7), 16) / 255,
];
const toLinear = (c: number) =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const fromLinear = (c: number) =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
const toOklab = (rgb: Rgb): Rgb => {
  const [r, g, b] = rgb.map(toLinear) as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};
const fromOklab = ([lightness, a, b]: Rgb): Rgb => {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const toChannel = (linear: number) =>
    Math.min(1, Math.max(0, fromLinear(linear)));

  return [
    toChannel(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    toChannel(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    toChannel(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
};
/* `color-mix(in oklab, a share, b)`, the share of `a` from 0 to 1. */
const mix = (a: Rgb, share: number, b: Rgb) => {
  const [from, to] = [toOklab(a), toOklab(b)];

  return fromOklab(
    from.map((value, index) => value * share + to[index]! * (1 - share)) as Rgb,
  );
};
const luminance = (rgb: Rgb) => {
  const [r, g, b] = rgb.map(toLinear) as Rgb;

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (x: Rgb, y: Rgb) => {
  const [a, b] = [luminance(x), luminance(y)];

  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

/* Each kind of tip and the colour it takes. */
const kinds = [
  [undefined, "calm"],
  ["&[data-tint]", "t"],
  ['&[data-tone="danger"]', "danger"],
  ['&[data-tone="ok"]', "ok"],
  ['&[data-tone="warn"]', "warn"],
] as const;
/* Every colour a tinted tip takes (--t): each type, and the neutral grey. */
const tints = [
  "mute",
  ...[...tokens.matchAll(/--(type-[a-z]+):\s*#/g)].map(([, name]) => name!),
];

describe("tip-frame", () => {
  it("draws a 1px line round the card, outside it, under its soft shadow", () => {
    expect(frame).toMatch(/box-shadow:\s*0 0 0 1px var\(--tip-line\),/);
    expect(frame).not.toMatch(/\bborder:/);
  });

  it("mixes every kind's colour into white at one strength, its line deeper", () => {
    const plain = kindOf();

    expect(plain).toMatch(
      /--tip-fill:\s*color-mix\(\s*in oklab,\s*var\(--tip-colour\) var\(--tip-strength\),\s*var\(--surface\)\s*\)/,
    );
    expect(plain).toMatch(
      /--tip-line:\s*color-mix\(\s*in oklab,\s*var\(--tip-colour\) var\(--tip-line-strength\),\s*var\(--surface\)\s*\)/,
    );

    for (const [selector, colour] of kinds) {
      const kind = kindOf(selector);

      expect(kind, selector ?? "plain").toContain(
        `--tip-colour: var(--${colour});`,
      );

      /* No kind mixes a fill or a line of its own. */
      if (selector) expect(kind, selector).not.toMatch(/--tip-(fill|line):/);
    }

    expect(percentOf("tip-line-strength")).toBeGreaterThanOrEqual(
      percentOf("tip-strength") + 20,
    );
  });

  it("is strong enough to read as its colour, not a pale wash (#436)", () => {
    expect(percentOf("tip-strength")).toBeGreaterThanOrEqual(30);
  });

  it("keeps the words on every frame at 4.5:1 or more", () => {
    const surface = toRgb(hexOf("surface"));
    const ink = toRgb(hexOf("ink"));
    /* ink-tint is ink-2 with 45% of ink in it, as app-tokens.css mixes it. */
    expect(tokens).toMatch(
      /--ink-tint:\s*color-mix\(in oklab, var\(--ink-2\), var\(--ink\) 45%\);/,
    );
    const inkTint = mix(ink, 0.45, toRgb(hexOf("ink-2")));
    const strength = percentOf("tip-strength") / 100;

    /* All 18 types read from their tokens, so a new one is checked too. */
    expect(tints.length).toBe(19);

    /* The colours `kinds` names, a type's tint standing for every type. */
    const colours = kinds.flatMap(([, colour]) =>
      colour === "t" ? tints : [colour],
    );

    for (const name of colours) {
      const fill = mix(toRgb(hexOf(name)), strength, surface);

      expect(contrast(ink, fill), `ink on ${name}`).toBeGreaterThanOrEqual(4.5);
      expect(
        contrast(inkTint, fill),
        `ink-tint on ${name}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });
});
