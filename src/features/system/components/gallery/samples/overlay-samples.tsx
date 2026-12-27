import { useState } from "react";
import { toast } from "sonner";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";
import { OverlayDialog } from "@/shared/components/overlays/overlay-dialog";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import {
  SearchMarkedText,
  SearchPanel,
} from "@/shared/components/overlays/search-panel";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { Toaster, twoActionToast } from "@/shared/components/ui/sonner";

import { MenuOptionButton } from "@/shared/components/overlays/menu-option-button";
import { MenuOptionContent } from "@/shared/components/overlays/menu-option-content";
import { OfflineDataDialog } from "@/shared/components/overlays/offline-data-dialog";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { SearchControl } from "@/shared/components/fields/search-control";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import {
  matchSearchText,
  prepareSearchQuery,
  prepareSearchText,
} from "@/shared/utils/search-match";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/shared/components/ui/popover";

import { Specimen } from "../gallery-parts";
import type { GallerySamples } from "../gallery-types";
import {
  ConfirmDialogCover,
  DropdownMenuCover,
  OfflineDataDialogCover,
  OverlayDialogCover,
  OverlayFrameCover,
  OverlaySheetCover,
  PopoverCover,
  SearchPanelCover,
  ToasterCover,
} from "./overlay-covers";

/* Long enough to see the action wait. */
const sampleWaitMs = 1500;

const OverlaySheetStepSample = () => {
  const [step, setStep] = useState<"edit" | "view">("view");
  const isEditing = step === "edit";

  return (
    <Specimen label="step" note="Swaps its contents in place, from the top">
      <OverlaySheet
        step={step}
        title="Corviknight"
        trigger={<Button variant="secondary">Open a view</Button>}
        footer={
          <Button onClick={() => setStep(isEditing ? "view" : "edit")}>
            {isEditing ? "Back to the view" : "Edit"}
          </Button>
        }
      >
        <p className="text-ink-2 font-semibold">
          {isEditing ? "Here it changes." : "Here it is read."}
        </p>
      </OverlaySheet>
    </Specimen>
  );
};

const OverlaySheetSample = () => (
  <>
    <Specimen
      label="OverlaySheet"
      note="From the side on desktop, from the bottom on phones"
    >
      <OverlaySheet
        title="Corviknight"
        meta={<FactRow facts={["Level 48", "Flying / Steel"]} />}
        description="This Pokémon's details."
        trigger={<Button variant="secondary">Open a sheet</Button>}
        footer={<Button>Save</Button>}
      >
        <p className="text-ink-2 font-semibold">
          A sheet holds work that is more than a quick answer but doesn&apos;t
          need its own page.
        </p>
      </OverlaySheet>
    </Specimen>
    <OverlaySheetStepSample />
  </>
);

const OverlayDialogSample = () => (
  <Specimen label="OverlayDialog" note="A name, a short form">
    <OverlayDialog
      size="sm"
      title="Rename this Play"
      description="The name shows on Home and in your Plays."
      trigger={<Button variant="secondary">Open a dialog</Button>}
      footer={<Button>Save</Button>}
    >
      <Field>
        <FieldLabel htmlFor="gallery-rename">Play name</FieldLabel>
        <Input id="gallery-rename" defaultValue="Sword – Late Journey" />
      </Field>
    </OverlayDialog>
  </Specimen>
);

/* A few things to find, by the group each shows under. */
const searchSampleGroups = [
  {
    icon: appIcons.views.mainline.plays,
    names: ["Sword nuzlocke", "Scarlet first run"],
    title: "Your Plays",
  },
  {
    icon: appIcons.modules.codex,
    names: ["Swampert", "Swellow", "Swinub", "Snorlax", "Scizor"],
    title: "Pokémon",
  },
].map((group) => ({
  ...group,
  names: group.names.map((name) => prepareSearchText(name)),
}));

const SearchPanelSample = () => {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const query = prepareSearchQuery(typed);
  const groups = searchSampleGroups.flatMap((group) => {
    const rows = group.names.flatMap((name) => {
      const hit = matchSearchText(name, query);

      return hit
        ? [
            {
              href: "#search-panel",
              key: name.text,
              leading: <AppIcon icon={group.icon} />,
              line: group.title,
              title: <SearchMarkedText marks={hit.ranges} text={name.text} />,
            },
          ]
        : [];
    });

    return rows.length ? [{ key: group.title, rows, title: group.title }] : [];
  });

  return (
    <Specimen
      label="SearchPanel"
      note="Type sw: the typed letters turn blue, ↑ and ↓ move the mark"
    >
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open the search
      </Button>
      <SearchPanel
        open={open}
        onOpenChange={setOpen}
        label="Search"
        placeholder="Search Pokémon and Plays"
        value={typed}
        onValueChange={setTyped}
        groups={groups}
        empty={
          <EmptyState
            variant={typed ? "no-match" : "bare"}
            title={typed ? `Nothing called “${typed}”.` : "Type a name."}
          />
        }
      />
    </Specimen>
  );
};

const ConfirmDialogSample = () => {
  const [open, setOpen] = useState<"danger" | "default" | "fails" | null>(null);
  const openChange = (next: boolean) => {
    if (!next) setOpen(null);
  };

  return (
    <>
      <Specimen label="danger" note="Something is lost for good">
        <Button variant="destructive" onClick={() => setOpen("danger")}>
          Delete Play
        </Button>
        <ConfirmDialog
          open={open === "danger"}
          onOpenChange={openChange}
          title="Delete this Play?"
          description="Its team, Story, Pokédex and History go with it. This can't be undone."
          confirmLabel="Delete Play"
          onConfirm={() => undefined}
        />
      </Specimen>
      <Specimen label="default" note="A question, with nothing lost">
        <Button variant="secondary" onClick={() => setOpen("default")}>
          Unlock
        </Button>
        <ConfirmDialog
          open={open === "default"}
          onOpenChange={openChange}
          tone="default"
          title="Unlock this Plan?"
          description="A Play follows it. When you save, that Play compares against the changed Plan."
          cancelLabel="Keep it locked"
          icon={<AppIcon icon={appIcons.actions.unlock} inline="start" />}
          confirmLabel="Unlock"
          onConfirm={() => undefined}
        />
      </Specimen>
      <Specimen label="When it fails" note="It waits, then says why">
        <Button variant="secondary" onClick={() => setOpen("fails")}>
          Delete tag
        </Button>
        <ConfirmDialog
          open={open === "fails"}
          onOpenChange={openChange}
          title="Delete Nuzlocke?"
          description="2 Plays let it go. This can't be undone."
          confirmLabel="Delete tag"
          onConfirm={() =>
            new Promise((resolve) => {
              setTimeout(
                () => resolve("That didn't work. Try again."),
                sampleWaitMs,
              );
            })
          }
        />
      </Specimen>
    </>
  );
};

/* The primitive has no look of its own to open: the confirm shows it. */
const AlertDialogSample = () => (
  <Specimen
    label="AlertDialog"
    note="Never on its own: ConfirmDialog is how it opens"
  >
    <p className="copy-body">Its parts are ConfirmDialog&apos;s.</p>
  </Specimen>
);

const DropdownMenuSample = () => (
  <Specimen label="DropdownMenu" note="The ⋯ menu of a card or a page">
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="secondary" size="icon" aria-label="More" />}
      >
        <AppIcon icon={appIcons.actions.more} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-auto min-w-52">
        <DropdownMenuItem>
          <AppIcon icon={appIcons.actions.edit} />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem>
          <AppIcon icon={appIcons.actions.share} />
          Share
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <AppIcon icon={appIcons.actions.delete} />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </Specimen>
);

const ToasterSample = () => (
  <>
    <Specimen
      label="Toasts"
      note="Saved, failed, two lines, working, one with Undo and one with two actions"
    >
      <Button variant="secondary" onClick={() => toast.success("Play saved.")}>
        Saved
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast.error("That didn't save. Try again.")}
      >
        Failed
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast.error("Unable to open the Team Planner. Try again.", {
            description: "Check your connection.",
          })
        }
      >
        Two lines
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast.loading("Updating your game data")}
      >
        Working
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast.success("Team cleared", {
            action: { label: "Undo", onClick: () => undefined },
          })
        }
      >
        Undo
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast("Your game data is out of date.", {
            ...twoActionToast,
            action: { label: "Try again", onClick: () => undefined },
            cancel: { label: "Not now", onClick: () => undefined },
          })
        }
      >
        Two actions
      </Button>
    </Specimen>
    <Toaster />
  </>
);

const OverlayFrameSample = () => {
  const [query, setQuery] = useState("");

  return (
    <Specimen
      label="OverlayFrame"
      note="The inside of every sheet and dialog: what stays, and what scrolls"
    >
      <OverlayDialog
        title="Pick a place"
        description="Its title, search and buttons stay while the list scrolls."
        toolbar={
          <SearchControl
            ariaLabel="Search places"
            placeholder="Search places"
            value={query}
            onValueChange={setQuery}
          />
        }
        trigger={<Button variant="secondary">Open its parts</Button>}
        footer={<Button>Save</Button>}
      >
        <div className="grid gap-2">
          {Array.from({ length: 12 }, (_, index) => (
            <p key={index} className="tile copy-strong">
              Route {index + 1}
            </p>
          ))}
        </div>
      </OverlayDialog>
    </Specimen>
  );
};

const SheetSample = () => (
  <Specimen label="Sheet" note="Never on its own: OverlaySheet is how it opens">
    <OverlaySheet
      title="The sheet primitive"
      description="It slides in, dims the page and holds the focus."
      trigger={<Button variant="secondary">Open it</Button>}
    >
      <p className="copy-body">Its frame is OverlayFrame.</p>
    </OverlaySheet>
  </Specimen>
);

const DialogSample = () => (
  <Specimen
    label="Dialog"
    note="Never on its own: OverlayDialog is how it opens"
  >
    <OverlayDialog
      title="The dialog primitive"
      description="It opens in the middle, dims the page and holds the focus."
      trigger={<Button variant="secondary">Open it</Button>}
    >
      <p className="copy-body">Its frame is OverlayFrame.</p>
    </OverlayDialog>
  </Specimen>
);

const SheetSectionSample = () => (
  <>
    <Specimen
      label="title"
      note="A part of a sheet, with an aside or an action"
      className="flex-col flex-nowrap items-stretch"
    >
      <SheetSection
        title="Your Plays"
        aside="2 Plays"
        action={<Button variant="secondary">Add</Button>}
      >
        <p className="tile copy-strong">Late Journey</p>
      </SheetSection>
    </Specimen>
    <Specimen
      label="label"
      note="A smaller part inside a card"
      className="flex-col flex-nowrap items-stretch"
    >
      <SheetSection heading="label" title="Found at">
        <p className="copy-strong">Route 7, Lv. 32</p>
      </SheetSection>
    </Specimen>
  </>
);

const menuOptionPicture = (
  <AppIcon icon={appIcons.views.codex.pokemon} size="lg" />
);

const MenuOptionContentSample = () => (
  <Specimen
    label="MenuOptionContent"
    note="The inside of a picker's row"
    className="flex-col flex-nowrap items-stretch"
  >
    <span className="copy-strong flex items-center gap-3">
      <MenuOptionContent
        title="Pokémon"
        description="Every species and form"
        leading={menuOptionPicture}
      />
    </span>
    <span className="copy-strong flex items-center gap-3">
      <MenuOptionContent
        muted
        title="Moves"
        description="Not in Voydex yet"
        leading={<AppIcon icon={appIcons.moves.physical} size="lg" />}
      />
    </span>
  </Specimen>
);

const MenuOptionButtonSample = () => {
  const [picked, setPicked] = useState("Pokémon");

  return (
    <Specimen
      label="MenuOptionButton"
      note="The phone's Codex menu: the page you are on is tinted"
      className="flex-col flex-nowrap items-stretch gap-0.5"
    >
      {["Pokémon", "Games"].map((title) => (
        <MenuOptionButton
          key={title}
          current={picked === title}
          onClick={() => setPicked(title)}
        >
          <MenuOptionContent
            active={picked === title}
            title={title}
            leading={menuOptionPicture}
          />
        </MenuOptionButton>
      ))}
    </Specimen>
  );
};

const PopoverSample = () => (
  <Specimen label="Popover" note="A small panel by what opened it">
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>
        Open a panel
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Monday</PopoverTitle>
        <PopoverDescription>3 moments in Late Journey.</PopoverDescription>
      </PopoverContent>
    </Popover>
  </Specimen>
);

const OfflineDataDialogSample = () => {
  const [open, setOpen] = useState<"downloading" | "ready" | null>(null);
  const shared = {
    onDownloadNow: () => setOpen(null),
    onOpenChange: (next: boolean) => {
      if (!next) setOpen(null);
    },
  };

  return (
    <>
      <Specimen label="downloading" note="On mobile data the rest waits">
        <OfflineDataDialog
          {...shared}
          open={open === "downloading"}
          state="downloading"
          counts={{
            games: { done: 10, total: 22 },
            images: null,
            learnsets: { done: 4, total: 22 },
          }}
          usageBytes={58 * 1024 * 1024}
          waitingForWifi
          trigger={
            <Button variant="secondary" onClick={() => setOpen("downloading")}>
              While it downloads
            </Button>
          }
        />
      </Specimen>
      <Specimen label="ready" note="Everything is on the device">
        <OfflineDataDialog
          {...shared}
          open={open === "ready"}
          state="ready"
          counts={{
            games: { done: 22, total: 22 },
            images: { done: 1025, total: 1025 },
            learnsets: { done: 22, total: 22 },
          }}
          usageBytes={210 * 1024 * 1024}
          waitingForWifi={false}
          trigger={
            <Button variant="secondary" onClick={() => setOpen("ready")}>
              When it is ready
            </Button>
          }
        />
      </Specimen>
    </>
  );
};

export const overlaySamples: GallerySamples = {
  "overlay-sheet": {
    phoneHeight: 720,
    Cover: OverlaySheetCover,
    Sample: OverlaySheetSample,
  },
  "overlay-dialog": {
    phoneHeight: 720,
    Cover: OverlayDialogCover,
    Sample: OverlayDialogSample,
  },
  "search-panel": {
    phoneHeight: 720,
    Cover: SearchPanelCover,
    Sample: SearchPanelSample,
  },
  "alert-dialog": { Cover: ConfirmDialogCover, Sample: AlertDialogSample },
  "confirm-dialog": {
    phoneHeight: 640,
    Cover: ConfirmDialogCover,
    Sample: ConfirmDialogSample,
  },
  "dropdown-menu": {
    phoneHeight: 480,
    Cover: DropdownMenuCover,
    Sample: DropdownMenuSample,
  },
  toaster: { phoneHeight: 480, Cover: ToasterCover, Sample: ToasterSample },

  dialog: { Cover: OverlayDialogCover, phoneHeight: 480, Sample: DialogSample },
  "menu-option-button": { Sample: MenuOptionButtonSample },
  "menu-option-content": { Sample: MenuOptionContentSample },
  "offline-data-dialog": {
    Cover: OfflineDataDialogCover,
    phoneHeight: 672,
    Sample: OfflineDataDialogSample,
  },
  "overlay-frame": {
    Cover: OverlayFrameCover,
    phoneHeight: 560,
    Sample: OverlayFrameSample,
  },
  popover: { Cover: PopoverCover, phoneHeight: 320, Sample: PopoverSample },
  sheet: { Cover: OverlaySheetCover, phoneHeight: 480, Sample: SheetSample },
  "sheet-section": { Sample: SheetSectionSample },
};
