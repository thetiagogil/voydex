import type { TypeMatchupMember } from "@/modules/mainline/shared/data/type-matchup-rows";
import { PokemonTip } from "@/modules/reference/features/pokemon/components/pokemon-tip";
import { FallbackImage } from "@/shared/components/labels/fallback-image";
import { cn } from "@/shared/utils/cn";

/*
 * One Pokémon of the team in the matchups: its art, plain, as v3 draws it in
 * the matrix. The matchups have no loud parts, so these aren't stickers, and
 * without art the first letter sits on a quiet disc. Its name always
 * sits beside it, so the art itself is unnamed. Under the pointer it opens
 * its Pokémon tip.
 */
export const MatchupMemberSprite = ({
  className,
  member,
}: {
  className?: string;
  member: TypeMatchupMember;
}) => (
  <PokemonTip
    pokemon={member.pokemon}
    trigger={
      <span className={cn("block shrink-0", className)}>
        <FallbackImage
          src={member.pokemon.imageUrl}
          name={member.pokemon.name}
          alt=""
          width={52}
          height={52}
          loading="lazy"
          className="block size-full object-contain"
          fallbackClassName="bg-surface-2 rounded-full"
        />
      </span>
    }
  />
);
