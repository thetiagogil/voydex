import { useState } from "react";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { CutList } from "@/shared/components/surfaces/cut-list";
import { DetailSectionCard } from "@/shared/components/surfaces/detail-section-card";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { OfferCard } from "@/shared/components/surfaces/offer-card";
import { StatTile } from "@/shared/components/surfaces/stat-tile";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";

import { StatusBadge } from "@/shared/components/labels/status-badge";
import { PageHeader } from "@/shared/components/page/page-header";
import { ResetListButton } from "@/shared/components/actions/reset-list-button";
import { SectionHead } from "@/shared/components/page/section-head";
import { Carousel } from "@/shared/components/surfaces/carousel";
import { FactRow } from "@/shared/components/surfaces/fact-row";
import { LabelledFact } from "@/shared/components/surfaces/labelled-fact";
import {
  FoldHead,
  FoldPanel,
  FoldSection,
  FoldToggle,
  useFold,
} from "@/shared/components/surfaces/fold";
import { ListWithPanel } from "@/shared/components/surfaces/list-with-panel";
import { PendingData } from "@/shared/components/surfaces/pending-data";
import { ScrollRow } from "@/shared/components/surfaces/scroll-row";
import { SearchControl } from "@/shared/components/fields/search-control";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";

import { Specimen } from "../gallery-parts";
import type { GallerySamples } from "../gallery-types";

const CardSample = () => (
  <>
    <Specimen label="default" ground="ground" className="items-stretch">
      <Card className="w-full">
        <CardContent>
          <p className="title-card">A section card</p>
          <p className="text-ink-2 mt-1 font-semibold">
            White on the page ground.
          </p>
        </CardContent>
      </Card>
    </Specimen>
    <Specimen
      label="interactive"
      note="Opens something. Hover it"
      ground="ground"
      className="items-stretch"
    >
      <Card variant="interactive" className="w-full">
        <CardContent>
          <p className="title-card">A card that opens</p>
          <p className="text-ink-2 mt-1 font-semibold">
            It rises a little under the pointer.
          </p>
        </CardContent>
      </Card>
    </Specimen>
    <Specimen
      label="lined"
      note="One of a list of cards in a sheet, where a card has no line"
      className="items-stretch"
    >
      <Card size="sm" variant="lined" className="w-full">
        <p className="copy-strong">A card in a sheet</p>
      </Card>
    </Specimen>
    <Specimen
      label='size="sm" and inset'
      ground="ground"
      className="items-stretch"
    >
      <Card size="sm" className="w-full">
        <CardContent>
          <p className="title-card">Small card</p>
          <Card variant="inset" size="sm" className="mt-3">
            <CardContent>
              <p className="text-ink-2 font-semibold">An inset tile</p>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </Specimen>
  </>
);

const DetailSectionCardSample = () => (
  <Specimen
    label="DetailSectionCard"
    note="A section as one quiet card"
    ground="ground"
    className="items-stretch"
  >
    <DetailSectionCard
      className="w-full"
      title="Team check"
      description="How your six cover each other."
      more={{ href: "#cards", label: "Open Analysis" }}
    >
      <div className="grid grid-cols-3 gap-3">
        <StatTile label="Weak to" value="3" />
        <StatTile label="Resists" value="11" />
        <StatTile label="Average level" value="49">
          <span className="text-ink-2 copy-meta">2 above the next battle</span>
        </StatTile>
      </div>
    </DetailSectionCard>
  </Specimen>
);

const StatTileSample = () => (
  <Specimen
    label="StatTile"
    note="Three across in a card"
    className="items-stretch"
  >
    <div className="grid w-full grid-cols-3 gap-3">
      <StatTile label="Weak to" value="3" />
      <StatTile label="Resists" value="11" />
      <StatTile label="Average level" value="49">
        <span className="text-ink-2 copy-meta">2 above the next battle</span>
      </StatTile>
    </div>
  </Specimen>
);

const AlertSample = () => (
  <>
    <Specimen
      label="default and success"
      className="flex-col flex-nowrap items-stretch"
    >
      <Alert>
        <AppIcon icon={appIcons.status.info} />
        <AlertTitle>Saved on this device</AlertTitle>
        <AlertDescription>
          Log in to keep a copy of your Plays online.
        </AlertDescription>
      </Alert>
      <Alert variant="success">
        <AppIcon icon={appIcons.status.active} />
        <AlertTitle>Backup restored</AlertTitle>
        <AlertDescription>Your Plays are back on this device.</AlertDescription>
      </Alert>
    </Specimen>
    <Specimen
      label="warning and destructive"
      className="flex-col flex-nowrap items-stretch"
    >
      <Alert variant="warning">
        <AppIcon icon={appIcons.status.warning} />
        <AlertTitle>This Plan is used by 2 Plays</AlertTitle>
        <AlertDescription>
          A save changes how each Play compares with it.
        </AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <AppIcon icon={appIcons.status.error} />
        <AlertTitle>That email or password is not right</AlertTitle>
        <AlertDescription>Check both and try again.</AlertDescription>
      </Alert>
    </Specimen>
  </>
);

const OfferCardSample = () => (
  <Specimen
    label="OfferCard"
    note="Offered once: take it or put it aside"
    ground="ground"
    className="items-stretch"
  >
    <OfferCard
      aria-label="Unsaved Plan"
      className="w-full"
      actions={
        <>
          <Button variant="secondary">Discard</Button>
          <Button>Continue</Button>
        </>
      }
    >
      <p className="title-card">You have an unsaved Plan</p>
      <p className="text-ink-2 font-semibold">
        Sword / Shield, four Pokémon picked.
      </p>
    </OfferCard>
  </Specimen>
);

const EmptyStateSample = () => (
  <>
    <Specimen
      label="card"
      note="A section or page with nothing in it"
      ground="ground"
      className="flex-col flex-nowrap items-stretch"
    >
      <EmptyState
        title="Nothing here yet"
        description="Every Pokémon that joins one of your teams gets a place here."
        action={<Button>Start a Play</Button>}
      />
    </Specimen>
    <Specimen label="no-match" note="A search or filter that finds nothing">
      <EmptyState
        variant="no-match"
        title="No Plays match."
        action={<ResetListButton />}
      />
    </Specimen>
    <Specimen label="bare" note="One quiet sentence inside a step">
      <EmptyState variant="bare" title="No changes left to review." />
    </Specimen>
  </>
);

const CutListSample = () => (
  <Specimen
    label="CutList"
    note="A cut list opens the rest in its own line. Press the count"
  >
    <p className="copy-body text-ink-2">
      <span className="copy-strong text-ink">Rattata</span>
      {": "}
      <CutList
        items={[
          "Route 1",
          "Route 2",
          "Route 22",
          "Pokémon Mansion",
          "Route 9",
        ].map((place) => ({ key: place, node: place }))}
        noun="places"
        shown={3}
      />
    </p>
  </Specimen>
);

const column = "flex-col flex-nowrap items-stretch";

const TileSample = () => (
  <>
    <Specimen label="tile" note="A block inside a card" className={column}>
      <div className="tile copy-strong">Route 7</div>
    </Specimen>
    <Specimen
      label="tile-link"
      note="The same block when it opens something"
      className={column}
    >
      <a
        href="#tile"
        className="tile-link focus-ring copy-strong flex items-center"
      >
        Late Journey
      </a>
    </Specimen>
  </>
);

const AccordionSample = () => (
  <Specimen label="Accordion" note="Rows that open in place" className={column}>
    <Accordion defaultValue={["what"]} className="gap-1.5">
      <AccordionItem value="what" className="tile py-1 not-last:border-b-0">
        <AccordionTrigger>What does a Plan keep?</AccordionTrigger>
        <AccordionContent>
          A team of six and how you want each one built.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="where" className="tile py-1 not-last:border-b-0">
        <AccordionTrigger>Where are my Plays?</AccordionTrigger>
        <AccordionContent>
          On this device, and in your backups.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  </Specimen>
);

const FoldSectionSample = () => (
  <Specimen
    label="FoldSection"
    note="A quieter part under the button that names it"
    ground="ground"
    className={column}
  >
    <FoldSection id="gallery-fold-section" label="Past members">
      <p className="copy-body text-ink-2">Pidgey, retired in Cerulean City.</p>
    </FoldSection>
    <FoldSection id="gallery-fold-centre" align="center" label="More details">
      <p className="copy-body text-ink-2">Every matchup, one on one.</p>
    </FoldSection>
  </Specimen>
);

const FoldPanelSample = () => {
  const fold = useFold({ defaultOpen: true });
  const [query, setQuery] = useState("");

  return (
    <Specimen
      label="FoldPanel"
      note="The head's round button folds the bar under it"
      ground="band"
      className={column}
    >
      <FoldHead
        toggle={
          <FoldToggle
            controls={fold.panelId}
            open={fold.open}
            onOpenChange={fold.setOpen}
          />
        }
      >
        <PageHeader headingLevel="h2" title="My Plans" />
      </FoldHead>
      <FoldPanel id={fold.panelId} open={fold.open}>
        <SearchControl
          ariaLabel="Search Plans"
          placeholder="Search Plans"
          value={query}
          onValueChange={setQuery}
        />
      </FoldPanel>
    </Specimen>
  );
};

const FactRowSample = () => (
  <>
    <Specimen label="space" note="Facts about one thing">
      <FactRow
        className="copy-label"
        facts={[
          <StatusBadge key="status" tone="calm">
            Playing
          </StatusBadge>,
          "46h 12m",
          "Started in March",
        ]}
      />
    </Specimen>
    <Specimen label="line" note="Names of one kind">
      <FactRow
        divide="line"
        className="copy-label"
        facts={["Pressure", "Unnerve", "Mirror Armor"]}
      />
    </Specimen>
  </>
);

const LabelledFactSample = () => (
  <Specimen
    label="LabelledFact"
    note="A label over its value, side by side in a list"
    className={column}
  >
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
      <LabelledFact label="Catch rate">45</LabelledFact>
      <LabelledFact label="Growth rate" detail="1,059,860 Exp. at level 100">
        Medium Slow
      </LabelledFact>
      <LabelledFact label="Nature" empty>
        Not recorded
      </LabelledFact>
    </dl>
  </Specimen>
);

const PendingDataSample = () => (
  <>
    <Specimen label="block" note="In a section's place" className={column}>
      <PendingData note="Pokédex entries aren't in Voydex yet." />
    </Specimen>
    <Specimen label="inline" note="In one value's place">
      <PendingData variant="inline" />
    </Specimen>
  </>
);

const baseStats = [
  { level: 1, name: "Peck", power: 35 },
  { level: 34, name: "Drill Peck", power: 80 },
  { level: 50, name: "Brave Bird", power: 120 },
];

const TableSample = () => (
  <Specimen
    label="Table"
    note="Titles on a strip, the data keeps its colour"
    className={column}
  >
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Level</TableHead>
          <TableHead>Move</TableHead>
          <TableHead className="text-center">Power</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {baseStats.map(({ level, name, power }) => (
          <TableRow key={name}>
            <TableCell className="tabular-nums">{level}</TableCell>
            <TableCell className="font-extrabold">{name}</TableCell>
            <TableCell className="text-center tabular-nums">{power}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </Specimen>
);

const ListWithPanelSample = () => {
  const [picked, setPicked] = useState("Wooloo");

  return (
    <Specimen
      label="ListWithPanel"
      note="From 1024px. Below that the pick opens in a sheet"
      ground="ground"
      className="flex-col flex-nowrap items-stretch"
    >
      <ListWithPanel
        listWidth="half"
        head={<SectionHead title="Roster" />}
        list={
          <div className="grid gap-2">
            {["Wooloo", "Rookidee", "Yamper"].map((name) => (
              <Button
                key={name}
                variant="secondary"
                aria-pressed={picked === name}
                onClick={() => setPicked(name)}
              >
                {name}
              </Button>
            ))}
          </div>
        }
        panel={
          <Card>
            <CardContent>
              <p className="title-card">{picked}</p>
              <p className="text-ink-2 copy-note">The panel shows the pick.</p>
            </CardContent>
          </Card>
        }
      />
    </Specimen>
  );
};

/* The pick in the list's place, while the panel holds something else. */
const ListWithPanelOverSample = () => {
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <Specimen
      label="ListWithPanel, mapPanel with over"
      note="The pick stands where the list was. The panel stays"
      ground="ground"
      className="flex-col flex-nowrap items-stretch"
    >
      <ListWithPanel
        listWidth="mapPanel"
        list={
          <div className="grid gap-2">
            {["Pallet Town", "Route 1", "Viridian City"].map((name) => (
              <Button
                key={name}
                variant="secondary"
                onClick={() => setPicked(name)}
              >
                {name}
              </Button>
            ))}
          </div>
        }
        over={
          picked ? (
            <Card>
              <CardContent className="grid justify-items-start gap-3">
                <Button variant="secondary" onClick={() => setPicked(null)}>
                  <AppIcon icon={appIcons.actions.back} inline="start" />
                  All places
                </Button>
                <p className="title-card">{picked}</p>
              </CardContent>
            </Card>
          ) : null
        }
        panel={
          <Card>
            <CardContent>
              <p className="title-card">Kanto</p>
              <p className="text-ink-2 copy-note">The map stays here.</p>
            </CardContent>
          </Card>
        }
      />
    </Specimen>
  );
};

const ScrollRowSample = () => (
  <Specimen
    label="ScrollRow"
    note="Scroll it sideways: an end fades while there is more"
    className={column}
  >
    <ScrollRow className="max-w-72 self-center">
      <div className="flex w-max gap-2">
        {["Overview", "Team", "Story", "Collectibles", "Pokédex"].map(
          (name) => (
            <Button key={name} variant="secondary">
              {name}
            </Button>
          ),
        )}
      </div>
    </ScrollRow>
  </Specimen>
);

const CarouselSample = () => (
  <>
    {(["compact", "roomy", "flush"] as const).map((density) => (
      <Specimen
        key={density}
        label={density}
        note={
          {
            compact: "The game picker's covers",
            flush: "The front page's shelf",
            roomy: "Home's Plays",
          }[density]
        }
        ground="band"
        className={column}
      >
        <Carousel
          fadeEdges
          density={density}
          earlierLabel="Earlier"
          laterLabel="Later"
          initialEdges={{ canScrollEnd: true, canScrollStart: false }}
        >
          {Array.from({ length: 12 }, (_, index) => (
            <Card
              key={index}
              size="sm"
              tabIndex={0}
              className="title-card size-28 shrink-0 items-center justify-center"
            >
              {index + 1}
            </Card>
          ))}
        </Carousel>
      </Specimen>
    ))}
  </>
);

export const surfaceSamples: GallerySamples = {
  card: { Sample: CardSample },
  "detail-section-card": { Sample: DetailSectionCardSample },
  "stat-tile": { Sample: StatTileSample },
  alert: { Sample: AlertSample },
  "offer-card": { Sample: OfferCardSample },
  "empty-state": { Sample: EmptyStateSample },
  "cut-list": { Sample: CutListSample },

  accordion: { Sample: AccordionSample },
  carousel: { Sample: CarouselSample },
  "fact-row": { Sample: FactRowSample },
  "labelled-fact": { Sample: LabelledFactSample },
  "fold-section": { Sample: FoldSectionSample },
  "fold-panel": { Sample: FoldPanelSample },
  "list-with-panel": {
    Sample: () => (
      <>
        <ListWithPanelSample />
        <ListWithPanelOverSample />
      </>
    ),
  },
  "pending-data": { Sample: PendingDataSample },
  "scroll-row": { Sample: ScrollRowSample },
  table: { Sample: TableSample },
  tile: { Sample: TileSample },
};
