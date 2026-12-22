---
name: voydex-components
description: Voydex's list of every shared UI component by the job it does, with its variants, measured sizes and what never to use instead. Use with Tiago's component-rules skill before building, restyling or reviewing any Voydex screen, control, card, row, sheet, dialog, tip or Pokémon or game piece, and before adding a component.
---

# Voydex components

Apply `component-rules` first; the rules here win where they differ. The
look rules (colours, depth, type, phones) are in the
[Design System](../../../docs/app/design-system.md). This skill says which
component does which job.

## The rule

Same job, one component. A screen places components and nothing else: on a
shared component it may set margins, widths, grid and flex placement, order
and `hidden`, never a corner, height, size, padding, edge, fill, text, font
or shadow. When a component can't do what a screen needs, the component
gets the option (a variant, a size, a slot), in its catalogue row and in its
sample in the dev-only `/gallery`.

Where things live:

- **The catalogue**, `src/features/system/catalogue/data/<family>.ts`: one
  row per job, and the only place the list is written. It draws the gallery
  and writes the family files below, which are never edited by hand.
  A row sits in the family whose folder holds its component (the family's
  `home`). A family people would look in first points to it with `seeAlso`.
- **The gallery**, `src/features/system/components/gallery/`: each family as
  picture cards, and each piece open with its live looks
  (`samples/<family>-samples.tsx`, by the row's `id`), on a desktop or in a
  390px phone window. `npm run dev`, then `/gallery`, or straight to a piece
  with `/gallery?piece=<id>`. The looks of Pokémon, game and Mainline pieces
  live beside the route, in `src/app/(system)/gallery/samples`. A sample's
  first look is its card's picture; one that is only a button to press gives a
  `Cover` too.
- **Primitives**, `src/shared/components/ui`: one per job, edited in place
  for looks, variants and sizes. Never wrapped in a second component that
  redoes the look. No product logic.
- **Shared components**, `src/shared/components/<family>`: domain-neutral
  pieces built on the primitives, one folder for each of the first nine
  families below: `actions`, `fields`, `choices`, `overlays`, `surfaces`,
  `rows`, `labels`, `tips` and `page`. A file sits in the family whose
  catalogue file lists its component. Nothing sits directly in
  `src/shared/components`.
- **Pokémon and game pieces**, `src/modules/reference/features/*/components`.
- **Mainline pieces** shared by Plays, Plans, Collection and Statistics,
  `src/modules/mainline/shared/components`.

## Before you build

1. Find the job, by what it does, not by its name:
   `npm run components:find "pick one of a few"` prints the best few pieces
   with their options, phone note and file, or read the family file below.
   Its "Which one?" lists tell alike pieces apart. Then look under **Use
   these first**, and under **Special cases** only when the job is exactly
   that one. A screen never uses an **Inside part**.
2. Use that component with an existing variant and size.
3. Missing an option? Add it to that component, its catalogue row and its
   gallery sample.
4. A new job? One new component in the right folder above and, in the same
   change, its row in the family's catalogue file (the job, the names, the
   options, what a phone changes or "Same on a phone.", what never to use,
   and its `level` when it isn't for any screen)
   and a sample under the row's `id`. Then `npm run components:build`
   writes the family files. `npm run components:check` fails until the row
   is there and the files match.
5. Restyle its siblings with it, or say they now differ.
6. The pull request's **Components** section names what was reused,
   extended and added, with a line for each new component saying why no
   existing piece could do its job.

Creating a component file stops once and prints the listed pieces and screen
parts that match its name (`scripts/agents/new-component-check.mjs`). Open
them first. When none does the job, create the file again and it goes through.

## Sizes at a glance

Measured on the rendered app. A control is 36px wherever it sits, the same
on phones (its tap reaches 44px past it); 48px only beside fields. Corners:
`rounded-full` for every control and label, `rounded-lg` (24px) for a card
in a list and blocks inside a card, `rounded-2xl` (32px) for page cards and
sheets, `rounded-sm` (14px) for inset rows.

| Control                         | Size                                                                             |
| ------------------------------- | -------------------------------------------------------------------------------- |
| Button                          | 36px pill (`default`); `lg` 48px only beside fields; `icon` 36px, `icon-xs` 28px |
| Select, combobox, search, input | 48px pill in a form; 36px in a filter bar (`FilterBarControls`)                  |
| Option set, chip, tab           | 36px pill; `ChoiceChip` `lg` 48px beside fields                                  |
| Textarea                        | 96px tall at least, 24px corners                                                 |
| Badge                           | `sm` 24px, `md` 28px pill                                                        |

## The list, by family

| Family              | File                                                    | Jobs                                                    |
| ------------------- | ------------------------------------------------------- | ------------------------------------------------------- |
| Actions and links   | [actions.md](references/actions.md)                     | Buttons, links, the way back, remove marks              |
| Fields and selects  | [fields.md](references/fields.md)                       | Typing, picking from a list, dates, numbers, passwords  |
| Option pickers      | [choices.md](references/choices.md)                     | One of a few, several of a few, on and off, slots       |
| Overlays            | [overlays.md](references/overlays.md)                   | Sheets, dialogs, confirms, menus, popovers, toasts      |
| Surfaces            | [surfaces.md](references/surfaces.md)                   | Cards, tiles, sections, figures, offers, empty states   |
| Rows and lists      | [rows.md](references/rows.md)                           | Settings rows, page rows, toolbars, filters, long lists |
| Labels and marks    | [labels.md](references/labels.md)                       | Badges, tags, status, corner marks, icons, steps        |
| Tips                | [tips.md](references/tips.md)                           | Hover and focus labels, tip cards, explanations         |
| Page and navigation | [page.md](references/page.md)                           | Bands, heads, bars, tabs, loading, offline              |
| Pokémon and games   | [pokemon-and-games.md](references/pokemon-and-games.md) | Cards, avatars, slots, types, covers, moves             |
| Mainline pieces     | [mainline.md](references/mainline.md)                   | Play rows, team strips, matchups, rule fields, sheets   |

Each row says the job, the component, its variants and sizes, what changes
on a phone, and what never to use instead. A screen that needs a job not
listed adds the component and its row.

## Checks

- `npm run components:check` (in `npm run verify`): the family files match
  the catalogue (`npm run components:build` writes them), every row sits with
  the family whose folder holds its component, every exported
  component in the four folders above is named in one of these files, and
  every component a row names still exists. A file of
  `src/shared/components` outside its family's folder fails too.
- The same command looks for copies in the screen folders
  (`scripts/design/component-copies.mjs`). A part named like a job (Sheet,
  Dialog, Card, Menu, Head) must be built on that job's shared piece and draw
  no look of its own. Two parts built from the same shared pieces in the same
  shape fail as twins. `scripts/design/known-copies.mjs` holds the copies
  still to merge, each under its issue, and the few alike parts that stay
  apart, each with its reason. An entry that no longer matches fails, so the
  list only shrinks. It compares shapes, so copies drawn in a different shape
  still need your eye.
- GitHub's Quality check fails a pull request that adds a component file
  without its line under "Added"
  (`scripts/design/check-added-components.mjs`).
- `npm run design:check` (in `npm run verify`): retired looks, hand-set text
  sizes, gaps, corners and hand-drawn edges, tiles and bands. Its control
  look rules (`scripts/design/check-control-looks.mjs`) fail when a screen
  sets anything but layout on a shared control, draws a raw button or link
  as a control, or exports a look in a `…ClassName` for others to wear.
  There is no allow list: every finding fails.
- `e2e/app/same-job.spec.ts` (a browser test, run on the Mac before a UI
  pull request merges): measures every shared control and label on every
  page, desktop and phone, by its `data-control` and `data-size`, and fails
  on one off its height or not a pill, with no known misses allowed. A new
  shared control gets `data-control`. It also measures cards, section heads,
  settings and page rows, sheets, dialogs and tip cards by their
  `data-slot`, at 360 and 390 wide and on a desktop.
