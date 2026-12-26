"use client";

import { useState } from "react";

import { CardMenuSlot } from "@/modules/mainline/shared/components/card-menu-slot";
import { CodexEntryLink } from "@/modules/mainline/shared/components/codex-entry-link";
import { CompactPokemonCard } from "@/modules/mainline/shared/components/compact-pokemon-card";
import { DataNote } from "@/modules/mainline/shared/components/data-note";
import { DefensiveMatchupsList } from "@/modules/mainline/shared/components/defensive-matchups-list";
import { DefensiveMatchupsTable } from "@/modules/mainline/shared/components/defensive-matchups-table";
import { FavouritePokemonCard } from "@/modules/mainline/shared/components/favourite-pokemon-card";
import { MatchupMemberSprite } from "@/modules/mainline/shared/components/matchup-member-sprite";
import {
  PlayRow,
  PlayRowMore,
} from "@/modules/mainline/shared/components/play-row";
import { PlayTeamList } from "@/modules/mainline/shared/components/play-team-list";
import {
  PokemonSheetArt,
  pokemonSheetHead,
} from "@/modules/mainline/shared/components/pokemon-sheet-head";
import { TeamStrip } from "@/modules/mainline/shared/components/team-strip";
import {
  TeamViewSwitch,
  type TeamView,
} from "@/modules/mainline/shared/components/team-view-switch";
import { getCompactPokemonFacts } from "@/modules/mainline/shared/utils/compact-pokemon-facts";
import { TypeCoverageChip } from "@/modules/mainline/shared/components/type-coverage-chip";
import {
  TypeMatchupCell,
  TypeMatchupLegend,
  TypeMatchupPressureTag,
} from "@/modules/mainline/shared/components/type-matchup-cell";
import { TypeName } from "@/modules/mainline/shared/components/type-name";
import { TypeTallyStrip } from "@/modules/mainline/shared/components/type-tally-strip";
import {
  PokemonFactList,
  type PokemonFact,
} from "@/modules/mainline/shared/components/pokemon-fact-list";
import type { FavouritePokemon } from "@/modules/mainline/shared/data/favourite-pokemon-model";
import { buildTeamTypeMatchups } from "@/modules/mainline/shared/data/team-type-analysis";
import {
  formatTypeMultiplier,
  getTypeMatchupEffectiveness,
  toTypeMatchupRows,
  type TypeMatchupMember,
} from "@/modules/mainline/shared/data/type-matchup-rows";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import type { LocalDb } from "@/platform/local-db/local-db";
import { LocalDbProvider } from "@/platform/local-db/local-db-context";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";

import { toPieceHref } from "@/features/system/components/gallery/gallery-address";
import { Specimen } from "@/features/system/components/gallery/gallery-parts";
import type { GallerySamples } from "@/features/system/components/gallery/gallery-types";
import { mainlineFormSamples } from "./mainline-form-samples";
import { mainlineOverlaySamples } from "./mainline-overlay-samples";
import { samplePlays, samplePlayTeams, sampleTeam } from "./sample-plays";
import { everyType, samplePokemon } from "./sample-pokemon";
import { umbreonEntry } from "./sample-trainer-pokemon";

const { corviknight, dragapult, flapple, toxtricity, umbreon } = samplePokemon;

const column = "flex-col flex-nowrap items-stretch";

const PlayRowSample = () => (
  <>
    <Specimen label="opens its Play" note="A list of Plays" className={column}>
      <ul className="grid gap-2">
        <PlayRow
          href={toPieceHref("play-row")}
          play={samplePlays.sword}
          detail={["46h 12m", "Champion"]}
        />
        <PlayRow
          href={toPieceHref("play-row")}
          play={samplePlays.platinum}
          detail="62h 40m"
        />
      </ul>
    </Specimen>
    <Specimen
      label="about a Pokémon"
      note="Which Pokémon it was in that Play"
      className={column}
    >
      <ul className="grid gap-2">
        <PlayRow
          shiny
          href={toPieceHref("play-row")}
          play={samplePlays.sword}
          pokemon={{ name: umbreon.name, typeSlug: "dark" }}
          detail="Lv. 58"
        />
      </ul>
    </Specimen>
    <Specimen
      label="only shown"
      note="Without a link, a plain tile"
      className={column}
    >
      <ul className="grid gap-2">
        <PlayRow play={samplePlays.crystal} detail="18h 05m" />
      </ul>
    </Specimen>
  </>
);

const PlayRowMoreSample = () => (
  <Specimen label="PlayRowMore" note="Ends a short list" className={column}>
    <ul className="grid gap-2">
      <PlayRow
        href={toPieceHref("play-row-more")}
        play={samplePlays.sword}
        detail="46h 12m"
      />
      <PlayRowMore title="See all 9 Plays" detail="8 more" />
    </ul>
  </Specimen>
);

const PlayTeamListSample = () => (
  <Specimen
    label="PlayTeamList"
    note="The Plays that follow a Plan"
    className={column}
  >
    <PlayTeamList plays={samplePlayTeams} />
  </Specimen>
);

const TeamStripSample = () => (
  <>
    <Specimen
      label="strip"
      note="Six in a row, an open slot dashed"
      className={column}
    >
      <TeamStrip members={sampleTeam} />
    </Specimen>
    <Specimen label="board" note="Three across, on a card">
      <TeamStrip form="board" members={sampleTeam} className="w-56" />
    </Specimen>
  </>
);

const MoreButton = () => (
  <Button variant="secondary" size="icon" aria-label="More">
    <AppIcon icon={appIcons.actions.more} />
  </Button>
);

const CardMenuSlotSample = () => (
  <>
    <Specimen
      label="top"
      note="A Play's card opens with its words"
      ground="ground"
      className={column}
    >
      <Card size="sm" className="relative">
        <p className="copy-strong pr-12">Late Journey</p>
        <p className="text-ink-2 copy-meta pr-12">Sword, 46h 12m</p>
        <CardMenuSlot at="top">
          <MoreButton />
        </CardMenuSlot>
      </Card>
    </Specimen>
    <Specimen
      label="foot"
      note="A Plan's card opens with its six Pokémon"
      ground="ground"
      className={column}
    >
      <Card size="sm" className="relative">
        <TeamStrip members={sampleTeam} />
        <p className="copy-strong pr-12">Rain team</p>
        <p className="text-ink-2 copy-meta pr-12">Sword and Shield</p>
        <CardMenuSlot at="foot">
          <MoreButton />
        </CardMenuSlot>
      </Card>
    </Specimen>
  </>
);

const renderSheetHead = pokemonSheetHead({
  actions: <Button variant="secondary">Open in Codex</Button>,
  imageUrl: corviknight.imageUrl,
  name: corviknight.name,
  type: "flying",
});

const PokemonSheetHeadSample = () => (
  <>
    <Specimen
      label="the head of a sheet"
      note="On its type's tint, its actions under"
      className={column}
    >
      {renderSheetHead(
        <div className="grid min-w-0 gap-2">
          <p className="title-card">{corviknight.name}</p>
          <FactRow
            className="text-ink-2 copy-label"
            facts={[corviknight.number, "Lv. 62"]}
          />
          <PokemonTypeList
            types={corviknight.types}
            badgeDisplay="icon-label"
            badgeSize="sm"
            className="flex flex-wrap gap-1.5"
          />
        </div>,
        "inset",
      )}
    </Specimen>
    <Specimen
      label="PokemonSheetArt"
      note="Its square alone, not caught yet, and bare on white"
      ground="band"
    >
      <PokemonSheetArt imageUrl={umbreon.imageUrl} name={umbreon.name} />
      <PokemonSheetArt
        silhouette
        imageUrl={umbreon.imageUrl}
        name={umbreon.name}
      />
      <PokemonSheetArt
        look="bare"
        imageUrl={umbreon.imageUrl}
        name={umbreon.name}
      />
    </Specimen>
  </>
);

const toFavourite = (
  pokemon: (typeof samplePokemon)[keyof typeof samplePokemon],
  nationalNumber: number,
  owned: FavouritePokemon["owned"],
): FavouritePokemon => ({
  codexHref: toPieceHref("favourite-pokemon-card"),
  evolutionFamilyId: null,
  favouritedAt: "2026-06-01T12:00:00Z",
  formId: nationalNumber,
  imageUrl: pokemon.imageUrl,
  name: pokemon.name,
  nationalNumber,
  owned,
  speciesId: nationalNumber,
  speciesSlug: pokemon.name.toLowerCase(),
  types: pokemon.types,
});

const favourites = {
  owned: toFavourite(umbreon, 197, umbreonEntry),
  unowned: toFavourite(dragapult, 887, null),
};

const FavouritePokemonCardSample = () => (
  <>
    <Specimen
      label="yours, and never on a team"
      note="Its type's colour once it has joined a team of yours"
      ground="ground"
    >
      {[favourites.owned, favourites.unowned].map((favourite) => (
        <div key={favourite.name} className="w-36">
          <FavouritePokemonCard
            favourite={favourite}
            onOpen={() => undefined}
          />
        </div>
      ))}
    </Specimen>
    <Specimen label="sm" note="Three across on a phone" ground="ground">
      {[favourites.owned, favourites.unowned].map((favourite) => (
        <div key={favourite.name} className="w-26">
          <FavouritePokemonCard
            size="sm"
            favourite={favourite}
            onOpen={() => undefined}
          />
        </div>
      ))}
    </Specimen>
  </>
);

const matchupTeam = [corviknight, toxtricity, flapple, dragapult, umbreon];

const matchupMembers: TypeMatchupMember[] = matchupTeam.map((pokemon) => ({
  id: pokemon.name,
  name: pokemon.name,
  pokemon: {
    detail: pokemon.number,
    imageUrl: pokemon.imageUrl,
    name: pokemon.name,
    typeSlugs: pokemon.typeSlugs,
  },
}));

const matchupRows = toTypeMatchupRows(
  buildTeamTypeMatchups({
    generationOrder: 8,
    members: matchupTeam.map((pokemon) => ({
      attackingTypeSlugs: pokemon.typeSlugs,
      defendingTypeSlugs: pokemon.typeSlugs,
      id: pokemon.name,
    })),
    types: everyType,
  }),
  matchupMembers,
);

const MatchupMemberSpriteSample = () => (
  <Specimen label="MatchupMemberSprite" note="Heads a column of the table">
    {matchupMembers.slice(0, 3).map((member) => (
      <MatchupMemberSprite
        key={member.id}
        member={member}
        className="size-13"
      />
    ))}
    <MatchupMemberSprite
      member={{
        ...matchupMembers[0],
        pokemon: { ...matchupMembers[0].pokemon, imageUrl: null },
      }}
      className="size-13"
    />
  </Specimen>
);

const DefensiveMatchupsCover = () => (
  <Specimen label="Cover" className={column}>
    <DefensiveMatchupsTable
      caption="Matchups"
      members={matchupMembers}
      rows={matchupRows.slice(0, 5)}
    />
  </Specimen>
);

const DefensiveMatchupsSample = () => (
  <>
    <Specimen
      label="DefensiveMatchupsTable"
      note="Tablets and up, scrolled sideways where it doesn't fit"
      className={column}
    >
      <DefensiveMatchupsTable
        caption="Matchups"
        className="relative"
        members={matchupMembers}
        rows={matchupRows}
      />
    </Specimen>
    <Specimen
      label="DefensiveMatchupsTable, no counts"
      note="In a sheet 640px wide"
      className={column}
    >
      <DefensiveMatchupsTable
        caption="Matchups without counts"
        className="relative"
        counts={false}
        members={matchupMembers}
        rows={matchupRows}
      />
    </Specimen>
    <Specimen
      label="DefensiveMatchupsList"
      note="Phones: the types to watch, each opening in place"
      className={column}
    >
      <DefensiveMatchupsList members={matchupMembers} rows={matchupRows} />
    </Specimen>
  </>
);

const matchupCells = [4, 2, 1, 0.5, 0.25, 0, null].map((multiplier) => ({
  effectiveness: getTypeMatchupEffectiveness(multiplier),
  memberId: String(multiplier),
  memberName: corviknight.name,
  multiplier,
  multiplierLabel: formatTypeMultiplier(multiplier),
}));

const findType = (slug: string) =>
  everyType.find((type) => type.slug === slug) ?? everyType[0];

const TypeMatchupCellSample = () => (
  <>
    <Specimen
      label="TypeMatchupCell"
      note="From 4× to immune, and a type not recorded"
    >
      {matchupCells.map((cell) => (
        <TypeMatchupCell key={cell.memberId} cell={cell} />
      ))}
    </Specimen>
    <Specimen label="TypeMatchupLegend" note="Over the chart">
      <TypeMatchupLegend />
    </Specimen>
    <Specimen
      label="TypeMatchupPressureTag"
      note="A type that hits two of the team hard, or one 4×"
    >
      <TypeName type={findType("fairy")} />
      <TypeMatchupPressureTag />
    </Specimen>
  </>
);

const TypeCoverageChipSample = () => (
  <>
    <Specimen label="covered" note="With how many of your moves hit it">
      <TypeCoverageChip
        covered
        count={3}
        spoken="3 moves"
        type={findType("grass")}
      />
      <TypeCoverageChip covered spoken="covered" type={findType("water")} />
    </Specimen>
    <Specimen label="a gap" note="No move of the team hits it hard">
      <TypeCoverageChip
        covered={false}
        spoken="not covered"
        type={findType("fairy")}
      />
      <TypeCoverageChip
        covered={false}
        spoken="not covered"
        type={findType("ice")}
      />
    </Specimen>
    <Specimen label="a counted gap" note="How many battles it would help in">
      <TypeCoverageChip
        covered={false}
        count={4}
        spoken="would help in 4 battles"
        type={findType("grass")}
      />
    </Specimen>
  </>
);

const TypeNameSample = () => (
  <>
    <Specimen label="md" note="Heads a row of the matchups">
      <TypeName type={findType("fire")} />
      <TypeName type={findType("electric")} />
    </Specimen>
    <Specimen label="sm" note="In a sentence">
      <p className="copy-body">
        Watch out for <TypeName size="sm" type={findType("ice")} /> and{" "}
        <TypeName size="sm" type={findType("fairy")} /> moves.
      </p>
    </Specimen>
  </>
);

const TypeTallyStripSample = () => (
  <Specimen
    label="TypeTallyStrip"
    note="A bar per Pokémon: up is weak, down resists"
  >
    {["ice", "fairy", "grass"].map((slug) => (
      <span key={slug} className="inline-flex items-center gap-2">
        <TypeName type={findType(slug)} />
        <TypeTallyStrip
          cells={
            matchupRows.find((row) => row.attackingType.slug === slug)?.cells ??
            []
          }
        />
      </span>
    ))}
  </Specimen>
);

/* A device that started long ago and never made a backup. */
const deviceWithoutBackup = {
  query: async () => ({
    rows: [{ installedAt: "2026-01-01T12:00:00Z", lastBackupAt: null }],
  }),
} as unknown as LocalDb;

const DataNoteSample = () => (
  <Specimen
    label="DataNote"
    note="At the foot of Home, only when your data needs a hand"
    ground="ground"
    className={column}
  >
    <LocalDbProvider db={deviceWithoutBackup} versions={null}>
      <DataNote />
    </LocalDbProvider>
  </Specimen>
);

const CodexEntryLinkSample = () => (
  <Specimen label="CodexEntryLink" note="In Add Pokémon's head" ground="band">
    <CodexEntryLink href={toPieceHref("codex-entry-link")} />
  </Specimen>
);

const pokemonFacts: PokemonFact[] = [
  {
    detail: null,
    label: "Nature",
    nature: { decreased: "special_attack", increased: "defense" },
    value: "Impish",
  },
  {
    detail: null,
    info: "Bounces back moves and effects that would lower its stats.",
    label: "Ability",
    value: "Mirror Armor",
  },
  {
    detail: null,
    info: "Restores a little HP every turn.",
    item: { kind: "held", slug: "leftovers" },
    label: "Held item",
    value: "Leftovers",
  },
  {
    detail: null,
    empty: true,
    item: { kind: "ball", slug: null },
    label: "Poké Ball",
    value: "Not recorded",
  },
];

const PokemonFactListSample = () => (
  <Specimen
    label="PokemonFactList"
    note="One column on a phone"
    className="w-full max-w-md"
  >
    <PokemonFactList facts={pokemonFacts} />
  </Specimen>
);

const CompactPokemonCardSample = () => (
  <Specimen
    label="CompactPokemonCard"
    note="The whole card opens its sheet"
    className="w-full max-w-2xl"
  >
    <CompactPokemonCard
      {...getCompactPokemonFacts(pokemonFacts)}
      detail="Slot 1"
      gender="male"
      identity={null}
      imageUrl={corviknight.imageUrl}
      level={62}
      moves={[]}
      name={corviknight.name}
      nickname={null}
      onOpen={() => undefined}
      shiny={false}
      types={corviknight.types}
    />
  </Specimen>
);

const TeamViewSwitchSample = () => {
  const [view, setView] = useState<TeamView>("comfortable");

  return (
    <Specimen label="TeamViewSwitch">
      <TeamViewSwitch
        ariaLabel="Team view"
        view={view}
        onViewChange={setView}
      />
    </Specimen>
  );
};

export const mainlineSamples: GallerySamples = {
  ...mainlineFormSamples,
  ...mainlineOverlaySamples,
  "card-menu-slot": { Sample: CardMenuSlotSample },
  "codex-entry-link": { Sample: CodexEntryLinkSample },
  "data-note": { Sample: DataNoteSample },
  "defensive-matchups-table": {
    Cover: DefensiveMatchupsCover,
    Sample: DefensiveMatchupsSample,
  },
  "favourite-pokemon-card": { Sample: FavouritePokemonCardSample },
  "matchup-member-sprite": { Sample: MatchupMemberSpriteSample },
  "play-row": { Sample: PlayRowSample },
  "play-row-more": { Sample: PlayRowMoreSample },
  "play-team-list": { Sample: PlayTeamListSample },
  "compact-pokemon-card": { Sample: CompactPokemonCardSample },
  "team-view-switch": { Sample: TeamViewSwitchSample },
  "pokemon-fact-list": { Sample: PokemonFactListSample },
  "pokemon-sheet-art": { Sample: PokemonSheetHeadSample },
  "team-strip": { Sample: TeamStripSample },
  "type-coverage-chip": { Sample: TypeCoverageChipSample },
  "type-matchup-cell": { Sample: TypeMatchupCellSample },
  "type-name": { Sample: TypeNameSample },
  "type-tally-strip": { Sample: TypeTallyStripSample },
};
