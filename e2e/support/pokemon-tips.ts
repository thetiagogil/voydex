import { expect, type Page } from "@playwright/test";

/*
 * The one rule for Pokémon (#428): hovering a Pokémon's picture, anywhere,
 * shows its Pokémon tip. The only pictures left out say why in
 * `data-no-pokemon-tip`: a card or row that already prints its name and
 * every type, one a tip round it covers, the head of its own page or
 * sheet, a trainer's icon, art.
 *
 * Reads every Pokémon picture on the page, sorts them by the kind of
 * place they sit in (the classes of their nearest parents), hovers the
 * first of each kind and lists the kinds whose hover opened no Pokémon
 * tip. A picture inside an open dialog or sheet is left to the test that
 * opens it.
 */
/*
 * One picture of each kind the rule asks a tip of, each marked with
 * `data-tip-probe` to hover. A test waits for this to find some before it
 * checks a page, so a page still drawing can't pass with nothing checked.
 */
export const listPokemonPictureKinds = (page: Page) =>
  page.evaluate(() => {
    const kindOf = (element: Element) => {
      const parts: string[] = [];
      let current: Element | null = element;

      for (let depth = 0; depth < 4 && current; depth += 1) {
        parts.push(
          `${current.tagName.toLowerCase()}.${[...current.classList]
            .slice(0, 4)
            .join(".")}`,
        );
        current = current.parentElement;
      }

      return parts.join(" < ");
    };
    const found = new Map<string, string>();

    document
      .querySelectorAll<HTMLImageElement>('img[src*="/pokemon/"]')
      .forEach((image, index) => {
        const box = image.getBoundingClientRect();

        if (
          box.width < 8 ||
          image.closest("[data-no-pokemon-tip]") ||
          image.closest('[role="dialog"]') ||
          image.closest('[data-slot="tooltip-content"]')
        ) {
          return;
        }

        const kind = kindOf(image);

        if (!found.has(kind)) {
          image.setAttribute("data-tip-probe", String(index));
          found.set(kind, String(index));
        }
      });

    return [...found].map(([kind, probe]) => ({ kind, probe }));
  });

export const findPokemonWithoutTip = async (page: Page) => {
  const kinds = await listPokemonPictureKinds(page);
  const missing: string[] = [];

  for (const { kind, probe } of kinds) {
    const picture = page.locator(`[data-tip-probe="${probe}"]`);

    await page.mouse.move(0, 0);
    await expect(page.locator('[data-slot="tooltip-content"]')).toHaveCount(0);
    await picture.scrollIntoViewIfNeeded();
    /* Under whatever covers it, as a pointer would be: a card's link. */
    await picture.hover({ force: true });

    const tip = page.locator(
      '[data-slot="tooltip-content"] [data-pokemon-tip]',
    );

    try {
      await expect(tip).toBeVisible({ timeout: 2_000 });
    } catch {
      missing.push(kind);
    }
  }

  await page.mouse.move(0, 0);

  return missing;
};
