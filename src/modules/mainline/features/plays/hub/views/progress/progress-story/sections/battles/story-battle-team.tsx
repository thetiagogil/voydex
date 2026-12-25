import {
  getPlayTeamMemberName,
  getPlayTeamMemberTip,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PendingData } from "@/shared/components/surfaces/pending-data";
import { cn } from "@/shared/utils/cn";

import type { StoryMatchupBattle } from "../../data/story-matchups-model";
import {
  getLandsHead,
  getTakesHead,
  HitCell,
  SpecialtyWeakness,
} from "./story-battle-hits";
import { RoleCell } from "./story-battle-role";

type TeamReading = StoryMatchupBattle["members"][number];

const none = <span className="text-ink-3 copy-label">None</span>;

/* One of yours: its role, the ones of theirs it hits hard and the ones it is weak to. */
const TeamRow = ({
  onlyName,
  reading: { duels, lands, member, role, takes, weakTo },
  hasParty,
}: {
  /* Their team is in Voydex, so it has a role and a best hit to read. */
  hasParty: boolean;
  /* The one Pokémon you face, which the tips name. */
  onlyName: string | null;
  reading: TeamReading;
}) => {
  const name = getPlayTeamMemberName(member);

  return (
    <tr className="align-middle">
      <th scope="row" className="py-2 pr-2 font-normal">
        <span className="flex min-w-0 items-center gap-2">
          <PokemonAvatar
            decorative
            className="size-12 shrink-0"
            {...getPlayTeamMemberTip(member)}
          />
          <span className="grid min-w-0">
            <b className="copy-strong truncate">{name}</b>
            {member.level ? (
              <span className="text-ink-3 copy-meta tabular-nums">
                Lv. {member.level}
              </span>
            ) : null}
          </span>
        </span>
      </th>
      {hasParty ? (
        <td className="text-13 py-2">
          {role ? (
            <RoleCell duels={duels} name={name} role={role} />
          ) : (
            <span className="text-ink-3 font-bold">Not recorded</span>
          )}
        </td>
      ) : null}
      <td className="py-2">
        {lands.length ? (
          <HitCell
            head={getLandsHead(lands.length, onlyName)}
            hits={lands}
            tone="ok"
          />
        ) : hasParty ? (
          none
        ) : (
          /* TODO(v3-data): best hit needs the opponent's team, which Voydex doesn't have for this game. */
          <PendingData variant="inline" label="Not yet" />
        )}
      </td>
      <td className="py-2">
        {takes.length ? (
          <HitCell
            head={getTakesHead(takes.length, onlyName)}
            hits={takes}
            tone="danger"
          />
        ) : weakTo.length ? (
          <SpecialtyWeakness types={weakTo} />
        ) : (
          none
        )}
      </td>
    </tr>
  );
};

/*
 * Your team against theirs, a row each, with today's columns: Role, Best
 * hit and Weak to. Where you bring only some, the pick the verdict reads
 * comes first under its own heading.
 */
export const StoryBattleTeam = ({
  groups,
  hasGroups,
  hasParty,
  onlyName,
}: {
  groups: { label: string; rows: TeamReading[] }[];
  /* The groups get headings: you bring only some of your team. */
  hasGroups: boolean;
  hasParty: boolean;
  onlyName: string | null;
}) => (
  <table className="w-full table-fixed border-collapse text-left">
    <thead>
      <tr className="text-ink-3 copy-mark">
        <th scope="col" className="w-[38%] pb-2 font-extrabold max-md:w-[46%]">
          <span className="sr-only">Pokémon</span>
        </th>
        {hasParty ? (
          <th
            scope="col"
            className="w-[28%] pb-2 font-extrabold max-md:w-[14%]"
          >
            Role
          </th>
        ) : null}
        <th
          scope="col"
          className={cn(
            "pb-2 font-extrabold",
            hasParty ? "w-[16%] max-md:w-[20%]" : null,
          )}
        >
          Best hit
        </th>
        <th scope="col" className="pb-2 font-extrabold">
          Weak to
        </th>
      </tr>
    </thead>
    {groups.map((group) => (
      <tbody key={group.label} className="divide-line divide-y">
        {hasGroups ? (
          <tr>
            <th
              scope="colgroup"
              colSpan={hasParty ? 4 : 3}
              className="text-ink-2 copy-label pt-4 pb-1"
            >
              {group.label}
            </th>
          </tr>
        ) : null}
        {group.rows.map((row) => (
          <TeamRow
            key={row.member.play_pokemon_id}
            hasParty={hasParty}
            onlyName={onlyName}
            reading={row}
          />
        ))}
      </tbody>
    ))}
  </table>
);
