"use client";

import { BackLink } from "@/shared/components/actions/back-link";
import { ButtonLink } from "@/shared/components/actions/button-link";
import { useState } from "react";

import { appRoutes } from "@/config/routes";
import {
  splitMyPlans,
  type MyPlan,
} from "@/modules/mainline/features/plans/my-plans/data/my-plans-model";
import {
  MyPlansBrowser,
  MyPlansGrid,
} from "@/modules/mainline/features/plans/my-plans/sections/my-plans-browser";
import { NewPlanDialog } from "@/modules/mainline/features/plans/my-plans/sections/new-plan-dialog";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { EmptyState } from "@/shared/components/surfaces/empty-state";
import { PageBand } from "@/shared/components/page/page-band";
import { PageHeader } from "@/shared/components/page/page-header";
import {
  PhoneBarTools,
  PhoneBarButton,
  PhoneBarLink,
} from "@/shared/components/page/phone-title-bar";
import { Button } from "@/shared/components/ui/button";

type MainlineMyPlansPageProps = {
  plans: MyPlan[];
  /* Plans, or the Plans you archived (`?view=archived`). */
  view: "active" | "archived";
};

const formatPlanCount = (count: number) =>
  `${count} ${count === 1 ? "Plan" : "Plans"}`;

/*
 * The Plans you archived, each with Restore in its menu; hidden from the
 * Planner until restored, as archived Plays are from your Plays.
 */
const ArchivedPlansView = ({ plans }: { plans: MyPlan[] }) => (
  <div className="flex flex-col gap-4 sm:gap-6">
    <PageBand>
      <PageHeader
        title="Archived Plans"
        quietOnPhones
        description={
          plans.length
            ? `${formatPlanCount(plans.length)}, hidden from the Planner until you restore them`
            : "None archived"
        }
        action={<BackLink href={appRoutes.mainlinePlans} label="Planner" />}
      />
    </PageBand>
    <section aria-label="Archived Plans">
      {plans.length ? (
        <MyPlansGrid plans={plans} />
      ) : (
        <EmptyState
          headingLevel="h2"
          title="Nothing archived"
          description="Plans you archive wait here until you restore them."
        />
      )}
    </section>
  </div>
);

const emptyArt = {
  name: "Ditto",
  url: getPokemonFormImageUrl({ name: "Ditto", slug: "ditto" }),
};

/*
 * The Planner (v3 `myplans`): every Plan you're keeping as a card, its six
 * Pokémon first, then its game and how many Plays use it. New Plan asks for
 * the game, then opens the Team Planner on it. Archived Plans wait behind
 * "Archived N" at the end.
 */
export const MainlineMyPlansPage = ({
  plans: allPlans,
  view,
}: MainlineMyPlansPageProps) => {
  const { active: plans, archived } = splitMyPlans(allPlans);
  const [isNewPlanOpen, setIsNewPlanOpen] = useState(false);

  if (view === "archived") {
    return <ArchivedPlansView plans={archived} />;
  }

  const gameCount = new Set(plans.map((plan) => plan.versionGroupSlug)).size;
  /* New Plan asks for the game first; on a phone the head's sits on the red bar. */
  const newPlan = () => (
    <Button type="button" onClick={() => setIsNewPlanOpen(true)}>
      <AppIcon icon={appIcons.actions.create} inline="start" />
      New Plan
    </Button>
  );

  const head = (
    <div className="flex flex-col gap-1">
      <PhoneBarTools>
        <PhoneBarLink
          href={appRoutes.mainlineSimulator}
          label="Simulator"
          icon={appIcons.product.battle}
        />
        <PhoneBarButton
          label="New Plan"
          icon={appIcons.actions.create}
          onClick={() => setIsNewPlanOpen(true)}
        />
      </PhoneBarTools>
      <PageHeader
        title="Planner"
        quietOnPhones
        description={
          plans.length
            ? `${formatPlanCount(plans.length)} across ${gameCount} ${gameCount === 1 ? "game" : "games"}`
            : "None yet"
        }
        action={
          <div className="flex flex-wrap gap-2 max-md:hidden">
            <ButtonLink href={appRoutes.mainlineSimulator} variant="secondary">
              <AppIcon icon={appIcons.product.battle} inline="start" />
              Simulator
            </ButtonLink>
            {plans.length ? newPlan() : null}
          </div>
        }
      />
    </div>
  );

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      {plans.length ? (
        <MyPlansBrowser head={head} plans={plans} />
      ) : (
        <>
          <PageBand>{head}</PageBand>
          <EmptyState
            headingLevel="h2"
            art={emptyArt}
            title="No Plans yet"
            description="Plan a team for any game, then follow it from a Play to see how close you are."
            action={newPlan()}
          />
        </>
      )}

      {archived.length ? (
        <ButtonLink
          href={appRoutes.mainlinePlansArchived}
          className="self-start"
          variant="quiet"
        >
          <AppIcon icon={appIcons.product.archived} inline="start" />
          Archived{" "}
          <span className="text-ink-3 tabular-nums">{archived.length}</span>
        </ButtonLink>
      ) : null}
      <NewPlanDialog open={isNewPlanOpen} onOpenChange={setIsNewPlanOpen} />
    </div>
  );
};
