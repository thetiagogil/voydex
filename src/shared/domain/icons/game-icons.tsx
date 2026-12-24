import { drawnIcon } from "@/shared/domain/icons/drawn-icon";

/*
 * The shapes Voydex draws for the game ideas it talks about all the time
 * (#537): one meaning, one shape. The move kinds wear the colours players
 * know. Generic icons (arrows, check, close) stay the library's. Each is
 * drawn on the 24px grid and reads at 14px.
 */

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

/* A box with a big bow, bow and box centred in the square together. */
export const giftShape = {
  body: (
    <>
      <rect x="3.5" y="10.2" width="17" height="10.5" rx="1.6" />
      <rect x="2.2" y="7.2" width="19.6" height="4.2" rx="1.3" />
      <path d="M12 7.2C10.2 3 5.6 2.2 5.4 4.8 5.2 6.8 8.6 7.2 12 7.2Zm0 0c1.8-4.2 6.4-5 6.6-2.4.2 2-3.2 2.4-6.6 2.4Z" />
    </>
  ),
  details: (
    <path fill="none" strokeWidth={1.8} d="M12 7.2v13.5M2.6 11.4h18.8" />
  ),
};

/* A Pokémon or item someone hands you. */
export const GiftIcon = drawnIcon(
  "GiftIcon",
  "0 0 24 24",
  giftShape.body,
  giftShape.details,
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
