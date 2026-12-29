"use client";

import { useId, useState } from "react";

import { MilestoneMarker } from "@/modules/mainline/features/plays/shared/components/milestone-marker";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { GameOptionCover } from "@/modules/reference/features/games/components/game-option-cover";
import {
  GameShelfCard,
  GameShelfGrid,
} from "@/modules/reference/features/games/components/game-shelf-card";
import { GameShelfPicker } from "@/modules/reference/features/games/components/game-shelf-picker";
import {
  RegionMap,
  type RegionMapPlaceView,
} from "@/modules/reference/features/maps/components/region-map";
import { johtoMap } from "@/modules/reference/features/maps/data/johto-map";
import { kantoGen1Map } from "@/modules/reference/features/maps/data/kanto-gen-1-map";
import { getRegionMapPlaceNames } from "@/modules/reference/features/maps/data/region-maps";
import { MoveCategoryIcon } from "@/modules/reference/features/moves/components/move-category-icon";
import {
  MoveRows,
  type MoveRowMove,
} from "@/modules/reference/features/moves/components/move-rows";
import { MoveTip } from "@/modules/reference/features/moves/components/move-tip";
import {
  CollectorCardFace,
  CollectorCardGlint,
  CollectorCardName,
  CollectorCardRoot,
} from "@/modules/reference/features/pokemon/components/collector-card-face";
import { GenderIcon } from "@/modules/reference/features/pokemon/components/gender-icon";
import { NatureEffect } from "@/modules/reference/features/pokemon/components/nature-effect";
import { toNatureOptions } from "@/modules/reference/features/pokemon/components/nature-options";
import {
  PokemonAvatar,
  PokemonAvatarSlot,
  PokemonAvatarTile,
} from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonCard } from "@/modules/reference/features/pokemon/components/pokemon-card";
import {
  PokemonCardGrid,
  PokemonCardLink,
} from "@/modules/reference/features/pokemon/components/pokemon-card-link";
import { PokemonCollectorCard } from "@/modules/reference/features/pokemon/components/pokemon-collector-card";
import { PokemonEmptySlot } from "@/modules/reference/features/pokemon/components/pokemon-empty-slot";
import {
  PokemonFormMenu,
  toPokemonFormOption,
} from "@/modules/reference/features/pokemon/components/pokemon-form-menu";
import {
  PokemonPicture,
  PokemonPictureSlot,
} from "@/modules/reference/features/pokemon/components/pokemon-picture";
import { PokemonPortrait } from "@/modules/reference/features/pokemon/components/pokemon-portrait";
import { PokemonShownName } from "@/modules/reference/features/pokemon/components/pokemon-shown-name";
import { PokemonTile } from "@/modules/reference/features/pokemon/components/pokemon-tile";
import { PokemonTipCard } from "@/modules/reference/features/pokemon/components/pokemon-tip";
import { PokemonTypeFilter } from "@/modules/reference/features/pokemon/components/pokemon-type-filter";
import {
  PokemonTypeBadge,
  PokemonTypeIcon,
  PokemonTypeMark,
} from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { getPokemonTypeCssVariables } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { PokemonWideCard } from "@/modules/reference/features/pokemon/components/pokemon-wide-card";
import { OpponentAvatar } from "@/modules/reference/features/trainers/components/opponent-avatar";
import { getTrainerPortraitUrl } from "@/modules/reference/features/trainers/data/trainer-portraits";
import { ItemIcon } from "@/shared/components/labels/item-icon";
import { SelectControl } from "@/shared/components/fields/select-control";

import { FallbackImage } from "@/shared/components/labels/fallback-image";
import { TipCard, TipHead } from "@/shared/components/tips/tip-parts";

import { toPieceHref } from "@/features/system/components/gallery/gallery-address";
import { Specimen } from "@/features/system/components/gallery/gallery-parts";
import type { GallerySamples } from "@/features/system/components/gallery/gallery-types";
import { sampleGames } from "./sample-games";
import { everyType, samplePokemon } from "./sample-pokemon";

const {
  alolanRaichu,
  charizard,
  corviknight,
  dragapult,
  flapple,
  megaCharizardX,
  megaCharizardY,
  toxtricity,
  umbreon,
} = samplePokemon;

const team = [corviknight, toxtricity, flapple, dragapult, umbreon];

const PokemonCardSample = () => (
  <>
    <Specimen label="md" note="In a grid" ground="ground">
      {[corviknight, umbreon].map(({ imageUrl, name, number, types }) => (
        <div key={name} className="w-32">
          <PokemonCard
            imageAlt=""
            imageUrl={imageUrl}
            name={name}
            number={number}
            types={types}
          />
        </div>
      ))}
    </Specimen>
    <Specimen label="picked" note="A Planner pick" ground="ground">
      <div className="w-32">
        <PokemonCard
          picked
          imageAlt=""
          imageUrl={corviknight.imageUrl}
          name={corviknight.name}
          number={corviknight.number}
          types={corviknight.types}
        />
      </div>
    </Specimen>
    <Specimen
      label="sm, with a mark"
      note="Three across in a narrow card, a mark on the number line"
      ground="ground"
    >
      <div className="w-28">
        <PokemonCard
          size="sm"
          imageAlt=""
          imageUrl={dragapult.imageUrl}
          marks={<PokemonTypeBadge type="ghost" display="icon" size="sm" />}
          name={dragapult.name}
          number="Lv. 62"
          types={dragapult.types}
        />
      </div>
    </Specimen>
  </>
);

const PokemonCardLinkSample = () => (
  <Specimen
    label="PokemonCardGrid"
    note="A list of Pokémon you look up"
    ground="ground"
  >
    <PokemonCardGrid className="w-full">
      {[corviknight, flapple, umbreon].map(
        ({ imageUrl, name, number, types }) => (
          <PokemonCardLink
            key={name}
            href={toPieceHref("pokemon-card-link")}
            imageUrl={imageUrl}
            name={name}
            number={number}
            types={types}
          />
        ),
      )}
    </PokemonCardGrid>
  </Specimen>
);

const CollectorCard = ({
  pokemon: { imageUrl, name, types },
  ...props
}: { pokemon: typeof corviknight } & Omit<
  Parameters<typeof PokemonCollectorCard>[0],
  "imageUrl" | "name" | "types"
>) => (
  <div className="w-36">
    <PokemonCollectorCard
      imageUrl={imageUrl}
      name={name}
      types={types}
      {...props}
    />
  </div>
);

const PokemonCollectorCardSample = () => (
  <>
    <Specimen label="lg" note="On a team, with its level" ground="ground">
      <CollectorCard size="lg" level={62} pokemon={corviknight} />
      <CollectorCard size="lg" level={60} shiny pokemon={toxtricity} />
    </Specimen>
    <Specimen
      label="colour"
      note="In a battle: your team in the blue, theirs in the red"
      ground="ground"
    >
      <CollectorCard
        size="lg"
        level={62}
        colour="var(--side-yours)"
        pokemon={corviknight}
      />
      <CollectorCard
        size="lg"
        level={60}
        colour="var(--side-theirs)"
        pokemon={toxtricity}
      />
    </Specimen>
    <Specimen
      label="md"
      note="In the Collection, with its number and its Plays"
      ground="ground"
    >
      <CollectorCard
        count="4 Plays"
        number={flapple.number}
        pokemon={flapple}
      />
    </Specimen>
    <Specimen label="sm" note="A few in passing" ground="ground">
      <CollectorCard size="sm" pokemon={umbreon} />
    </Specimen>
    <Specimen
      label="missing and past"
      note="A Plan's target not caught yet, and one that was yours here before"
      ground="ground"
    >
      <CollectorCard size="lg" absent="missing" pokemon={corviknight} />
      <CollectorCard size="lg" absent="past" pokemon={corviknight} />
    </Specimen>
    <Specimen
      label="in a Pokédex"
      note="Caught, seen and missing"
      ground="ground"
    >
      {(["caught", "seen", "missing"] as const).map((dexState) => (
        <CollectorCard
          key={dexState}
          dexState={dexState}
          number={flapple.number}
          pokemon={flapple}
        />
      ))}
    </Specimen>
  </>
);

const collectorFrames = ["frame", "picked", "plain", "missing"] as const;

const CollectorCardRootSample = () => (
  <Specimen
    label="CollectorCardRoot"
    note="Its frames: yours, picked, plain and missing"
    ground="ground"
  >
    {collectorFrames.map((frame) => (
      <div key={frame} className="w-28">
        <CollectorCardRoot
          frame={frame}
          style={getPokemonTypeCssVariables("grass")}
        >
          <CollectorCardFace
            art={
              <FallbackImage
                alt=""
                className="absolute inset-0 m-auto h-[90%]"
                name={flapple.name}
                src={flapple.imageUrl}
              />
            }
            artTip="shown"
            name={
              <CollectorCardName size="sm">{flapple.name}</CollectorCardName>
            }
            plain={frame === "plain" || frame === "missing"}
            size="sm"
          />
          <CollectorCardGlint />
        </CollectorCardRoot>
      </div>
    ))}
  </Specimen>
);

const PokemonEmptySlotSample = () => (
  <>
    <Specimen
      label="with a plus"
      note="Beside your team, as tall as its cards"
      ground="ground"
    >
      <CollectorCard size="lg" level={62} pokemon={corviknight} />
      <div className="w-36 self-stretch">
        <PokemonEmptySlot
          ring
          onClick={() => {}}
          label="Add a Pokémon"
          text="Add a Pokémon"
        />
      </div>
    </Specimen>
    <Specimen label="words alone" note="Nothing to press" ground="ground">
      <div className="w-36">
        <PokemonEmptySlot label="Open slot" />
      </div>
    </Specimen>
    <Specimen
      label="wide"
      note="Beside a team's wide cards"
      ground="ground"
      className="flex-col flex-nowrap items-stretch"
    >
      <PokemonEmptySlot
        onClick={() => {}}
        label="Add to reserve"
        size="wide"
        text="Add to reserve"
      />
    </Specimen>
  </>
);

const PokemonAvatarSample = () => (
  <>
    <Specimen label="PokemonAvatar" note="A team at a glance. Hover one">
      {team.map(({ imageUrl, name, typeSlugs }) => (
        <PokemonAvatar
          key={name}
          className="size-11"
          imageUrl={imageUrl}
          name={name}
          typeSlugs={typeSlugs}
        />
      ))}
      <PokemonAvatarSlot className="size-11" label="Open slot" />
    </Specimen>
    <Specimen label="colour" note="In a battle, on its side's colour">
      <PokemonAvatar
        className="size-11"
        colour="var(--side-yours)"
        imageUrl={corviknight.imageUrl}
        name={corviknight.name}
        typeSlugs={corviknight.typeSlugs}
      />
      <PokemonAvatar
        className="size-11"
        colour="var(--side-theirs)"
        imageUrl={toxtricity.imageUrl}
        name={toxtricity.name}
        typeSlugs={toxtricity.typeSlugs}
      />
    </Specimen>
    <Specimen label="square" note="A slot on a Plan's board">
      {[corviknight, toxtricity].map(({ imageUrl, name, typeSlugs }) => (
        <PokemonAvatar
          key={name}
          className="size-14"
          imageUrl={imageUrl}
          name={name}
          shape="square"
          typeSlugs={typeSlugs}
        />
      ))}
      <PokemonAvatarSlot className="size-14" label="Open slot" shape="square" />
    </Specimen>
    <Specimen label="No ground" note="A mark in a line, as a type's is">
      {team.map(({ imageUrl, name, typeSlugs }) => (
        <PokemonAvatar
          key={name}
          className="size-6"
          ground="none"
          imageUrl={imageUrl}
          name={name}
          typeSlugs={typeSlugs}
        />
      ))}
    </Specimen>
    <Specimen
      label="PokemonAvatarTile"
      note="One you can open, with its level, the last one off"
    >
      {[corviknight, toxtricity, flapple].map(
        ({ imageUrl, name, typeSlugs }, index) => (
          <div key={name} className="w-14">
            <PokemonAvatarTile
              disabled={index === 2}
              imageUrl={imageUrl}
              level={62 - index}
              name={name}
              onClick={() => {}}
              typeSlugs={typeSlugs}
            />
          </div>
        ),
      )}
    </Specimen>
  </>
);

const PokemonPictureSample = () => (
  <Specimen
    label="PokemonPicture"
    note="Round, square, on white, without its art, and an open place"
    ground="band"
  >
    <PokemonPicture
      alt={corviknight.name}
      className="size-14"
      data-no-pokemon-tip="shown"
      imageUrl={corviknight.imageUrl}
      name={corviknight.name}
      tintSlug="flying"
    />
    <PokemonPicture
      alt={toxtricity.name}
      className="size-14"
      data-no-pokemon-tip="shown"
      imageUrl={toxtricity.imageUrl}
      name={toxtricity.name}
      shape="square"
      tintSlug="electric"
    />
    <PokemonPicture
      alt={flapple.name}
      className="size-14"
      data-no-pokemon-tip="shown"
      ground="white"
      imageUrl={flapple.imageUrl}
      name={flapple.name}
    />
    <PokemonPicture
      alt={umbreon.name}
      className="size-14"
      data-no-pokemon-tip="shown"
      imageUrl={null}
      name={umbreon.name}
      tintSlug="dark"
    />
    <PokemonPictureSlot className="size-14" label="Open slot" />
  </Specimen>
);

const PokemonPortraitSample = () => (
  <Specimen
    label="PokemonPortrait"
    note="The head of its own Codex page, with art and without"
  >
    <PokemonPortrait
      alt=""
      className="size-32"
      imageUrl={corviknight.imageUrl}
      name={corviknight.name}
      type="flying"
    />
    <PokemonPortrait
      alt=""
      className="size-32"
      imageUrl={null}
      name={umbreon.name}
      type="dark"
    />
  </Specimen>
);

const PokemonTileSample = () => (
  <Specimen label="PokemonTile" note="A game's version exclusives">
    {[flapple, alolanRaichu, umbreon].map(({ imageUrl, name, typeSlugs }) => (
      <div key={name} className="w-20">
        <PokemonTile
          href={toPieceHref("pokemon-tile")}
          imageUrl={imageUrl}
          name={name === alolanRaichu.name ? "Raichu" : name}
          nameReadAs={name}
          typeSlugs={typeSlugs}
        />
      </div>
    ))}
  </Specimen>
);

const PokemonShownNameSample = () => (
  <Specimen
    label="PokemonShownName"
    note="Shows Raichu, and a screen reader hears Alolan Raichu"
  >
    <p className="title-card">
      <PokemonShownName name="Raichu" readAs={alolanRaichu.name} />
    </p>
  </Specimen>
);

const GenderIconSample = () => (
  <Specimen label="GenderIcon" note="Male, female, genderless, not recorded">
    {(["male", "female", "genderless", "unknown"] as const).map((gender) => (
      <span key={gender}>
        <GenderIcon labelled gender={gender} />
      </span>
    ))}
  </Specimen>
);

const PokemonTypeIconSample = () => (
  <>
    <Specimen label="PokemonTypeBadge" note="A type in words">
      {(["fire", "water", "grass"] as const).map((type) => (
        <PokemonTypeBadge key={type} type={type} />
      ))}
    </Specimen>
    <Specimen label="badge sizes" note="sm, md, lg and xl">
      {(["sm", "md", "lg", "xl"] as const).map((size) => (
        <PokemonTypeBadge key={size} type="dragon" size={size} />
      ))}
    </Specimen>
    <Specimen label="badge, icon only" note="Where a word has no room">
      {(["sm", "md", "lg", "xl"] as const).map((size) => (
        <PokemonTypeBadge
          key={size}
          type="psychic"
          display="icon"
          size={size}
        />
      ))}
    </Specimen>
    <Specimen label="PokemonTypeMark" note="Every type, sized by its place">
      {everyType.map(({ slug }) => (
        <PokemonTypeMark
          key={slug}
          type={slug}
          className="size-9"
          iconClassName="size-4.5"
        />
      ))}
    </Specimen>
    <Specimen label="PokemonTypeIcon" note="In the colour of its words">
      <PokemonTypeIcon type="electric" className="size-5" />
      <span className="text-ink-3">
        <PokemonTypeIcon type="ghost" className="size-5" />
      </span>
    </Specimen>
  </>
);

const PokemonTypeListSample = () => (
  <>
    <Specimen label="icon and word" note="Under a Pokémon's name">
      <PokemonTypeList types={corviknight.types} />
    </Specimen>
    <Specimen label="word" note="On a wide collector card">
      <PokemonTypeList types={toxtricity.types} badgeDisplay="label" />
    </Specimen>
    <Specimen label="icon" note="On a small card">
      <PokemonTypeList
        types={dragapult.types}
        badgeDisplay="icon"
        badgeSize="sm"
      />
    </Specimen>
  </>
);

const PokemonTypeFilterSample = () => {
  const [type, setType] = useState("fire");

  return (
    <Specimen label="PokemonTypeFilter" note="Press the picked one to clear it">
      <PokemonTypeFilter
        value={type}
        onValueChange={setType}
        types={everyType}
      />
    </Specimen>
  );
};

const MoveCategoryIconSample = () => (
  <Specimen label="MoveCategoryIcon" note="Physical, special and status">
    {["physical", "special", "status"].map((category) => (
      <MoveCategoryIcon key={category} damageClass={category} />
    ))}
  </Specimen>
);

const moves: MoveRowMove[] = [
  {
    accuracy: 100,
    category: "physical",
    effect: "The user takes a third of the damage it deals.",
    name: "Brave Bird",
    position: 1,
    power: 120,
    pp: 15,
    type: { name: "Flying", slug: "flying" },
  },
  {
    accuracy: 90,
    category: "physical",
    effect: "May raise the user's Defense.",
    name: "Steel Wing",
    position: 2,
    power: 70,
    pp: 25,
    type: { name: "Steel", slug: "steel" },
  },
  {
    accuracy: null,
    category: "status",
    effect: "Restores up to half of the user's HP.",
    name: "Roost",
    position: 3,
    power: null,
    pp: 10,
    type: { name: "Flying", slug: "flying" },
  },
];

const PokemonWideCardSample = () => {
  const movesId = useId();

  return (
    <Specimen
      label="PokemonWideCard"
      note="A team's Compact view. Press it, or a move on it"
      ground="ground"
      className="flex-col flex-nowrap items-stretch"
    >
      <PokemonWideCard
        ball={<ItemIcon kind="ball" name="Poké Ball" />}
        facts={<p className="copy-label mt-2.5">Adamant, Pressure</p>}
        imageUrl={corviknight.imageUrl}
        line="Lv. 62"
        moves={
          <div className="relative z-20">
            <p id={movesId} className="sr-only">
              Moves
            </p>
            <MoveRows labelledBy={movesId} moves={moves} size="sm" />
          </div>
        }
        name={corviknight.name}
        onOpen={() => undefined}
        openLabel={corviknight.name}
        types={corviknight.types}
      />
    </Specimen>
  );
};

const MoveRowsSample = () => {
  const titleId = useId();
  const smallTitleId = useId();

  return (
    <>
      <Specimen
        label="MoveRows"
        note="On Team, and for an opponent in Story. Press one"
        className="flex-col flex-nowrap items-stretch"
      >
        <p id={titleId} className="copy-strong">
          Moves
        </p>
        <MoveRows labelledBy={titleId} moves={moves} />
      </Specimen>
      <Specimen
        label="sm"
        note="On a card that shows a whole team"
        className="flex-col flex-nowrap items-stretch"
      >
        <p id={smallTitleId} className="copy-strong">
          Moves
        </p>
        <MoveRows labelledBy={smallTitleId} moves={moves} size="sm" />
      </Specimen>
    </>
  );
};

const MoveTipSample = () => (
  <Specimen label="MoveTip" note="As the Play's game plays it">
    <MoveTip
      move={{
        accuracy: 100,
        category: "special",
        effect: "May burn the target.",
        name: "Flamethrower",
        power: 90,
        pp: 15,
        typeName: "Fire",
        typeSlug: "fire",
      }}
    />
  </Specimen>
);

const PokemonTipSample = () => (
  <>
    <Specimen label="PokemonTipCard" note="What a Pokémon says on hover">
      <PokemonTipCard
        pokemon={{
          detail: flapple.number,
          imageUrl: flapple.imageUrl,
          name: flapple.name,
          typeSlugs: flapple.typeSlugs,
        }}
      />
    </Specimen>
    <Specimen label="opened by hovering" note="Hover or focus the picture">
      <PokemonAvatar
        className="size-14"
        detail="Lv. 62"
        imageUrl={corviknight.imageUrl}
        name={corviknight.name}
        typeSlugs={corviknight.typeSlugs}
      />
    </Specimen>
  </>
);

const OpponentAvatarSample = () => (
  <>
    <Specimen label="a trainer" note="With their ace, and without a portrait">
      <OpponentAvatar
        ace={charizard}
        className="size-16"
        name="Leon"
        portraitUrl={getTrainerPortraitUrl("leon")}
        typeSlug="fire"
      />
      <OpponentAvatar
        ace={dragapult}
        className="size-16"
        name="Leon"
        portraitUrl={null}
        typeSlug="dragon"
      />
    </Specimen>
    <Specimen label="a Pokémon alone" note="One you meet with no trainer">
      <OpponentAvatar
        ace={umbreon}
        className="size-16"
        isTrainer={false}
        name={umbreon.name}
        portraitUrl={null}
        typeSlug="dark"
      />
    </Specimen>
  </>
);

const formOptions = [
  { ...charizard, group: "Forms", value: "charizard" },
  { ...megaCharizardX, group: "Mega Evolution", value: "mega-x" },
  { ...megaCharizardY, group: "Mega Evolution", value: "mega-y" },
].map(({ group, imageUrl, name, typeSlugs, types, value }) =>
  toPokemonFormOption({
    group,
    imageUrl,
    label: name,
    name,
    typeSlugs,
    types,
    value,
  }),
);

const PokemonFormMenuSample = () => {
  const [form, setForm] = useState("mega-x");

  return (
    <Specimen label="PokemonFormMenu" note="Open it to see each form's art">
      <PokemonFormMenu
        value={form}
        onValueChange={setForm}
        options={formOptions}
      />
    </Specimen>
  );
};

const natureOptions = toNatureOptions([
  { decreased: "special_attack", id: 1, increased: "attack", name: "Adamant" },
  { decreased: "special_attack", id: 2, increased: "speed", name: "Jolly" },
  { decreased: null, id: 3, increased: null, name: "Hardy" },
]);

const NatureEffectSample = () => {
  const [nature, setNature] = useState("1");

  return (
    <>
      <Specimen label="label" note="With room, such as a panel">
        <NatureEffect
          decreased="special_attack"
          increased="attack"
          size="label"
        />
      </Specimen>
      <Specimen label="short, and neutral" note="At the end of a list's row">
        <NatureEffect decreased="special_attack" increased="attack" />
        <NatureEffect decreased={null} increased={null} />
      </Specimen>
      <Specimen label="in a select" note="Open it: natures by what they raise">
        <SelectControl
          ariaLabel="Nature"
          placeholder="Nature"
          value={nature}
          onValueChange={setNature}
          options={natureOptions}
        />
      </Specimen>
    </>
  );
};

const coverSizes = ["token", "header", "row", "dock"] as const;

const GameCoverSample = () => (
  <>
    <Specimen
      label="its own shape"
      note="A box keeps its platform's shape"
      ground="band"
    >
      {[sampleGames.red, sampleGames.platinum, sampleGames.sword].map(
        ({ coverImageUrl, name, slug }) => (
          <GameCover
            key={slug}
            alt={name}
            coverImageUrl={coverImageUrl}
            gameName={name}
            gameSlug={slug}
            size="token"
          />
        ),
      )}
    </Specimen>
    <Specimen
      label="sizes"
      note="A Play's list, its header, a row and the docked bar"
      ground="band"
    >
      {coverSizes.map((size) => (
        <GameCover
          key={size}
          alt={sampleGames.sword.name}
          coverImageUrl={sampleGames.sword.coverImageUrl}
          gameName={sampleGames.sword.name}
          gameSlug={sampleGames.sword.slug}
          size={size}
        />
      ))}
    </Specimen>
    <Specimen
      label="without its art"
      note="The game's initials in its own colour"
      ground="band"
    >
      {[sampleGames.emerald, sampleGames.scarlet].map(({ name, slug }) => (
        <GameCover
          key={slug}
          alt={name}
          coverImageUrl={null}
          gameName={name}
          gameSlug={slug}
          size="token"
        />
      ))}
    </Specimen>
  </>
);

const gameOptions = [sampleGames.sword, sampleGames.sun, sampleGames.red].map(
  ({ name, shortName, slug }) => ({
    icon: <GameOptionCover gameName={name} gameSlug={slug} />,
    label: shortName,
    value: slug,
  }),
);

const GameOptionCoverSample = () => {
  const [game, setGame] = useState("sword");

  return (
    <>
      <Specimen label="GameOptionCover" note="The box beside an option's name">
        {Object.values(sampleGames)
          .slice(-4)
          .map(({ name, slug }) => (
            <GameOptionCover key={slug} gameName={name} gameSlug={slug} />
          ))}
      </Specimen>
      <Specimen label="in a select" note="Open it to see the boxes">
        <SelectControl
          ariaLabel="Game"
          placeholder="Game"
          value={game}
          onValueChange={setGame}
          options={gameOptions}
        />
      </Specimen>
    </>
  );
};

const GameShelfCardSample = () => (
  <>
    <Specimen label="to look up" note="In the Codex" ground="ground">
      <GameShelfGrid className="w-full">
        {[sampleGames.sword, sampleGames.platinum, sampleGames.red].map(
          (game) => (
            <GameShelfCard
              key={game.slug}
              game={game}
              href={toPieceHref("game-shelf-card")}
            />
          ),
        )}
      </GameShelfGrid>
    </Specimen>
    <Specimen
      label="one you played"
      note="With its Plays, in the Collection"
      ground="ground"
    >
      <GameShelfGrid layout="collection" className="w-full">
        <GameShelfCard
          count="2 Plays"
          game={sampleGames.sword}
          href={toPieceHref("game-shelf-card")}
        />
        <GameShelfCard
          count="1 Play"
          game={sampleGames.emerald}
          href={toPieceHref("game-shelf-card")}
        />
        <GameShelfCard
          count="3 Plays"
          game={sampleGames.scarlet}
          href={toPieceHref("game-shelf-card")}
        />
      </GameShelfGrid>
    </Specimen>
  </>
);

const GameShelfPickerSample = () => {
  const [game, setGame] = useState<string | null>("sword");
  const picker = { onValueChange: setGame, value: game };

  return (
    <>
      <Specimen
        label="shelf"
        note="Start a Play and the Team Planner"
        className="items-stretch"
      >
        <GameShelfPicker
          {...picker}
          className="w-full min-w-0"
          games={Object.values(sampleGames)}
        />
      </Specimen>
      <Specimen
        label="list"
        note="The same pick on a phone"
        className="items-stretch"
      >
        <GameShelfPicker
          {...picker}
          layout="list"
          className="h-96 w-full max-w-97.5 overflow-y-auto"
          games={Object.values(sampleGames)}
        />
      </Specimen>
    </>
  );
};

/* A journey a few towns in: what is behind you is walked, the rest is not. */
const mapWalked = new Set([
  "kanto-cerulean-city",
  "kanto-mt-moon",
  "kanto-pallet-town",
  "kanto-pewter-city",
  "kanto-route-1",
  "kanto-route-2",
  "kanto-route-3",
  "kanto-route-4",
  "kanto-viridian-city",
  "kanto-viridian-forest",
]);
/* What happens in two towns: the Milestones button puts it on the map. */
const mapMarks: Record<string, { name: string; sequence: number }> = {
  "kanto-pewter-city": { name: "Boulder Badge", sequence: 1 },
  "kanto-vermilion-city": { name: "Thunder Badge", sequence: 3 },
};
const mapPlaces: RegionMapPlaceView[] = getRegionMapPlaceNames(
  kantoGen1Map,
).map(({ name, slug }) => ({
  marks: mapMarks[slug]
    ? [
        {
          key: slug,
          label: `${mapMarks[slug].name}, ${
            mapWalked.has(slug) ? "recorded" : "your next objective"
          }`,
          node: (
            <MilestoneMarker
              badge={null}
              sequence={mapMarks[slug].sequence}
              shape="block"
              state={mapWalked.has(slug) ? "done" : "next"}
              typeSlug="gym"
            />
          ),
          onSelect: () => {},
          selected: false,
        },
      ]
    : undefined,
  name,
  slug,
  tip: (
    <TipCard width="fit">
      <TipHead name={name} sub={mapWalked.has(slug) ? "Passed" : undefined} />
    </TipCard>
  ),
  walked: mapWalked.has(slug),
}));
/* Where one Pokémon is found: only these open something. */
const litSlugs = new Set(["kanto-route-3", "kanto-route-16", "kanto-mt-moon"]);
const litMapPlaces = mapPlaces.map((place) => ({
  ...place,
  plain: !litSlugs.has(place.slug),
  walked: false,
}));

/* A map of two regions: Johto, with the Kanto its games reach after it beside it. */
const twoPageLitSlugs = new Set([
  "johto-route-29",
  "johto-national-park",
  "kanto-route-1",
]);
const twoPagePlaces: RegionMapPlaceView[] = getRegionMapPlaceNames(
  johtoMap,
).map(({ name, slug }) => ({
  name,
  plain: !twoPageLitSlugs.has(slug),
  slug,
  walked: false,
}));

const RegionMapSample = () => {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    "kanto-route-5",
  );
  const here = {
    label: "you are here",
    node: (
      <PokemonPicture
        alt=""
        className="size-9"
        imageUrl={charizard.imageUrl}
        name={charizard.name}
        tintSlug="fire"
      />
    ),
    slug: "kanto-cerulean-city",
  };

  return (
    <>
      <Specimen
        label="a journey"
        note="Generation I's Kanto, in the charted look. Walked roads are blue and the rest grey, the open one red with its name. A town is a block, big for a city, blue once you've been there, and a red ring with your partner on its corner says where you are. Names are off until the Names button turns them on, the Milestones button puts the marks on their places, and a place's tip shows under the pointer. In less room it opens on you and drags."
      >
        <div className="w-full min-w-0">
          <RegionMap
            here={here}
            label="Kanto map"
            map={kantoGen1Map}
            marksName="Milestones"
            onPlaceSelect={setSelectedSlug}
            places={mapPlaces}
            selectedSlug={selectedSlug}
          />
        </div>
      </Specimen>
      <Specimen
        label="lit places"
        note="Where one Pokémon is found: a soft red that fades out and back, the rest pale and plain (only the lit ones are buttons). With no `here` it opens on the lit places."
      >
        <div className="w-full min-w-0">
          <RegionMap
            label="Kanto map, lit"
            litSlugs={litSlugs}
            map={kantoGen1Map}
            onPlaceSelect={() => {}}
            places={litMapPlaces}
            selectedSlug={null}
          />
        </div>
      </Specimen>
      <Specimen
        label="two regions"
        note="A game that walks two regions has them side by side, joined by the road between them. The switch on the map's corner slides from one to the other and counts each region's lit places."
      >
        <div className="w-full min-w-0">
          <RegionMap
            label="Johto map"
            litSlugs={twoPageLitSlugs}
            map={johtoMap}
            onPlaceSelect={() => {}}
            places={twoPagePlaces}
            selectedSlug={null}
          />
        </div>
      </Specimen>
    </>
  );
};

export const pokemonAndGamesSamples: GallerySamples = {
  "collector-card-root": { Sample: CollectorCardRootSample },
  "game-cover": { Sample: GameCoverSample },
  "game-option-cover": { phoneHeight: 480, Sample: GameOptionCoverSample },
  "game-shelf-card": { Sample: GameShelfCardSample },
  "game-shelf-picker": { Sample: GameShelfPickerSample },
  "gender-icon": { Sample: GenderIconSample },
  "move-category-icon": { Sample: MoveCategoryIconSample },
  "move-rows": { phoneHeight: 480, Sample: MoveRowsSample },
  "move-tip": { Sample: MoveTipSample },
  "nature-effect": { phoneHeight: 480, Sample: NatureEffectSample },
  "opponent-avatar": { Sample: OpponentAvatarSample },
  "pokemon-avatar": { Sample: PokemonAvatarSample },
  "pokemon-card": { Sample: PokemonCardSample },
  "pokemon-card-link": { Sample: PokemonCardLinkSample },
  "pokemon-collector-card": { Sample: PokemonCollectorCardSample },
  "pokemon-empty-slot": { Sample: PokemonEmptySlotSample },
  "pokemon-form-menu": { phoneHeight: 480, Sample: PokemonFormMenuSample },
  "pokemon-picture": { Sample: PokemonPictureSample },
  "pokemon-portrait": { Sample: PokemonPortraitSample },
  "pokemon-shown-name": { Sample: PokemonShownNameSample },
  "pokemon-tile": { Sample: PokemonTileSample },
  "pokemon-tip": { Sample: PokemonTipSample },
  "pokemon-type-filter": { Sample: PokemonTypeFilterSample },
  "pokemon-type-icon": { Sample: PokemonTypeIconSample },
  "region-map": { Sample: RegionMapSample },
  "pokemon-type-list": { Sample: PokemonTypeListSample },
  "pokemon-wide-card": { phoneHeight: 480, Sample: PokemonWideCardSample },
};
