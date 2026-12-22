import type { ReactNode } from "react";

import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";

import { Specimen } from "../gallery-parts";

/* Lines standing in for words. */
const Lines = ({ count }: { count: number }) =>
  Array.from({ length: count }, (_, index) => (
    <span
      key={index}
      className={cn(
        "bg-line h-2 rounded-full",
        index === count - 1 ? "w-1/2" : "w-full",
      )}
    />
  ));

/* A page behind what opens over it, so a card shows where the piece lands. */
export const OverPage = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <Specimen label="Cover" ground="band" className="items-stretch p-0">
    <div className={cn("flex h-50 w-full", className)}>{children}</div>
  </Specimen>
);

export const OverlaySheetCover = () => (
  <OverPage className="justify-end pt-4 pl-4">
    <Card size="sm" className="w-3/5">
      <p className="copy-strong">Corviknight</p>
      <Lines count={3} />
      <Button className="mt-auto self-end">Save</Button>
    </Card>
  </OverPage>
);

export const OverlayDialogCover = () => (
  <OverPage className="items-center justify-center">
    <Card size="sm" className="w-3/5">
      <p className="copy-strong">Rename this Play</p>
      <Lines count={2} />
      <Button className="self-end">Save</Button>
    </Card>
  </OverPage>
);

export const AlertDialogCover = () => (
  <OverPage className="items-center justify-center">
    <Card size="sm">
      <p className="copy-strong">Delete this Play?</p>
      <div className="flex gap-2">
        <Button variant="secondary">Keep it</Button>
        <Button variant="destructive">Delete Play</Button>
      </div>
    </Card>
  </OverPage>
);

export const DropdownMenuCover = () => (
  <OverPage className="items-center justify-center">
    <Card size="sm" className="copy-strong w-2/5">
      <p>Rename</p>
      <p>Share</p>
      <p className="text-danger-deep">Delete</p>
    </Card>
  </OverPage>
);

export const ToasterCover = () => (
  <OverPage className="items-end justify-center pb-6">
    <Card size="sm" className="copy-strong">
      Play saved.
    </Card>
  </OverPage>
);
