"use client";

import type { SimulatorAnswerState } from "@/modules/mainline/features/simulator/client/use-simulator-answer";
import {
  describeAnswer,
  describeChance,
  formatChance,
  getChanceTone,
} from "@/modules/mainline/features/simulator/data/simulator-answer";
import type { SimulatorFighter } from "@/modules/mainline/features/simulator/data/simulator-battle";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { TextLink } from "@/shared/components/actions/text-link";
import { DetailSectionCard } from "@/shared/components/surfaces/detail-section-card";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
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

const toneFills = {
  danger: "var(--danger)",
  neutral: "var(--mute)",
  ok: "var(--ok)",
} as const;

const FighterPicture = ({ fighter }: { fighter: SimulatorFighter }) => (
  <PokemonAvatar
    className="size-9"
    imageUrl={fighter.form.imageUrl}
    name={fighter.name}
    detail={`Lv. ${fighter.side.pokemon.level}`}
    typeSlugs={fighter.form.types.map((type) => type.slug)}
  />
);

/*
 * Who wins, first on the page so it stays in view as you build: the whole
 * battle's chance, in a figure, in words and as a bar. A change to the
 * setup keeps the last answer, faded, until the new one is in.
 */
export const SimulatorVerdictSection = ({
  state: { answer, retry, status },
}: {
  state: SimulatorAnswerState;
}) => {
  const isWorking = status === "working";

  return (
    <DetailSectionCard
      title="Who wins"
      aside={isWorking ? "Playing the battle" : "Your side's chance"}
    >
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
            "grid items-center gap-x-6 gap-y-3 transition-opacity motion-reduce:transition-none sm:grid-cols-[auto_minmax(0,1fr)]",
            isWorking && answer && "opacity-60",
          )}
        >
          {answer ? (
            <p
              aria-hidden
              className="figure text-select-ink min-w-24 tabular-nums"
            >
              {formatChance(answer.team)}
            </p>
          ) : null}
          <div className={cn("grid gap-2", !answer && "sm:col-span-2")}>
            <p role="status" className="text-ink copy-body">
              {answer ? (
                <>
                  <b className="font-extrabold">
                    {describeAnswer(answer.team)}.
                  </b>{" "}
                  Your side wins {describeChance(answer.team)} of the time.
                </>
              ) : isWorking ? (
                "Playing the battle"
              ) : (
                "Put at least one Pokémon on each side to find out."
              )}
            </p>
            <Meter
              aria-label="Your side's chance to win"
              fill={toneFills[getChanceTone(answer?.team ?? 0.5)]}
              value={Math.round((answer?.team ?? 0) * 100)}
              valueText={answer ? describeChance(answer.team) : "Not known yet"}
            />
          </div>
        </div>
      )}
    </DetailSectionCard>
  );
};

/*
 * Every matchup one on one, yours down the side and theirs across the top.
 * One against one has nothing to add to the answer itself, so it isn't here.
 */
export const SimulatorMatchupsSection = ({
  state: { answer, status },
}: {
  state: SimulatorAnswerState;
}) => {
  if (
    !answer ||
    status === "failed" ||
    (answer.fighters.yours.length === 1 && answer.fighters.theirs.length === 1)
  ) {
    return null;
  }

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
                    <FighterPicture fighter={fighter} />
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
                    <FighterPicture fighter={fighter} />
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
