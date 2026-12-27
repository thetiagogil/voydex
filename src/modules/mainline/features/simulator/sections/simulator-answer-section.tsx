"use client";

import { useMemo } from "react";

import { tourTarget } from "@/config/tour";
import type { SimulatorAnswerState } from "@/modules/mainline/features/simulator/client/use-simulator-answer";
import {
  describeAnswer,
  describeChance,
  describeReason,
  formatChance,
  getChanceTone,
  getTheirChance,
  toSimulatorFight,
} from "@/modules/mainline/features/simulator/data/simulator-answer";
import type { SimulatorFighter } from "@/modules/mainline/features/simulator/data/simulator-battle";
import {
  sideColours,
  sideTitles,
} from "@/modules/mainline/features/simulator/data/simulator-sides";
import type { SimulatorSideKey } from "@/modules/mainline/features/simulator/types";
import { StoryBattleReplay } from "@/modules/mainline/public-simulator-sources";
import type { BattleGame } from "@/modules/reference/features/battle-estimate/types";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { TextLink } from "@/shared/components/actions/text-link";
import { DetailSectionCard } from "@/shared/components/surfaces/detail-section-card";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Meter } from "@/shared/components/ui/meter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { cn } from "@/shared/utils/cn";

const sideInkClassNames: Record<SimulatorSideKey, string> = {
  theirs: "text-side-theirs-ink",
  yours: "text-side-yours-ink",
};

/* A Pokémon of the battle, small, on its side's colour. */
const FighterPicture = ({
  fighter,
  side,
}: {
  fighter: SimulatorFighter;
  side: SimulatorSideKey;
}) => (
  <PokemonAvatar
    className="size-9"
    colour={sideColours[side]}
    imageUrl={fighter.form.imageUrl}
    name={fighter.name}
    detail={`Lv. ${fighter.side.pokemon.level}`}
    typeSlugs={fighter.form.types.map((type) => type.slug)}
  />
);

/* One end of the bar: whose it is and its chance. */
const VerdictEnd = ({
  chance,
  side,
}: {
  chance: number;
  side: SimulatorSideKey;
}) => (
  <p
    aria-hidden
    className={cn(
      "flex flex-col",
      sideInkClassNames[side],
      side === "theirs" && "col-start-3 items-end text-right",
    )}
  >
    <span className="copy-label">{sideTitles[side]}</span>
    <span className="figure tabular-nums">{formatChance(chance)}</span>
  </p>
);

/*
 * Who wins, first on the page so it stays in view as you build: one bar
 * pulled between the two teams' colours with each one's chance at its end,
 * the answer in words, and why. A change to the setup keeps the last
 * answer, faded, until the new one is in. The battle itself opens from here,
 * turn by turn, as in Story.
 */
export const SimulatorVerdictSection = ({
  game,
  state: { answer, retry, status },
}: {
  game: BattleGame;
  state: SimulatorAnswerState;
}) => {
  const fight = useMemo(
    () => answer && toSimulatorFight(answer, game),
    [answer, game],
  );
  const isWorking = status === "working";
  const reason = answer
    ? describeReason(answer, {
        theirs: answer.fighters.theirs.map((fighter) => fighter.name),
        yours: answer.fighters.yours.map((fighter) => fighter.name),
      })
    : null;

  return (
    <section
      aria-labelledby="simulator-verdict"
      {...tourTarget("simulator-answer")}
    >
      <h2 id="simulator-verdict" className="sr-only">
        Who wins
      </h2>
      <Card>
        <CardContent>
          {status === "failed" ? (
            <Alert variant="destructive">
              <AlertDescription>
                The battle couldn&apos;t be worked out.{" "}
                <TextLink tone="inherit" onClick={retry}>
                  Try again
                </TextLink>
              </AlertDescription>
            </Alert>
          ) : (
            <div
              aria-busy={isWorking}
              className={cn(
                "grid grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-x-4 gap-y-3 transition-opacity motion-reduce:transition-none",
                isWorking && answer && "opacity-60",
              )}
            >
              {answer ? (
                <>
                  <VerdictEnd side="yours" chance={answer.team} />
                  <VerdictEnd
                    side="theirs"
                    chance={getTheirChance(answer.team)}
                  />
                  <Meter
                    aria-label="Your team's chance to win"
                    className="col-span-3"
                    fill={sideColours.yours}
                    rest={sideColours.theirs}
                    /* Never so far to one end that a team's colour is gone. */
                    value={Math.min(
                      Math.max(Math.round(answer.team * 100), 4),
                      96,
                    )}
                    valueText={describeChance(answer.team)}
                  />
                </>
              ) : null}
              <p
                role="status"
                className={cn(
                  "text-ink copy-body col-span-3",
                  answer &&
                    "sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:pb-1 sm:text-center",
                )}
              >
                {answer ? (
                  <>
                    <b className="font-extrabold">
                      {describeAnswer(answer.team)}
                    </b>
                    <span className="sr-only">
                      . Your team wins {describeChance(answer.team)} of the
                      time.
                    </span>
                  </>
                ) : isWorking ? (
                  "Playing the battle"
                ) : (
                  "Put at least one Pokémon on each side to find out."
                )}
              </p>
              {fight ? (
                <div className="col-span-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
                  {reason ? (
                    <p className="text-ink-2 copy-note">{reason}</p>
                  ) : null}
                  <StoryBattleReplay
                    className="shrink-0 sm:ml-auto"
                    fight={fight}
                    opponentName={sideTitles.theirs}
                    title="Your team against theirs"
                  />
                </div>
              ) : null}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
};

const isOneAgainstOne = (answer: NonNullable<SimulatorAnswerState["answer"]>) =>
  answer.fighters.yours.length === 1 && answer.fighters.theirs.length === 1;

/*
 * Every matchup one on one, yours down the side and theirs across the top,
 * for checking a result.
 */
export const SimulatorMatchupsSection = ({
  state: { answer, status },
}: {
  state: SimulatorAnswerState;
}) => {
  if (!answer || status === "failed" || isOneAgainstOne(answer)) return null;

  return (
    <DetailSectionCard
      title="One on one"
      description="How often each of yours beats each of theirs, both from full HP"
    >
      <div
        aria-busy={status === "working"}
        className={cn(
          "transition-opacity motion-reduce:transition-none",
          status === "working" && "opacity-60",
        )}
      >
        <Table className="table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className="w-11 px-0 sm:w-40">
                <span className="sr-only">Your Pokémon</span>
              </TableHead>
              {answer.fighters.theirs.map((fighter, index) => (
                <TableHead
                  key={index}
                  scope="col"
                  className="px-0.5 text-center"
                >
                  <span className="inline-flex justify-center">
                    <FighterPicture fighter={fighter} side="theirs" />
                  </span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {answer.fighters.yours.map((fighter, row) => (
              <TableRow key={row}>
                <TableHead scope="row" className="px-0 py-1.5 align-middle">
                  <span className="flex min-w-0 items-center gap-2">
                    <FighterPicture fighter={fighter} side="yours" />
                    <span
                      aria-hidden
                      className="text-ink copy-label truncate max-sm:hidden"
                    >
                      {fighter.name}
                    </span>
                  </span>
                </TableHead>
                {answer.duels[row].map((chance, column) => (
                  <TableCell key={column} className="px-0.5 py-1.5">
                    <Badge
                      size="cell"
                      variant={getChanceTone(chance)}
                      className="mx-auto flex max-w-24"
                    >
                      <span aria-hidden>{formatChance(chance)}</span>
                      <span className="sr-only">
                        Wins {describeChance(chance)}
                      </span>
                    </Badge>
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </DetailSectionCard>
  );
};
