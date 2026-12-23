"use client";

import { useId, useState } from "react";

import { CollectionGameSheet } from "@/modules/mainline/shared/components/collection-game-sheet";
import { NameDialog } from "@/modules/mainline/shared/components/name-dialog";
import { OwnedActionsMenu } from "@/modules/mainline/shared/components/owned-actions-menu";
import {
  PickCard,
  PickCardBody,
  PickCardClose,
  PickCardFoot,
  PickCardHead,
  PickCardLoading,
  PickCardStage,
  pickCardFootButtonClassName,
} from "@/modules/mainline/shared/components/pick-card";
import { PlayRow } from "@/modules/mainline/shared/components/play-row";
import {
  PlayTeamsDialog,
  usePlayTeamsDialog,
} from "@/modules/mainline/shared/components/play-teams-dialog";
import { PlayTeamList } from "@/modules/mainline/shared/components/play-team-list";
import { pokemonSheetHead } from "@/modules/mainline/shared/components/pokemon-sheet-head";
import { TrainerSpeciesSheet } from "@/modules/mainline/shared/components/trainer-species-sheet";
import type { CollectionGame } from "@/modules/mainline/shared/data/collection-games-model";
import type { TrainerPokemonEntry } from "@/modules/mainline/shared/data/trainer-pokemon-model";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { GameShelfPicker } from "@/modules/reference/features/games/components/game-shelf-picker";
import { appIcons } from "@/shared/components/labels/app-icon";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";

import { toPieceHref } from "@/features/system/components/gallery/gallery-address";
import { Specimen } from "@/features/system/components/gallery/gallery-parts";
import type { GallerySamples } from "@/features/system/components/gallery/gallery-types";
import { OverPage } from "@/features/system/components/gallery/samples/overlay-covers";
import { sampleGames } from "./sample-games";
import { samplePlays, samplePlayTeams } from "./sample-plays";
import { samplePokemon } from "./sample-pokemon";
import {
  eeveeEntry,
  swordInCollection,
  umbreonEntry,
} from "./sample-trainer-pokemon";

const NameDialogCover = () => (
  <OverPage className="items-center justify-center">
    <Card size="sm" className="w-3/5">
      <p className="copy-strong">Save this Plan</p>
      <Field>
        <FieldLabel>Plan name</FieldLabel>
        <Input readOnly value="Rain team" />
      </Field>
      <Button className="self-end">Save Plan</Button>
    </Card>
  </OverPage>
);

const NameDialogSample = () => {
  const [open, setOpen] = useState<"rename" | "save" | null>(null);
  const shared = {
    onOpenChange: () => setOpen(null),
    onSubmit: async () => null,
  };

  return (
    <>
      <Specimen label="Save Plan" note="A new Plan's name">
        <Button variant="secondary" onClick={() => setOpen("save")}>
          Save Plan
        </Button>
        <NameDialog
          {...shared}
          open={open === "save"}
          title="Save this Plan"
          description="You find it by this name in My Plans."
          label="Plan name"
          initialName=""
          placeholder="Rain team"
          submitLabel="Save Plan"
        />
      </Specimen>
      <Specimen label="Rename" note="A Plan's or a Play's">
        <Button variant="secondary" onClick={() => setOpen("rename")}>
          Rename
        </Button>
        <NameDialog
          {...shared}
          open={open === "rename"}
          title="Rename this Play"
          label="Play name"
          initialName={samplePlays.sword.name}
          submitLabel="Save"
        />
      </Specimen>
    </>
  );
};

const OwnedActionsMenuCover = () => (
  <OverPage className="items-center justify-center">
    <Card size="sm" className="copy-strong w-2/5">
      <p>Rename</p>
      <p>Archive</p>
      <p className="text-danger-deep">Delete</p>
    </Card>
  </OverPage>
);

const noAnswer = async () => null;

const OwnedActionsMenuSample = () => (
  <>
    <Specimen label="a Play's" note="ghost, on a card. Deleted in its settings">
      <OwnedActionsMenu
        kind="Play"
        name={samplePlays.sword.name}
        isWorking={false}
        groups={[
          [
            { type: "rename", onRename: noAnswer },
            {
              type: "action",
              icon: appIcons.status.ready,
              label: "Change status",
              onSelect: () => {},
            },
          ],
          [
            {
              type: "action",
              icon: appIcons.product.archived,
              label: "Archive",
              onSelect: () => {},
            },
          ],
        ]}
      />
    </Specimen>
    <Specimen
      label="a Plan's"
      note="secondary, in a row of buttons, Archive waiting for a save"
    >
      <OwnedActionsMenu
        kind="Plan"
        name="Rain team"
        isWorking={false}
        variant="secondary"
        groups={[
          [
            { type: "rename", onRename: noAnswer },
            {
              type: "action",
              blockedReason: "Save or undo your changes first",
              icon: appIcons.product.archived,
              label: "Archive",
              onSelect: () => {},
            },
          ],
          [
            {
              type: "delete",
              losses: "Its Pokémon and their builds go with it.",
              onDelete: noAnswer,
            },
          ],
        ]}
      />
    </Specimen>
    <Specimen label="working" note="An action is on its way">
      <OwnedActionsMenu kind="Plan" name="Sun team" isWorking groups={[]} />
    </Specimen>
  </>
);

const PlayTeamsDialogCover = () => (
  <OverPage className="items-center justify-center">
    <Card size="sm" className="w-4/5">
      <p className="copy-strong">Plays with this Plan</p>
      <PlayTeamList plays={samplePlayTeams.slice(0, 1)} />
    </Card>
  </OverPage>
);

const PlayTeamsDialogSample = () => {
  const withPlays = usePlayTeamsDialog(async () => ({
    plays: samplePlayTeams,
    status: "success",
  }));
  const withoutPlays = usePlayTeamsDialog(async () => ({
    plays: [],
    status: "success",
  }));
  const words = {
    description: "Each opens its Play.",
    empty: "No Play follows this Plan yet.",
    title: "Plays with this Plan",
  };

  return (
    <>
      <Specimen label="with Plays" note="Read each time it opens">
        <Button variant="secondary" onClick={withPlays.show}>
          Open the dialog
        </Button>
        <PlayTeamsDialog {...words} dialog={withPlays.dialog} />
      </Specimen>
      <Specimen label="with none" note="It says so">
        <Button variant="secondary" onClick={withoutPlays.show}>
          Open the dialog
        </Button>
        <PlayTeamsDialog {...words} dialog={withoutPlays.dialog} />
      </Specimen>
    </>
  );
};

const { umbreon } = samplePokemon;

const renderUmbreonHead = pokemonSheetHead({
  imageUrl: umbreon.imageUrl,
  name: umbreon.name,
  type: "dark",
});

const TrainerSpeciesSheetCover = () => (
  <OverPage className="justify-end pt-4 pl-4">
    <Card size="sm" className="w-4/5">
      {renderUmbreonHead(<p className="title-card">{umbreon.name}</p>, "inset")}
      <ul className="grid gap-2">
        <PlayRow play={samplePlays.sword} detail="Lv. 62" />
      </ul>
    </Card>
  </OverPage>
);

const TrainerSpeciesSheetSample = () => {
  const [entry, setEntry] = useState<TrainerPokemonEntry | null>(null);
  const [familyEntry, setFamilyEntry] = useState<TrainerPokemonEntry | null>(
    null,
  );

  return (
    <>
      <Specimen label="one species" note="From the Collection">
        <Button variant="secondary" onClick={() => setEntry(umbreonEntry)}>
          Open Umbreon
        </Button>
        <TrainerSpeciesSheet
          codexHref={toPieceHref("trainer-species-sheet")}
          entry={entry}
          family={[eeveeEntry]}
          onOpenChange={() => setEntry(null)}
          onOpenSpecies={setEntry}
        />
      </Specimen>
      <Specimen label="a whole family" note="From Statistics">
        <Button
          variant="secondary"
          onClick={() => setFamilyEntry(umbreonEntry)}
        >
          Open the family
        </Button>
        <TrainerSpeciesSheet
          codexHref={toPieceHref("trainer-species-sheet")}
          entry={familyEntry}
          family={[eeveeEntry]}
          familyTitle="Eevee family"
          onOpenChange={() => setFamilyEntry(null)}
        />
      </Specimen>
    </>
  );
};

const CollectionGameSheetCover = () => (
  <OverPage className="justify-end pt-4 pl-4">
    <Card size="sm" className="w-4/5">
      <div className="flex items-center gap-4">
        <GameCover
          alt=""
          coverImageUrl={sampleGames.sword.coverImageUrl}
          gameName={sampleGames.sword.name}
          gameSlug={sampleGames.sword.slug}
          size="token"
        />
        <p className="title-card">Sword</p>
      </div>
      <ul className="grid gap-2">
        <PlayRow play={samplePlays.sword} detail="46h 12m" />
      </ul>
    </Card>
  </OverPage>
);

const CollectionGameSheetSample = () => {
  const [entry, setEntry] = useState<CollectionGame | null>(null);

  return (
    <Specimen
      label="CollectionGameSheet"
      note="Its Plays, the archived ones apart"
    >
      <Button variant="secondary" onClick={() => setEntry(swordInCollection)}>
        Open Sword
      </Button>
      <CollectionGameSheet entry={entry} onOpenChange={() => setEntry(null)} />
    </Specimen>
  );
};

const shelfGames = Object.values(sampleGames);

const GamePick = ({
  titleId,
  underClose = false,
}: {
  titleId?: string;
  /* Room for the close button, where no head keeps it. */
  underClose?: boolean;
}) => {
  const [game, setGame] = useState<string | null>("sword");

  return (
    <PickCardStage fill castClassName="min-h-6">
      {underClose ? <div aria-hidden className="mt-4 h-9" /> : null}
      <p id={titleId} className="title-section px-6 pt-5 text-center">
        Which game is this Plan for?
      </p>
      <GameShelfPicker
        ariaLabel="Games"
        games={shelfGames}
        value={game}
        onValueChange={setGame}
        className="mt-2 max-sm:my-auto"
      />
    </PickCardStage>
  );
};

const PickCardButtons = () => (
  <PickCardFoot>
    <Button
      variant="secondary"
      className={`${pickCardFootButtonClassName} sm:ml-auto`}
    >
      Cancel
    </Button>
    <Button className={pickCardFootButtonClassName}>Plan a team</Button>
  </PickCardFoot>
);

/* Its parts without the card itself, which fills a phone's screen. */
const PickCardCover = () => (
  <Specimen label="Cover" className="p-0">
    <div className="w-full">
      <GamePick />
      <PickCardButtons />
    </div>
  </Specimen>
);

const PickCardSample = () => {
  const titleId = useId();

  return (
    <>
      <Specimen
        label="PickCard"
        note="New Plan: the question, the pick and the buttons"
        ground="ground"
        className="p-0 sm:p-4"
      >
        <PickCard aria-labelledby={titleId}>
          <PickCardClose label="Close New Plan" onClose={() => undefined} />
          <PickCardBody>
            <GamePick underClose titleId={titleId} />
          </PickCardBody>
          <PickCardButtons />
        </PickCard>
      </Specimen>
      <Specimen
        label="with PickCardHead"
        note="New Play: its steps stay at the top"
        ground="ground"
        className="p-0 sm:p-4"
      >
        <PickCard aria-label="New Play">
          <PickCardClose label="Close New Play" onClose={() => undefined} />
          <PickCardHead>
            <p className="copy-label text-center">Step 1 of 3</p>
          </PickCardHead>
          <PickCardBody>
            <GamePick />
          </PickCardBody>
          <PickCardButtons />
        </PickCard>
      </Specimen>
      <Specimen
        label="PickCardLoading"
        note="Its room while what you pick from loads"
        ground="ground"
        className="p-0 sm:p-4"
      >
        <PickCardLoading label="Loading games" />
      </Specimen>
    </>
  );
};

export const mainlineOverlaySamples: GallerySamples = {
  "collection-game-sheet": {
    Cover: CollectionGameSheetCover,
    phoneHeight: 640,
    Sample: CollectionGameSheetSample,
  },
  "name-dialog": {
    Cover: NameDialogCover,
    phoneHeight: 480,
    Sample: NameDialogSample,
  },
  "owned-actions-menu": {
    Cover: OwnedActionsMenuCover,
    phoneHeight: 480,
    Sample: OwnedActionsMenuSample,
  },
  "pick-card": {
    Cover: PickCardCover,
    phoneHeight: 640,
    Sample: PickCardSample,
  },
  "play-teams-dialog": {
    Cover: PlayTeamsDialogCover,
    phoneHeight: 560,
    Sample: PlayTeamsDialogSample,
  },
  "trainer-species-sheet": {
    Cover: TrainerSpeciesSheetCover,
    phoneHeight: 640,
    Sample: TrainerSpeciesSheetSample,
  },
};
