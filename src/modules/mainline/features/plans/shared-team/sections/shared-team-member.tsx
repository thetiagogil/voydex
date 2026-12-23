import { useId } from "react";

import type { SharedTeamMember } from "@/modules/mainline/features/plans/shared-team/data/shared-team-model";
import { MoveRows } from "@/modules/reference/features/moves/components/move-rows";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { Card } from "@/shared/components/ui/card";

/*
 * One Pokémon of a shared team: what it is, what its trainer calls it, its
 * types and its moves, each opening what it does.
 */
export const SharedTeamMemberCard = ({
  member,
}: {
  member: SharedTeamMember;
}) => {
  const nameId = useId();
  const { imageUrl, moves, name, nickname, types } = member;

  return (
    <li className="min-w-0">
      <Card size="sm" className="h-full">
        <div className="flex min-w-0 items-center gap-3">
          <PokemonAvatar
            decorative
            className="size-16 shrink-0"
            imageUrl={imageUrl}
            name={name}
            noTip="shown"
            typeSlugs={types.map((type) => type.slug)}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="min-w-0">
              <h2 id={nameId} className="title-bar truncate">
                {nickname ?? name}
              </h2>
              {nickname ? (
                <p className="text-ink-2 copy-meta truncate">{name}</p>
              ) : null}
            </div>
            <PokemonTypeList
              types={types}
              badgeDisplay="icon-label"
              badgeSize="sm"
              className="gap-1"
            />
          </div>
        </div>
        {moves.length ? <MoveRows labelledBy={nameId} moves={moves} /> : null}
      </Card>
    </li>
  );
};
