import { drawnIcon } from "@/shared/domain/icons/drawn-icon";

/*
 * The shapes Voydex draws for the game ideas it talks about all the time
 * (#537): one meaning, one shape. The marks wear the accent blue beside
 * their words, the move kinds the colours players know, and a milestone's
 * place stands for what it is about. Generic icons (arrows, check, close)
 * stay the library's. Each is drawn on the 24px grid and reads at 14px.
 */

/* A level: the Lv plate, standing for the word "Lv." before a number. */
export const LevelIcon = drawnIcon(
  "LevelIcon",
  "0 0 24 24",
  <>
    <rect x="1.5" y="5" width="21" height="14" rx="4" />
  </>,
  <>
    <path
      fill="none"
      strokeWidth={1.8}
      d="M6.2 8.6v6.8h3.6M12.4 10.8l2.2 4.6 2.2-4.6"
    />
  </>,
);

/* An evolution: two steps up. */
export const EvolutionIcon = drawnIcon(
  "EvolutionIcon",
  "0 0 24 24",
  <>
    <path d="M5 11.4 12 4.4l7 7v3.9l-7-7-7 7Z" />
    <path d="M5 18.4 12 11.4l7 7v3.9l-7-7-7 7Z" />
  </>,
  null,
);

/* A battle: the VS plate, Lv's pair. */
export const BattleIcon = drawnIcon(
  "BattleIcon",
  "0 0 24 24",
  <>
    <rect x="1.5" y="5" width="21" height="14" rx="4" />
  </>,
  <>
    <path
      fill="none"
      strokeWidth={1.8}
      d="m5.6 8.8 2.2 6.4 2.2-6.4M17.6 9.6c-.4-.6-1.1-.9-2-.9-1.2 0-2 .6-2 1.5 0 2.2 4.4 1.3 4.4 3.5 0 1-.9 1.6-2.2 1.6-1 0-1.8-.4-2.3-1.1"
    />
  </>,
);

/* A Pokémon or item someone hands you: a box with a big bow. */
export const GiftIcon = drawnIcon(
  "GiftIcon",
  "0 0 24 24",
  <>
    <rect x="3.5" y="11" width="17" height="10.5" rx="1.6" />
    <rect x="2.2" y="8" width="19.6" height="4.2" rx="1.3" />
    <path d="M12 8C10.2 3.8 5.6 3 5.4 5.6 5.2 7.6 8.6 8 12 8Zm0 0c1.8-4.2 6.4-5 6.6-2.4.2 2-3.2 2.4-6.6 2.4Z" />
  </>,
  <>
    <path fill="none" strokeWidth={1.8} d="M12 8v13.5M2.6 12.2h18.8" />
  </>,
);

/* A place in a game: a map pin. */
export const LocationIcon = drawnIcon(
  "LocationIcon",
  "0 0 24 24",
  <>
    <path d="M12 22s-7.5-7-7.5-12.6a7.5 7.5 0 0 1 15 0C19.5 15 12 22 12 22Z" />
  </>,
  <>
    <circle stroke="none" cx="12" cy="9.4" r="2.8" />
  </>,
);

/* An item whose picture is missing: a bag. */
export const ItemBagIcon = drawnIcon(
  "ItemBagIcon",
  "0 0 24 24",
  <>
    <path
      fill="none"
      strokeWidth={2.3}
      d="M8.6 8.4V6.6a3.4 3.4 0 0 1 6.8 0v1.8"
    />
    <rect x="3" y="8.4" width="18" height="13" rx="3.6" />
  </>,
  <>
    <path fill="none" strokeWidth={1.8} d="M3.4 13.4h17.2" />
    <rect stroke="none" x="10.3" y="11.8" width="3.4" height="3.6" rx=".7" />
  </>,
);

/* Shiny: three stars, as the games mark one. */
export const ShinyIcon = drawnIcon(
  "ShinyIcon",
  "0 0 24 24",
  <>
    <path d="M9.5 5 C10.78 11.72 10.78 11.72 17.5 13 C10.78 14.28 10.78 14.28 9.5 21 C8.22 14.28 8.22 14.28 1.5 13 C8.22 11.72 8.22 11.72 9.5 5Z" />
    <path d="M18.6 1.2000000000000002 C19.240000000000002 4.5600000000000005 19.240000000000002 4.5600000000000005 22.6 5.2 C19.240000000000002 5.84 19.240000000000002 5.84 18.6 9.2 C17.96 5.84 17.96 5.84 14.600000000000001 5.2 C17.96 4.5600000000000005 17.96 4.5600000000000005 18.6 1.2000000000000002Z" />
    <path d="M19 14.600000000000001 C19.48 17.12 19.48 17.12 22 17.6 C19.48 18.080000000000002 19.48 18.080000000000002 19 20.6 C18.52 18.080000000000002 18.52 18.080000000000002 16 17.6 C18.52 17.12 18.52 17.12 19 14.600000000000001Z" />
  </>,
  null,
);

/* A physical move: an eight-point burst, wide like the games' picture. */
export const PhysicalMoveIcon = drawnIcon(
  "PhysicalMoveIcon",
  "0 0 26 20",
  <>
    <polygon
      strokeWidth={2.2}
      points="13.00,0.80 14.76,6.67 21.49,3.49 17.25,8.62 25.00,10.00 17.25,11.38 21.49,16.51 14.76,13.33 13.00,19.20 11.24,13.33 4.51,16.51 8.75,11.38 1.00,10.00 8.75,8.62 4.51,3.49 11.24,6.67"
    />
  </>,
  null,
);

/* A special move: rings round a core. */
export const SpecialMoveIcon = drawnIcon(
  "SpecialMoveIcon",
  "0 0 26 20",
  <>
    <path
      stroke="none"
      fillRule="evenodd"
      d="M0.4 10a12.6 9.2 0 1 0 25.2 0a12.6 9.2 0 1 0 -25.2 0ZM4 10a9 6.1 0 1 0 18 0a9 6.1 0 1 0 -18 0Z"
    />
    <path
      stroke="none"
      fillRule="evenodd"
      d="M5.8 10a7.2 4.9 0 1 0 14.4 0a7.2 4.9 0 1 0 -14.4 0ZM8.6 10a4.4 2.6 0 1 0 8.8 0a4.4 2.6 0 1 0 -8.8 0Z"
    />
    <path stroke="none" d="M9.8 10a3.2 1.9 0 1 0 6.4 0a3.2 1.9 0 1 0 -6.4 0Z" />
  </>,
  null,
);

/* A status move: half a swirl in a ring. */
export const StatusMoveIcon = drawnIcon(
  "StatusMoveIcon",
  "0 0 26 20",
  <>
    <ellipse fill="none" strokeWidth={2.3} cx="13" cy="10" rx="11.2" ry="8" />
    <path d="M13 2.6c4.4-.2 9.4 2.2 9.4 7.4s-5 7.6-9.4 7.4c3.6-1 4.6-3.4 2.8-5.4C13.6 9.6 10 9.8 10.4 6c.3-2.2 1.2-3.2 2.6-3.4Z" />
  </>,
  null,
);

/* A route: a signpost. */
export const RoutePlaceIcon = drawnIcon(
  "RoutePlaceIcon",
  "0 0 24 24",
  <>
    <path fill="none" strokeWidth={3} d="M12 22V3" />
    <path d="M4 5.2h12.2l3 2.6-3 2.6H4Z" />
    <path d="M20 12.6H7.8l-3 2.6 3 2.6H20Z" />
  </>,
  null,
);

/* A town or city: two houses. */
export const TownPlaceIcon = drawnIcon(
  "TownPlaceIcon",
  "0 0 24 24",
  <>
    <path d="M1.5 21v-8L6.5 8.6 11.5 13v8Z" />
    <path d="M10.5 21V9.6L16.5 4.4l6 5.2V21Z" />
  </>,
  <>
    <rect stroke="none" x="4.9" y="16.4" width="3.2" height="4.6" rx=".5" />
    <rect stroke="none" x="13.3" y="11.6" width="2.4" height="2.4" rx=".3" />
    <rect stroke="none" x="17.3" y="11.6" width="2.4" height="2.4" rx=".3" />
    <rect stroke="none" x="15" y="16.4" width="3" height="4.6" rx=".5" />
  </>,
);

/* Someone's home: one house. */
export const HomePlaceIcon = drawnIcon(
  "HomePlaceIcon",
  "0 0 24 24",
  <>
    <path d="M4 21V11.2L12 4.5l8 6.7V21Z" />
    <path d="M15.4 8.3V4.6c0-.3.3-.6.6-.6h1.4c.3 0 .6.3.6.6v5.9" />
  </>,
  <>
    <rect stroke="none" x="10" y="14.6" width="4" height="6.4" rx=".6" />
  </>,
);

/* A lab: a flask. */
export const LabPlaceIcon = drawnIcon(
  "LabPlaceIcon",
  "0 0 24 24",
  <>
    <path d="M9.4 3h5.2v6l5.4 9.6A1.6 1.6 0 0 1 18.6 21H5.4A1.6 1.6 0 0 1 4 18.6L9.4 9Z" />
    <path fill="none" strokeWidth={2.3} d="M8 3h8" />
  </>,
  <>
    <path fill="none" strokeWidth={1.8} d="M6.6 14.6h10.8" />
  </>,
);

/* A cave: a dark mouth in a rocky cliff. */
export const CavePlaceIcon = drawnIcon(
  "CavePlaceIcon",
  "0 0 24 24",
  <>
    <path d="M1.5 21.5 3.6 13l3.2-3.4 2.6 1.4 3.4-5.2 4 2.6 2.6 4.2 2.6 8.9Z" />
  </>,
  <>
    <path stroke="none" d="M9 21.5v-3a3 3 0 0 1 6 0v3Z" />
  </>,
);

/* A tower: tiers under a pointed roof. */
export const TowerPlaceIcon = drawnIcon(
  "TowerPlaceIcon",
  "0 0 24 24",
  <>
    <path d="M6.6 7.4 12 2.2l5.4 5.2Z" />
    <rect x="8.6" y="7" width="6.8" height="5.4" />
    <rect x="5.6" y="11.8" width="12.8" height="2" rx="1" />
    <rect x="7.4" y="13.4" width="9.2" height="8.1" />
  </>,
  <>
    <path stroke="none" d="M10.6 21.5v-3a1.4 1.4 0 0 1 2.8 0v3Z" />
    <rect stroke="none" x="11" y="8.6" width="2" height="2" rx=".3" />
  </>,
);

/* A fossil: a shell pressed into a stone. */
export const FossilPlaceIcon = drawnIcon(
  "FossilPlaceIcon",
  "0 0 24 24",
  <>
    <path d="M2.5 15.5c0-5.6 3.2-10 9.5-10s9.5 4.4 9.5 10c0 3.6-2.2 6-5 6H7.5c-2.8 0-5-2.4-5-6Z" />
  </>,
  <>
    <path
      fill="none"
      strokeWidth={2.4}
      d="M12.33,14.44 L12.22,14.58 L12.08,14.71 L11.90,14.82 L11.70,14.90 L11.47,14.94 L11.22,14.94 L10.96,14.89 L10.70,14.79 L10.45,14.64 L10.21,14.45 L10.00,14.20 L9.83,13.91 L9.70,13.58 L9.62,13.22 L9.60,12.84 L9.64,12.44 L9.75,12.04 L9.94,11.64 L10.18,11.27 L10.50,10.93 L10.88,10.64 L11.31,10.40 L11.79,10.22 L12.31,10.12 L12.85,10.10 L13.40,10.17 L13.95,10.32 L14.49,10.57 L15.00,10.90 L15.46,11.32 L15.86,11.82 L16.18,12.38 L16.42,13.01 L16.57,13.68 L16.62,14.38 L16.55,15.09 L16.37,15.80 L16.08,16.49 L15.68,17.15 L15.18,17.74 L14.57,18.27 L13.88,18.70 L13.12,19.03 L12.30,19.24 L11.45,19.33 L10.57,19.29 L9.69,19.11 L8.84,18.80 L8.03,18.35 L7.28,17.78 L6.62,17.08 L6.06,16.29 L5.62,15.40 L5.32,14.44"
    />
  </>,
);

/* A ship: seen from the side, bow to the right. */
export const ShipPlaceIcon = drawnIcon(
  "ShipPlaceIcon",
  "0 0 24 24",
  <>
    <path d="M1.5 13h21.5l-4.3 6.8a2 2 0 0 1-1.7.9H5a2 2 0 0 1-1.8-1.2Z" />
    <path d="M3.5 13V9.8c0-.4.3-.8.8-.8h10.4c.5 0 .8.4.8.8V13Z" />
    <path d="M5.2 9V6.6c0-.4.3-.7.7-.7h4.4c.4 0 .7.3.7.7V9Z" />
    <path d="m11.6 9 .6-5.2c0-.3.3-.6.7-.6h1.6c.4 0 .7.3.7.7L14.6 9Z" />
  </>,
  <>
    <circle stroke="none" cx="6.6" cy="16.2" r=".9" />
    <circle stroke="none" cx="10" cy="16.2" r=".9" />
    <circle stroke="none" cx="13.4" cy="16.2" r=".9" />
  </>,
);

/* A villain team's base: a headquarters with a mast. */
export const HideoutPlaceIcon = drawnIcon(
  "HideoutPlaceIcon",
  "0 0 24 24",
  <>
    <path d="M1.8 21.5V12.4h5V8h10.4v4.4h5v9.1Z" />
    <path fill="none" strokeWidth={2.3} d="M12 8V3.4" />
    <circle cx="12" cy="2.6" r="1.3" />
  </>,
  <>
    <path
      stroke="none"
      d="M3.8 14.6h1.8v1.8H3.8Zm14.6 0h1.8v1.8h-1.8ZM9.2 10.4h1.8v1.8H9.2Zm3.8 0h1.8v1.8H13Zm-3.8 3.8h1.8V16H9.2Zm3.8 0h1.8V16H13Z"
    />
    <path stroke="none" d="M10.6 21.5v-3.2h2.8v3.2Z" />
  </>,
);

/* A Safari Zone: binoculars. */
export const SafariPlaceIcon = drawnIcon(
  "SafariPlaceIcon",
  "0 0 24 24",
  <>
    <path d="M4 9.8 6 5.2c.3-.7.9-1.2 1.7-1.2h1.1c.9 0 1.6.7 1.6 1.6v3.4h3.2V5.6c0-.9.7-1.6 1.6-1.6h1.1c.8 0 1.4.5 1.7 1.2l2 4.6Z" />
    <circle cx="6.6" cy="15" r="5" />
    <circle cx="17.4" cy="15" r="5" />
  </>,
  <>
    <circle stroke="none" cx="6.6" cy="15" r="2.4" />
    <circle stroke="none" cx="17.4" cy="15" r="2.4" />
  </>,
);

/* A mansion: a tall middle between two wings. */
export const MansionPlaceIcon = drawnIcon(
  "MansionPlaceIcon",
  "0 0 24 24",
  <>
    <path d="M7.8 21.5V8.6L12 4l4.2 4.6v12.9Z" />
    <path d="M1.5 21.5V12l3.4-3 3.4 3v9.5ZM15.7 21.5V12l3.4-3 3.4 3v9.5Z" />
  </>,
  <>
    <circle stroke="none" cx="12" cy="9.8" r="1.4" />
    <path stroke="none" d="M10.2 21.5v-3.4a1.8 1.8 0 0 1 3.6 0v3.4Z" />
    <rect stroke="none" x="3.8" y="13.6" width="2.2" height="2.6" rx=".4" />
    <rect stroke="none" x="18" y="13.6" width="2.2" height="2.6" rx=".4" />
    <rect stroke="none" x="10.9" y="13" width="2.2" height="2.4" rx=".4" />
  </>,
);

/* The Pokémon League: a gate of columns with a ball on top. */
export const LeaguePlaceIcon = drawnIcon(
  "LeaguePlaceIcon",
  "0 0 24 24",
  <>
    <path d="M2 10 12 2.5 22 10Z" />
    <path
      fill="none"
      strokeWidth={3}
      d="M5.4 12.6v5.6M9.8 12.6v5.6M14.2 12.6v5.6M18.6 12.6v5.6"
    />
    <rect x="2" y="19.2" width="20" height="2.4" rx=".6" />
  </>,
  <>
    <circle stroke="none" cx="12" cy="7.4" r="2.2" />
    <path fill="none" strokeWidth={1.8} d="M9.8 7.4h4.4" />
  </>,
);

/* A Legendary Pokémon: a great wing. */
export const LegendPlaceIcon = drawnIcon(
  "LegendPlaceIcon",
  "0 0 24 24",
  <>
    <path d="M2.5 21C3.6 11.6 10 4 21.5 2.5c-.8 4-3.2 6.8-6.4 7.8 2.6.3 4.4 1.4 4.6 2.6-2.8 1.4-5.6 1.6-7.8 1.4 2.2.9 3.2 2.2 3 3.4-4.4 1-8.4 1.4-12.4 3.3Z" />
  </>,
  <>
    <path fill="none" strokeWidth={1.8} d="M5.6 17.6c3-4 6.6-7 10.6-9" />
  </>,
);
