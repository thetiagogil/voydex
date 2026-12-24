import { createHash } from "node:crypto";
import {
  addCompositeDuplicateErrors,
  assertScopedContiguousSortOrder,
  collectVersionGroupClosureIds,
  compareRowsByColumns,
  mapRowsByColumn,
  relative,
  sourceFingerprintString,
  sourceVerifiedRowsetFingerprint,
} from "../core.mjs";
import {
  expectedAdditionalZCrystalItemSlugs,
  expectedBerryAvailabilityRowCount,
  expectedBerryAvailabilitySlugsByVersionGroup,
  expectedBerryItemSlugs,
  expectedEvolutionItemSlugs,
  expectedFormChangeItemSlugs,
  expectedFossilAvailabilityRowCount,
  expectedFossilAvailabilitySlugsByVersionGroup,
  expectedFossilItemSlugs,
  expectedGeneralHeldAvailableItemSlugs,
  expectedMegaStoneItemSlugs,
  expectedNonZCrystalFormChangeItemSlugs,
  expectedPokeBallAvailabilityRowCount,
  expectedPokeBallAvailabilitySlugsByVersionGroup,
  expectedPokeBallItemSlugs,
  expectedZCrystalAvailabilityRowCount,
  expectedZCrystalAvailabilitySlugsByVersionGroup,
  expectedZCrystalItemSlugs,
} from "../expectations.mjs";

export function itemAvailabilityRowLabel(row) {
  return `${row.item_id}/${row.version_group_id}/${row.game_id ?? "vg"}/${row.availability_method_id ?? "method-null"}`;
}

export function moveAvailabilityRowLabel(row) {
  return `${row.move_id}/${row.version_group_id}/${row.game_id ?? "vg"}`;
}

export function pokemonAvailabilityRowLabel(row) {
  return `${row.species_id}/${row.form_id}/${row.version_group_id}/${row.game_id ?? "vg"}/${row.availability_method_id}`;
}

export function pokemonLearnsetRowLabel(row) {
  return `${row.species_id}/${row.form_id}/${row.move_id}/${row.version_group_id}/${row.game_id ?? "vg"}/${row.learn_method_id}/${row.level_learned_at ?? "no-level"}/${row.source_item_id ?? "no-item"}/${row.move_machine_id ?? "no-machine"}`;
}

export function moveMachineRowLabel(row) {
  return `${row.machine_label}/${row.version_group_id}/${row.game_id ?? "vg"}`;
}

export function scopeOperation(row) {
  return row.scope_operation ?? "add";
}

export function expectedMoveMachineId(row) {
  const machineNumberMatch = String(row.machine_label).match(
    /^(?:TM|HM|TR)([0-9]{2,3})$/,
  );
  if (!machineNumberMatch) return null;
  return (
    row.version_group_id * 1000000 +
    (row.game_id ?? 0) * 10000 +
    row.learn_method_id * 1000 +
    Number(machineNumberMatch[1])
  );
}

export function assertItemAvailabilityRows(context, tableRows) {
  const rows = tableRows.get("reference.item_availability") ?? [];
  const itemRows = tableRows.get("reference.items") ?? [];
  const versionGroups = tableRows.get("reference.version_groups") ?? [];
  const games = tableRows.get("reference.games") ?? [];
  const methods = tableRows.get("reference.availability_methods") ?? [];
  const contentScopes = tableRows.get("reference.game_content_scopes") ?? [];
  const sourceVerifiedFingerprintsByVersionGroup = new Map([
    [
      1,
      {
        count: 13,
        sha256:
          "7b1e45a9e03e0da55d9d5b71cd5259473cfe51dc69443b4810550a9db49ede6a",
      },
    ],
    [
      2,
      {
        count: 13,
        sha256:
          "abb3b4474f183cf98e56228ca64dfbd1257fc4ab2c3bb53bbc791c07b356d4e9",
      },
    ],
    [
      3,
      {
        count: 60,
        sha256:
          "0def475d282c21664116495bfd6d2405e63e1edf0d96561f0a727ad57448a083",
      },
    ],
    [
      4,
      {
        count: 60,
        sha256:
          "36143b3ebabffe95c253a0bb6c8c107a38017a1b122fe7e4c5820aadb36b0468",
      },
    ],
    [
      5,
      {
        count: 97,
        sha256:
          "4fcee9fe1e9520eb48779d79862b1a1558096260840621c3ec6e42adb728dad6",
      },
    ],
    [
      6,
      {
        count: 76,
        sha256:
          "9fcd91e8331e242bc1b8616b82d7cdb97cdf4fdfd2ae21c5c4b1d6dec0e75469",
      },
    ],
    [
      7,
      {
        count: 100,
        sha256:
          "6e9e433c0fcdae7314727ac13ed353fdd3a3ac7dbe1b9226b7297d77f1daafe5",
      },
    ],
    [
      8,
      {
        count: 201,
        sha256:
          "f7d23cc17b5ea8bb5e5e7d73692d19f3e46f805232a06a9957bfbaf8c6dc847b",
      },
    ],
    [
      9,
      {
        count: 202,
        sha256:
          "4f1397b95213666c921222627a99c978da5686aea9fcb535aae365793d7f7835",
      },
    ],
    [
      10,
      {
        count: 207,
        sha256:
          "e998142d71a7458cad66d3adc605b0993ece80c3dda6d9144f262a419b7d60b3",
      },
    ],
    [
      11,
      {
        count: 212,
        sha256:
          "1ac513e8d8105de381c23351d826c91cf85824daad522c0ad8caa2b66edd49d4",
      },
    ],
    [
      12,
      {
        count: 241,
        sha256:
          "3336adb8f0d88623f28fa8ce6d2458f38acbc7810b8781f0136699adaf5cc8c2",
      },
    ],
    [
      13,
      {
        count: 256,
        sha256:
          "352e932b0f795fb0bdba8c270dae937bf1166cf893e64fd40af360c2660cc51d",
      },
    ],
    [
      14,
      {
        count: 292,
        sha256:
          "4756a3b9f0f6f6d360442a02c5ccb3c4a8f9652e43b23a41d27092b6aa926f05",
      },
    ],
    [
      15,
      {
        count: 296,
        sha256:
          "91da7200f1218ce18ab5f3675f3ace9e6c96a377f1bd28ebca6ad927a33babbd",
      },
    ],
    [
      16,
      {
        count: 340,
        sha256:
          "8fa63468a91bdc4008a876eaafda2f38c3b252f60678774284c22dcb65672512",
      },
    ],
    [
      17,
      {
        count: 33,
        sha256:
          "3fd300c2a989700814696dc0a4575c923abe82dda4a24f2e4bc7f594796cb0a1",
      },
    ],
    [
      18,
      {
        count: 240,
        sha256:
          "d0b7298359aae383dee222e83d66b2a8288aa36f699aef61c91c9c3f8bc94024",
      },
    ],
    [
      19,
      {
        count: 133,
        sha256:
          "720daae32dbb5da3981020d99a6c51be5c0af4ca1b6369039aa901812bdc96ab",
      },
    ],
    [
      20,
      {
        count: 117,
        sha256:
          "cd6c5ac4940188aa6e0d41afcee4fab175be0385e4e987019c10a1b0d528376b",
      },
    ],
    [
      21,
      {
        count: 226,
        sha256:
          "9e4bfbb3a10ac87848f2e9517150801014fd27d215a6bbaebf9460645725bed1",
      },
    ],
    [
      22,
      {
        count: 70,
        sha256:
          "cb880b4076b3b374051fa0713526630d8078482cdc55333bc8432cc213380a6a",
      },
    ],
    [
      23,
      {
        count: 230,
        sha256:
          "fcedba53058537376250da5d9b1bac4e508687784c292601e114f5aafdea84a0",
      },
    ],
    [
      24,
      {
        count: 66,
        sha256:
          "a8e377d4880f8b93ce6840679b3a1041783457bf868eb162d4235974266e7c0b",
      },
    ],
    [
      25,
      {
        count: 105,
        sha256:
          "516a0908b2fa74828408a9a4c4878b8d37df133c6529a02a7745f237927bd5ba",
      },
    ],
    [
      26,
      {
        count: 204,
        sha256:
          "8e6afbcdd0b0f70221468033aa34382ea6fa0e196af06e5f5899456209af632e",
      },
    ],
    [
      27,
      {
        count: 57,
        sha256:
          "3521cb705dcd5f518bfbf399e769eeb4dc8308bda942fde6d76160dcd82e6a07",
      },
    ],
  ]);
  const itemAvailabilitySourceFingerprint = (availabilityRows) =>
    createHash("sha256")
      .update(
        availabilityRows
          .toSorted(
            (a, b) =>
              a.item_id - b.item_id ||
              a.version_group_id - b.version_group_id ||
              (a.game_id ?? 0) - (b.game_id ?? 0) ||
              (a.availability_method_id ?? 0) -
                (b.availability_method_id ?? 0) ||
              scopeOperation(a).localeCompare(scopeOperation(b)) ||
              sourceFingerprintString(a.notes).localeCompare(
                sourceFingerprintString(b.notes),
              ),
          )
          .map((row) =>
            [
              row.item_id,
              row.version_group_id,
              row.game_id ?? "vg",
              row.availability_method_id ?? 0,
              scopeOperation(row),
              sourceFingerprintString(row.notes),
            ].join("/"),
          )
          .join("|"),
      )
      .digest("hex");
  const sourceVerifiedItemCategoryFingerprints = new Map([
    [
      "non-Z form-change item availability",
      {
        slugs: new Set(expectedNonZCrystalFormChangeItemSlugs),
        count: 302,
        sha256:
          "508b47e4959727a83d2fe56914e04ce890027ecbe924c110d8d7a3a83f5f2ae1",
      },
    ],
    [
      "evolution item availability",
      {
        slugs: new Set(expectedEvolutionItemSlugs),
        count: 466,
        sha256:
          "19b31ee6d7f519f3a8d91962b62188a2c99d7f2f598540506dca2023346b72bd",
      },
    ],
    [
      "Z-Crystal availability",
      {
        slugs: new Set(expectedZCrystalItemSlugs),
        count: 60,
        sha256:
          "2c7cea2167203670673e4d435a8c8956c5b5eeb006cadd117287d2e0c0ae9071",
      },
    ],
    [
      "Mega Stone availability",
      {
        slugs: new Set(expectedMegaStoneItemSlugs),
        count: 244,
        sha256:
          "2118b5cfc0f4131c4c3030f650f702952edf3d1756703b24d2a99553093feedb",
      },
    ],
    [
      "general held item availability",
      {
        slugs: new Set(expectedGeneralHeldAvailableItemSlugs),
        count: 1525,
        sha256:
          "0986e42f0a031e8dab113bba7b63018b0baaac2663a87beb0582407fa02f61ba",
      },
    ],
  ]);
  const itemIds = new Set(itemRows.map(({ row }) => row.id));
  const versionGroupIds = new Set(versionGroups.map(({ row }) => row.id));
  const versionGroupsById = mapRowsByColumn(versionGroups, "id");
  const gamesById = mapRowsByColumn(games, "id");
  const methodIds = new Set(methods.map(({ row }) => row.id));
  const contentScopeKeys = new Set(
    contentScopes.map(({ row }) => `${row.game_id}/${row.version_group_id}`),
  );
  const availabilityItemIds = new Set(rows.map(({ row }) => row.item_id));
  const itemsBySlug = mapRowsByColumn(itemRows, "slug");
  const itemsById = mapRowsByColumn(itemRows, "id");
  const versionGroupsBySlug = mapRowsByColumn(versionGroups, "slug");
  const gamesBySlug = mapRowsByColumn(games, "slug");
  const methodsBySlug = mapRowsByColumn(methods, "slug");
  const normalizedAvailabilityRows = rows.map(({ row, filePath }) => ({
    ...row,
    availability_method_id: row.availability_method_id ?? null,
    game_id: row.game_id ?? null,
    notes: row.notes === "NULL" ? null : (row.notes ?? null),
    filePath,
  }));
  function hasItemAvailability({
    itemSlug,
    versionGroupSlug,
    gameSlug = null,
    methodSlug = null,
  }) {
    const item = itemsBySlug.get(itemSlug);
    const versionGroup = versionGroupsBySlug.get(versionGroupSlug);
    const game = gameSlug ? gamesBySlug.get(gameSlug) : null;
    const method = methodSlug ? methodsBySlug.get(methodSlug) : null;
    if (
      !item ||
      !versionGroup ||
      (gameSlug && !game) ||
      (methodSlug && !method)
    ) {
      return false;
    }
    return normalizedAvailabilityRows.some(
      (row) =>
        row.item_id === item.id &&
        row.version_group_id === versionGroup.id &&
        row.game_id === (game?.id ?? null) &&
        row.availability_method_id === (method?.id ?? null),
    );
  }
  function expectItemAvailability(expected) {
    if (!hasItemAvailability(expected)) {
      const scope = expected.gameSlug
        ? `${expected.versionGroupSlug}/${expected.gameSlug}`
        : expected.versionGroupSlug;
      const method = expected.methodSlug ?? "normal";
      context.errors.push(
        `reference.item_availability: expected ${expected.itemSlug} availability in ${scope} with method ${method}.`,
      );
    }
  }
  function expectNoItemAvailability(expected) {
    if (hasItemAvailability(expected)) {
      const scope = expected.gameSlug
        ? `${expected.versionGroupSlug}/${expected.gameSlug}`
        : expected.versionGroupSlug;
      const method = expected.methodSlug ?? "normal";
      context.errors.push(
        `reference.item_availability: unexpected ${expected.itemSlug} availability in ${scope} with method ${method}.`,
      );
    }
  }
  function hasAnyItemAvailability({ itemSlug, versionGroupSlug }) {
    const item = itemsBySlug.get(itemSlug);
    const versionGroup = versionGroupsBySlug.get(versionGroupSlug);
    if (!item || !versionGroup) return false;
    return normalizedAvailabilityRows.some(
      (row) =>
        row.item_id === item.id && row.version_group_id === versionGroup.id,
    );
  }
  function expectNoAnyItemAvailability(expected) {
    if (hasAnyItemAvailability(expected)) {
      context.errors.push(
        "reference.item_availability: unexpected " +
          expected.itemSlug +
          " availability rows in " +
          expected.versionGroupSlug +
          ".",
      );
    }
  }
  for (const slug of [
    ...expectedFormChangeItemSlugs,
    ...expectedEvolutionItemSlugs,
    "griseous-core",
    ...expectedPokeBallItemSlugs,
    ...expectedFossilItemSlugs,
    ...expectedBerryItemSlugs,
    ...expectedAdditionalZCrystalItemSlugs,
    ...expectedMegaStoneItemSlugs,
    ...expectedGeneralHeldAvailableItemSlugs,
  ]) {
    const item = mapRowsByColumn(itemRows, "slug").get(slug);
    if (item && !availabilityItemIds.has(item.id)) {
      context.errors.push(
        `reference.item_availability: expected item ${slug} to have at least one availability row.`,
      );
    }
  }
  if (rows.length !== 4147) {
    context.errors.push(
      `reference.item_availability: expected 4147 curated item availability rows, got ${rows.length}.`,
    );
  }
  addCompositeDuplicateErrors(
    context,
    "reference.item_availability",
    rows.filter(({ row }) => row.game_id === null),
    "item_id/version_group_id/availability_method_id where game_id IS NULL",
    (row) =>
      `${row.item_id}/${row.version_group_id}/${row.availability_method_id}`,
  );
  addCompositeDuplicateErrors(
    context,
    "reference.item_availability",
    rows.filter(({ row }) => row.game_id !== null),
    "item_id/version_group_id/game_id/availability_method_id where game_id IS NOT NULL",
    (row) =>
      `${row.item_id}/${row.version_group_id}/${row.game_id}/${row.availability_method_id}`,
  );
  for (const expected of [
    { itemSlug: "deep-sea-tooth", versionGroupSlug: "rs" },
    { itemSlug: "deep-sea-scale", versionGroupSlug: "rs" },
    { itemSlug: "deep-sea-tooth", versionGroupSlug: "emerald" },
    { itemSlug: "deep-sea-scale", versionGroupSlug: "emerald" },
    {
      itemSlug: "deep-sea-tooth",
      versionGroupSlug: "frlg",
      methodSlug: "external_trade",
    },
    {
      itemSlug: "deep-sea-scale",
      versionGroupSlug: "frlg",
      methodSlug: "external_trade",
    },
    {
      itemSlug: "electirizer",
      versionGroupSlug: "bdsp",
      gameSlug: "brilliant-diamond",
    },
    {
      itemSlug: "magmarizer",
      versionGroupSlug: "bdsp",
      gameSlug: "shining-pearl",
    },
    { itemSlug: "electirizer", versionGroupSlug: "sv-id" },
    { itemSlug: "magmarizer", versionGroupSlug: "sv-id" },
    { itemSlug: "scroll-of-darkness", versionGroupSlug: "sv" },
    { itemSlug: "scroll-of-waters", versionGroupSlug: "sv" },
    { itemSlug: "black-augurite", versionGroupSlug: "pla" },
    { itemSlug: "black-augurite", versionGroupSlug: "za-md" },
    { itemSlug: "metal-alloy", versionGroupSlug: "sv-id" },
    { itemSlug: "galarica-cuff", versionGroupSlug: "swsh-ioa" },
    { itemSlug: "galarica-wreath", versionGroupSlug: "swsh-ct" },
    {
      itemSlug: "polkadot-bow",
      versionGroupSlug: "gs",
      methodSlug: "transfer_only",
    },
    {
      itemSlug: "polkadot-bow",
      versionGroupSlug: "crystal",
      methodSlug: "transfer_only",
    },
    { itemSlug: "red-orb", versionGroupSlug: "oras" },
    { itemSlug: "blue-orb", versionGroupSlug: "oras" },
    { itemSlug: "red-orb", versionGroupSlug: "sm" },
    { itemSlug: "blue-orb", versionGroupSlug: "sm" },
    { itemSlug: "red-orb", versionGroupSlug: "usum" },
    { itemSlug: "blue-orb", versionGroupSlug: "usum" },
    { itemSlug: "red-orb", versionGroupSlug: "za-md" },
    { itemSlug: "blue-orb", versionGroupSlug: "za-md" },
  ]) {
    expectItemAvailability(expected);
  }
  for (const expected of [
    { itemSlug: "deep-sea-tooth", versionGroupSlug: "frlg" },
    { itemSlug: "deep-sea-scale", versionGroupSlug: "frlg" },
    {
      itemSlug: "electirizer",
      versionGroupSlug: "bdsp",
      gameSlug: "shining-pearl",
    },
    {
      itemSlug: "magmarizer",
      versionGroupSlug: "bdsp",
      gameSlug: "brilliant-diamond",
    },
    { itemSlug: "scroll-of-darkness", versionGroupSlug: "swsh-ioa" },
    { itemSlug: "scroll-of-waters", versionGroupSlug: "swsh-ioa" },
    { itemSlug: "black-augurite", versionGroupSlug: "sv" },
    { itemSlug: "metal-alloy", versionGroupSlug: "sv" },
    { itemSlug: "metal-alloy", versionGroupSlug: "sv-tm" },
    { itemSlug: "polkadot-bow", versionGroupSlug: "gs" },
    { itemSlug: "polkadot-bow", versionGroupSlug: "crystal" },
  ]) {
    expectNoItemAvailability(expected);
  }
  for (const expected of [
    { itemSlug: "exp-share", versionGroupSlug: "xy" },
    { itemSlug: "exp-share", versionGroupSlug: "oras" },
    { itemSlug: "exp-share", versionGroupSlug: "sm" },
    { itemSlug: "exp-share", versionGroupSlug: "usum" },
    { itemSlug: "exp-share", versionGroupSlug: "lgpe" },
    { itemSlug: "exp-share", versionGroupSlug: "swsh" },
    { itemSlug: "exp-share", versionGroupSlug: "swsh-ioa" },
    { itemSlug: "exp-share", versionGroupSlug: "swsh-ct" },
    { itemSlug: "exp-share", versionGroupSlug: "bdsp" },
    { itemSlug: "exp-share", versionGroupSlug: "pla" },
    { itemSlug: "exp-share", versionGroupSlug: "sv" },
    { itemSlug: "exp-share", versionGroupSlug: "sv-tm" },
    { itemSlug: "exp-share", versionGroupSlug: "sv-id" },
    { itemSlug: "exp-share", versionGroupSlug: "za" },
    { itemSlug: "exp-share", versionGroupSlug: "za-md" },
    { itemSlug: "red-orb", versionGroupSlug: "rs" },
    { itemSlug: "blue-orb", versionGroupSlug: "rs" },
    { itemSlug: "red-orb", versionGroupSlug: "emerald" },
    { itemSlug: "blue-orb", versionGroupSlug: "emerald" },
    { itemSlug: "red-orb", versionGroupSlug: "za" },
    { itemSlug: "blue-orb", versionGroupSlug: "za" },
  ]) {
    expectNoAnyItemAvailability(expected);
  }
  const fairyGem = itemsBySlug.get("fairy-gem");
  if (
    fairyGem &&
    normalizedAvailabilityRows.some((row) => row.item_id === fairyGem.id)
  ) {
    context.errors.push(
      "reference.item_availability: Fairy Gem must remain catalog-only because no normal source availability is modeled.",
    );
  }
  const pokeBallSlugsById = new Map(
    expectedPokeBallItemSlugs
      .map((slug) => itemsBySlug.get(slug))
      .filter(Boolean)
      .map((item) => [item.id, item.slug]),
  );
  const expectedPokeBallSlugSet = new Set(expectedPokeBallItemSlugs);
  const actualPokeBallAvailabilitySlugsByVersionGroup = new Map();
  let actualPokeBallAvailabilityRowCount = 0;
  for (const row of normalizedAvailabilityRows) {
    const itemSlug = pokeBallSlugsById.get(row.item_id);
    if (!itemSlug) continue;
    actualPokeBallAvailabilityRowCount += 1;
    if (!expectedPokeBallSlugSet.has(itemSlug)) {
      context.errors.push(
        `reference.item_availability: unexpected Poke Ball availability item ${itemSlug}.`,
      );
    }
    if (
      row.game_id !== null ||
      row.availability_method_id !== null ||
      scopeOperation(row) !== "add"
    ) {
      context.errors.push(
        `${relative(row.filePath)}: Poke Ball availability row ${itemAvailabilityRowLabel(row)} must remain a simple version-group add row without game/method overrides until detailed ball acquisition is modeled.`,
      );
    }
    const versionGroup = versionGroupsById.get(row.version_group_id);
    const versionGroupSlug =
      versionGroup?.slug ?? `unknown-${row.version_group_id}`;
    if (!actualPokeBallAvailabilitySlugsByVersionGroup.has(versionGroupSlug)) {
      actualPokeBallAvailabilitySlugsByVersionGroup.set(versionGroupSlug, []);
    }
    actualPokeBallAvailabilitySlugsByVersionGroup
      .get(versionGroupSlug)
      .push(itemSlug);
  }
  if (
    actualPokeBallAvailabilityRowCount !== expectedPokeBallAvailabilityRowCount
  ) {
    context.errors.push(
      `reference.item_availability: expected ${expectedPokeBallAvailabilityRowCount} source-checked Poke Ball availability rows, got ${actualPokeBallAvailabilityRowCount}.`,
    );
  }
  for (const [
    versionGroupSlug,
    actualSlugs,
  ] of actualPokeBallAvailabilitySlugsByVersionGroup.entries()) {
    if (
      !expectedPokeBallAvailabilitySlugsByVersionGroup.has(versionGroupSlug)
    ) {
      context.errors.push(
        `reference.item_availability: unexpected Poke Ball availability rows for version group ${versionGroupSlug}.`,
      );
      continue;
    }
    const expectedSlugs =
      expectedPokeBallAvailabilitySlugsByVersionGroup.get(versionGroupSlug);
    const actualSet = new Set(actualSlugs);
    const expectedSet = new Set(expectedSlugs);
    for (const slug of actualSet) {
      if (!expectedSet.has(slug)) {
        context.errors.push(
          `reference.item_availability: unexpected Poke Ball ${slug} in ${versionGroupSlug}.`,
        );
      }
    }
    for (const slug of expectedSet) {
      if (!actualSet.has(slug)) {
        context.errors.push(
          `reference.item_availability: missing Poke Ball ${slug} in ${versionGroupSlug}.`,
        );
      }
    }
    if (actualSlugs.length !== actualSet.size) {
      context.errors.push(
        `reference.item_availability: duplicate Poke Ball availability row in ${versionGroupSlug}.`,
      );
    }
  }
  for (const versionGroupSlug of expectedPokeBallAvailabilitySlugsByVersionGroup.keys()) {
    if (!actualPokeBallAvailabilitySlugsByVersionGroup.has(versionGroupSlug)) {
      context.errors.push(
        `reference.item_availability: missing source-checked Poke Ball availability rows for version group ${versionGroupSlug}.`,
      );
    }
  }
  const fossilSlugsById = new Map(
    expectedFossilItemSlugs
      .map((slug) => itemsBySlug.get(slug))
      .filter(Boolean)
      .map((item) => [item.id, item.slug]),
  );
  const expectedFossilSlugSet = new Set(expectedFossilItemSlugs);
  const actualFossilAvailabilitySlugsByVersionGroup = new Map();
  let actualFossilAvailabilityRowCount = 0;
  for (const row of normalizedAvailabilityRows) {
    const itemSlug = fossilSlugsById.get(row.item_id);
    if (!itemSlug) continue;
    actualFossilAvailabilityRowCount += 1;
    if (!expectedFossilSlugSet.has(itemSlug)) {
      context.errors.push(
        `reference.item_availability: unexpected fossil availability item ${itemSlug}.`,
      );
    }
    if (row.availability_method_id !== null || scopeOperation(row) !== "add") {
      context.errors.push(
        `${relative(row.filePath)}: fossil availability row ${itemAvailabilityRowLabel(row)} must remain a source-checked add row without method overrides until detailed fossil acquisition is modeled.`,
      );
    }
    const versionGroup = versionGroupsById.get(row.version_group_id);
    const game = row.game_id === null ? null : gamesById.get(row.game_id);
    const versionGroupSlug =
      versionGroup?.slug ?? `unknown-${row.version_group_id}`;
    const fossilToken = `${itemSlug}${game ? `@${game.slug}` : ""}`;
    if (!actualFossilAvailabilitySlugsByVersionGroup.has(versionGroupSlug)) {
      actualFossilAvailabilitySlugsByVersionGroup.set(versionGroupSlug, []);
    }
    actualFossilAvailabilitySlugsByVersionGroup
      .get(versionGroupSlug)
      .push(fossilToken);
  }
  if (actualFossilAvailabilityRowCount !== expectedFossilAvailabilityRowCount) {
    context.errors.push(
      `reference.item_availability: expected ${expectedFossilAvailabilityRowCount} source-checked fossil availability rows, got ${actualFossilAvailabilityRowCount}.`,
    );
  }
  for (const [
    versionGroupSlug,
    actualSlugs,
  ] of actualFossilAvailabilitySlugsByVersionGroup.entries()) {
    if (!expectedFossilAvailabilitySlugsByVersionGroup.has(versionGroupSlug)) {
      context.errors.push(
        `reference.item_availability: unexpected fossil availability rows for version group ${versionGroupSlug}.`,
      );
      continue;
    }
    const expectedSlugs =
      expectedFossilAvailabilitySlugsByVersionGroup.get(versionGroupSlug);
    const actualSet = new Set(actualSlugs);
    const expectedSet = new Set(expectedSlugs);
    for (const slug of actualSet) {
      if (!expectedSet.has(slug)) {
        context.errors.push(
          `reference.item_availability: unexpected fossil ${slug} in ${versionGroupSlug}.`,
        );
      }
    }
    for (const slug of expectedSet) {
      if (!actualSet.has(slug)) {
        context.errors.push(
          `reference.item_availability: missing fossil ${slug} in ${versionGroupSlug}.`,
        );
      }
    }
    if (actualSlugs.length !== actualSet.size) {
      context.errors.push(
        `reference.item_availability: duplicate fossil availability row in ${versionGroupSlug}.`,
      );
    }
  }
  for (const versionGroupSlug of expectedFossilAvailabilitySlugsByVersionGroup.keys()) {
    if (!actualFossilAvailabilitySlugsByVersionGroup.has(versionGroupSlug)) {
      context.errors.push(
        `reference.item_availability: missing source-checked fossil availability rows for version group ${versionGroupSlug}.`,
      );
    }
  }
  const berrySlugsById = new Map(
    expectedBerryItemSlugs
      .map((slug) => itemsBySlug.get(slug))
      .filter(Boolean)
      .map((item) => [item.id, item.slug]),
  );
  const expectedBerrySlugSet = new Set(expectedBerryItemSlugs);
  const actualBerryAvailabilitySlugsByVersionGroup = new Map();
  let actualBerryAvailabilityRowCount = 0;
  for (const row of normalizedAvailabilityRows) {
    const itemSlug = berrySlugsById.get(row.item_id);
    if (!itemSlug) continue;
    actualBerryAvailabilityRowCount += 1;
    if (!expectedBerrySlugSet.has(itemSlug)) {
      context.errors.push(
        `reference.item_availability: unexpected berry availability item ${itemSlug}.`,
      );
    }
    if (
      row.game_id !== null ||
      row.availability_method_id !== null ||
      scopeOperation(row) !== "add"
    ) {
      context.errors.push(
        `${relative(row.filePath)}: berry availability row ${itemAvailabilityRowLabel(row)} must remain a source-checked version-group add row without game/method overrides until detailed berry acquisition is modeled.`,
      );
    }
    const versionGroup = versionGroupsById.get(row.version_group_id);
    const versionGroupSlug =
      versionGroup?.slug ?? `unknown-${row.version_group_id}`;
    if (!actualBerryAvailabilitySlugsByVersionGroup.has(versionGroupSlug)) {
      actualBerryAvailabilitySlugsByVersionGroup.set(versionGroupSlug, []);
    }
    actualBerryAvailabilitySlugsByVersionGroup
      .get(versionGroupSlug)
      .push(itemSlug);
  }
  if (actualBerryAvailabilityRowCount !== expectedBerryAvailabilityRowCount) {
    context.errors.push(
      `reference.item_availability: expected ${expectedBerryAvailabilityRowCount} source-checked berry availability rows, got ${actualBerryAvailabilityRowCount}.`,
    );
  }
  for (const [
    versionGroupSlug,
    actualSlugs,
  ] of actualBerryAvailabilitySlugsByVersionGroup.entries()) {
    if (!expectedBerryAvailabilitySlugsByVersionGroup.has(versionGroupSlug)) {
      context.errors.push(
        `reference.item_availability: unexpected berry availability rows for version group ${versionGroupSlug}.`,
      );
      continue;
    }
    const expectedSlugs =
      expectedBerryAvailabilitySlugsByVersionGroup.get(versionGroupSlug);
    const actualSet = new Set(actualSlugs);
    const expectedSet = new Set(expectedSlugs);
    for (const slug of actualSet) {
      if (!expectedSet.has(slug)) {
        context.errors.push(
          `reference.item_availability: unexpected berry ${slug} in ${versionGroupSlug}.`,
        );
      }
    }
    for (const slug of expectedSet) {
      if (!actualSet.has(slug)) {
        context.errors.push(
          `reference.item_availability: missing berry ${slug} in ${versionGroupSlug}.`,
        );
      }
    }
    if (actualSlugs.length !== actualSet.size) {
      context.errors.push(
        `reference.item_availability: duplicate berry availability row in ${versionGroupSlug}.`,
      );
    }
  }
  for (const versionGroupSlug of expectedBerryAvailabilitySlugsByVersionGroup.keys()) {
    if (!actualBerryAvailabilitySlugsByVersionGroup.has(versionGroupSlug)) {
      context.errors.push(
        `reference.item_availability: missing source-checked berry availability rows for version group ${versionGroupSlug}.`,
      );
    }
  }
  const zCrystalSlugsById = new Map(
    expectedZCrystalItemSlugs
      .map((slug) => itemsBySlug.get(slug))
      .filter(Boolean)
      .map((item) => [item.id, item.slug]),
  );
  const expectedZCrystalSlugSet = new Set(expectedZCrystalItemSlugs);
  const actualZCrystalAvailabilitySlugsByVersionGroup = new Map();
  let actualZCrystalAvailabilityRowCount = 0;
  for (const row of normalizedAvailabilityRows) {
    const itemSlug = zCrystalSlugsById.get(row.item_id);
    if (!itemSlug) continue;
    actualZCrystalAvailabilityRowCount += 1;
    if (!expectedZCrystalSlugSet.has(itemSlug)) {
      context.errors.push(
        "reference.item_availability: unexpected Z-Crystal availability item " +
          itemSlug +
          ".",
      );
    }
    if (
      row.game_id !== null ||
      row.availability_method_id !== null ||
      scopeOperation(row) !== "add"
    ) {
      context.errors.push(
        relative(row.filePath) +
          ": Z-Crystal availability row " +
          itemAvailabilityRowLabel(row) +
          " must remain a source-checked version-group add row without game/method overrides.",
      );
    }
    const versionGroup = versionGroupsById.get(row.version_group_id);
    const versionGroupSlug =
      versionGroup?.slug ?? "unknown-" + row.version_group_id;
    if (!actualZCrystalAvailabilitySlugsByVersionGroup.has(versionGroupSlug)) {
      actualZCrystalAvailabilitySlugsByVersionGroup.set(versionGroupSlug, []);
    }
    actualZCrystalAvailabilitySlugsByVersionGroup
      .get(versionGroupSlug)
      .push(itemSlug);
  }
  if (
    actualZCrystalAvailabilityRowCount !== expectedZCrystalAvailabilityRowCount
  ) {
    context.errors.push(
      "reference.item_availability: expected " +
        expectedZCrystalAvailabilityRowCount +
        " source-checked Z-Crystal availability rows, got " +
        actualZCrystalAvailabilityRowCount +
        ".",
    );
  }
  for (const [
    versionGroupSlug,
    actualSlugs,
  ] of actualZCrystalAvailabilitySlugsByVersionGroup.entries()) {
    if (
      !expectedZCrystalAvailabilitySlugsByVersionGroup.has(versionGroupSlug)
    ) {
      context.errors.push(
        "reference.item_availability: unexpected Z-Crystal availability rows for version group " +
          versionGroupSlug +
          ".",
      );
      continue;
    }
    const expectedSlugs =
      expectedZCrystalAvailabilitySlugsByVersionGroup.get(versionGroupSlug);
    const actualSet = new Set(actualSlugs);
    const expectedSet = new Set(expectedSlugs);
    for (const slug of actualSet) {
      if (!expectedSet.has(slug)) {
        context.errors.push(
          "reference.item_availability: unexpected Z-Crystal " +
            slug +
            " in " +
            versionGroupSlug +
            ".",
        );
      }
    }
    for (const slug of expectedSet) {
      if (!actualSet.has(slug)) {
        context.errors.push(
          "reference.item_availability: missing Z-Crystal " +
            slug +
            " in " +
            versionGroupSlug +
            ".",
        );
      }
    }
    if (actualSlugs.length !== actualSet.size) {
      context.errors.push(
        "reference.item_availability: duplicate Z-Crystal availability row in " +
          versionGroupSlug +
          ".",
      );
    }
  }
  for (const versionGroupSlug of expectedZCrystalAvailabilitySlugsByVersionGroup.keys()) {
    if (!actualZCrystalAvailabilitySlugsByVersionGroup.has(versionGroupSlug)) {
      context.errors.push(
        "reference.item_availability: missing source-checked Z-Crystal availability rows for version group " +
          versionGroupSlug +
          ".",
      );
    }
  }
  for (const [
    categoryLabel,
    expectedFingerprint,
  ] of sourceVerifiedItemCategoryFingerprints.entries()) {
    const scopedRows = normalizedAvailabilityRows.filter((row) => {
      const item = itemsById.get(row.item_id);
      return item && expectedFingerprint.slugs.has(item.slug);
    });
    const actualCount = scopedRows.length;
    const actualFingerprint = itemAvailabilitySourceFingerprint(scopedRows);
    if (
      actualCount !== expectedFingerprint.count ||
      actualFingerprint !== expectedFingerprint.sha256
    ) {
      context.errors.push(
        "reference.item_availability: " +
          categoryLabel +
          " source-verified fingerprint expected " +
          expectedFingerprint.count +
          "/" +
          expectedFingerprint.sha256 +
          ", got " +
          actualCount +
          "/" +
          actualFingerprint +
          ".",
      );
    }
  }
  for (const { row, filePath } of rows) {
    const label = itemAvailabilityRowLabel(row);
    if (!itemIds.has(row.item_id)) {
      context.errors.push(
        `${relative(filePath)}: item availability row ${label} references unseeded item_id ${row.item_id}.`,
      );
    }
    if (!versionGroupIds.has(row.version_group_id)) {
      context.errors.push(
        `${relative(filePath)}: item availability row ${label} references unseeded version_group_id ${row.version_group_id}.`,
      );
    }
    if (
      row.availability_method_id !== null &&
      !methodIds.has(row.availability_method_id)
    ) {
      context.errors.push(
        `${relative(filePath)}: item availability row ${label} references unseeded availability_method_id ${row.availability_method_id}.`,
      );
    }
    if (row.game_id !== null) {
      const game = gamesById.get(row.game_id);
      if (!game) {
        context.errors.push(
          `${relative(filePath)}: item availability row ${label} references unseeded game_id ${row.game_id}.`,
        );
      }
      if (!contentScopeKeys.has(`${row.game_id}/${row.version_group_id}`)) {
        context.errors.push(
          `${relative(filePath)}: item availability row ${label} game_id/version_group_id ${row.game_id}/${row.version_group_id} is not a seeded game content scope.`,
        );
      }
    }
  }
  const availabilityRowsByVersionGroup = new Map();
  for (const { row } of rows) {
    if (!availabilityRowsByVersionGroup.has(row.version_group_id)) {
      availabilityRowsByVersionGroup.set(row.version_group_id, []);
    }
    availabilityRowsByVersionGroup.get(row.version_group_id).push(row);
  }
  for (const versionGroupId of availabilityRowsByVersionGroup.keys()) {
    if (!sourceVerifiedFingerprintsByVersionGroup.has(versionGroupId)) {
      context.errors.push(
        `reference.item_availability: unexpected rows for version_group_id ${versionGroupId}. Item availability scope should be added only with an explicit source decision and pinned fingerprint.`,
      );
    }
  }
  for (const [
    versionGroupId,
    expectedFingerprint,
  ] of sourceVerifiedFingerprintsByVersionGroup.entries()) {
    const scopedRows = availabilityRowsByVersionGroup.get(versionGroupId) ?? [];
    const actualCount = scopedRows.length;
    const actualFingerprint = itemAvailabilitySourceFingerprint(scopedRows);
    if (
      actualCount !== expectedFingerprint.count ||
      actualFingerprint !== expectedFingerprint.sha256
    ) {
      context.errors.push(
        `reference.item_availability: version_group_id ${versionGroupId} source-verified item availability fingerprint expected ${expectedFingerprint.count}/${expectedFingerprint.sha256}, got ${actualCount}/${actualFingerprint}.`,
      );
    }
  }
}

export function assertNoSourceNotesColumns(context, tableRows) {
  for (const [tableName, rows] of tableRows) {
    for (const { row, filePath } of rows) {
      if (Object.hasOwn(row, "source_notes")) {
        context.errors.push(
          `${relative(filePath)}: ${tableName} row ${row.id ?? "(unknown id)"} must not seed source_notes; keep source provenance in SQL comments and docs.`,
        );
      }
    }
  }
}

export function assertMoveAvailabilityRows(context, tableRows) {
  const rows = tableRows.get("reference.move_availability") ?? [];
  const moveRows = tableRows.get("reference.moves") ?? [];
  const versionGroups = tableRows.get("reference.version_groups") ?? [];
  const games = tableRows.get("reference.games") ?? [];
  const contentScopes = tableRows.get("reference.game_content_scopes") ?? [];
  const movesById = mapRowsByColumn(moveRows, "id");
  const versionGroupsById = mapRowsByColumn(versionGroups, "id");
  const gamesById = mapRowsByColumn(games, "id");
  const contentScopeKeys = new Set(
    contentScopes.map(({ row }) => `${row.game_id}/${row.version_group_id}`),
  );
  const expectedCountsByVersionGroup = new Map([
    [1, 165],
    [2, 165],
    [3, 251],
    [4, 251],
    [5, 354],
    [6, 354],
    [7, 354],
    [8, 467],
    [9, 467],
    [10, 467],
    [11, 559],
    [12, 559],
    [13, 617],
    [14, 621],
    [15, 701],
    [16, 710],
    [17, 227],
    [18, 698],
    [21, 512],
    [22, 177],
    [23, 697],
    [26, 340],
  ]);
  const moveIdRange = (minMoveId, maxMoveId) =>
    Array.from(
      { length: maxMoveId - minMoveId + 1 },
      (_, index) => minMoveId + index,
    );
  const moveIdsFromRanges = (ranges) =>
    ranges.flatMap((range) =>
      Array.isArray(range) ? moveIdRange(range[0], range[1]) : [range],
    );
  const genericZMoveRepresentativeIds = moveIdRange(622, 656).filter(
    (moveId) => moveId % 2 === 0,
  );
  const sourceVerifiedCompleteMoveRangesByVersionGroup = new Map([
    [1, { minMoveId: 1, maxMoveId: 165, label: "Red / Blue" }],
    [2, { minMoveId: 1, maxMoveId: 165, label: "Yellow" }],
    [3, { minMoveId: 1, maxMoveId: 251, label: "Gold / Silver" }],
    [4, { minMoveId: 1, maxMoveId: 251, label: "Crystal" }],
    [5, { minMoveId: 1, maxMoveId: 354, label: "Ruby / Sapphire" }],
    [6, { minMoveId: 1, maxMoveId: 354, label: "FireRed / LeafGreen" }],
    [7, { minMoveId: 1, maxMoveId: 354, label: "Emerald" }],
    [8, { minMoveId: 1, maxMoveId: 467, label: "Diamond / Pearl" }],
    [9, { minMoveId: 1, maxMoveId: 467, label: "Platinum" }],
    [10, { minMoveId: 1, maxMoveId: 467, label: "HeartGold / SoulSilver" }],
    [11, { minMoveId: 1, maxMoveId: 559, label: "Black / White" }],
    [12, { minMoveId: 1, maxMoveId: 559, label: "Black 2 / White 2" }],
    [13, { minMoveId: 1, maxMoveId: 617, label: "X / Y" }],
    [
      14,
      { minMoveId: 1, maxMoveId: 621, label: "Omega Ruby / Alpha Sapphire" },
    ],
  ]);
  const sourceVerifiedCompleteMoveSetsByVersionGroup = new Map([
    [
      15,
      {
        label: "Sun / Moon",
        moveIds: [
          ...moveIdRange(1, 621),
          ...genericZMoveRepresentativeIds,
          ...moveIdRange(658, 719),
        ],
      },
    ],
    [
      16,
      {
        label: "Ultra Sun / Ultra Moon",
        moveIds: [
          ...moveIdRange(1, 621),
          ...genericZMoveRepresentativeIds,
          ...moveIdRange(658, 728),
        ],
      },
    ],
    [
      17,
      {
        label: "Let's Go, Pikachu! / Let's Go, Eevee!",
        moveIds: moveIdsFromRanges([
          [1, 165],
          182,
          188,
          200,
          224,
          227,
          231,
          [242, 243],
          247,
          252,
          257,
          261,
          263,
          [269, 270],
          276,
          [280, 281],
          339,
          347,
          355,
          364,
          369,
          389,
          394,
          [398, 399],
          [403, 406],
          417,
          420,
          430,
          438,
          446,
          453,
          483,
          492,
          499,
          [503, 504],
          525,
          529,
          583,
          585,
          [605, 606],
          [729, 742],
        ]),
      },
    ],
    [
      18,
      {
        label: "Sword / Shield",
        moveIds: moveIdsFromRanges([
          1,
          [5, 12],
          [14, 25],
          [28, 40],
          [42, 48],
          [50, 81],
          [83, 95],
          [97, 98],
          [100, 111],
          [113, 116],
          118,
          120,
          [122, 124],
          [126, 127],
          [129, 130],
          [133, 139],
          [141, 144],
          147,
          [150, 157],
          [160, 165],
          [167, 168],
          170,
          [172, 184],
          [186, 192],
          [194, 215],
          217,
          [219, 221],
          [223, 227],
          [229, 236],
          [238, 264],
          [266, 273],
          [275, 286],
          288,
          [291, 292],
          [295, 299],
          [303, 315],
          317,
          319,
          [321, 323],
          [325, 326],
          [328, 345],
          [347, 353],
          [355, 356],
          [359, 362],
          [364, 372],
          [374, 375],
          [379, 380],
          [383, 385],
          [387, 390],
          [392, 425],
          [427, 428],
          430,
          [432, 442],
          444,
          [446, 447],
          [450, 455],
          [457, 463],
          [467, 476],
          [478, 480],
          [482, 484],
          [486, 497],
          [499, 506],
          [508, 515],
          [517, 530],
          [532, 536],
          [538, 546],
          [548, 562],
          [564, 568],
          [570, 592],
          [594, 599],
          [601, 616],
          [618, 620],
          [659, 664],
          [666, 670],
          [673, 685],
          [687, 689],
          [691, 694],
          [704, 718],
          [720, 722],
          [742, 826],
          [10001, 10033],
        ]),
      },
    ],
    [
      21,
      {
        label: "Brilliant Diamond / Shining Pearl",
        moveIds: moveIdsFromRanges([
          1,
          [5, 12],
          [14, 25],
          [28, 40],
          [42, 48],
          [50, 81],
          [83, 95],
          [97, 98],
          [100, 111],
          [113, 116],
          118,
          120,
          [122, 124],
          [126, 127],
          [129, 130],
          [133, 139],
          [141, 144],
          [147, 148],
          [150, 157],
          [160, 168],
          170,
          [172, 184],
          [186, 192],
          [194, 215],
          217,
          [219, 221],
          [223, 227],
          [229, 264],
          [266, 273],
          [275, 286],
          288,
          [291, 292],
          [294, 299],
          [303, 315],
          317,
          319,
          [321, 323],
          [325, 326],
          [328, 345],
          [347, 356],
          [359, 362],
          [364, 372],
          [374, 375],
          [379, 380],
          [383, 385],
          [387, 425],
          [427, 428],
          [430, 442],
          444,
          [446, 455],
          [457, 465],
          [467, 476],
          [478, 480],
          [482, 484],
          [486, 497],
          [499, 506],
          [509, 515],
          517,
          [521, 526],
          [528, 530],
          534,
          536,
          538,
          540,
          542,
          [555, 556],
          562,
          [564, 566],
          568,
          [572, 575],
          577,
          [579, 581],
          [583, 586],
          [589, 590],
          [595, 599],
          602,
          [604, 605],
          [608, 609],
          [611, 612],
          [618, 620],
          [667, 668],
          670,
          [672, 673],
          675,
          679,
          682,
          684,
          692,
          694,
          707,
          710,
          715,
          776,
          791,
        ]),
      },
    ],
    [
      22,
      {
        label: "Pokémon Legends: Arceus",
        moveIds: moveIdsFromRanges([
          [7, 9],
          14,
          16,
          33,
          38,
          40,
          42,
          44,
          [52, 53],
          56,
          [58, 59],
          63,
          71,
          [77, 80],
          [84, 87],
          [93, 95],
          98,
          100,
          102,
          105,
          116,
          120,
          126,
          129,
          135,
          139,
          141,
          145,
          147,
          [150, 151],
          [156, 157],
          161,
          163,
          165,
          172,
          181,
          183,
          [188, 191],
          196,
          200,
          [205, 206],
          209,
          224,
          231,
          237,
          239,
          242,
          [246, 247],
          249,
          301,
          310,
          [314, 315],
          318,
          326,
          332,
          334,
          337,
          339,
          [344, 345],
          [347, 348],
          352,
          355,
          370,
          394,
          396,
          [398, 401],
          [403, 406],
          [408, 409],
          [412, 414],
          [416, 418],
          [420, 428],
          430,
          434,
          437,
          440,
          442,
          444,
          446,
          449,
          [451, 453],
          [457, 460],
          [462, 467],
          474,
          491,
          506,
          [522, 523],
          528,
          542,
          [555, 556],
          577,
          [583, 585],
          595,
          605,
          608,
          667,
          670,
          710,
          796,
          [827, 850],
        ]),
      },
    ],
    [
      23,
      {
        label: "Scarlet / Violet",
        moveIds: moveIdsFromRanges([
          1,
          [5, 12],
          [14, 25],
          [28, 40],
          [42, 48],
          [50, 65],
          [67, 81],
          [83, 95],
          [97, 98],
          [100, 111],
          [113, 116],
          118,
          120,
          [122, 124],
          [126, 127],
          129,
          133,
          [135, 139],
          141,
          [143, 144],
          147,
          [150, 154],
          [156, 157],
          [160, 168],
          [172, 184],
          [186, 189],
          [191, 192],
          [194, 215],
          217,
          [219, 221],
          [223, 227],
          [229, 232],
          [234, 236],
          [238, 257],
          [259, 264],
          266,
          [268, 273],
          [275, 276],
          278,
          [280, 286],
          [291, 292],
          [294, 299],
          [303, 311],
          [313, 315],
          317,
          319,
          [321, 323],
          [325, 326],
          [328, 345],
          [347, 356],
          [359, 362],
          [364, 372],
          374,
          [379, 380],
          [383, 385],
          [387, 425],
          [427, 428],
          430,
          [432, 442],
          444,
          [446, 447],
          [449, 455],
          [457, 465],
          [467, 474],
          476,
          [478, 479],
          [482, 484],
          [486, 497],
          [499, 506],
          [508, 515],
          [517, 529],
          [532, 535],
          [538, 542],
          [547, 560],
          562,
          [564, 566],
          568,
          [570, 577],
          [580, 581],
          [583, 587],
          [589, 598],
          [602, 611],
          [618, 621],
          [659, 670],
          672,
          [675, 676],
          [678, 684],
          686,
          [688, 694],
          [705, 707],
          [709, 711],
          [713, 716],
          722,
          [744, 752],
          756,
          [775, 778],
          [780, 791],
          793,
          [796, 919],
        ]),
      },
    ],
    [
      26,
      {
        label: "Pokémon Legends: Z-A",
        moveIds: moveIdsFromRanges([
          4,
          [6, 9],
          [13, 14],
          [16, 19],
          22,
          29,
          [33, 34],
          36,
          [38, 40],
          [42, 48],
          [52, 61],
          [63, 64],
          71,
          [73, 81],
          [83, 95],
          [97, 98],
          100,
          [102, 106],
          [108, 109],
          [113, 116],
          118,
          120,
          122,
          [126, 127],
          [129, 130],
          133,
          [137, 138],
          141,
          143,
          147,
          [150, 151],
          153,
          155,
          157,
          [160, 164],
          172,
          174,
          176,
          [182, 183],
          188,
          [191, 192],
          [195, 197],
          200,
          [202, 207],
          209,
          211,
          219,
          [223, 225],
          [231, 232],
          [234, 236],
          239,
          242,
          [245, 250],
          252,
          257,
          259,
          261,
          263,
          [268, 269],
          273,
          280,
          282,
          [295, 297],
          299,
          [304, 305],
          [307, 308],
          313,
          315,
          [317, 319],
          325,
          [328, 334],
          [337, 341],
          [344, 345],
          [347, 348],
          350,
          352,
          [369, 370],
          377,
          390,
          392,
          394,
          396,
          [398, 400],
          [402, 414],
          [416, 418],
          [420, 425],
          [427, 428],
          430,
          [434, 438],
          [441, 444],
          446,
          [451, 453],
          [457, 458],
          [463, 464],
          466,
          473,
          480,
          482,
          484,
          488,
          [490, 491],
          503,
          509,
          521,
          [523, 524],
          [526, 530],
          [532, 533],
          535,
          538,
          540,
          542,
          [546, 548],
          [555, 556],
          560,
          564,
          [566, 567],
          [570, 571],
          [573, 577],
          [583, 586],
          588,
          [591, 596],
          598,
          601,
          605,
          609,
          [611, 621],
          [659, 660],
          665,
          [669, 670],
          679,
          687,
          693,
          [705, 706],
          708,
          710,
          712,
          721,
          742,
          748,
          753,
          [783, 784],
          786,
          794,
          796,
          [799, 800],
          [812, 815],
          830,
          839,
          854,
          856,
          858,
          862,
          864,
          866,
          874,
          880,
          [885, 886],
          [889, 891],
          893,
          920,
        ]),
      },
    ],
  ]);
  if (rows.length !== 9713) {
    context.errors.push(
      `reference.move_availability: expected 9713 curated move availability rows, got ${rows.length}.`,
    );
  }
  addCompositeDuplicateErrors(
    context,
    "reference.move_availability",
    rows.filter(({ row }) => row.game_id === null),
    "move_id/version_group_id where game_id IS NULL",
    (row) => `${row.move_id}/${row.version_group_id}`,
  );
  addCompositeDuplicateErrors(
    context,
    "reference.move_availability",
    rows.filter(({ row }) => row.game_id !== null),
    "move_id/version_group_id/game_id where game_id IS NOT NULL",
    (row) => `${row.move_id}/${row.version_group_id}/${row.game_id}`,
  );
  const countsByVersionGroup = new Map();
  for (const { row } of rows) {
    countsByVersionGroup.set(
      row.version_group_id,
      (countsByVersionGroup.get(row.version_group_id) ?? 0) + 1,
    );
  }
  for (const [
    versionGroupId,
    expectedCount,
  ] of expectedCountsByVersionGroup.entries()) {
    const actualCount = countsByVersionGroup.get(versionGroupId) ?? 0;
    if (actualCount !== expectedCount) {
      context.errors.push(
        `reference.move_availability: version_group_id ${versionGroupId} expected ${expectedCount} rows, got ${actualCount}.`,
      );
    }
  }
  const seededVersionGroupIds = new Set(versionGroups.map(({ row }) => row.id));
  for (const versionGroupId of countsByVersionGroup.keys()) {
    if (
      !expectedCountsByVersionGroup.has(versionGroupId) &&
      seededVersionGroupIds.has(versionGroupId)
    ) {
      context.errors.push(
        `reference.move_availability: unexpected rows for version_group_id ${versionGroupId}. Optional DLC move scope should be added only with an explicit source decision.`,
      );
    }
  }
  for (const [
    versionGroupId,
    expectedRange,
  ] of sourceVerifiedCompleteMoveRangesByVersionGroup.entries()) {
    const actualMoveIds = rows
      .filter(
        ({ row }) =>
          row.version_group_id === versionGroupId && row.game_id === null,
      )
      .map(({ row }) => row.move_id)
      .sort((a, b) => a - b);
    const expectedMoveIds = moveIdRange(
      expectedRange.minMoveId,
      expectedRange.maxMoveId,
    );
    if (actualMoveIds.join("|") !== expectedMoveIds.join("|")) {
      context.errors.push(
        `reference.move_availability: ${expectedRange.label} source-verified complete move range expected ${expectedRange.minMoveId}-${expectedRange.maxMoveId}, got [${actualMoveIds.join(", ")}].`,
      );
    }
  }
  for (const [
    versionGroupId,
    expectedSet,
  ] of sourceVerifiedCompleteMoveSetsByVersionGroup.entries()) {
    const actualMoveIds = rows
      .filter(
        ({ row }) =>
          row.version_group_id === versionGroupId && row.game_id === null,
      )
      .map(({ row }) => row.move_id)
      .sort((a, b) => a - b);
    if (actualMoveIds.join("|") !== expectedSet.moveIds.join("|")) {
      context.errors.push(
        `reference.move_availability: ${expectedSet.label} source-verified complete move set expected [${expectedSet.moveIds.join(", ")}], got [${actualMoveIds.join(", ")}].`,
      );
    }
  }
  const zMoveVersionGroupIds = new Set([15, 16]);
  const maxMoveVersionGroupIds = new Set([18]);
  const gMaxMoveVersionGroupIds = new Set([18]);
  for (const { row, filePath } of rows) {
    const label = moveAvailabilityRowLabel(row);
    const move = movesById.get(row.move_id);
    if (!move) {
      context.errors.push(
        `${relative(filePath)}: move availability row ${label} references unseeded move_id ${row.move_id}.`,
      );
      continue;
    }
    const versionGroup = versionGroupsById.get(row.version_group_id);
    if (!versionGroup) {
      context.errors.push(
        `${relative(filePath)}: move availability row ${label} references unseeded version_group_id ${row.version_group_id}.`,
      );
      continue;
    }
    if (versionGroup.generation_id < move.introduced_generation_id) {
      context.errors.push(
        `${relative(filePath)}: move availability row ${label} makes move ${move.slug} available before its introduced generation.`,
      );
    }
    if (scopeOperation(row) !== "add") {
      context.errors.push(
        `${relative(filePath)}: move availability row ${label} must remain a positive add row until a source-backed remove/override move scope is explicitly modeled.`,
      );
    }
    if (row.game_id !== null) {
      context.errors.push(
        `${relative(filePath)}: move availability row ${label} uses game_id ${row.game_id}, but the current audited move availability scope is version-group-wide only. Add a source decision before seeding game-specific move availability.`,
      );
    }
    if (
      move.move_kind_id === 2 &&
      !zMoveVersionGroupIds.has(row.version_group_id)
    ) {
      context.errors.push(
        `${relative(filePath)}: Z-Move ${move.slug} is only expected in Sun/Moon or Ultra Sun/Ultra Moon availability.`,
      );
    }
    if (
      move.move_kind_id === 3 &&
      !maxMoveVersionGroupIds.has(row.version_group_id)
    ) {
      context.errors.push(
        `${relative(filePath)}: Max Move ${move.slug} is only expected in Sword/Shield availability.`,
      );
    }
    if (
      move.move_kind_id === 4 &&
      !gMaxMoveVersionGroupIds.has(row.version_group_id)
    ) {
      context.errors.push(
        `${relative(filePath)}: G-Max Move ${move.slug} is only expected in Sword/Shield availability.`,
      );
    }
    if (row.game_id !== null) {
      const game = gamesById.get(row.game_id);
      if (!game) {
        context.errors.push(
          `${relative(filePath)}: move availability row ${label} references unseeded game_id ${row.game_id}.`,
        );
      }
      if (!contentScopeKeys.has(`${row.game_id}/${row.version_group_id}`)) {
        context.errors.push(
          `${relative(filePath)}: move availability row ${label} game_id/version_group_id ${row.game_id}/${row.version_group_id} is not a seeded game content scope.`,
        );
      }
    }
  }
}

export function assertMoveMachineRows(context, tableRows) {
  const rows = tableRows.get("reference.move_machines") ?? [];
  const moveRows = tableRows.get("reference.moves") ?? [];
  const versionGroupRows = tableRows.get("reference.version_groups") ?? [];
  const dependencyRows =
    tableRows.get("reference.content_scope_dependencies") ?? [];
  const gameRows = tableRows.get("reference.games") ?? [];
  const methodRows = tableRows.get("reference.learn_methods") ?? [];
  const contentScopeRows = tableRows.get("reference.game_content_scopes") ?? [];
  const moveAvailabilityRows =
    tableRows.get("reference.move_availability") ?? [];
  const movesById = mapRowsByColumn(moveRows, "id");
  const versionGroupsById = mapRowsByColumn(versionGroupRows, "id");
  const gamesById = mapRowsByColumn(gameRows, "id");
  const methodsById = mapRowsByColumn(methodRows, "id");
  const methodsBySlug = mapRowsByColumn(methodRows, "slug");
  const machineMethodIds = new Set(
    [
      methodsBySlug.get("tm")?.id,
      methodsBySlug.get("hm")?.id,
      methodsBySlug.get("tr")?.id,
    ].filter((id) => id !== undefined),
  );
  const methodLabelPatterns = new Map([
    [methodsBySlug.get("tm")?.id, /^TM[0-9]{2,3}$/],
    [methodsBySlug.get("hm")?.id, /^HM[0-9]{2}$/],
    [methodsBySlug.get("tr")?.id, /^TR[0-9]{2}$/],
  ]);
  const contentScopeKeys = new Set(
    contentScopeRows.map(({ row }) => `${row.game_id}/${row.version_group_id}`),
  );
  const moveAvailabilityKeys = new Set(
    moveAvailabilityRows.map(
      ({ row }) =>
        `${row.move_id}/${row.version_group_id}/${row.game_id ?? "vg"}`,
    ),
  );
  const hasMoveAvailability = (moveId, versionGroupId, gameId) => {
    for (const currentVersionGroupId of collectVersionGroupClosureIds(
      versionGroupsById,
      dependencyRows,
      versionGroupId,
    )) {
      if (
        moveAvailabilityKeys.has(
          `${moveId}/${currentVersionGroupId}/${gameId ?? "vg"}`,
        )
      )
        return true;
      if (moveAvailabilityKeys.has(`${moveId}/${currentVersionGroupId}/vg`))
        return true;
    }
    return false;
  };
  const expectedCountsByVersionGroup = new Map([
    [1, 55],
    [2, 55],
    [3, 57],
    [4, 57],
    [5, 58],
    [6, 57],
    [7, 58],
    [8, 100],
    [9, 100],
    [10, 100],
    [11, 101],
    [12, 101],
    [13, 105],
    [14, 107],
    [15, 100],
    [16, 100],
    [17, 60],
    [18, 200],
    [19, 0],
    [20, 0],
    [21, 100],
    [23, 171],
    [24, 30],
    [25, 28],
    [26, 107],
    [27, 53],
  ]);
  const sourceVerifiedFingerprintsByVersionGroup = new Map([
    [
      1,
      {
        count: 55,
        sha256:
          "bb5e3dda5f4f089d3c54ee8fb52358e02a3503dbf5d92e527160fb08175104fe",
      },
    ],
    [
      2,
      {
        count: 55,
        sha256:
          "bb5e3dda5f4f089d3c54ee8fb52358e02a3503dbf5d92e527160fb08175104fe",
      },
    ],
    [
      3,
      {
        count: 57,
        sha256:
          "a9798bccd6fabcd8b7af2a83c6bc7229a2079870f8640d3c15fe6507dab6575c",
      },
    ],
    [
      4,
      {
        count: 57,
        sha256:
          "a9798bccd6fabcd8b7af2a83c6bc7229a2079870f8640d3c15fe6507dab6575c",
      },
    ],
    [
      5,
      {
        count: 58,
        sha256:
          "28ea6af103fc375a092477d068d025b18795f3a3861883a109d1eb08901c3350",
      },
    ],
    [
      6,
      {
        count: 57,
        sha256:
          "575d7a03b2862eee19892151074029b1929bd9e0373a723c153c43f1cc4a9e9c",
      },
    ],
    [
      7,
      {
        count: 58,
        sha256:
          "28ea6af103fc375a092477d068d025b18795f3a3861883a109d1eb08901c3350",
      },
    ],
    [
      8,
      {
        count: 100,
        sha256:
          "d198003bfbdd42d695f217c46e2b3e1235c40ce54a3b9c44d3625ce54da8ac4c",
      },
    ],
    [
      9,
      {
        count: 100,
        sha256:
          "d198003bfbdd42d695f217c46e2b3e1235c40ce54a3b9c44d3625ce54da8ac4c",
      },
    ],
    [
      10,
      {
        count: 100,
        sha256:
          "08cb4febad957bc4726eff1c4904caf8b334f651e7c418a67ba8f930f766ecf5",
      },
    ],
    [
      11,
      {
        count: 101,
        sha256:
          "74db78f9db36334e792699c300ca2f5e6192bc31fa443af377ecd62503631550",
      },
    ],
    [
      12,
      {
        count: 101,
        sha256:
          "74db78f9db36334e792699c300ca2f5e6192bc31fa443af377ecd62503631550",
      },
    ],
    [
      13,
      {
        count: 105,
        sha256:
          "e1696e8ceb6bba648ac31747404884ab02945d2a34400e77d8df0f771efbc5b4",
      },
    ],
    [
      14,
      {
        count: 107,
        sha256:
          "b8f625374dbdecaf6ab4fa9dc56da2055044e1c55ae50efee0d855055ef9ae66",
      },
    ],
    [
      15,
      {
        count: 100,
        sha256:
          "3ab67a1e22d54e361db82423511c7339f9565a513033d09f4128fe18c17e1d32",
      },
    ],
    [
      16,
      {
        count: 100,
        sha256:
          "3ab67a1e22d54e361db82423511c7339f9565a513033d09f4128fe18c17e1d32",
      },
    ],
    [
      17,
      {
        count: 60,
        sha256:
          "78f794c660d7dc62156fcf8c81b42abe12c5f1fce27a116562b8106f860f5edb",
      },
    ],
    [
      18,
      {
        count: 200,
        sha256:
          "e135d0a2affd74f2e7b84e681c25cb6eeb6dfcea069a2267206d1b492d291d6d",
      },
    ],
    [
      21,
      {
        count: 100,
        sha256:
          "222c58504ecacfdfdb8d87b4b358df987f6732f9ce8013b3475d54fc8ebc30ea",
      },
    ],
    [
      23,
      {
        count: 171,
        sha256:
          "f9c0302a0cc5b916b052f66bfbb6760bafe018e7507fb35c1d5c1ef1168232d8",
      },
    ],
    [
      24,
      {
        count: 30,
        sha256:
          "20461c8ef78beb0bf682c127e2ea80b4aab96de7684b1931101e9a03b22c6a42",
      },
    ],
    [
      25,
      {
        count: 28,
        sha256:
          "f760829ef84e656420a57f7cf898465337c37faada608d8af9085fa4bef17ce6",
      },
    ],
    [
      26,
      {
        count: 107,
        sha256:
          "3a8e5398b76d345f824456e54a29d8c09350c25e439254a9aba7f33e295e783c",
      },
    ],
    [
      27,
      {
        count: 53,
        sha256:
          "9145824ad254e840e67bb679729f8004696fc13038030c83fdaebe36184cec49",
      },
    ],
  ]);
  const moveMachineMappingFingerprint = (machineRows) =>
    createHash("sha256")
      .update(
        machineRows
          .toSorted(
            (a, b) =>
              (a.game_id ?? 0) - (b.game_id ?? 0) ||
              a.learn_method_id - b.learn_method_id ||
              String(a.machine_label).localeCompare(String(b.machine_label)),
          )
          .map(
            (row) =>
              `${row.game_id ?? "vg"}:${row.learn_method_id}:${row.machine_label}:${row.move_id}`,
          )
          .join("|"),
      )
      .digest("hex");
  const countsByVersionGroup = new Map();
  for (const { row } of rows) {
    countsByVersionGroup.set(
      row.version_group_id,
      (countsByVersionGroup.get(row.version_group_id) ?? 0) + 1,
    );
  }
  for (const [
    versionGroupId,
    expectedCount,
  ] of expectedCountsByVersionGroup.entries()) {
    const actualCount = countsByVersionGroup.get(versionGroupId) ?? 0;
    if (actualCount !== expectedCount) {
      context.errors.push(
        `reference.move_machines: version_group_id ${versionGroupId} expected ${expectedCount} rows, got ${actualCount}.`,
      );
    }
  }
  const seededVersionGroupIds = new Set(
    versionGroupRows.map(({ row }) => row.id),
  );
  for (const versionGroupId of countsByVersionGroup.keys()) {
    if (
      !expectedCountsByVersionGroup.has(versionGroupId) &&
      seededVersionGroupIds.has(versionGroupId)
    ) {
      context.errors.push(
        `reference.move_machines: unexpected rows for version_group_id ${versionGroupId}. Machine catalog scope should be added only with an explicit source decision.`,
      );
    }
  }
  for (const [
    versionGroupId,
    expectedFingerprint,
  ] of sourceVerifiedFingerprintsByVersionGroup.entries()) {
    const scopedRows = rows
      .filter(({ row }) => row.version_group_id === versionGroupId)
      .map(({ row }) => row);
    const actualCount = scopedRows.length;
    const actualFingerprint = moveMachineMappingFingerprint(scopedRows);
    if (
      actualCount !== expectedFingerprint.count ||
      actualFingerprint !== expectedFingerprint.sha256
    ) {
      context.errors.push(
        `reference.move_machines: version_group_id ${versionGroupId} source-verified machine mapping fingerprint expected ${expectedFingerprint.count}/${expectedFingerprint.sha256}, got ${actualCount}/${actualFingerprint}.`,
      );
    }
  }
  addCompositeDuplicateErrors(
    context,
    "reference.move_machines",
    rows.filter(({ row }) => row.game_id === null),
    "version_group_id/learn_method_id/machine_label where game_id IS NULL",
    (row) =>
      `${row.version_group_id}/${row.learn_method_id}/${row.machine_label}`,
  );
  addCompositeDuplicateErrors(
    context,
    "reference.move_machines",
    rows.filter(({ row }) => row.game_id !== null),
    "version_group_id/game_id/learn_method_id/machine_label where game_id IS NOT NULL",
    (row) =>
      `${row.version_group_id}/${row.game_id}/${row.learn_method_id}/${row.machine_label}`,
  );
  assertScopedContiguousSortOrder(
    context,
    "reference.move_machines",
    rows,
    "version_group_id/game_id",
    (row) => `${row.version_group_id}/${row.game_id ?? "vg"}`,
  );
  for (const { row, filePath } of rows) {
    const label = moveMachineRowLabel(row);
    const expectedId = expectedMoveMachineId(row);
    if (expectedId !== null && row.id !== expectedId) {
      context.errors.push(
        `${relative(filePath)}: move machine ${label} expected deterministic id ${expectedId}, got ${row.id}.`,
      );
    }
    const move = movesById.get(row.move_id);
    if (!move) {
      context.errors.push(
        `${relative(filePath)}: move machine ${label} references unseeded move_id ${row.move_id}.`,
      );
    }
    const versionGroup = versionGroupsById.get(row.version_group_id);
    if (!versionGroup) {
      context.errors.push(
        `${relative(filePath)}: move machine ${label} references unseeded version_group_id ${row.version_group_id}.`,
      );
    } else if (
      move &&
      versionGroup.generation_id < move.introduced_generation_id
    ) {
      context.errors.push(
        `${relative(filePath)}: move machine ${label} assigns move ${move.slug} before its introduced generation.`,
      );
    }
    if (!machineMethodIds.has(row.learn_method_id)) {
      context.errors.push(
        `${relative(filePath)}: move machine ${label} must use TM/HM/TR learn_method_id, got ${row.learn_method_id}.`,
      );
    }
    const labelPattern = methodLabelPatterns.get(row.learn_method_id);
    if (!labelPattern || !labelPattern.test(row.machine_label)) {
      const method =
        methodsById.get(row.learn_method_id)?.slug ?? row.learn_method_id;
      context.errors.push(
        `${relative(filePath)}: move machine ${label} has machine_label ${row.machine_label} that does not match method ${method}.`,
      );
    }
    if (row.game_id !== null) {
      if (!gamesById.has(row.game_id)) {
        context.errors.push(
          `${relative(filePath)}: move machine ${label} references unseeded game_id ${row.game_id}.`,
        );
      }
      if (!contentScopeKeys.has(`${row.game_id}/${row.version_group_id}`)) {
        context.errors.push(
          `${relative(filePath)}: move machine ${label} game_id/version_group_id ${row.game_id}/${row.version_group_id} is not a seeded game content scope.`,
        );
      }
    }
    if (
      move &&
      versionGroup &&
      !hasMoveAvailability(row.move_id, row.version_group_id, row.game_id)
    ) {
      context.errors.push(
        `${relative(filePath)}: move machine ${label} references move ${move.slug}, which is not available in version_group_id ${row.version_group_id}.`,
      );
    }
  }
  const machineRowsByVersionGroup = new Map();
  for (const { row } of rows) {
    if (!machineRowsByVersionGroup.has(row.version_group_id)) {
      machineRowsByVersionGroup.set(row.version_group_id, []);
    }
    machineRowsByVersionGroup.get(row.version_group_id).push(row);
  }
  for (const { row, filePath } of rows) {
    if (scopeOperation(row) !== "add") continue;
    const priorScopeIds = [
      ...collectVersionGroupClosureIds(
        versionGroupsById,
        dependencyRows,
        row.version_group_id,
      ),
    ].filter((versionGroupId) => versionGroupId !== row.version_group_id);
    const key = `${row.game_id ?? "vg"}/${row.learn_method_id}/${row.machine_label}`;
    for (const priorScopeId of priorScopeIds) {
      const duplicate = (
        machineRowsByVersionGroup.get(priorScopeId) ?? []
      ).find(
        (priorRow) =>
          `${priorRow.game_id ?? "vg"}/${priorRow.learn_method_id}/${priorRow.machine_label}` ===
          key,
      );
      if (duplicate) {
        context.errors.push(
          `${relative(filePath)}: move machine ${moveMachineRowLabel(row)} duplicates parent/dependency scope machine ${moveMachineRowLabel(duplicate)}; child content scopes should seed only delta rows unless using override/remove.`,
        );
        break;
      }
    }
  }
}

export function assertPokemonLearnsetRows(context, tableRows) {
  const rows = tableRows.get("reference.pokemon_learnsets") ?? [];
  if (rows.length === 0) return;
  const speciesRows = tableRows.get("reference.pokemon_species") ?? [];
  const formRows = tableRows.get("reference.pokemon_forms") ?? [];
  const moveRows = tableRows.get("reference.moves") ?? [];
  const versionGroupRows = tableRows.get("reference.version_groups") ?? [];
  const dependencyRows =
    tableRows.get("reference.content_scope_dependencies") ?? [];
  const gameRows = tableRows.get("reference.games") ?? [];
  const methodRows = tableRows.get("reference.learn_methods") ?? [];
  const itemRows = tableRows.get("reference.items") ?? [];
  const contentScopeRows = tableRows.get("reference.game_content_scopes") ?? [];
  const moveAvailabilityRows =
    tableRows.get("reference.move_availability") ?? [];
  const moveMachineRows = tableRows.get("reference.move_machines") ?? [];
  const speciesIds = new Set(speciesRows.map(({ row }) => row.id));
  const formKeys = new Set(
    formRows.map(({ row }) => `${row.species_id}/${row.id}`),
  );
  const movesById = mapRowsByColumn(moveRows, "id");
  const versionGroupsById = mapRowsByColumn(versionGroupRows, "id");
  const gamesById = mapRowsByColumn(gameRows, "id");
  const methodsById = mapRowsByColumn(methodRows, "id");
  const methodsBySlug = mapRowsByColumn(methodRows, "slug");
  const itemIds = new Set(itemRows.map(({ row }) => row.id));
  const contentScopeKeys = new Set(
    contentScopeRows.map(({ row }) => `${row.game_id}/${row.version_group_id}`),
  );
  const moveAvailabilityKeys = new Set(
    moveAvailabilityRows.map(
      ({ row }) =>
        `${row.move_id}/${row.version_group_id}/${row.game_id ?? "vg"}`,
    ),
  );
  const moveMachinesById = mapRowsByColumn(moveMachineRows, "id");
  const levelUpMethodId = methodsBySlug.get("level_up")?.id;
  const machineMethodPrefixes = new Map([
    [methodsBySlug.get("tm")?.id, /^TM[0-9]{2,3}$/],
    [methodsBySlug.get("hm")?.id, /^HM[0-9]{2}$/],
    [methodsBySlug.get("tr")?.id, /^TR[0-9]{2}$/],
  ]);
  const documentedExceptionMethodIds = new Set(
    [methodsBySlug.get("event")?.id, methodsBySlug.get("transfer")?.id].filter(
      (id) => id !== undefined,
    ),
  );
  const sourceVerifiedFingerprintsByVersionGroup = new Map([
    [
      1,
      {
        count: 4129,
        sha256:
          "b99a87973580eb670abbf80a52c3259a61d14ad3a42b8321dbcb35c1e80974fa",
      },
    ],
    [
      2,
      {
        count: 4153,
        sha256:
          "12e87c5256fffd6ac069dc33cb1ec95723c10edc28d80d179016f438c630caf5",
      },
    ],
    [
      3,
      {
        count: 9173,
        sha256:
          "379fdba56f7498a85c25b9f660e4eca6360055caff208ae8b4096b65d4f2eccd",
      },
    ],
    [
      4,
      {
        count: 9414,
        sha256:
          "54ea942cc3f733b7c2669b502cddcd5451d99eff10e37e740afc32a3a98ea54d",
      },
    ],
    [
      5,
      {
        count: 14030,
        sha256:
          "b2673387c4e43c7aba0fa17be93b8f72e8480119f4232fb24b9c35e2e2da2966",
      },
    ],
    [
      6,
      {
        count: 16460,
        sha256:
          "7d0e09465e3084c2f2ef4f788148a15c6bdb0f8e25f3fddb7306cedc1fa2c634",
      },
    ],
    [
      7,
      {
        count: 19325,
        sha256:
          "54464f7e6f8e5771381a0b91fc9e63753b3c559357af215f79c173dcd0b9f578",
      },
    ],
    [
      8,
      {
        count: 26222,
        sha256:
          "173f2fcce0b599320565912e30f86636fb7fd897f79286ac488142e9996ea679",
      },
    ],
    [
      9,
      {
        count: 30793,
        sha256:
          "e06c7bf0962bfeee395947e12395e798ac9c061bd1ca059a0dfdfd06562afe84",
      },
    ],
    [
      10,
      {
        count: 32113,
        sha256:
          "eb2800ac6b275bfce133794984766c6fab559884be29e346d86ff010ec01d3f3",
      },
    ],
    [
      11,
      {
        count: 33766,
        sha256:
          "dc684dd2334dc1576b9d3bd94863c4e17ee77ef6be92e2618a6f054dcc46b7b9",
      },
    ],
    [
      12,
      {
        count: 41299,
        sha256:
          "ac82d81e4e12deb9d20a2025c7f17a5943096705cc7ea0a453d394387456fea4",
      },
    ],
    [
      13,
      {
        count: 40556,
        sha256:
          "ae414113c721ac59b0df49935a85f250773d7482a517f327425d606f9e1f9796",
      },
    ],
    [
      14,
      {
        count: 49970,
        sha256:
          "acd8eb181c287bd9eaef7961a3d4bd680906d2ae572e12316e90e028fe11f591",
      },
    ],
    [
      15,
      {
        count: 44316,
        sha256:
          "1c8254b763592fb18a327c812c0be58ae3722d5ac674231951b316f59a2ebc3c",
      },
    ],
    [
      16,
      {
        count: 55040,
        sha256:
          "b69d42f5a4d9f9f51435b9ef53de16fa9fb11f822abb66f67b977595941ed8e0",
      },
    ],
    [
      17,
      {
        count: 5193,
        sha256:
          "c4c9a3967b88b9f356b3d9fc0c9e5dbe52f1fc81309d387d8770ae141f7d51b4",
      },
    ],
    [
      18,
      {
        count: 44550,
        sha256:
          "cf4264d38cce74dfbf89c08c792d53539770bdce3c384690ad67d5feb8c791c5",
      },
    ],
    [
      19,
      {
        count: 972,
        sha256:
          "e518a5addb0007d72c3f920e3573c163f7acea4a925c390427a759ac7bbe5027",
      },
    ],
    [
      21,
      {
        count: 27657,
        sha256:
          "2661c77eeabb4c762f0a892064519def1e2e2e3bd294f15c2c59ad8e94a0b9c1",
      },
    ],
    [
      22,
      {
        count: 6232,
        sha256:
          "dc7075ab9383eb3ad1feb7f954c0c0994e86f2ae5223c631879f97d21caf7f6c",
      },
    ],
    [
      23,
      {
        count: 47227,
        sha256:
          "b7f1680f99ccdeb96258bb834c2e49b5a42bcc8c6b3340606a56c0d3104c3212",
      },
    ],
    [
      24,
      {
        count: 2269,
        sha256:
          "37fa643e38a36b15f18c85d2e9c660c59c04767c2fc3c5cfb26df44b1d0d63bc",
      },
    ],
    [
      25,
      {
        count: 3326,
        sha256:
          "f6f2e29481922a1e67a7d9b1f3622e021769f99d8e7a4c5ef60fe59cd53ab9df",
      },
    ],
    [
      26,
      {
        count: 9085,
        sha256:
          "b2a6e266c641e1bb7914b42bd76b814fd2994026aea108ced8326e27f25cceae",
      },
    ],
    [
      27,
      {
        count: 8648,
        sha256:
          "eef8e02ca22e3bc596bd996271ace2cc2646e96b73dfbef1c949259f0d7ab60f",
      },
    ],
  ]);
  const learnsetSourceFingerprint = (learnsetRows) =>
    createHash("sha256")
      .update(
        learnsetRows
          .toSorted(
            (a, b) =>
              a.species_id - b.species_id ||
              a.form_id - b.form_id ||
              a.move_id - b.move_id ||
              a.version_group_id - b.version_group_id ||
              (a.game_id ?? 0) - (b.game_id ?? 0) ||
              a.learn_method_id - b.learn_method_id ||
              (a.level_learned_at ?? 0) - (b.level_learned_at ?? 0) ||
              (a.source_item_id ?? 0) - (b.source_item_id ?? 0) ||
              (a.move_machine_id ?? 0) - (b.move_machine_id ?? 0) ||
              sourceFingerprintString(a.condition_summary).localeCompare(
                sourceFingerprintString(b.condition_summary),
              ),
          )
          .map((row) =>
            [
              row.species_id,
              row.form_id,
              row.move_id,
              row.version_group_id,
              row.game_id ?? "vg",
              row.learn_method_id,
              row.level_learned_at ?? 0,
              row.source_item_id ?? 0,
              row.move_machine_id ?? 0,
              sourceFingerprintString(row.condition_summary),
            ].join("/"),
          )
          .join("|"),
      )
      .digest("hex");
  addCompositeDuplicateErrors(
    context,
    "reference.pokemon_learnsets",
    rows.filter(({ row }) => row.game_id === null),
    "species_id/form_id/move_id/version_group_id/learn_method_id/level/source_item/move_machine where game_id IS NULL",
    (row) =>
      `${row.species_id}/${row.form_id}/${row.move_id}/${row.version_group_id}/${row.learn_method_id}/${row.level_learned_at ?? 0}/${row.source_item_id ?? 0}/${row.move_machine_id ?? 0}`,
  );
  addCompositeDuplicateErrors(
    context,
    "reference.pokemon_learnsets",
    rows.filter(({ row }) => row.game_id !== null),
    "species_id/form_id/move_id/version_group_id/game_id/learn_method_id/level/source_item/move_machine where game_id IS NOT NULL",
    (row) =>
      `${row.species_id}/${row.form_id}/${row.move_id}/${row.version_group_id}/${row.game_id}/${row.learn_method_id}/${row.level_learned_at ?? 0}/${row.source_item_id ?? 0}/${row.move_machine_id ?? 0}`,
  );
  assertScopedContiguousSortOrder(
    context,
    "reference.pokemon_learnsets",
    rows,
    "species_id/form_id/version_group_id/game_id",
    (row) =>
      `${row.species_id}/${row.form_id}/${row.version_group_id}/${row.game_id ?? "vg"}`,
  );
  const hasMoveAvailability = (moveId, versionGroupId, gameId) => {
    for (const currentVersionGroupId of collectVersionGroupClosureIds(
      versionGroupsById,
      dependencyRows,
      versionGroupId,
    )) {
      if (
        moveAvailabilityKeys.has(
          `${moveId}/${currentVersionGroupId}/${gameId ?? "vg"}`,
        )
      )
        return true;
      if (moveAvailabilityKeys.has(`${moveId}/${currentVersionGroupId}/vg`))
        return true;
    }
    return false;
  };
  for (const { row, filePath } of rows) {
    const label = pokemonLearnsetRowLabel(row);
    if (!speciesIds.has(row.species_id)) {
      context.errors.push(
        `${relative(filePath)}: Pokémon learnset row ${label} references unseeded species_id ${row.species_id}.`,
      );
    }
    if (!formKeys.has(`${row.species_id}/${row.form_id}`)) {
      context.errors.push(
        `${relative(filePath)}: Pokémon learnset row ${label} has invalid species/form pair ${row.species_id}/${row.form_id}.`,
      );
    }
    const move = movesById.get(row.move_id);
    if (!move) {
      context.errors.push(
        `${relative(filePath)}: Pokémon learnset row ${label} references unseeded move_id ${row.move_id}.`,
      );
    }
    const versionGroup = versionGroupsById.get(row.version_group_id);
    if (!versionGroup) {
      context.errors.push(
        `${relative(filePath)}: Pokémon learnset row ${label} references unseeded version_group_id ${row.version_group_id}.`,
      );
    } else if (
      move &&
      versionGroup.generation_id < move.introduced_generation_id
    ) {
      context.errors.push(
        `${relative(filePath)}: Pokémon learnset row ${label} teaches move ${move.slug} before its introduced generation.`,
      );
    }
    const method = methodsById.get(row.learn_method_id);
    if (!method) {
      context.errors.push(
        `${relative(filePath)}: Pokémon learnset row ${label} references unseeded learn_method_id ${row.learn_method_id}.`,
      );
      continue;
    }
    if (
      row.learn_method_id === levelUpMethodId &&
      row.level_learned_at === null
    ) {
      context.errors.push(
        `${relative(filePath)}: level-up learnset row ${label} must set level_learned_at.`,
      );
    }
    if (
      row.learn_method_id !== levelUpMethodId &&
      row.level_learned_at !== null
    ) {
      context.errors.push(
        `${relative(filePath)}: non-level learnset row ${label} (${method.slug}) must not set level_learned_at.`,
      );
    }
    const machinePattern = machineMethodPrefixes.get(row.learn_method_id);
    if (machinePattern) {
      if (row.move_machine_id === null) {
        context.errors.push(
          `${relative(filePath)}: ${method.slug} learnset row ${label} must set move_machine_id.`,
        );
      } else {
        const machine = moveMachinesById.get(row.move_machine_id);
        if (!machine) {
          context.errors.push(
            `${relative(filePath)}: ${method.slug} learnset row ${label} references unseeded move_machine_id ${row.move_machine_id}.`,
          );
        } else {
          if (!machinePattern.test(machine.machine_label)) {
            context.errors.push(
              `${relative(filePath)}: ${method.slug} learnset row ${label} references machine ${machine.machine_label}, which does not match the learn method.`,
            );
          }
          if (machine.move_id !== row.move_id) {
            context.errors.push(
              `${relative(filePath)}: ${method.slug} learnset row ${label} move_id ${row.move_id} does not match machine move_id ${machine.move_id}.`,
            );
          }
          const machineVersionGroupIds = collectVersionGroupClosureIds(
            versionGroupsById,
            dependencyRows,
            row.version_group_id,
          );
          if (!machineVersionGroupIds.has(machine.version_group_id)) {
            context.errors.push(
              `${relative(filePath)}: ${method.slug} learnset row ${label} version_group_id ${row.version_group_id} cannot use machine version_group_id ${machine.version_group_id}; machine must be in the resolved content-scope closure.`,
            );
          }
          if (machine.game_id !== row.game_id) {
            context.errors.push(
              `${relative(filePath)}: ${method.slug} learnset row ${label} game_id ${row.game_id ?? "vg"} does not match machine game_id ${machine.game_id ?? "vg"}.`,
            );
          }
          if (machine.learn_method_id !== row.learn_method_id) {
            context.errors.push(
              `${relative(filePath)}: ${method.slug} learnset row ${label} learn_method_id ${row.learn_method_id} does not match machine learn_method_id ${machine.learn_method_id}.`,
            );
          }
        }
      }
      if (row.source_item_id !== null) {
        context.errors.push(
          `${relative(filePath)}: ${method.slug} learnset row ${label} must not set source_item_id; use move_machine_id for machines.`,
        );
      }
    } else if (row.move_machine_id !== null) {
      context.errors.push(
        `${relative(filePath)}: non-machine learnset row ${label} (${method.slug}) must not set move_machine_id.`,
      );
    }
    if (row.source_item_id !== null && !itemIds.has(row.source_item_id)) {
      context.errors.push(
        `${relative(filePath)}: Pokémon learnset row ${label} references unseeded source_item_id ${row.source_item_id}.`,
      );
    }
    if (row.game_id !== null) {
      if (!gamesById.has(row.game_id)) {
        context.errors.push(
          `${relative(filePath)}: Pokémon learnset row ${label} references unseeded game_id ${row.game_id}.`,
        );
      }
      if (!contentScopeKeys.has(`${row.game_id}/${row.version_group_id}`)) {
        context.errors.push(
          `${relative(filePath)}: Pokémon learnset row ${label} game_id/version_group_id ${row.game_id}/${row.version_group_id} is not a seeded game content scope.`,
        );
      }
    }
    if (
      move &&
      versionGroup &&
      !hasMoveAvailability(row.move_id, row.version_group_id, row.game_id)
    ) {
      if (
        !documentedExceptionMethodIds.has(row.learn_method_id) ||
        row.condition_summary === null
      ) {
        context.errors.push(
          `${relative(filePath)}: Pokémon learnset row ${label} teaches unavailable move ${move.slug} in version_group_id ${row.version_group_id}; event/transfer exceptions need condition_summary.`,
        );
      }
    }
  }
  const learnsetRowsByVersionGroup = new Map();
  const learnsetDeltaKey = (row) => {
    const machineLabel =
      row.move_machine_id === null
        ? "no-machine"
        : (moveMachinesById.get(row.move_machine_id)?.machine_label ??
          row.move_machine_id);
    return [
      row.species_id,
      row.form_id,
      row.move_id,
      row.game_id ?? "vg",
      row.learn_method_id,
      row.level_learned_at ?? 0,
      row.source_item_id ?? 0,
      machineLabel,
      row.condition_summary ?? "",
    ].join("/");
  };
  for (const { row } of rows) {
    if (!learnsetRowsByVersionGroup.has(row.version_group_id)) {
      learnsetRowsByVersionGroup.set(row.version_group_id, []);
    }
    learnsetRowsByVersionGroup.get(row.version_group_id).push(row);
  }
  /* Built once per scope: an expansion looks up every row it adds in its parents. */
  const learnsetRowsByDeltaKey = new Map();
  const getLearnsetRowsByDeltaKey = (versionGroupId) => {
    if (!learnsetRowsByDeltaKey.has(versionGroupId)) {
      const rowsByKey = new Map();
      for (const row of learnsetRowsByVersionGroup.get(versionGroupId) ?? []) {
        const key = learnsetDeltaKey(row);
        if (!rowsByKey.has(key)) rowsByKey.set(key, row);
      }
      learnsetRowsByDeltaKey.set(versionGroupId, rowsByKey);
    }
    return learnsetRowsByDeltaKey.get(versionGroupId);
  };
  const seededVersionGroupIds = new Set(
    versionGroupRows.map(({ row }) => row.id),
  );
  for (const versionGroupId of learnsetRowsByVersionGroup.keys()) {
    if (
      !sourceVerifiedFingerprintsByVersionGroup.has(versionGroupId) &&
      seededVersionGroupIds.has(versionGroupId)
    ) {
      context.errors.push(
        "reference.pokemon_learnsets: unexpected rows for version_group_id " +
          versionGroupId +
          ". Learnset scope should be added only with an explicit source decision and pinned fingerprint.",
      );
    }
  }
  for (const [
    versionGroupId,
    expectedFingerprint,
  ] of sourceVerifiedFingerprintsByVersionGroup.entries()) {
    const scopedRows = learnsetRowsByVersionGroup.get(versionGroupId) ?? [];
    const actualCount = scopedRows.length;
    const actualFingerprint = learnsetSourceFingerprint(scopedRows);
    if (
      actualCount !== expectedFingerprint.count ||
      actualFingerprint !== expectedFingerprint.sha256
    ) {
      context.errors.push(
        `reference.pokemon_learnsets: version_group_id ${versionGroupId} source-verified learnset fingerprint expected ${expectedFingerprint.count}/${expectedFingerprint.sha256}, got ${actualCount}/${actualFingerprint}.`,
      );
    }
  }
  for (const { row, filePath } of rows) {
    if (scopeOperation(row) !== "add") continue;
    const priorScopeIds = [
      ...collectVersionGroupClosureIds(
        versionGroupsById,
        dependencyRows,
        row.version_group_id,
      ),
    ].filter((versionGroupId) => versionGroupId !== row.version_group_id);
    const key = learnsetDeltaKey(row);
    for (const priorScopeId of priorScopeIds) {
      const duplicate = getLearnsetRowsByDeltaKey(priorScopeId).get(key);
      if (duplicate) {
        context.errors.push(
          `${relative(filePath)}: Pokémon learnset row ${pokemonLearnsetRowLabel(row)} duplicates parent/dependency scope row ${pokemonLearnsetRowLabel(duplicate)}; child content scopes should seed only delta rows unless using override/remove.`,
        );
        break;
      }
    }
  }
}

export function assertPokemonAvailabilityRows(context, tableRows) {
  const rows = tableRows.get("reference.pokemon_availability") ?? [];
  const speciesRows = tableRows.get("reference.pokemon_species") ?? [];
  const formRows = tableRows.get("reference.pokemon_forms") ?? [];
  const versionGroups = tableRows.get("reference.version_groups") ?? [];
  const games = tableRows.get("reference.games") ?? [];
  const methods = tableRows.get("reference.availability_methods") ?? [];
  const contentScopes = tableRows.get("reference.game_content_scopes") ?? [];
  const speciesIds = new Set(speciesRows.map(({ row }) => row.id));
  const formKeys = new Set(
    formRows.map(({ row }) => `${row.species_id}/${row.id}`),
  );
  const versionGroupIds = new Set(versionGroups.map(({ row }) => row.id));
  const gamesById = mapRowsByColumn(games, "id");
  const methodIds = new Set(methods.map(({ row }) => row.id));
  const contentScopeKeys = new Set(
    contentScopes.map(({ row }) => `${row.game_id}/${row.version_group_id}`),
  );
  const sourceVerifiedFingerprintsByVersionGroup = new Map([
    [
      1,
      {
        count: 173,
        sha256:
          "c4108ca9ffb7c04f9614be69cea28f6c2dce4425e963b16e3f4a4f38e7c6f332",
      },
    ],
    [
      2,
      {
        count: 151,
        sha256:
          "37a368d848199d76f49715b9f6c5a9a4180a6b9cf56f3b26f8800d7e7275b754",
      },
    ],
    [
      3,
      {
        count: 300,
        sha256:
          "0a6260de6ec465aa0c54b3af32746ed3238ff3c61352c9511ec6b6d45501e89d",
      },
    ],
    [
      4,
      {
        count: 276,
        sha256:
          "137a67f695b26a9b61051a80c0c3607eae4175a0f062821986c83ce118b90519",
      },
    ],
    [
      5,
      {
        count: 429,
        sha256:
          "70508d92888e67f38fb43525acc7a4f1503469f3eb72e599e974adf3696cad11",
      },
    ],
    [
      6,
      {
        count: 459,
        sha256:
          "83a48967b73d315d7d0e3a90d79894185756b60aa779a6cdf263985714e19f7a",
      },
    ],
    [
      7,
      {
        count: 415,
        sha256:
          "4137aa1b43257cea8ee42a8113e5feb3f48e5ce6b77aab8e817fd36d28c5fc06",
      },
    ],
    [
      8,
      {
        count: 592,
        sha256:
          "af393e4120e51c51f0e9d55a4f99919e8821e22e6ce1cbb44742523ab6071e08",
      },
    ],
    [
      9,
      {
        count: 552,
        sha256:
          "8b7c3531a1058e39f7876a63acf8554e5b7cd44958bd5f6c9bda4f9fc7ba0204",
      },
    ],
    [
      10,
      {
        count: 593,
        sha256:
          "60c754b42a71450af235aac2f0b942c4992208f9b6927ce33d597a93765fca76",
      },
    ],
    [
      11,
      {
        count: 855,
        sha256:
          "03e0a0791afba2ba8cf54442602c1397d39cfe0ec8f88606280c60efb9c190df",
      },
    ],
    [
      12,
      {
        count: 781,
        sha256:
          "efb39d12d30601e52acd5e40979990c9e5ad14dc21fd31f8e9554f66a9890bf4",
      },
    ],
    [
      13,
      {
        count: 887,
        sha256:
          "a754cf425eae8debfb6cf1214ad92f221a30d26586c4ddb7ae96810f7a1e461d",
      },
    ],
    [
      14,
      {
        count: 889,
        sha256:
          "0497ce91020b9d15e6d5e0c15c866c16b826c14a483adc146269f295976cc0cd",
      },
    ],
    [
      15,
      {
        count: 1016,
        sha256:
          "49e448997d8cc87dbf5a812307df3146d923b82967b63c0cfb11328c60a32385",
      },
    ],
    [
      16,
      {
        count: 1039,
        sha256:
          "8942ee47814ad42d3eeef5b3fdecbd857ac3ec9c97eb355ccf4cee867314db26",
      },
    ],
    [
      17,
      {
        count: 212,
        sha256:
          "2e31b6b352623931c9ce443b0621eb149870d367558e471eeb19d6b09a296f83",
      },
    ],
    [
      18,
      {
        count: 654,
        sha256:
          "052d6ce0b3d86e2bea05cb12a1d850be18362e97188c65239167cbaf83ff1776",
      },
    ],
    [
      19,
      {
        count: 231,
        sha256:
          "56ee8b6f97be9652fdca37005ee03c4b8e7bf8c1691006f77022be147041ea72",
      },
    ],
    [
      20,
      {
        count: 342,
        sha256:
          "b33e825dfd9a387b8f68ac30f0fbc3720250b94cbeede3f99e5fbe429c723f0e",
      },
    ],
    [
      21,
      {
        count: 608,
        sha256:
          "836c139217dc2d41b2535474a3f3499072b50284852ae1f92157b2e2fd720b00",
      },
    ],
    [
      22,
      {
        count: 309,
        sha256:
          "7d9254a7a76ba6842a18f278caea8d9183378f9a2867c083154c9379b7434cd3",
      },
    ],
    [
      23,
      {
        count: 743,
        sha256:
          "7689285f985aa5a8210e4de676494f4bb9b9d571d226c31e7ea5aafa8f204ec8",
      },
    ],
    [
      24,
      {
        count: 230,
        sha256:
          "70671e731106d62783b9c634d61b4cc6e3fadfdd907086bbcb9a3c30a5bca0ee",
      },
    ],
    [
      25,
      {
        count: 319,
        sha256:
          "d0ff311172dfe4e348c6d5b4cca50af8b57dae7105acec58a92e094acceaa3de",
      },
    ],
    [
      26,
      {
        count: 294,
        sha256:
          "51ef0ca13d96f5687658736964b89b67f200071c7af39c9c1629c8fe07774c9b",
      },
    ],
    [
      27,
      {
        count: 158,
        sha256:
          "dc1b215e8e1e302734dc8caf5452de82503f12eb7cb51a63051d3d3693b5386e",
      },
    ],
  ]);
  const pokemonAvailabilitySourceFingerprint = (availabilityRows) =>
    sourceVerifiedRowsetFingerprint(
      availabilityRows,
      [
        "species_id",
        "form_id",
        "version_group_id",
        "game_id",
        "availability_method_id",
        "scope_operation",
        "notes",
      ],
      compareRowsByColumns([
        "species_id",
        "form_id",
        "game_id",
        "availability_method_id",
        "scope_operation",
        "notes",
      ]),
    );
  const rowsByVersionGroup = new Map();
  for (const { row } of rows) {
    if (!rowsByVersionGroup.has(row.version_group_id))
      rowsByVersionGroup.set(row.version_group_id, []);
    rowsByVersionGroup.get(row.version_group_id).push({
      row: {
        ...row,
        scope_operation: scopeOperation(row),
        notes: row.notes ?? null,
      },
    });
  }
  for (const [versionGroupId, scopedRows] of rowsByVersionGroup.entries()) {
    const actualCount = scopedRows.length;
    const actualFingerprint = pokemonAvailabilitySourceFingerprint(scopedRows);
    const expectedFingerprint =
      sourceVerifiedFingerprintsByVersionGroup.get(versionGroupId);
    if (!expectedFingerprint) {
      context.errors.push(
        `reference.pokemon_availability: unexpected rows for version_group_id ${versionGroupId}; add an explicit source-verified Pokémon availability fingerprint. Got ${actualCount}/${actualFingerprint}.`,
      );
      continue;
    }
    if (
      actualCount !== expectedFingerprint.count ||
      actualFingerprint !== expectedFingerprint.sha256
    ) {
      context.errors.push(
        `reference.pokemon_availability: version_group_id ${versionGroupId} source-verified Pokémon availability fingerprint expected ${expectedFingerprint.count}/${expectedFingerprint.sha256}, got ${actualCount}/${actualFingerprint}.`,
      );
    }
  }
  addCompositeDuplicateErrors(
    context,
    "reference.pokemon_availability",
    rows.filter(({ row }) => row.game_id === null),
    "species_id/form_id/version_group_id/availability_method_id where game_id IS NULL",
    (row) =>
      `${row.species_id}/${row.form_id}/${row.version_group_id}/${row.availability_method_id}`,
  );
  addCompositeDuplicateErrors(
    context,
    "reference.pokemon_availability",
    rows.filter(({ row }) => row.game_id !== null),
    "species_id/form_id/version_group_id/game_id/availability_method_id where game_id IS NOT NULL",
    (row) =>
      `${row.species_id}/${row.form_id}/${row.version_group_id}/${row.game_id}/${row.availability_method_id}`,
  );
  for (const { row, filePath } of rows) {
    const label = pokemonAvailabilityRowLabel(row);
    if (!speciesIds.has(row.species_id)) {
      context.errors.push(
        `${relative(filePath)}: Pokémon availability row ${label} references unseeded species_id ${row.species_id}.`,
      );
    }
    if (!formKeys.has(`${row.species_id}/${row.form_id}`)) {
      context.errors.push(
        `${relative(filePath)}: Pokémon availability row ${label} has invalid species/form pair ${row.species_id}/${row.form_id}.`,
      );
    }
    if (!versionGroupIds.has(row.version_group_id)) {
      context.errors.push(
        `${relative(filePath)}: Pokémon availability row ${label} references unseeded version_group_id ${row.version_group_id}.`,
      );
    }
    if (!methodIds.has(row.availability_method_id)) {
      context.errors.push(
        `${relative(filePath)}: Pokémon availability row ${label} references unseeded availability_method_id ${row.availability_method_id}.`,
      );
    }
    if (row.game_id !== null) {
      const game = gamesById.get(row.game_id);
      if (!game) {
        context.errors.push(
          `${relative(filePath)}: Pokémon availability row ${label} references unseeded game_id ${row.game_id}.`,
        );
      }
      if (!contentScopeKeys.has(`${row.game_id}/${row.version_group_id}`)) {
        context.errors.push(
          `${relative(filePath)}: Pokémon availability row ${label} game_id/version_group_id ${row.game_id}/${row.version_group_id} is not a seeded game content scope.`,
        );
      }
    }
  }
}

/*
 * Availability groups: Pokémon one save can hold only one of. Each group has
 * members, a pick-one group at least two, and every member is a seeded form
 * the group's version group hands out (it has an availability row there).
 */
export function assertPokemonAvailabilityGroupRows(context, tableRows) {
  const groups = tableRows.get("reference.pokemon_availability_groups") ?? [];
  const members =
    tableRows.get("reference.pokemon_availability_group_members") ?? [];
  const versionGroupIds = new Set(
    (tableRows.get("reference.version_groups") ?? []).map(({ row }) => row.id),
  );
  const availableKeys = new Set(
    (tableRows.get("reference.pokemon_availability") ?? [])
      .filter(({ row }) => row.scope_operation !== "remove")
      .map(
        ({ row }) => `${row.version_group_id}/${row.species_id}/${row.form_id}`,
      ),
  );
  const groupsById = mapRowsByColumn(groups, "id");
  const memberCountByGroupId = new Map();

  for (const { row, filePath } of groups) {
    if (!versionGroupIds.has(row.version_group_id)) {
      context.errors.push(
        `${relative(filePath)}: reference.pokemon_availability_groups row ${row.slug} references unseeded version_group_id ${row.version_group_id}.`,
      );
    }
  }

  for (const { row, filePath } of members) {
    const group = groupsById.get(row.group_id);

    if (!group) {
      context.errors.push(
        `${relative(filePath)}: reference.pokemon_availability_group_members row ${row.group_id}/${row.form_id} references unseeded group_id ${row.group_id}.`,
      );
      continue;
    }

    memberCountByGroupId.set(
      row.group_id,
      (memberCountByGroupId.get(row.group_id) ?? 0) + 1,
    );

    if (
      !availableKeys.has(
        `${group.version_group_id}/${row.species_id}/${row.form_id}`,
      )
    ) {
      context.errors.push(
        `${relative(filePath)}: reference.pokemon_availability_group_members row ${row.group_id}/${row.form_id} is a form version group ${group.version_group_id} doesn't hand out (no pokemon_availability row).`,
      );
    }
  }

  for (const { row, filePath } of groups) {
    const count = memberCountByGroupId.get(row.id) ?? 0;
    const minimum = row.kind === "pick-one" ? 2 : 1;

    if (count < minimum) {
      context.errors.push(
        `${relative(filePath)}: reference.pokemon_availability_groups row ${row.slug} (${row.kind}) has ${count} members; it needs at least ${minimum}.`,
      );
    }
  }
}
