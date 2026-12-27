import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import type { TeamMemberEditorOptions } from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";
import { toItemOptions } from "@/modules/mainline/shared/components/item-options";
import { toMoveSlotOptions } from "@/modules/mainline/shared/components/move-slot-select";
import { toMetPlaceOptions } from "@/modules/mainline/shared/utils/met-place";
import type { PokemonFieldChoices } from "@/modules/mainline/shared/components/pokemon-fields";
import { getItemImageUrl } from "@/modules/reference/features/items/data/item-images";
import { getShownMoveFigures } from "@/modules/reference/features/moves/domain/move-facts";
import { toNatureOptions } from "@/modules/reference/features/pokemon/components/nature-options";
import { ItemIcon } from "@/shared/components/labels/item-icon";

/*
 * What it already has stays pickable when the game's list doesn't offer it
 * (recorded before the lists followed each game), as moves it knows do.
 */
const keptItem = (
  offered: readonly { id: number }[],
  kind: "ball" | "held",
  item: { id: number | null; name: string | null; slug: string | null },
) =>
  item.id !== null && item.name && !offered.some(({ id }) => id === item.id)
    ? [
        {
          group: "Recorded before",
          icon: (
            <ItemIcon
              kind={kind}
              name={item.name}
              src={getItemImageUrl(item.slug)}
            />
          ),
          label: item.name,
          value: String(item.id),
        },
      ]
    : [];

/*
 * What a Play's game offers a Pokémon, as its sheet's lists: for one you
 * add, and for one of yours (`member`, in the game `versionGroupId`), whose own
 * item, ball, moves and met place stay in them.
 */
export const toPokemonFieldChoices = (
  options: TeamMemberEditorOptions,
  {
    member,
    versionGroupId = null,
  }: { member?: MainlinePlayTeamMember; versionGroupId?: number | null } = {},
): PokemonFieldChoices => ({
  abilities: options.abilities.map((ability) => ({
    info: ability.effect ?? undefined,
    label: ability.name,
    value: String(ability.id),
  })),
  balls: [
    ...toItemOptions(options.balls, "ball"),
    ...(member
      ? keptItem(options.balls, "ball", {
          id: member.ball_item_id,
          name: member.ball_item_name,
          slug: member.ballItemSlug,
        })
      : []),
  ],
  heldItems: [
    ...toItemOptions(options.heldItems, "held"),
    ...(member
      ? keptItem(options.heldItems, "held", {
          id: member.held_item_id,
          name: member.held_item_name,
          slug: member.heldItemSlug,
        })
      : []),
  ],
  moves: [
    ...toMoveSlotOptions(options.moves),
    ...(member?.moves ?? [])
      .filter((move) => !options.moves.some((option) => option.id === move.id))
      .map((move) => ({
        ...getShownMoveFigures(versionGroupId, move.attributes),
        category: move.attributes?.damage_class ?? null,
        info: move.attributes?.effect_summary ?? null,
        label: move.name,
        typeName: move.type?.name ?? null,
        typeSlug: move.type?.slug ?? null,
        value: String(move.id),
      })),
  ],
  movesOnDevice: options.movesOnDevice,
  natures: toNatureOptions(options.natures),
  metPlaces: toMetPlaceOptions(
    options.places,
    member && { id: member.met_location_id, name: member.met_location_name },
  ),
  teraTypes: options.teraTypes.map((teraType) => ({
    label: teraType.name,
    value: String(teraType.id),
  })),
});
