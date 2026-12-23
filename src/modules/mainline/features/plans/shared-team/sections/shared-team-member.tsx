import { useId } from "react";

import type { SharedTeamMember } from "@/modules/mainline/features/plans/shared-team/data/shared-team-model";
import { PokemonFactList } from "@/modules/mainline/shared/components/pokemon-fact-list";
import { MoveRows } from "@/modules/reference/features/moves/components/move-rows";
import { GenderIcon } from "@/modules/reference/features/pokemon/components/gender-icon";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { Card } from "@/shared/components/ui/card";

/*
 * One Pokémon of a shared team, with all its trainer recorded: its name,
 * level, gender and types, then its build and its moves, each opening what
 * it does. What wasn't recorded isn't mentioned.
 */
export const SharedTeamMemberCard = ({
  member,
}: {
  member: SharedTeamMember;
}) => {
  const nameId = useId();
  const {
    facts,
    gender,
    imageUrl,
    isShiny,
    level,
    moves,
    name,
    nickname,
    types,
  } = member;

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
              <FactRow
                as="p"
                className="text-ink-2 copy-meta"
                facts={[
                  nickname ? name : null,
                  level ? `Lv. ${level}` : null,
                  gender ? <GenderIcon gender={gender} labelled /> : null,
                  isShiny ? (
                    <span className="inline-flex items-center gap-1">
                      <AppIcon icon={appIcons.product.shiny} size="sm" />
                      Shiny
                    </span>
                  ) : null,
                ]}
              />
            </div>
            <PokemonTypeList
              types={types}
              badgeDisplay="icon-label"
              badgeSize="sm"
              className="gap-1"
            />
          </div>
        </div>
        {facts.length ? <PokemonFactList columns="two" facts={facts} /> : null}
        {moves.length ? <MoveRows labelledBy={nameId} moves={moves} /> : null}
      </Card>
    </li>
  );
};
