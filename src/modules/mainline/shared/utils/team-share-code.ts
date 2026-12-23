import { appRoutes } from "@/config/routes";

/*
 * A team as a link: `/team#<code>`. The code carries the game, up to six
 * Pokémon by their form's id and, where the sender has them, their moves
 * and nicknames. It stays after the "#", which a browser never sends to a
 * server, so the team is only ever in the link.
 *
 * The code is bytes in base64url. The first byte is the format's version
 * and the second a check on the rest, so a cut or changed link is caught
 * instead of opening as another team. Then, in bits: the game (8), whether
 * it has moves (1) and nicknames (1), six slots (1 for a Pokémon and 18 for
 * its form), four moves (14 each) for each Pokémon, and each one's nickname
 * (9 for its length, then UTF-8). Six Pokémon are 24 characters, 80 with
 * moves. Links already sent must keep opening: a change to what a code
 * holds is a new version beside this one, never an edit of it, and starts
 * with the same two bytes.
 */
export type SharedTeamSlot = {
  formId: number;
  /* Its moves in order; null for an open slot. */
  moveIds: readonly (number | null)[];
  nickname: string | null;
};

export type TeamShare = {
  gameId: number;
  /* The six places, in order; null for an open one. */
  slots: readonly (SharedTeamSlot | null)[];
};

export type TeamShareRead =
  | { share: TeamShare; status: "ready" }
  /* Cut, changed or never a team. */
  | { status: "broken" }
  /* Made by a newer Voydex than this one. */
  | { status: "newer" };

const formatVersion = 1;
const teamSize = 6;
const movesPerPokemon = 4;
/* As long as a Play lets a nickname be. */
const nicknameMaxLength = 100;

const bits = {
  form: 18,
  game: 8,
  move: 14,
  nicknameLength: 9,
} as const;

/* The version and the check. */
const headBytes = 2;

const createBitWriter = () => {
  const written: number[] = [];

  return {
    toBytes: () => {
      const bytes = new Uint8Array(Math.ceil(written.length / 8));

      written.forEach((bit, index) => {
        bytes[index >> 3] |= bit << (7 - (index & 7));
      });

      return bytes;
    },
    write: (value: number, size: number) => {
      if (!Number.isInteger(value) || value < 0 || value >= 2 ** size) {
        throw new RangeError(`${value} doesn't fit a team link.`);
      }

      for (let bit = size - 1; bit >= 0; bit -= 1) {
        written.push((value >> bit) & 1);
      }
    },
  };
};

const createBitReader = (bytes: Uint8Array) => {
  let position = 0;

  const read = (size: number) => {
    if (position + size > bytes.length * 8) {
      throw new RangeError("The team link ends too soon.");
    }

    let value = 0;

    for (let bit = 0; bit < size; bit += 1) {
      value = value * 2 + ((bytes[position >> 3] >> (7 - (position & 7))) & 1);
      position += 1;
    }

    return value;
  };

  return {
    /* Nothing left but the zeros that fill the last byte. */
    isAtEnd: () => {
      const left = bytes.length * 8 - position;

      return left < 8 && read(left) === 0;
    },
    read,
  };
};

/* The same in every version, so a cut link never reads as a newer one. */
const getCheck = (version: number, body: Uint8Array) =>
  body.reduce((check, byte) => (check * 31 + byte) & 255, version);

const toBase64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");

const fromBase64Url = (code: string) =>
  Uint8Array.from(
    atob(code.replaceAll("-", "+").replaceAll("_", "/")),
    (character) => character.charCodeAt(0),
  );

/* A nickname's bytes, cut to what a Play holds without splitting a letter. */
const toNicknameBytes = (nickname: string | null) =>
  new TextEncoder().encode(
    [...(nickname?.trim() ?? "")].slice(0, nicknameMaxLength).join(""),
  );

export const encodeTeamShare = ({ gameId, slots }: TeamShare): string => {
  const places = Array.from(
    { length: teamSize },
    (_, index) => slots[index] ?? null,
  );
  const team = places.flatMap((slot) => (slot ? [slot] : []));
  const nicknames = team.map((slot) => toNicknameBytes(slot.nickname));
  const hasMoves = team.some((slot) => slot.moveIds.some(Boolean));
  const hasNicknames = nicknames.some((nickname) => nickname.length);
  const writer = createBitWriter();

  writer.write(gameId, bits.game);
  writer.write(hasMoves ? 1 : 0, 1);
  writer.write(hasNicknames ? 1 : 0, 1);

  for (const slot of places) {
    writer.write(slot ? 1 : 0, 1);
    if (slot) writer.write(slot.formId, bits.form);
  }

  if (hasMoves) {
    for (const slot of team) {
      for (let index = 0; index < movesPerPokemon; index += 1) {
        writer.write(slot.moveIds[index] ?? 0, bits.move);
      }
    }
  }

  if (hasNicknames) {
    for (const nickname of nicknames) {
      writer.write(nickname.length, bits.nicknameLength);
      nickname.forEach((byte) => writer.write(byte, 8));
    }
  }

  const body = writer.toBytes();

  return toBase64Url(
    Uint8Array.from([formatVersion, getCheck(formatVersion, body), ...body]),
  );
};

const readBody = (body: Uint8Array): TeamShare | null => {
  const reader = createBitReader(body);
  const gameId = reader.read(bits.game);
  const hasMoves = reader.read(1) === 1;
  const hasNicknames = reader.read(1) === 1;
  const slots = Array.from({ length: teamSize }, () =>
    reader.read(1) === 1
      ? {
          formId: reader.read(bits.form),
          moveIds: Array<number | null>(movesPerPokemon).fill(null),
          nickname: null as string | null,
        }
      : null,
  );
  const team = slots.flatMap((slot) => (slot ? [slot] : []));

  if (hasMoves) {
    for (const slot of team) {
      slot.moveIds = slot.moveIds.map(() => reader.read(bits.move) || null);
    }
  }

  if (hasNicknames) {
    const decoder = new TextDecoder("utf-8", { fatal: true });

    for (const slot of team) {
      const length = reader.read(bits.nicknameLength);
      const nickname = decoder.decode(
        Uint8Array.from({ length }, () => reader.read(8)),
      );

      slot.nickname = nickname || null;
    }
  }

  return team.length && gameId && reader.isAtEnd() ? { gameId, slots } : null;
};

/* Reads a code back into its team; anything odd is said, never thrown. */
export const decodeTeamShare = (code: string): TeamShareRead => {
  try {
    const bytes = fromBase64Url(code);
    const [version, check] = bytes;
    const body = bytes.subarray(headBytes);

    if (!version || check !== getCheck(version, body)) {
      return { status: "broken" };
    }

    if (version > formatVersion) return { status: "newer" };

    const share = readBody(body);

    return share ? { share, status: "ready" } : { status: "broken" };
  } catch {
    /* Not base64url, too short, or a nickname that isn't text. */
    return { status: "broken" };
  }
};

/* The page a shared team opens on, for the sender's own site. */
export const getTeamSharePath = (share: TeamShare) =>
  appRoutes.sharedTeam(encodeTeamShare(share));

/*
 * The code in a pasted team link (`…/team#<code>`); null for any other
 * text, such as an older Plan link.
 */
export const findTeamShareCode = (input: string): string | null => {
  const [address, code] = input.trim().split("#");

  return code && address.replace(/\/$/, "").endsWith(appRoutes.sharedTeam())
    ? code
    : null;
};
