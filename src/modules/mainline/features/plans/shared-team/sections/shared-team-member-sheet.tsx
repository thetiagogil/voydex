import { useId } from "react";

import type { SharedTeamMember } from "@/modules/mainline/features/plans/shared-team/data/shared-team-model";
import { PokemonFactList } from "@/modules/mainline/shared/components/pokemon-fact-list";
import { pokemonSheetHead } from "@/modules/mainline/shared/components/pokemon-sheet-head";
import { MoveRows } from "@/modules/reference/features/moves/components/move-rows";
import { GenderIcon } from "@/modules/reference/features/pokemon/components/gender-icon";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { Badge } from "@/shared/components/ui/badge";

/*
 * One Pokémon of a shared team, with all its trainer recorded: who it is,
 * its moves, then its details, each opening what it does. What wasn't
 * recorded isn't mentioned.
 */
export const SharedTeamMemberSheet = ({
  member,
  onOpenChange,
  open,
}: {
  member: SharedTeamMember;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}) => {
  const movesId = useId();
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
  const title = nickname ?? name;
  const typeSlug = types[0]?.slug;

  return (
    <OverlaySheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      meta={
        <div className="grid gap-2">
          <FactRow
            as="p"
            className="text-ink-2 copy-note"
            facts={[
              nickname ? name : null,
              level ? `Lv. ${level}` : null,
              gender ? <GenderIcon gender={gender} labelled /> : null,
            ]}
          />
          <div className="flex flex-wrap gap-1.5">
            <PokemonTypeList
              types={types}
              badgeDisplay="icon-label"
              badgeSize="sm"
              className="flex gap-1.5"
            />
            {isShiny ? (
              <Badge variant="paper" size="sm" className="type-ink">
                <AppIcon icon={appIcons.product.shiny} />
                Shiny
              </Badge>
            ) : null}
          </div>
        </div>
      }
      headBleed
      head={pokemonSheetHead({
        imageUrl,
        name: title,
        type: typeSlug && isPokemonTypeSlug(typeSlug) ? typeSlug : null,
      })}
    >
      <div className="grid min-w-0 gap-6">
        {moves.length ? (
          <SheetSection title={<span id={movesId}>Moves</span>}>
            <MoveRows labelledBy={movesId} moves={moves} />
          </SheetSection>
        ) : null}
        {facts.length ? (
          <SheetSection title="Details">
            <PokemonFactList facts={facts} />
          </SheetSection>
        ) : null}
        {moves.length || facts.length ? null : (
          <p className="text-ink-2 copy-body">
            Its trainer recorded nothing more about it.
          </p>
        )}
      </div>
    </OverlaySheet>
  );
};
