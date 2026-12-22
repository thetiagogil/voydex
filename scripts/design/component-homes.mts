import type { CatalogueFamily } from "@/features/system/catalogue/types";

import { sharedComponentsDir } from "./shared-components.mjs";

/* The primitives keep one folder, whatever their family. */
const primitivesDir = `${sharedComponentsDir}/ui`;

/*
 * The rows that sit in another family than their component's folder, so the
 * list, the gallery and the code keep the same order. A row's main component
 * decides, its parts may come from beside it.
 */
export const findMisplaced = (
  catalogue: readonly CatalogueFamily[],
  files: ReadonlyMap<string, string>,
) =>
  catalogue.flatMap((family) =>
    family.entries.flatMap(({ names: [name] }) => {
      const file = name ? files.get(name) : undefined;

      return !file ||
        file.startsWith(`${family.home}/`) ||
        file.startsWith(`${primitivesDir}/`)
        ? []
        : [{ family: family.title, file, name }];
    }),
  );
