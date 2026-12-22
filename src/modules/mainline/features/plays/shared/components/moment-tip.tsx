"use client";

import type { ReactNode } from "react";

import { saysWords } from "@/modules/mainline/features/plays/shared/data/play-moment-milestones";
import type { MilestoneMomentFacts } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import { getPlayTeamSnapshotMemberName } from "@/modules/mainline/features/plays/shared/data/play-team-snapshot";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { getPokemonTypeColour } from "@/modules/reference/features/pokemon/components/pokemon-type-styles";
import { OpponentAvatar } from "@/modules/reference/features/trainers/components/opponent-avatar";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import {
  TipBody,
  TipCard,
  TipHead,
  TipNote,
  TipScroll,
  TipText,
  TipTitle,
} from "@/shared/components/tips/tip-parts";

import { Medallion, type MedallionContent } from "./medallion";

/*
 * The colour of what a moment is about: its Pokémon's first type, or its
 * gym badge's type. Anything else takes the app's blue.
 */
export const getMomentTipTint = (medallion?: MedallionContent) => {
  switch (medallion?.kind) {
    case "badge":
      return getPokemonTypeColour(medallion.type);
    case "pokemon":
      return getPokemonTypeColour(medallion.typeSlugs[0]);
    case "trainer":
      return getPokemonTypeColour(medallion.typeSlug);
    default:
      return null;
  }
};

/*
 * What a moment card leaves out, and only that: the text that explains the
 * moment (the player's note, or the game's own words for a milestone), a
 * paragraph for each line the player wrote, in a tip card the colour of what
 * the moment is about. What happened opens it, so the tip never says it
 * again. A note can run long, so the text scrolls past a fair height.
 */
const toParagraphs = (text: string) =>
  text
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

export const MomentTip = ({
  description,
  medallion,
}: {
  description: string;
  medallion?: MedallionContent;
}) => (
  <TipCard tint={getMomentTipTint(medallion)} width="lg">
    <TipBody>
      <TipScroll>
        {toParagraphs(description).map((paragraph, index) => (
          <TipText key={index}>{paragraph}</TipText>
        ))}
      </TipScroll>
    </TipBody>
  </TipCard>
);

/* One part of a milestone's tip: its title, then what it shows. */
const MilestoneTipPart = ({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) => (
  <section className="grid gap-1.5">
    <TipTitle>{title}</TipTitle>
    {children}
  </section>
);

/* A picture with its name beside it: someone you battled, what you chose. */
const MilestoneTipNamed = ({
  name,
  picture,
}: {
  name: string;
  picture: ReactNode;
}) => (
  <li className="copy-label text-ink flex min-w-0 items-center gap-1.5">
    {picture}
    <span className="min-w-0 truncate">{name}</span>
  </li>
);

/*
 * A milestone's whole story, as the Pokémon tip shows a Pokémon: things,
 * not sentences. The head has its picture, what you did, and its kind and
 * place ("Gym", "Stow-on-Side Stadium"). Inside, what the title leaves out:
 * who you battled, what you earned, the choice you made, your team then,
 * your note, and the game's own words last. A part the title already says
 * (the badge of "Earned the Boulder Badge") is left out.
 */
export const MilestoneMomentTip = ({
  facts,
  medallion,
  title,
}: {
  facts: MilestoneMomentFacts;
  medallion: MedallionContent;
  title: string;
}) => {
  /* Each one once: Hop, though you battle him twice on the way to Milo. */
  const battled = facts.opponents.filter(
    (opponent, index, all) =>
      all.findIndex((other) => other.name === opponent.name) === index,
  );
  const opponents =
    battled.length === 1 && saysWords(title, battled[0].name) ? [] : battled;
  const earned =
    facts.badgeName && !saysWords(title, facts.badgeName)
      ? facts.badgeName
      : null;
  const choice =
    facts.choice && !saysWords(title, facts.choice.label.split(" (")[0])
      ? facts.choice
      : null;
  const note = facts.note ? toParagraphs(facts.note) : [];
  const gameText = facts.gameText ? toParagraphs(facts.gameText) : [];
  const hasBody =
    opponents.length ||
    earned ||
    choice ||
    facts.team.length ||
    note.length ||
    gameText.length;

  return (
    <TipCard tint={getMomentTipTint(medallion)} width="lg">
      <TipHead
        leading={<Medallion content={medallion} size="sm" />}
        name={title}
        sub={
          facts.kind || facts.place ? (
            <FactRow as="span" facts={[facts.kind, facts.place]} />
          ) : null
        }
      />
      {hasBody ? (
        <TipBody>
          <TipScroll className="gap-3">
            {opponents.length ? (
              <MilestoneTipPart title="Battled">
                <ul className="flex flex-wrap gap-x-3 gap-y-1.5">
                  {opponents.map((opponent) => (
                    <MilestoneTipNamed
                      key={opponent.name}
                      name={opponent.name}
                      picture={
                        <OpponentAvatar
                          ace={opponent.pokemon}
                          className="size-8"
                          decorative
                          isTrainer={!opponent.pokemon}
                          name={opponent.name}
                          portraitUrl={opponent.portraitUrl}
                          typeSlug={opponent.typeSlug}
                        />
                      }
                    />
                  ))}
                </ul>
              </MilestoneTipPart>
            ) : null}
            {earned ? (
              <MilestoneTipPart title="Earned">
                <ul>
                  <MilestoneTipNamed
                    name={earned}
                    picture={
                      medallion.kind === "badge" ? (
                        <Medallion content={medallion} size="xs" />
                      ) : null
                    }
                  />
                </ul>
              </MilestoneTipPart>
            ) : null}
            {choice ? (
              <MilestoneTipPart title="You chose">
                <ul>
                  <MilestoneTipNamed
                    name={choice.label}
                    picture={
                      choice.pokemon ? (
                        <PokemonAvatar
                          className="size-8"
                          decorative
                          imageUrl={choice.pokemon.imageUrl}
                          name={choice.pokemon.name}
                          typeSlugs={choice.pokemon.typeSlugs}
                        />
                      ) : null
                    }
                  />
                </ul>
              </MilestoneTipPart>
            ) : null}
            {facts.team.length ? (
              <MilestoneTipPart title="Your team then">
                <ul className="flex flex-wrap gap-1">
                  {facts.team.map((member) => (
                    <li key={member.position}>
                      <PokemonAvatar
                        className="size-8"
                        imageUrl={member.imageUrl}
                        name={getPlayTeamSnapshotMemberName(member)}
                        typeSlugs={member.typeSlugs}
                      />
                    </li>
                  ))}
                </ul>
              </MilestoneTipPart>
            ) : null}
            {note.length ? (
              <MilestoneTipPart title="Your note">
                {note.map((paragraph, index) => (
                  <TipText key={index}>{paragraph}</TipText>
                ))}
              </MilestoneTipPart>
            ) : null}
            {gameText.map((paragraph, index) => (
              <TipNote key={index}>{paragraph}</TipNote>
            ))}
          </TipScroll>
        </TipBody>
      ) : null}
    </TipCard>
  );
};
