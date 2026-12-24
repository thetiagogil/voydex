import type { ReactNode } from "react";

import { giftShape } from "@/shared/domain/icons/game-icons";

/*
 * One small picture for each way of catching a Pokémon (#652), by the way's
 * slug: a shape on the 24px grid, its details, and the scene it stands in.
 */
export type EncounterWayPicture = {
  body: ReactNode;
  details: ReactNode;
  detailInk: string;
  ink: string;
  scene: { ground: string; sky: string };
};

/*
 * Where the shapes stand: a pale sky over a strip of ground. A few scenes
 * shared by the ways that belong together, so a list of ways stays calm.
 */
const scenes = {
  meadow: { ground: "#a9d98d", sky: "#dff1fb" },
  water: { ground: "#8cc4f0", sky: "#dff1fb" },
  rock: { ground: "#cdb799", sky: "#efe6da" },
  camp: { ground: "#f6d3a8", sky: "#fdeede" },
  sand: { ground: "#e8cf93", sky: "#fbf0d6" },
  indoors: { ground: "#c7cfe2", sky: "#e9ecf5" },
  underwater: { ground: "#4f93d6", sky: "#8cc4f0" },
  sky: { ground: "#a9d8f7", sky: "#a9d8f7" },
  honey: { ground: "#f3d680", sky: "#fff3cf" },
  mint: { ground: "#bfe0c6", sky: "#e3f3e6" },
  rose: { ground: "#f6c0b4", sky: "#fde6e1" },
  den: { ground: "#dcb3cf", sky: "#f6e0ee" },
  violet: { ground: "#c6b6ee", sky: "#e9e2fa" },
  road: { ground: "#a9d98d", sky: "#fbf0d6" },
} as const;

export const encounterWayPictures: Record<string, EncounterWayPicture> = {
  "tall-grass": {
    scene: scenes.meadow,
    ink: "#3f8f4a",
    detailInk: "#dff1fb",
    body: (
      <>
        <path d="M12 20.5C10.3 15 10.5 8 12 3 13.5 8 13.7 15 12 20.5Z" />
        <path d="M9.9 20.5C9 16 7.6 11 5.2 6.6 4.6 12 5.6 17.4 7.6 20.5Z" />
        <path d="M14.1 20.5C15 16 16.4 11 18.8 6.6 19.4 12 18.4 17.4 16.4 20.5Z" />
        <path d="M5.4 20.5C4.6 17.6 3.4 15.2 1.6 13.2 1.4 16.4 2 19 3.2 20.5Z" />
        <path d="M18.6 20.5C19.4 17.6 20.6 15.2 22.4 13.2 22.6 16.4 22 19 20.8 20.5Z" />
      </>
    ),
    details: null,
  },
  ground: {
    scene: scenes.sand,
    ink: "#b98a3c",
    detailInk: "#fbf0d6",
    body: (
      <>
        <path d="M2 20.5C4.5 13.5 7.5 10.5 10.5 13 12.8 8 17.5 8.5 22 20.5Z" />
      </>
    ),
    details: (
      <>
        <path
          fill="none"
          strokeWidth="1.7"
          d="M10.5 13C12 14.5 12.6 16.8 12.2 18.6"
        />
        <circle cx="6.8" cy="17.3" r="0.5" />
        <circle cx="16.6" cy="15.2" r="0.5" />
        <circle cx="17.6" cy="18.2" r="0.5" />
      </>
    ),
  },
  cave: {
    scene: scenes.rock,
    ink: "#7b6247",
    detailInk: "#3b3029",
    body: (
      <>
        <path d="M2.5 20.5 4.8 12 8.3 9 10.3 4 15 4.6 17.3 9.6 20 12 21.5 20.5Z" />
      </>
    ),
    details: (
      <>
        <path d="M8.9 23V16.8a3.1 3.6 0 0 1 6.2 0V23Z" />
      </>
    ),
  },
  indoors: {
    scene: scenes.indoors,
    ink: "#5b6a94",
    detailInk: "#ffe08a",
    body: (
      <>
        <path d="M2.8 11 12 3.6 21.2 11H19.2V20.5H4.8V11Z" />
      </>
    ),
    details: (
      <>
        <path d="M9.4 23V15.4h3.4V23Z" />
        <rect x="15.6" y="13.2" width="1" height="1.6" />
      </>
    ),
  },
  overworld: {
    scene: scenes.meadow,
    ink: "#8a5a34",
    detailInk: "#fff",
    body: (
      <>
        <g stroke="none">
          <path d="M12 11.6c3.9 0 7 3.9 7 6.7 0 2.2-1.8 3-3.5 2.6-1.3-.3-2.2-.6-3.5-.6s-2.2.3-3.5.6c-1.7.4-3.5-.4-3.5-2.6 0-2.8 3.1-6.7 7-6.7Z" />
          <ellipse
            cx="4.2"
            cy="10.8"
            rx="2.1"
            ry="2.8"
            transform="rotate(-22 4.2 10.8)"
          />
          <ellipse
            cx="8.9"
            cy="6.2"
            rx="2.2"
            ry="3.1"
            transform="rotate(-8 8.9 6.2)"
          />
          <ellipse
            cx="15.1"
            cy="6.2"
            rx="2.2"
            ry="3.1"
            transform="rotate(8 15.1 6.2)"
          />
          <ellipse
            cx="19.8"
            cy="10.8"
            rx="2.1"
            ry="2.8"
            transform="rotate(22 19.8 10.8)"
          />
        </g>
      </>
    ),
    details: null,
  },
  surfing: {
    scene: scenes.water,
    ink: "#2f6fb8",
    detailInk: "#ffffff",
    body: (
      <>
        <path d="M2.5 20.3C2 10.8 7.2 4.5 13.8 4.5 18 4.5 21 7 21.3 10.6 19.4 8.7 16.5 9 15.2 11 13.6 13.7 16 17.4 21.5 17.6V20.3Z" />
      </>
    ),
    details: (
      <>
        <path
          fill="none"
          strokeWidth="1.5"
          d="M6.5 17.6C6.4 12.8 8.4 9.6 11.4 8.2"
        />
      </>
    ),
  },
  "old-rod": {
    scene: scenes.water,
    ink: "#7b5a3a",
    detailInk: "#fff",
    body: (
      <>
        <path fill="none" strokeWidth="2.9" d="M2.6 21.2 10.4 3.4" />
        <path
          fill="none"
          strokeWidth="1.7"
          d="M10.4 3.4C14.4 2.6 16.6 4.2 16.6 7V16"
        />
        <path
          fill="none"
          strokeWidth="2.3"
          d="M16.6 14V17.4a3.3 3.3 0 0 1-6.6 0V15.6"
        />
      </>
    ),
    details: null,
  },
  "good-rod": {
    scene: scenes.water,
    ink: "#d0392e",
    detailInk: "#fff",
    body: (
      <>
        <path fill="none" strokeWidth="2.9" d="M2.6 21.2 10.4 3.4" />
        <path
          fill="none"
          strokeWidth="1.7"
          d="M10.4 3.4C14.4 2.6 16.6 4.2 16.6 7V9"
        />
        <circle cx="16.6" cy="15.3" r="5.4" stroke="none" />
      </>
    ),
    details: (
      <>
        <path fill="none" strokeWidth="1.6" d="M10 15.3H23.2" />
        <circle cx="16.6" cy="15.3" r="1.2" />
      </>
    ),
  },
  "super-rod": {
    scene: scenes.water,
    ink: "#6a45b5",
    detailInk: "#fff",
    body: (
      <>
        <path fill="none" strokeWidth="2.9" d="M2.6 21.2 10.4 3.4" />
        <path
          fill="none"
          strokeWidth="1.7"
          d="M10.4 3.4C14.4 2.6 16.6 4.2 16.6 7V7"
        />
        <path d="M16.6 7.6C20.8 10.2 20.8 14.8 18.2 17.4L21.2 21.3H12L15 17.4C12.4 14.8 12.4 10.2 16.6 7.6Z" />
      </>
    ),
    details: (
      <>
        <circle cx="16.6" cy="11.6" r="0.8" />
      </>
    ),
  },
  "fishing-rod": {
    scene: scenes.water,
    ink: "#1f2c49",
    detailInk: "#fff",
    body: (
      <>
        <path fill="none" strokeWidth="2.9" d="M2.6 21.2 10.4 3.4" />
        <path
          fill="none"
          strokeWidth="1.7"
          d="M10.4 3.4C14.4 2.6 16.6 4.2 16.6 7V14.5"
        />
        <path fill="none" strokeWidth="2.2" d="M10.4 19.6q2-2.6 4 0t4 0 4 0" />
      </>
    ),
    details: null,
  },
  diving: {
    scene: scenes.underwater,
    ink: "#123a6b",
    detailInk: "#bfe3ff",
    body: (
      <>
        <rect x="2.2" y="6.5" width="15" height="10" rx="4" />
        <path
          fill="none"
          strokeWidth="2.3"
          d="M20.8 3.2V15.5a5 5 0 0 1-5 5H11.5"
        />
      </>
    ),
    details: (
      <>
        <path d="M6.2 9.5h7a1.3 1.3 0 0 1 1.3 1.3v1.2a1.5 1.5 0 0 1-1.5 1.5h-1.2L9.7 12l-2.1 1.5H6.4a1.5 1.5 0 0 1-1.5-1.5v-1.2A1.3 1.3 0 0 1 6.2 9.5Z" />
      </>
    ),
  },
  sky: {
    scene: scenes.sky,
    ink: "#ffffff",
    detailInk: "#a9d8f7",
    body: (
      <>
        <path d="M6.5 20.5a4 4 0 0 1-.4-8A5.6 5.6 0 0 1 16.6 12a4.3 4.3 0 0 1 .9 8.5Z" />
        <path fill="none" strokeWidth="2" d="M13.4 5.8q2-3 4 0 2-3 4 0" />
      </>
    ),
    details: null,
  },
  shaking: {
    scene: scenes.meadow,
    ink: "#3f8f4a",
    detailInk: "#dff1fb",
    body: (
      <>
        <path d="M12 20C10.7 15.5 10.9 10.5 12 6.5 13.1 10.5 13.3 15.5 12 20Z" />
        <path d="M10.4 20C9.8 16.5 8.4 13.5 6.4 11.2 6.2 15 7.2 18.2 8.8 20Z" />
        <path d="M13.6 20C14.2 16.5 15.6 13.5 17.6 11.2 17.8 15 16.8 18.2 15.2 20Z" />
        <path
          fill="none"
          strokeWidth="1.9"
          d="M3.4 9.4Q.8 14 3.4 18.6M20.6 9.4q2.6 4.6 0 9.2M6 6.8 4.4 4.8M18 6.8l1.6-2"
        />
      </>
    ),
    details: null,
  },
  headbutt: {
    scene: scenes.meadow,
    ink: "#3f8f4a",
    detailInk: "#dff1fb",
    body: (
      <>
        <circle cx="14" cy="8.6" r="6" />
        <path d="M12.6 14h2.8l.8 7h-4.4Z" />
        <polygon
          strokeWidth=".6"
          points="5.4,12 6.35,14.95 9.38,14.3 7.3,16.6 9.38,18.9 6.35,18.25 5.4,21.2 4.45,18.25 1.42,18.9 3.5,16.6 1.42,14.3 4.45,14.95"
        />
      </>
    ),
    details: (
      <>
        <path fill="none" strokeWidth="1.4" d="M14 16.5V11.5M14 13.2l2.3-2" />
      </>
    ),
  },
  "rock-smash": {
    scene: scenes.rock,
    ink: "#7b6247",
    detailInk: "#efe6da",
    body: (
      <>
        <path d="M4 20.5 2.6 15.5 6.4 10.2 12.6 8.6 18.8 10.6 21.4 16 20 20.5Z" />
        <path d="M5 5.8 7.6 4.6 7.4 7Z" />
        <path d="M12.2 2.8 14.4 3.4 12.8 5.2Z" />
        <path d="M18.2 5.2 20.4 6.8 18 7.6Z" />
      </>
    ),
    details: (
      <>
        <path
          fill="none"
          strokeWidth="1.7"
          d="M12.6 7.5 10.6 12.2 14 14.6 11.6 18.4"
        />
      </>
    ),
  },
  "honey-tree": {
    scene: scenes.honey,
    ink: "#d48a12",
    detailInk: "#fff3cf",
    body: (
      <>
        <path d="M12 2.6 20.3 7.3V16.7L12 21.4 3.7 16.7V7.3Z" />
      </>
    ),
    details: (
      <>
        <path d="M12 7.5C14 10.3 15.4 12 15.4 13.8a3.4 3.4 0 0 1-6.8 0C8.6 12 10 10.3 12 7.5Z" />
      </>
    ),
  },
  "poke-radar": {
    scene: scenes.mint,
    ink: "#21704a",
    detailInk: "#fff",
    body: (
      <>
        <path fill="none" strokeWidth="2.4" d="M12 2.9a9.1 9.1 0 1 0 9.1 9.1" />
        <path fill="none" strokeWidth="2" d="M12 7.4a4.6 4.6 0 1 0 4.6 4.6" />
        <path strokeWidth="1" d="M12 12 14.6 3.3A9.2 9.2 0 0 1 20.7 9.4Z" />
        <circle cx="12" cy="12" r="1.2" />
      </>
    ),
    details: null,
  },
  swarm: {
    scene: scenes.rose,
    ink: "#c93b2b",
    detailInk: "#fff",
    body: (
      <>
        <path d="M2.8 9.8H7L16 4.4V19.2L7 14.4H2.8Z" />
        <path d="M6 14.4h3.4l1 6H7.2Z" />
        <path fill="none" strokeWidth="2.2" d="M19 8.6q2.6 3.2 0 6.4" />
      </>
    ),
    details: (
      <>
        <path fill="none" strokeWidth="1.3" d="M7.2 8.5V15.5" />
      </>
    ),
  },
  horde: {
    scene: scenes.meadow,
    ink: "#6a45b5",
    detailInk: "#fff",
    body: (
      <>
        <path
          strokeWidth="1"
          d="M8.3 2.9450000000000003 L10.89 4.61 H13.11 L15.7 2.9450000000000003 L15.7 7.94 A3.7 3.145 0 0 1 8.3 7.94Z"
        />
        <path
          strokeWidth="1"
          d="M2.1 12.515 L4.83 14.27 H7.17 L9.9 12.515 L9.9 17.78 A3.9 3.315 0 0 1 2.1 17.78Z"
        />
        <path
          strokeWidth="1"
          d="M14.1 12.515 L16.83 14.27 H19.17 L21.9 12.515 L21.9 17.78 A3.9 3.315 0 0 1 14.1 17.78Z"
        />
      </>
    ),
    details: (
      <>
        <circle cx="10.5" cy="7.6000000000000005" r="0.4" />
        <circle cx="13.5" cy="7.6000000000000005" r="0.4" />
        <circle cx="4.5" cy="17.4" r="0.4" />
        <circle cx="7.5" cy="17.4" r="0.4" />
        <circle cx="16.5" cy="17.4" r="0.4" />
        <circle cx="19.5" cy="17.4" r="0.4" />
      </>
    ),
  },
  "hidden-grotto": {
    scene: scenes.meadow,
    ink: "#2f7a43",
    detailInk: "#173a24",
    body: (
      <>
        <path d="M3.6 20.8A4.2 4.2 0 0 1 3.2 13 4.2 4.2 0 0 1 6 7 5.4 5.4 0 0 1 12 3.4 5.4 5.4 0 0 1 18 7 4.2 4.2 0 0 1 20.8 13 4.2 4.2 0 0 1 20.4 20.8Z" />
      </>
    ),
    details: (
      <>
        <path d="M12 10.5C9.6 13.5 9.2 17.5 9.6 23H14.4C14.8 17.5 14.4 13.5 12 10.5Z" />
      </>
    ),
  },
  "dual-slot": {
    scene: scenes.indoors,
    ink: "#4a5577",
    detailInk: "#dbe6ff",
    body: (
      <>
        <path d="M4.5 4.5A1.5 1.5 0 0 1 6 3H18A1.5 1.5 0 0 1 19.5 4.5V18L17 21H7L4.5 18Z" />
      </>
    ),
    details: (
      <>
        <rect x="8.2" y="6.8" width="7.6" height="5.6" rx=".6" />
        <path fill="none" strokeWidth="1.2" d="M9 17v5M12 17v5M15 17v5" />
      </>
    ),
  },
  radio: {
    scene: scenes.rose,
    ink: "#a8443a",
    detailInk: "#ffe9c9",
    body: (
      <>
        <rect x="2.5" y="9.2" width="19" height="11.3" rx="2.6" />
        <path fill="none" strokeWidth="2" d="M6.5 9 17.5 3.4" />
      </>
    ),
    details: (
      <>
        <circle cx="8.2" cy="14.8" r="2.3" />
        <path fill="none" strokeWidth="1.6" d="M14.6 13.2h3.6M14.6 16.6h3.6" />
      </>
    ),
  },
  "trophy-garden": {
    scene: scenes.meadow,
    ink: "#d6558a",
    detailInk: "#ffe08a",
    body: (
      <>
        <circle cx="12" cy="4.1" r="2.7" stroke="none" />
        <circle cx="15.71" cy="6.79" r="2.7" stroke="none" />
        <circle cx="14.29" cy="11.16" r="2.7" stroke="none" />
        <circle cx="9.71" cy="11.16" r="2.7" stroke="none" />
        <circle cx="8.29" cy="6.79" r="2.7" stroke="none" />
        <circle cx="12" cy="8" r="3" stroke="none" />
        <path fill="none" strokeWidth="2.3" d="M12 12V21" />
        <path d="M12 20.8C8.5 20.8 6 19 5.2 15.8 8.8 15.8 11.4 17.4 12 20.8Z" />
        <path d="M12 20.8C15.5 20.8 18 19 18.8 15.8 15.2 15.8 12.6 17.4 12 20.8Z" />
      </>
    ),
    details: (
      <>
        <circle cx="12" cy="8" r="1.2" />
      </>
    ),
  },
  "berry-tree": {
    scene: scenes.meadow,
    ink: "#3a63c4",
    detailInk: "#dfe8ff",
    body: (
      <>
        <circle cx="12" cy="14.6" r="6.4" />
        <path d="M12 7.4C10.8 4.4 8.2 3.2 5.2 3.6 6.2 6.6 8.8 8 12 7.4Z" />
        <path d="M12 7.4C13.2 4.4 15.8 3.2 18.8 3.6 17.8 6.6 15.2 8 12 7.4Z" />
      </>
    ),
    details: (
      <>
        <path fill="none" strokeWidth="1.2" d="M7 10.2Q12 7.6 17 10.2" />
        <circle cx="9.4" cy="14" r="0.45" />
        <circle cx="14.4" cy="13.6" r="0.45" />
        <circle cx="12" cy="17.4" r="0.45" />
      </>
    ),
  },
  curry: {
    scene: scenes.camp,
    ink: "#c2571f",
    detailInk: "#fff4e6",
    body: (
      <>
        <path d="M2.6 12.2H21.4C21.4 17.2 18.2 20.5 14.5 20.5H9.5C5.8 20.5 2.6 17.2 2.6 12.2Z" />
        <path
          fill="none"
          strokeWidth="1.7"
          d="M8 9.2q-1.8-1.7 0-3.3t0-3.2M12.4 9.2q-1.8-1.7 0-3.3t0-3.2M16.8 9.2q-1.8-1.7 0-3.3t0-3.2"
        />
      </>
    ),
    details: null,
  },
  raid: {
    scene: scenes.den,
    ink: "#b02a72",
    detailInk: "#ffd9ee",
    body: (
      <>
        <path d="M2.2 20.8 4.2 15.8 8 13.8H16L19.8 15.8 21.8 20.8Z" />
        <path
          fill="none"
          strokeWidth="2.5"
          d="M7.6 10.5V6.5M12 10.5V2.8M16.4 10.5V6.5"
        />
      </>
    ),
    details: (
      <>
        <ellipse cx="12" cy="16.8" rx="4.2" ry="1" />
      </>
    ),
  },
  distortion: {
    scene: scenes.violet,
    ink: "#6443bd",
    detailInk: "#fff38a",
    body: (
      <>
        <circle cx="12" cy="12" r="6.3" />
        <path
          fill="none"
          strokeWidth="2"
          d="M3.2 15.8A9.6 9.6 0 0 1 8.2 3.2M20.8 8.2A9.6 9.6 0 0 1 15.8 20.8"
        />
      </>
    ),
    details: (
      <>
        <path
          strokeWidth=".7"
          d="M13.4 7.6 9.6 12.7H11.9L10.7 16.4 14.5 11.3H12.2Z"
        />
      </>
    ),
  },
  roaming: {
    scene: scenes.road,
    ink: "#b5521c",
    detailInk: "#fff",
    body: (
      <>
        <circle cx="4.6" cy="18.8" r="2.4" stroke="none" />
        <path
          fill="none"
          strokeWidth="2.4"
          d="M8.5 18.8H15.2a3.5 3.5 0 0 0 0-7H9.2a3.3 3.3 0 0 1 0-6.6H15"
        />
        <path d="M15.5 1.9 20.8 5.2 15.5 8.5Z" />
      </>
    ),
    details: null,
  },
  special: {
    scene: scenes.honey,
    ink: "#1f2c49",
    detailInk: "#ffd54a",
    body: (
      <>
        <path d="M5.5 2.8H18.5A2.5 2.5 0 0 1 21 5.3V14.7A2.5 2.5 0 0 1 18.5 17.2H14.6L12 21.2 9.4 17.2H5.5A2.5 2.5 0 0 1 3 14.7V5.3A2.5 2.5 0 0 1 5.5 2.8Z" />
      </>
    ),
    details: (
      <>
        <path fill="none" strokeWidth="2.4" d="M12 5.8V10.6" />
        <circle cx="12" cy="14" r="0.75" />
      </>
    ),
  },
  starter: {
    scene: scenes.rose,
    ink: "#d0392e",
    detailInk: "#fff",
    body: (
      <>
        <circle cx="12" cy="6.9" r="4.3" stroke="none" />
        <circle cx="6.3" cy="16.8" r="4.3" stroke="none" />
        <circle cx="17.7" cy="16.8" r="4.3" stroke="none" />
      </>
    ),
    details: (
      <>
        <path fill="none" strokeWidth="1.3" d="M6.7 6.9H17.3" />
        <circle cx="12" cy="6.9" r="0.946" />
        <path fill="none" strokeWidth="1.3" d="M1 16.8H11.6" />
        <circle cx="6.3" cy="16.8" r="0.946" />
        <path fill="none" strokeWidth="1.3" d="M12.399999999999999 16.8H23" />
        <circle cx="17.7" cy="16.8" r="0.946" />
      </>
    ),
  },
  gift: {
    scene: scenes.rose,
    ink: "#d0392e",
    detailInk: "#ffd54a",
    ...giftShape,
  },
  trade: {
    scene: scenes.mint,
    ink: "#1f7f6d",
    detailInk: "#fff",
    body: (
      <>
        <path d="M3 6.2H14V3.4L20.8 7.6 14 11.8V9H3Z" />
        <path d="M21 15H10V12.2L3.2 16.4 10 20.6V17.8H21Z" />
      </>
    ),
    details: null,
  },
  fossil: {
    scene: scenes.rock,
    ink: "#7b6247",
    detailInk: "#efe6da",
    body: (
      <>
        <circle cx="12" cy="12" r="9.2" />
      </>
    ),
    details: (
      <>
        <path
          fill="none"
          strokeWidth="1.5"
          d="M12.4 12.2L12.49 12.3L12.56 12.44L12.59 12.6L12.57 12.79L12.5 12.97L12.37 13.15L12.19 13.31L11.96 13.43L11.7 13.5L11.4 13.51L11.09 13.45L10.78 13.31L10.5 13.1L10.25 12.82L10.06 12.48L9.94 12.08L9.9 11.65L9.96 11.19L10.12 10.75L10.38 10.32L10.73 9.95L11.17 9.64L11.69 9.43L12.25 9.32L12.85 9.32L13.45 9.46L14.04 9.72L14.57 10.11L15.02 10.61L15.38 11.22L15.61 11.9L15.7 12.63L15.64 13.39L15.42 14.14L15.05 14.85L14.52 15.49L13.86 16.02L13.09 16.41L12.24 16.65L11.34 16.71L10.42 16.59L9.52 16.27L8.69 15.78L7.96 15.11L7.37 14.29L6.95 13.36L6.71 12.33L6.69 11.26L6.89 10.19L7.3 9.15L7.93 8.21L8.74 7.39L9.72 6.74L10.83 6.3L12.03 6.08L13.26 6.11L14.49 6.38L15.66 6.91L16.71 7.67L17.6 8.64L18.3 9.78L18.75 11.07L18.95 12.43L18.86 13.83L18.5 15.21L17.85 16.5L16.95 17.66"
        />
      </>
    ),
  },
  egg: {
    scene: scenes.honey,
    ink: "#5a9e4c",
    detailInk: "#fdf7e3",
    body: (
      <>
        <path d="M12 2.8C16.3 2.8 19.8 9.6 19.8 14.2A7.8 7.2 0 0 1 4.2 14.2C4.2 9.6 7.7 2.8 12 2.8Z" />
      </>
    ),
    details: (
      <>
        <circle cx="9.2" cy="10" r="1.1" />
        <circle cx="15" cy="12.2" r="1.5" />
        <circle cx="9.6" cy="16.6" r="1.3" />
      </>
    ),
  },
  prize: {
    scene: scenes.violet,
    ink: "#c98a10",
    detailInk: "#fff3cf",
    body: (
      <>
        <path fill="none" strokeWidth="2.4" d="M15.5 3.6A9 9 0 0 1 15.5 20.4" />
        <circle cx="9.9" cy="12" r="7.7" />
      </>
    ),
    details: (
      <>
        <polygon
          strokeWidth=".8"
          points="9.9,8 11.02,10.76 13.99,10.97 11.71,12.89 12.43,15.78 9.9,14.2 7.37,15.78 8.09,12.89 5.81,10.97 8.78,10.76"
        />
      </>
    ),
  },
  bought: {
    scene: scenes.mint,
    ink: "#1d7a55",
    detailInk: "#fff",
    body: (
      <>
        <path d="M3 4.2A1.2 1.2 0 0 1 4.2 3H11.6L20.8 12.2A1.7 1.7 0 0 1 20.8 14.6L14.6 20.8A1.7 1.7 0 0 1 12.2 20.8L3 11.6Z" />
      </>
    ),
    details: (
      <>
        <circle cx="7.2" cy="7.2" r="1" />
        <path
          fill="none"
          strokeWidth="1.5"
          d="M11 13.6 14 10.6M13.4 16 16.4 13"
        />
      </>
    ),
  },
};
