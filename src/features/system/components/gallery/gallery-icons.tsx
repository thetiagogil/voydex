import { TipWords } from "@/shared/components/explanatory-tip";
import { cn } from "@/shared/utils/cn";
import {
  AppIcon,
  appIcons,
  type AppIconComponent,
} from "@/shared/components/app-icon";

import { GalleryGroup, GallerySection, Specimen } from "./gallery-parts";

type DrawnIcon = {
  className?: string;
  icon: AppIconComponent;
  label: string;
  use: string;
};

const marks: DrawnIcon[] = [
  {
    icon: appIcons.product.level,
    label: "Level",
    use: "Before a level's number",
  },
  { icon: appIcons.product.evolved, label: "Evolution", use: "An evolution" },
  { icon: appIcons.product.battle, label: "Battle", use: "A battle" },
  {
    icon: appIcons.product.gift,
    label: "Gift",
    use: "Something handed to you",
  },
  { icon: appIcons.product.location, label: "Location", use: "A place" },
  {
    icon: appIcons.product.heldItem,
    label: "Item",
    use: "An item without its picture",
  },
  { icon: appIcons.product.shiny, label: "Shiny", use: "A shiny Pokémon" },
];

/* Drawn by `MoveCategoryIcon`, wide and in their own colours. */
const moves: DrawnIcon[] = [
  {
    className: "text-move-physical",
    icon: appIcons.moves.physical,
    label: "Physical",
    use: "moves.physical",
  },
  {
    className: "text-move-special",
    icon: appIcons.moves.special,
    label: "Special",
    use: "moves.special",
  },
  {
    className: "text-move-status",
    icon: appIcons.moves.status,
    label: "Status",
    use: "moves.status",
  },
];

const places: DrawnIcon[] = [
  { icon: appIcons.places.route, label: "Route", use: "places.route" },
  { icon: appIcons.places.town, label: "Town", use: "places.town" },
  { icon: appIcons.places.house, label: "Someone's home", use: "places.house" },
  { icon: appIcons.places.lab, label: "Lab", use: "places.lab" },
  { icon: appIcons.places.cave, label: "Cave", use: "places.cave" },
  { icon: appIcons.places.tower, label: "Tower", use: "places.tower" },
  { icon: appIcons.places.fossil, label: "Fossil", use: "places.fossil" },
  { icon: appIcons.places.ship, label: "Ship", use: "places.ship" },
  {
    icon: appIcons.places.hideout,
    label: "Villain base",
    use: "places.hideout",
  },
  { icon: appIcons.places.safari, label: "Safari Zone", use: "places.safari" },
  { icon: appIcons.places.mansion, label: "Mansion", use: "places.mansion" },
  {
    icon: appIcons.places.league,
    label: "Pokémon League",
    use: "places.league",
  },
  { icon: appIcons.places.legend, label: "Legendary", use: "places.legend" },
];

const sizes = ["sm", "md", "lg", "xl"] as const;

const IconRow = ({ icons }: { icons: DrawnIcon[] }) => (
  <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
    {icons.map(({ className, icon, label, use }) => (
      <li key={label} className="flex min-w-0 flex-col gap-1.5">
        <span className={cn("text-calm flex items-end gap-2", className)}>
          {sizes.map((size) => (
            <AppIcon key={size} icon={icon} size={size} />
          ))}
        </span>
        <span className="copy-strong">{label}</span>
        <span className="text-ink-2 copy-meta">{use}</span>
      </li>
    ))}
  </ul>
);

/*
 * The shapes Voydex draws for game ideas (#537), at the four icon sizes, and
 * tip words in the text blue. `LevelMark` and `MoveCategoryIcon` show on
 * their pages.
 */
export const GalleryIcons = () => (
  <GallerySection
    id="icons"
    title="Icons"
    description="Voydex's own shapes for game ideas, at 14, 16, 20 and 24px. Generic icons stay the library's."
  >
    <GalleryGroup title="Marks" columns={1}>
      <Specimen
        label="appIcons.product"
        note="In the text blue beside their words"
      >
        <IconRow icons={marks} />
      </Specimen>
    </GalleryGroup>
    <GalleryGroup title="Move kinds" columns={1}>
      <Specimen label="appIcons.moves" note="The games' shapes and colours">
        <IconRow icons={moves} />
      </Specimen>
    </GalleryGroup>
    <GalleryGroup title="Milestone places" columns={1}>
      <Specimen label="appIcons.places" note="What a milestone is about">
        <IconRow icons={places} />
      </Specimen>
    </GalleryGroup>
    <GalleryGroup title="In a line" columns={1}>
      <Specimen label="TipWords" note="Words you can hover, in the text blue">
        <span className="copy-body">
          Holding <TipWords>Leftovers</TipWords>
        </span>
      </Specimen>
    </GalleryGroup>
  </GallerySection>
);
