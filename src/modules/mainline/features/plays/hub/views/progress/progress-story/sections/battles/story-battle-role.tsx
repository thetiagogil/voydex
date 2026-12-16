import {
  TipBody,
  TipCard,
  TipHead,
  TipRow,
  TipRows,
  type TipTone,
} from "@/shared/components/tip-parts";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";

import type {
  MatchupState,
  StoryDuel,
  StoryDuelOutcome,
} from "../../data/story-battle-reading";
import { getDuelLevelWords, getRoleLine } from "../../data/story-role-words";
import { HitEdge, OpponentFace } from "./story-battle-hits";
import { MatchupStateLabel, matchupStates } from "./story-matchup-state";
import { LevelMark } from "@/modules/reference/features/pokemon/components/level-mark";

const outcomes: Record<StoryDuelOutcome, { label: string; tone: TipTone }> = {
  close: { label: "Close", tone: "warn" },
  loses: { label: "Loses", tone: "danger" },
  wins: { label: "Wins", tone: "ok" },
};

const roleTones: Record<MatchupState, TipTone | undefined> = {
  balanced: undefined,
  challenging: "danger",
  strong: "ok",
};

/*
 * Its role, opening how it fares against each of theirs one on one: their
 * picture, name and level, the type that decides it or the levels, and
 * whether it wins, is close or loses.
 */
export const RoleCell = ({
  duels,
  name,
  role,
}: {
  duels: StoryDuel[];
  /* The name of yours, for the level words. */
  name: string;
  role: MatchupState;
}) => (
  <Tooltip>
    <TooltipTrigger
      render={
        <span
          tabIndex={0}
          className="focus-ring inline-flex cursor-help rounded-xs"
        />
      }
    >
      <MatchupStateLabel state={role}>
        {matchupStates[role].role}
      </MatchupStateLabel>
    </TooltipTrigger>
    <TooltipContent variant="card">
      <TipCard tone={roleTones[role]} width="lg">
        <TipHead name={matchupStates[role].role} sub={getRoleLine(duels)} />
        <TipBody>
          <TipRows>
            {duels.map((duel) => (
              <TipRow
                key={duel.pokemon.key}
                chip={outcomes[duel.outcome].label}
                detail={
                  duel.hit ? (
                    <HitEdge hit={duel.hit.detail} />
                  ) : (
                    getDuelLevelWords(duel.gap, name)
                  )
                }
                leading={<OpponentFace pokemon={duel.pokemon} />}
                name={
                  <>
                    {duel.pokemon.name}{" "}
                    <LevelMark>{duel.pokemon.level}</LevelMark>
                  </>
                }
                tone={outcomes[duel.outcome].tone}
              />
            ))}
          </TipRows>
        </TipBody>
      </TipCard>
    </TooltipContent>
  </Tooltip>
);
