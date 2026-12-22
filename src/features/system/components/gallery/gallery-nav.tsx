"use client";

import { useRouter } from "next/navigation";

import { SelectControl } from "@/shared/components/fields/select-control";
import { SideNavLink } from "@/shared/components/page/side-nav-link";

import { toFamilyHref } from "./gallery-address";

export type GalleryPlace = { id: string; title: string };

/*
 * The switch between families: a list that stays beside the page on a wide
 * screen, one picker at the top below it.
 */
export const GalleryNav = ({
  current,
  places,
}: {
  current: string;
  places: readonly GalleryPlace[];
}) => {
  const router = useRouter();

  return (
    <nav aria-label="Families" className="lg:sticky-column">
      <div className="lg:hidden">
        <SelectControl
          ariaLabel="Family"
          placeholder="Pick a family"
          value={current}
          onValueChange={(id) => router.push(toFamilyHref(id))}
          options={places.map(({ id, title }) => ({ label: title, value: id }))}
        />
      </div>
      <ul className="grid gap-1 max-lg:hidden">
        {places.map(({ id, title }) => (
          <li key={id}>
            <SideNavLink
              href={toFamilyHref(id)}
              current={id === current}
              onClick={(event) => {
                /* Another tab or window stays the browser's. */
                if (event.metaKey || event.ctrlKey || event.shiftKey) return;

                event.preventDefault();
                router.push(toFamilyHref(id));
              }}
            >
              {title}
            </SideNavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};
