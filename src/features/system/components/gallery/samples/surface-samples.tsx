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
    <Specimen label="bare" note="Inside a card, or a filter with no match">
      <EmptyState variant="bare" title="Nothing matches." />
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

export const surfaceSamples: GallerySamples = {
  card: { Sample: CardSample },
  "detail-section-card": { Sample: DetailSectionCardSample },
  "stat-tile": { Sample: StatTileSample },
  alert: { Sample: AlertSample },
  "offer-card": { Sample: OfferCardSample },
  "empty-state": { Sample: EmptyStateSample },
  "cut-list": { Sample: CutListSample },
};
