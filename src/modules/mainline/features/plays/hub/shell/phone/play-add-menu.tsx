"use client";

import { useState } from "react";

import { appRoutes } from "@/config/routes";
import { AddNoteDialog } from "@/modules/mainline/features/plays/hub/components/add-note-dialog";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { Link } from "@/shared/components/link";
import { Button } from "@/shared/components/ui/button";
import { MenuOptionContent } from "@/shared/components/menu-option-content";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";

type PlayAddMenuProps = {
  playId: string;
  storyTracked: boolean;
};

/*
 * The red + in the middle of a Play's bottom bar: a plain red circle, the
 * page's main action, so it is the one thing on the bar that lifts. It opens
 * the four things you do while playing, one sheet. Add a note opens its own
 * dialog once the sheet has closed, so only one is ever open.
 */
export const PlayAddMenu = ({ playId, storyTracked }: PlayAddMenuProps) => {
  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [isNoteNext, setIsNoteNext] = useState(false);

  return (
    <div className="grid place-items-center">
      <DropdownMenu
        onOpenChangeComplete={(open) => {
          if (!open && isNoteNext) {
            setIsNoteNext(false);
            setIsNoteOpen(true);
          }
        }}
      >
        <DropdownMenuTrigger
          render={
            <Button
              size="icon"
              aria-label="Add to this Play"
              className="size-12 max-md:size-12"
            />
          }
        >
          <AppIcon icon={appIcons.actions.create} size="xl" strokeWidth={2.5} />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side="top"
          align="center"
          sideOffset={10}
          className="w-[min(20rem,calc(100vw-2rem))]"
        >
          <DropdownMenuGroup>
            {storyTracked ? (
              <DropdownMenuItem
                render={
                  <Link href={appRoutes.mainlinePlayProgressStory(playId)} />
                }
              >
                <MenuOptionContent
                  description="Your next step in the story"
                  leading={
                    <AppIcon icon={appIcons.milestones.story} size="lg" />
                  }
                  title="Record the next objective"
                />
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem
              render={<Link href={appRoutes.mainlinePlayTeamAdd(playId)} />}
            >
              <MenuOptionContent
                description="A catch, a gift or a trade"
                leading={
                  <AppIcon icon={appIcons.product.teamAdded} size="lg" />
                }
                title="Add a Pokémon"
              />
            </DropdownMenuItem>
            <DropdownMenuItem
              render={
                <Link href={appRoutes.mainlinePlayProgressPokedex(playId)} />
              }
            >
              <MenuOptionContent
                description="Tick it in this Play's Pokédex"
                leading={<AppIcon icon={appIcons.product.caught} size="lg" />}
                title="Mark caught or seen"
              />
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setIsNoteNext(true)}>
              <MenuOptionContent
                description="It joins History, dated today"
                leading={<AppIcon icon={appIcons.actions.edit} size="lg" />}
                title="Add a note"
              />
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <AddNoteDialog
        control={{ onOpenChange: setIsNoteOpen, open: isNoteOpen }}
        playId={playId}
      />
    </div>
  );
};
