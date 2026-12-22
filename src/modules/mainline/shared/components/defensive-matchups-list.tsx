"use client";

import { useState } from "react";

import type {
  TypeMatchupMember,
  TypeMatchupRow,
} from "@/modules/mainline/shared/data/type-matchup-rows";
import { MatchupMemberSprite } from "@/modules/mainline/shared/components/matchup-member-sprite";
import {
  TypeMatchupCell,
  TypeMatchupPressureTag,
} from "@/modules/mainline/shared/components/type-matchup-cell";
import { TypeName } from "@/modules/mainline/shared/components/type-name";
import { TypeTallyStrip } from "@/modules/mainline/shared/components/type-tally-strip";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/components/ui/accordion";
import { TextLink } from "@/shared/components/actions/text-link";
import { cn } from "@/shared/utils/cn";

/*
 * Phones: one row per attacking type, with its tally and how many are weak
 * and how many resist; a row opens in place to show every Pokémon and its
 * multiplier (v3 `.mx-list`). It shows only the types to watch (the ones
 * tagged Pressure) until See all opens every one, so the list is the
 * answer, not eighteen rows to read through.
 */
export const DefensiveMatchupsList = ({
  className,
  members,
  rows,
}: {
  className?: string;
  members: TypeMatchupMember[];
  rows: TypeMatchupRow[];
}) => {
  const [showAll, setShowAll] = useState(false);
  const toWatch = rows.filter((row) => row.isPressure);
  const shownRows = showAll ? rows : toWatch;
  const canFold = toWatch.length < rows.length;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {shownRows.length ? null : (
        <p className="text-ink-2 copy-note">
          No type to watch: none is super effective on two of the team.
        </p>
      )}
      <Accordion multiple className="gap-1.5">
        {shownRows.map((row) => {
          const resistTotal = row.resistCount + row.immuneCount;

          return (
            <AccordionItem
              key={row.attackingType.slug}
              value={row.attackingType.slug}
              className="tile p-0 not-last:border-b-0"
            >
              {/*
               * Each row heads one level below the section titles. The chevron
               * fills the grid's one open cell, top right.
               */}
              <AccordionTrigger
                headingLevel={4}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-1 rounded-sm px-3"
              >
                <span className="col-start-1 row-start-1 flex min-w-0 flex-wrap items-center gap-1">
                  <TypeName type={row.attackingType} />
                  {row.isPressure ? <TypeMatchupPressureTag /> : null}
                </span>
                <span className="text-13 col-start-1 row-start-2 flex items-center gap-3 pl-7.75 whitespace-nowrap tabular-nums">
                  <TypeTallyStrip cells={row.cells} />
                  <span className={cn(row.weakCount >= 2 && "text-danger")}>
                    {row.weakCount} weak
                  </span>
                  <span className={cn(resistTotal >= 2 && "text-ok")}>
                    {resistTotal} resist
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="grid grid-cols-3 gap-x-1.5 gap-y-2 px-2.5 pt-0.5 pb-3">
                {row.cells.map((cell, index) => {
                  const member = members[index];

                  return member ? (
                    <div
                      key={cell.memberId}
                      className="text-12 flex min-w-0 flex-col items-center gap-1 text-center"
                    >
                      <MatchupMemberSprite
                        member={member}
                        className="size-11"
                      />
                      <b className="text-ink w-full truncate font-extrabold">
                        {cell.memberName}
                      </b>
                      <TypeMatchupCell cell={cell} />
                    </div>
                  ) : null;
                })}
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
      {canFold ? (
        <TextLink
          arrow={showAll ? undefined : "forward"}
          aria-expanded={showAll}
          onClick={() => setShowAll((current) => !current)}
          className="self-start"
        >
          {showAll ? "Only the types to watch" : `See all ${rows.length} types`}
        </TextLink>
      ) : null}
    </div>
  );
};
