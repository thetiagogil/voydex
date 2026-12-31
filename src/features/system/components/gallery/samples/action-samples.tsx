import { useState } from "react";

import { ButtonLink } from "@/shared/components/actions/button-link";
import { Link } from "@/shared/components/actions/link";
import { TextLink } from "@/shared/components/actions/text-link";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Button } from "@/shared/components/ui/button";
import { ButtonGroup } from "@/shared/components/ui/button-group";

import { BackLink } from "@/shared/components/actions/back-link";
import { CornerRemoveButton } from "@/shared/components/actions/corner-remove-button";
import { PlainButton } from "@/shared/components/actions/plain-button";
import { ResetListButton } from "@/shared/components/actions/reset-list-button";
import { TagLabel } from "@/shared/components/labels/tag-label";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Card } from "@/shared/components/ui/card";
import { toPieceHref } from "../gallery-address";

import { Specimen } from "../gallery-parts";
import type { GallerySamples } from "../gallery-types";

const MainButtonSample = () => (
  <>
    <Specimen
      label="default"
      note="The page's main action, with a tab's 15px words"
    >
      <Button>Start a Play</Button>
      <Button disabled>Start a Play</Button>
    </Specimen>
    <Specimen
      label="default and lg"
      note="36px everywhere. 48px only with fields in a form"
    >
      <Button>Save</Button>
      <Button size="lg">Log in</Button>
    </Specimen>
    <Specimen label="Icon at the start or the end">
      <Button>
        <AppIcon icon={appIcons.actions.create} inline="start" />
        New Play
      </Button>
      <Button variant="secondary">
        Continue
        <AppIcon icon={appIcons.actions.continue} inline="end" />
      </Button>
    </Specimen>
    <Specimen
      label="pending"
      note="After 200ms the spinner takes the icon's place, the words stay"
    >
      <Button pending>
        <AppIcon icon={appIcons.actions.create} inline="start" />
        Save
      </Button>
      <Button variant="destructive" pending>
        Delete Play
      </Button>
      <Button pending disabled>
        Record
      </Button>
    </Specimen>
    <Specimen label="pending, the other looks" ground="band">
      <Button variant="secondary" pending>
        Save
      </Button>
      <Button variant="secondary" aria-pressed pending>
        Favourite
      </Button>
      <Button variant="quiet" pending>
        Mark all
      </Button>
      <Button variant="ghost" pending>
        Clear
      </Button>
      <Button variant="trail" pending>
        Pikachu
      </Button>
    </Specimen>
    <Specimen label="pending, inverse" ground="action">
      <Button variant="inverse" pending>
        Start
      </Button>
    </Specimen>
    <Specimen label="pending, bar" ground="bar">
      <Button variant="bar" pending>
        Save
      </Button>
    </Specimen>
  </>
);

const ButtonSample = () => {
  const [pressed, setPressed] = useState(true);

  return (
    <>
      <Specimen label="secondary" note="The quiet action">
        <Button variant="secondary">Cancel</Button>
        <Button variant="secondary" disabled>
          Cancel
        </Button>
      </Specimen>
      <Specimen
        label="destructive"
        note="Removes something: the quiet button, its words in wine"
      >
        <Button variant="destructive">Delete Play</Button>
        <Button variant="destructive" disabled>
          Delete Play
        </Button>
      </Specimen>
      <Specimen
        label="secondary, on a band"
        note="The same button on every ground"
        ground="band"
      >
        <Button variant="secondary">Edit</Button>
        <Button variant="secondary" disabled>
          Edit
        </Button>
      </Specimen>
      <Specimen
        label="quiet"
        note="A small tool beside a section's title: the outline alone"
        ground="band"
      >
        <Button variant="quiet">Mark all caught</Button>
        <Button variant="quiet" disabled>
          Unmark all
        </Button>
      </Specimen>
      <Specimen label="inverse" note="On the action red" ground="action">
        <Button variant="inverse">Open Voydex</Button>
        <Button variant="inverse">Log in</Button>
      </Specimen>
      <Specimen
        label="well"
        note="A tool on the red top bar, so the current page stays the one white pill"
        ground="bar"
      >
        <Button variant="well">
          <AppIcon icon={appIcons.actions.search} inline="start" />
          Search
        </Button>
        <Button variant="well" size="icon" aria-label="Search">
          <AppIcon icon={appIcons.actions.search} />
        </Button>
      </Specimen>
      <Specimen
        label="ghost"
        note="Bare words, only inside a field, a calendar, a menu or a card's corner"
      >
        <Button variant="ghost">Show</Button>
        <Button variant="ghost" size="icon" aria-label="Clear">
          <AppIcon icon={appIcons.actions.close} />
        </Button>
      </Specimen>
      <Specimen label="icon sizes" note="36 and 28px">
        <Button size="icon" variant="secondary" aria-label="Search">
          <AppIcon icon={appIcons.actions.search} />
        </Button>
        <Button size="icon-xs" variant="secondary" aria-label="Search">
          <AppIcon icon={appIcons.actions.search} />
        </Button>
      </Specimen>
      <Specimen
        label="aria-pressed"
        note="An on/off action: press it to see both"
      >
        <Button
          variant="secondary"
          aria-pressed={pressed}
          onClick={() => setPressed((value) => !value)}
        >
          Shiny
        </Button>
        <Button
          variant="ghost"
          aria-pressed={pressed}
          onClick={() => setPressed((value) => !value)}
        >
          Shiny
        </Button>
      </Specimen>
    </>
  );
};

const ButtonLinkSample = () => (
  <Specimen
    label="buttonVariants on a Link"
    note="Goes somewhere, with a button's weight"
  >
    <ButtonLink href="#buttons">Browse the Codex</ButtonLink>
    <ButtonLink href="#buttons" variant="secondary">
      <AppIcon icon={appIcons.actions.back} inline="start" />
      Plans
    </ButtonLink>
  </Specimen>
);

const ButtonGroupSample = () => (
  <Specimen label="ButtonGroup" note="An action and its menu, as one pill">
    <ButtonGroup aria-label="Save">
      <Button variant="secondary">Save Plan</Button>
      <Button variant="secondary" size="icon" aria-label="More ways to save">
        <AppIcon icon={appIcons.actions.expand} />
      </Button>
    </ButtonGroup>
  </Specimen>
);

const TextLinkSample = () => (
  <>
    <Specimen label="action" note="The default, with and without the arrow">
      <TextLink href="#links">Forgot password?</TextLink>
      <TextLink href="#links" arrow="forward">
        Open team
      </TextLink>
    </Specimen>
    <Specimen label="quiet" note="A footer, a breadcrumb">
      <TextLink href="#links" tone="quiet">
        Privacy
      </TextLink>
      <TextLink href="#links" tone="quiet" arrow="forward">
        See all
      </TextLink>
    </Specimen>
    <Specimen
      label="down and up"
      note="Shows more in place and folds it again, with the fold's arrow"
    >
      <TextLink tone="quiet" size="sm" arrow="down">
        All 11
      </TextLink>
      <TextLink tone="quiet" size="sm" arrow="up">
        Show fewer
      </TextLink>
    </Specimen>
  </>
);

const BackLinkSample = () => (
  <>
    <Specimen label="default" note="It says where it leads" ground="ground">
      <BackLink href={toPieceHref("back-link")} label="All Plays" />
    </Specimen>
    <Specimen label="lg" note="Beside a form's main action">
      <BackLink size="lg" href={toPieceHref("back-link")} label="Back home" />
      <Button size="lg">Log in</Button>
    </Specimen>
  </>
);

const LinkSample = () => (
  <Specimen
    label="Link"
    note="No look of its own: it dresses as a button, a card or a text link"
  >
    <Link href={toPieceHref("link")}>Plain words</Link>
    <ButtonLink href={toPieceHref("link")} variant="secondary">
      As a button
    </ButtonLink>
  </Specimen>
);

const CornerRemoveButtonSample = () => (
  <Specimen
    label="CornerRemoveButton"
    note="Hover the card: touch screens always show it"
    ground="ground"
  >
    <Card size="sm" className="group/removable copy-strong relative">
      Galar sweep
      <CornerRemoveButton label="Delete Galar sweep" />
    </Card>
  </Specimen>
);

/* The × stays hidden until the card is hovered, so its picture draws it. */
const CornerRemoveButtonCover = () => (
  <Specimen label="Cover" ground="ground">
    <Card size="sm" className="copy-strong relative">
      Galar sweep
      <CornerRemoveButton label="Delete" className="pointer-fine:opacity-100" />
    </Card>
  </Specimen>
);

const ResetListButtonSample = () => (
  <Specimen label="ResetListButton" note="In a list with nothing left">
    <ResetListButton />
  </Specimen>
);

const PlainButtonSample = () => (
  <>
    <Specimen label="inline" note="Quiet words in a line" ground="band">
      <p className="copy-body text-ink-2 flex gap-6">
        <PlainButton variant="inline">Trainer Gloria</PlainButton>
        <PlainButton variant="inline">46h 12m</PlainButton>
      </p>
    </Specimen>
    <Specimen label="marks" note="A few marks that open a tip">
      <PlainButton variant="marks" aria-label="Level up at night">
        <AppIcon icon={appIcons.product.levelUp} />
        <AppIcon icon={appIcons.product.timeNight} />
      </PlainButton>
    </Specimen>
    <Specimen label="picture" note="Your icon on the top bar" ground="bar">
      <PlainButton variant="picture" aria-label="You">
        <Avatar className="size-full">
          <AvatarFallback className="group-hover/avatar:brightness-95">
            A
          </AvatarFallback>
        </Avatar>
      </PlainButton>
    </Specimen>
    <Specimen label="tile" note="A region in Statistics, which opens its tip">
      <div className="grid w-64 grid-cols-2 gap-2">
        <PlainButton variant="tile">
          <b className="copy-strong">Galar</b>
          <TagLabel>3 Plays</TagLabel>
        </PlainButton>
        <PlainButton variant="tile">
          <b className="copy-strong">Johto</b>
          <TagLabel>1 Play</TagLabel>
        </PlainButton>
      </div>
    </Specimen>
  </>
);

export const actionSamples: GallerySamples = {
  "main-button": { Sample: MainButtonSample },
  button: { Sample: ButtonSample },
  "button-link": { Sample: ButtonLinkSample },
  "button-group": { Sample: ButtonGroupSample },
  "text-link": { Sample: TextLinkSample },

  "back-link": { Sample: BackLinkSample },
  "corner-remove-button": {
    Cover: CornerRemoveButtonCover,
    Sample: CornerRemoveButtonSample,
  },
  link: { Sample: LinkSample },
  "plain-button": { Sample: PlainButtonSample },
  "reset-list-button": { Sample: ResetListButtonSample },
};
