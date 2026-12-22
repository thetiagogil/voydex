import { useState } from "react";
import { toast } from "sonner";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { OverlayDialog } from "@/shared/components/overlays/overlay-dialog";
import { OverlaySheet } from "@/shared/components/overlays/overlay-sheet";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";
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

import { Specimen } from "../gallery-parts";
import type { GallerySamples } from "../gallery-types";
import {
  AlertDialogCover,
  DropdownMenuCover,
  OverlayDialogCover,
  OverlaySheetCover,
  ToasterCover,
} from "./overlay-covers";

const OverlaySheetSample = () => (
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

const AlertDialogSample = () => {
  const [confirming, setConfirming] = useState(false);

  return (
    <Specimen label="AlertDialog" note="Only asks yes or no">
      <Button variant="destructive" onClick={() => setConfirming(true)}>
        Open a confirm
      </Button>
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this Play?</AlertDialogTitle>
            <AlertDialogDescription>
              Its team, progress and moments go with it. This can&apos;t be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <Button variant="destructive" onClick={() => setConfirming(false)}>
              Delete Play
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Specimen>
  );
};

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
  "alert-dialog": {
    phoneHeight: 640,
    Cover: AlertDialogCover,
    Sample: AlertDialogSample,
  },
  "dropdown-menu": {
    phoneHeight: 480,
    Cover: DropdownMenuCover,
    Sample: DropdownMenuSample,
  },
  toaster: { phoneHeight: 480, Cover: ToasterCover, Sample: ToasterSample },
};
