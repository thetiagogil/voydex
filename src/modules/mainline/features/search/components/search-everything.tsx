"use client";

import {
  useDeferredValue,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { PLAY_PATH } from "@/config/routes";
import { readSearchLibrary } from "@/modules/mainline/features/search/client/search-library-reader";
import {
  addSearchRecent,
  useSearchRecent,
} from "@/modules/mainline/features/search/client/search-recent";
import {
  buildLibraryEntries,
  buildNameEntries,
  getSearchHref,
  SEARCH_ROWS_OPENED,
  SEARCH_ROWS_PER_KIND,
  searchEntries,
  type SearchKind,
  type SearchPicture,
  type SearchRow,
} from "@/modules/mainline/features/search/data/search-model";
import {
  searchFiles,
  type SearchNamesFile,
} from "@/modules/mainline/features/search/search-files";
import { GameOptionCover } from "@/modules/reference/features/games/components/game-option-cover";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import { PokemonTypeList } from "@/modules/reference/features/pokemon/components/pokemon-type-list";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import { useLocalRead } from "@/platform/local-db/local-db-context";
import { usePrebuiltData } from "@/platform/prebuilt-data/use-prebuilt-data";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import {
  SearchMarkedText,
  SearchPanel,
  type SearchPanelRow,
} from "@/shared/components/overlays/search-panel";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import {
  setAppSearchOpen,
  useAppSearchOpen,
} from "@/shared/hooks/use-app-search";
import { useQuickKey } from "@/shared/hooks/use-quick-key";

const countFormat = new Intl.NumberFormat("en");
const noKinds: ReadonlySet<SearchKind> = new Set();
const never = () => () => {};

/* The page's address as the browser has it, read when the panel draws. */
const readAddress = () =>
  `${window.location.pathname}${window.location.search}`;

const drawPicture = (
  picture: SearchPicture,
): Pick<SearchPanelRow, "leading" | "leadingClassName" | "lineEnd"> => {
  switch (picture.kind) {
    case "cover":
      return {
        leading: (
          <GameOptionCover
            gameName={picture.gameName}
            gameSlug={picture.gameSlug}
          />
        ),
      };
    case "plan":
      return {
        leading: <AppIcon icon={appIcons.views.mainline.planner} size="lg" />,
      };
    case "pokedex":
      return {
        leading: <AppIcon icon={appIcons.views.mainline.pokedex} size="lg" />,
      };
    case "pokemon":
      return {
        leading: (
          <PokemonAvatar
            decorative
            noTip="shown"
            imageUrl={getPokemonFormImageUrl(picture, "sm")}
            name={picture.name}
            typeSlugs={picture.types.map((type) => type.slug)}
            className="size-9"
          />
        ),
        /* The avatar brings its own round ground. */
        leadingClassName: "bg-transparent",
        lineEnd: (
          <PokemonTypeList
            types={picture.types}
            badgeDisplay="icon"
            badgeSize="sm"
          />
        ),
      };
  }
};

const toPanelRow = (
  row: SearchRow,
  playVersionGroupSlug: string | null,
): SearchPanelRow => ({
  ...drawPicture(row.picture),
  href: getSearchHref(row.target, playVersionGroupSlug),
  key: row.key,
  line: <SearchMarkedText marks={row.lineMarks} text={row.line} />,
  title: <SearchMarkedText marks={row.titleMarks} text={row.title} />,
});

/*
 * The panel with its data: the names file (read when search first opens and
 * kept offline with the app) and your Plays and Plans from this device.
 * Your own are found at once; the names join when their file is read.
 */
const SearchEverythingPanel = ({ open }: { open: boolean }) => {
  const names = usePrebuiltData<SearchNamesFile>(searchFiles.names());
  const library = useLocalRead("search:library", readSearchLibrary);
  const recent = useSearchRecent();
  const address = useSyncExternalStore(never, readAddress, () => "");
  const [typed, setTyped] = useState("");
  const [opened, setOpened] = useState(noKinds);
  const searched = useDeferredValue(typed);

  const libraryData = library.status === "ready" ? library.data : null;
  const namesData = names.status === "ready" ? names.data : null;
  const entries = useMemo(
    () => [
      ...(libraryData ? buildLibraryEntries(libraryData) : []),
      ...(namesData ? buildNameEntries(namesData) : []),
    ],
    [libraryData, namesData],
  );
  const results = useMemo(
    () => searchEntries({ entries, opened, recent, typed: searched }),
    [entries, opened, recent, searched],
  );

  /* Inside a Play, a Pokémon opens in that Play's game. */
  const [path, query = ""] = address.split("?");
  const playId = path?.startsWith(PLAY_PATH)
    ? new URLSearchParams(query).get("id")
    : null;
  const playVersionGroupSlug =
    libraryData?.plays.find((play) => play.id === playId)?.versionGroupSlug ??
    null;
  const toRow = (row: SearchRow) => toPanelRow(row, playVersionGroupSlug);

  const groups =
    results.status === "recent"
      ? results.rows.length
        ? [{ key: "recent", rows: results.rows.map(toRow), title: "Recent" }]
        : []
      : results.status === "none"
        ? []
        : results.groups.map((group) => {
            const isOpened = opened.has(group.kind);

            return {
              key: group.kind,
              more:
                group.total > SEARCH_ROWS_PER_KIND
                  ? {
                      label: isOpened
                        ? "Show fewer"
                        : `All ${countFormat.format(group.total)}`,
                      onPress: () => {
                        const next = new Set(opened);

                        if (isOpened) {
                          next.delete(group.kind);
                        } else {
                          next.add(group.kind);
                        }

                        setOpened(next);
                      },
                      open: isOpened,
                    }
                  : undefined,
              rows: group.rows.map(toRow),
              title:
                isOpened && group.total > SEARCH_ROWS_OPENED
                  ? `${group.title}, the first ${SEARCH_ROWS_OPENED} of ${countFormat.format(group.total)}`
                  : group.title,
            };
          });

  const namesMissing =
    names.status === "failed" || names.status === "missing"
      ? "Pokémon, games and Pokédexes can't be searched right now: their names didn't download. Your Plays and Plans still can."
      : null;

  return (
    <SearchPanel
      label="Search"
      placeholder="Search Pokémon, games, Plays and Plans"
      open={open}
      onOpenChange={(next) => {
        setAppSearchOpen(next);

        /* The next search starts empty, on what you last opened. */
        if (!next) {
          setTyped("");
          setOpened(noKinds);
        }
      }}
      value={typed}
      onValueChange={(value) => {
        setTyped(value);
        setOpened(noKinds);
      }}
      onPick={(row) => addSearchRecent(row.key)}
      groups={groups}
      note={
        results.status === "close"
          ? `Nothing called “${results.typed}”. Closest names:`
          : results.status === "recent"
            ? namesMissing
            : null
      }
      empty={
        results.status === "none" ? (
          <EmptyState
            variant="no-match"
            title={`Nothing called “${results.typed}”. ${
              namesMissing ??
              (namesData
                ? "Check the spelling, or try fewer letters."
                : "The names of Pokémon and games are still on their way. Try again in a moment.")
            }`}
          />
        ) : (
          <EmptyState
            variant="bare"
            title="Type a name: a Pokémon, a game, a Pokédex, or one of your Plays and Plans."
          />
        )
      }
    />
  );
};

/*
 * The app's search, drawn once for every page of the app: the bars' Search
 * buttons and the quick key (⌘K, Ctrl+K off a Mac) open it. Nothing of it
 * is read or drawn until it is first opened.
 */
export const SearchEverything = () => {
  const open = useAppSearchOpen();
  const placeRef = useRef<HTMLSpanElement>(null);
  const [wasOpened, setWasOpened] = useState(false);

  if (open && !wasOpened) setWasOpened(true);

  useQuickKey((event) => {
    if (open) {
      event.preventDefault();
      setAppSearchOpen(false);

      return;
    }

    /* Not while another sheet or dialog covers the page. */
    if (placeRef.current?.closest('[inert], [aria-hidden="true"]')) return;

    event.preventDefault();
    setAppSearchOpen(true);
  });

  return (
    <>
      <span ref={placeRef} hidden />
      {wasOpened ? <SearchEverythingPanel open={open} /> : null}
    </>
  );
};
