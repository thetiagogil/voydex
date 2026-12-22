"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";

import { TextLink } from "@/shared/components/actions/text-link";

/*
 * A list said in a sentence, cut short where it runs long: "Route 1,
 * Route 2, Route 22 and 4 more". The count is a link that opens the rest
 * right there, so the sentence grows by a line and nothing floats over it.
 * Use it where a longer line moves nothing beside it (a sheet, a note). Where
 * it would (a card kept level with its neighbour), the count opens a tip
 * instead (`MoreTip`). One more is never cut: it shows as itself.
 */
export const CutList = ({
  items,
  join = "and",
  noun,
  shown,
}: {
  /* Each with its own key, in order. */
  items: readonly { key: string; node: ReactNode }[];
  /* The word before the last item: "and" for all of them, "or" for any. */
  join?: "and" | "or";
  /* What the items are, for the link's name: "places", read "4 more places". */
  noun: string;
  /* How many show before the count. */
  shown: number;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const firstAddedRef = useRef<HTMLSpanElement>(null);
  const rest = items.length - shown;
  const isCut = !isOpen && rest > 1;
  const visible = isCut ? items.slice(0, shown) : items;

  /* The link leaves the page once pressed: the focus goes on to what it added. */
  useEffect(() => {
    if (isOpen) firstAddedRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  return (
    <>
      {visible.map((item, index) => (
        <Fragment key={item.key}>
          {index === 0
            ? null
            : index === visible.length - 1 && !isCut
              ? ` ${join} `
              : ", "}
          {/* An item stays whole on its line: never "Route" over "21". */}
          <span
            ref={isOpen && index === shown ? firstAddedRef : undefined}
            tabIndex={isOpen && index === shown ? -1 : undefined}
            className="whitespace-nowrap outline-none"
          >
            {item.node}
          </span>
        </Fragment>
      ))}
      {isCut ? (
        <>
          {` ${join} `}
          <TextLink
            aria-label={`${rest} more ${noun}`}
            className="relative max-md:after:absolute max-md:after:-inset-x-1 max-md:after:-inset-y-3.25 max-md:after:content-['']"
            onClick={() => setIsOpen(true)}
          >
            {`${rest} more`}
          </TextLink>
        </>
      ) : null}
    </>
  );
};
