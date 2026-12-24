"use client";

import { useState } from "react";

import { MatchupMemberSprite } from "@/modules/mainline/shared/components/matchup-member-sprite";
import { getItemImageUrl } from "@/modules/reference/features/items/data/item-images";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { PictureChoice } from "@/shared/components/choices/picture-choice";
import {
  SlotPicker,
  type SlotPickerSlot,
} from "@/shared/components/choices/slot-picker";
import {
  CornerBubble,
  PlayStateMark,
  ShinyMark,
  SlotMark,
  WarningMark,
} from "@/shared/components/labels/corner-bubble";
import { FallbackImage } from "@/shared/components/labels/fallback-image";
import { ItemIcon } from "@/shared/components/labels/item-icon";
import { TipScope } from "@/shared/components/tips/tip-scope";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/shared/components/ui/avatar";
import { Card } from "@/shared/components/ui/card";

import { Specimen } from "@/features/system/components/gallery/gallery-parts";
import type { GallerySamples } from "@/features/system/components/gallery/gallery-types";
import { samplePokemon } from "./sample-pokemon";

const { corviknight, dragapult, flapple, toxtricity, umbreon } = samplePokemon;

const team = [corviknight, toxtricity, flapple, dragapult, umbreon];

const teamSlots: SlotPickerSlot[] = Array.from({ length: 6 }, (_, index) => {
  const pokemon = team[index];

  return {
    image: pokemon ? { name: pokemon.name, url: pokemon.imageUrl } : null,
    label: pokemon ? `Slot ${index + 1}, ${pokemon.name}` : "Slot 6, open",
    mark: String(index + 1),
    value: index + 1,
  };
});

const SlotPickerSample = () => {
  const [slot, setSlot] = useState(2);

  return (
    <>
      <Specimen
        label="a team"
        note="The picked slot in the selected tint"
        className="flex-col flex-nowrap items-stretch"
      >
        <SlotPicker
          ariaLabel="Slot"
          groups={[{ slots: teamSlots }]}
          onPick={setSlot}
          selected={slot}
        />
      </Specimen>
      <Specimen
        label="a move"
        note="It leaves the dashed slot. One that can't be picked says why"
        className="flex-col flex-nowrap items-stretch"
      >
        <SlotPicker
          ariaLabel="Move to"
          groups={[
            {
              label: "Team",
              slots: teamSlots.map((each) =>
                each.value === 1
                  ? { ...each, tone: "from" as const }
                  : each.value === 4
                    ? { ...each, disabledReason: "It is locked in this Plan" }
                    : each,
              ),
            },
          ]}
          onPick={() => undefined}
          selected={6}
        />
      </Specimen>
    </>
  );
};

const PictureChoiceSample = () => {
  const [picked, setPicked] = useState(umbreon.name);

  return (
    <>
      <Specimen label="PictureChoice" note="A Pokémon for your icon">
        {[umbreon, corviknight, toxtricity, flapple].map((pokemon, index) => (
          <span
            key={pokemon.name}
            style={getPokemonTypeCssVariables(pokemon.typeSlugs[0] ?? null)}
          >
            <PictureChoice
              label={pokemon.name}
              picked={picked === pokemon.name}
              tint={index < 2}
              onClick={() => setPicked(pokemon.name)}
            >
              <FallbackImage
                src={pokemon.imageUrl}
                name={pokemon.name}
                className="size-10 object-contain"
              />
            </PictureChoice>
          </span>
        ))}
      </Specimen>
      {[false, true].map((still) => (
        <Specimen
          key={String(still)}
          label={still ? "sm, still" : "sm"}
          note={
            still ? "Only shows which one is out" : "Who fights, one on one"
          }
        >
          {[umbreon, corviknight, toxtricity, flapple].map((pokemon) => (
            <PictureChoice
              key={pokemon.name}
              size="sm"
              still={still}
              label={pokemon.name}
              picked={picked === pokemon.name}
              onClick={() => setPicked(pokemon.name)}
            >
              <FallbackImage
                src={pokemon.imageUrl}
                name={pokemon.name}
                className="size-6 object-contain"
              />
            </PictureChoice>
          ))}
        </Specimen>
      ))}
    </>
  );
};

const FallbackImageSample = () => (
  <>
    <Specimen label="its picture" note="When it is there">
      <FallbackImage
        src={corviknight.imageUrl}
        name={corviknight.name}
        className="size-20 object-contain"
      />
    </Specimen>
    <Specimen label="letter" note="Without it, in a container of its own">
      <span className="bg-surface-2 rounded-lg">
        <FallbackImage src={null} name="Corviknight" className="size-20" />
      </span>
    </Specimen>
    <Specimen label="badge" note="Without it, standing on its own">
      <FallbackImage
        fallback="badge"
        src={null}
        name="Corviknight"
        className="size-28"
      />
    </Specimen>
  </>
);

const CornerBubbleSample = () => (
  <>
    <Specimen
      label="in a card's corners"
      note="A mark on the left, the slot on the right"
      ground="ground"
    >
      <Card size="sm" className="relative size-32 items-center justify-center">
        <CornerBubble corner="inside-top-left">
          <WarningMark />
        </CornerBubble>
        <CornerBubble corner="inside-top-right">
          <SlotMark>3</SlotMark>
        </CornerBubble>
        <FallbackImage
          src={umbreon.imageUrl}
          name={umbreon.name}
          className="size-20 object-contain"
        />
      </Card>
    </Specimen>
    <Specimen
      label="on its edge"
      note="Half outside: a corner, or the middle of the foot"
      ground="ground"
      className="gap-8"
    >
      {(["top-right", "bottom"] as const).map((corner) => (
        <Card
          key={corner}
          size="sm"
          className="relative size-24 overflow-visible"
        >
          <CornerBubble corner={corner}>
            <SlotMark>1</SlotMark>
          </CornerBubble>
        </Card>
      ))}
    </Specimen>
    <Specimen label="marks" note="Caught, seen, shiny and something to look at">
      <PlayStateMark state="caught" />
      <PlayStateMark state="seen" />
      <span style={getPokemonTypeCssVariables("dragon")}>
        <ShinyMark />
      </span>
      <WarningMark />
    </Specimen>
  </>
);

const ItemIconSample = () => (
  <Specimen label="ItemIcon" note="Its sprite, or a quiet stand-in by kind">
    <ItemIcon kind="held" name="Leftovers" src={getItemImageUrl("leftovers")} />
    <ItemIcon kind="held" name="An item without a picture" />
    <ItemIcon kind="ball" name="A ball without a picture" />
  </Specimen>
);

const AvatarSample = () => (
  <>
    <Specimen label="with your Pokémon" note="sm, default and lg">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Avatar key={size} size={size} className="bg-surface-2">
          <AvatarImage src={umbreon.imageUrl ?? undefined} alt="" />
          <AvatarFallback>A</AvatarFallback>
        </Avatar>
      ))}
    </Specimen>
    <Specimen label="with your initial" note="Until you pick one">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Avatar key={size} size={size}>
          <AvatarFallback>A</AvatarFallback>
        </Avatar>
      ))}
    </Specimen>
  </>
);

const umbreonMember = {
  id: "umbreon",
  name: umbreon.name,
  pokemon: {
    detail: umbreon.number,
    imageUrl: umbreon.imageUrl,
    name: umbreon.name,
    typeSlugs: umbreon.typeSlugs,
  },
};

const TipScopeSample = () => (
  <Specimen
    label="TipScope"
    note="Hover both: the one on the right is inside a tip already, so it opens none"
  >
    <MatchupMemberSprite member={umbreonMember} className="size-20" />
    <TipScope>
      <MatchupMemberSprite member={umbreonMember} className="size-20" />
    </TipScope>
  </Specimen>
);

/* Shared pieces that say nothing without a Pokémon's picture. */
export const sharedWithPokemonSamples: GallerySamples = {
  avatar: { Sample: AvatarSample },
  "corner-bubble": { Sample: CornerBubbleSample },
  "fallback-image": { Sample: FallbackImageSample },
  "item-icon": { Sample: ItemIconSample },
  "picture-choice": { Sample: PictureChoiceSample },
  "slot-picker": { Sample: SlotPickerSample },
  "tip-scope": { phoneHeight: 320, Sample: TipScopeSample },
};
