import {
  PokemonAvatar,
  PokemonAvatarSlot,
} from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { cn } from "@/shared/utils/cn";

export type TeamStripMember = {
  imageUrl: string | null;
  name: string;
  /* 1 to 6. */
  slot: number;
  /* Every type it has, as the team's game has them. */
  typeSlugs: readonly string[];
};

/*
 * A team's six slots at a glance: each Pokémon as the one small Pokémon
 * (`PokemonAvatar`), open slots dashed. `strip` is six in a row beside
 * other things (the unsaved Plan offer, a Play that follows a Plan or
 * keeps a rule). `board` is the team as the picture of a Plan's card: three
 * by two in square slots on the Planner's pale blue, so a Plan never reads
 * as a Play, whose team is a row of discs.
 */
export const TeamStrip = ({
  className,
  form = "strip",
  members,
}: {
  className?: string;
  form?: "board" | "strip";
  members: TeamStripMember[];
}) => {
  const shape = form === "board" ? "square" : "round";
  const slots = Array.from({ length: 6 }, (_, index) =>
    members.find((member) => member.slot === index + 1),
  );

  return (
    <ul
      aria-label="Team"
      className={cn(
        "grid",
        form === "board"
          ? "bg-band grid-cols-3 gap-1.5 rounded-sm p-1.5 sm:gap-2 sm:p-3"
          : "grid-cols-6 gap-1.5",
        className,
      )}
    >
      {slots.map((member, index) => (
        <li key={index}>
          {member ? (
            <PokemonAvatar
              imageUrl={member.imageUrl}
              name={member.name}
              shape={shape}
              typeSlugs={member.typeSlugs}
            />
          ) : (
            <PokemonAvatarSlot label={`Open slot ${index + 1}`} shape={shape} />
          )}
        </li>
      ))}
    </ul>
  );
};
