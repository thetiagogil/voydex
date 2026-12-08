import { Fragment } from "react";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import type {
  TeamAnalysisHealthLinePart,
  TeamAnalysisHealthMetric,
  TeamAnalysisHealthStatus,
  TeamAnalysisHealthTip,
  TeamAnalysisTipRow,
  TeamAnalysisVerdict,
} from "@/modules/mainline/features/plays/hub/views/team/team-analysis/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { PokemonAvatar } from "@/modules/reference/features/pokemon/components/pokemon-avatar";
import {
  PokemonTypeBadge,
  PokemonTypeMark,
} from "@/modules/reference/features/pokemon/components/pokemon-type-icon";
import { isPokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { ExplanatoryTip } from "@/shared/components/explanatory-tip";
import { GradeScale, type GradeTone } from "@/shared/components/grade-scale";
import { Card } from "@/shared/components/ui/card";
import { cn } from "@/shared/utils/cn";

import { TypeName } from "@/modules/mainline/shared/components/type-name";
import { teamAnalysisHealthStatusLabels } from "../../data/team-analysis-health";
import { getTeamHealthTipParts } from "../../data/team-health-tip-parts";
import {
  TipBody,
  TipCard,
  TipChip,
  TipHead,
  TipMarks,
  TipNote,
  TipRating,
  TipRow,
  TipRows,
  TipTitle,
  type TipTone,
} from "@/shared/components/tip-parts";

/* A verdict's word, in its own ink. */
const statusWordClassNames: Record<TeamAnalysisHealthStatus, string> = {
  "limited-data": "text-ink-2",
  moderate: "text-warn-ink",
  strong: "text-ok-deep",
  weak: "text-danger",
};

/* The three grades a card can get, weakest first, as its scale draws them. */
const grades: { label: string; tone: GradeTone }[] = (
  [
    ["weak", "danger"],
    ["moderate", "warn"],
    ["strong", "ok"],
  ] as const
).map(([status, tone]) => ({
  label: teamAnalysisHealthStatusLabels[status],
  tone,
}));

const statusTipTones: Record<TeamAnalysisHealthStatus, TipTone | undefined> = {
  "limited-data": undefined,
  moderate: "warn",
  strong: "ok",
  weak: "danger",
};

/* A tip row's picture and name: a Pokémon of yours, a type, or plain words. */
const TeamHealthTipRow = ({
  members,
  row,
}: {
  members: MainlinePlayTeamMember[];
  row: TeamAnalysisTipRow;
}) => {
  const { subject } = row;

  if ("pokemon" in subject) {
    const member = members.find(
      (candidate) => getPlayTeamMemberName(candidate) === subject.pokemon,
    );

    return (
      <TipRow
        chip={row.chip}
        detail={row.detail}
        leading={
          <PokemonAvatar
            decorative
            name={subject.pokemon}
            className="size-8 shrink-0"
            imageUrl={member ? getPlayTeamMemberImageUrl(member) : null}
            typeSlugs={[member?.primaryType?.slug, member?.secondaryType?.slug]}
          />
        }
        name={subject.pokemon}
        tone={row.tone}
      />
    );
  }

  if ("type" in subject) {
    return (
      <TipRow
        chip={row.chip}
        detail={row.detail}
        leading={
          isPokemonTypeSlug(subject.type.slug) ? (
            <PokemonTypeMark
              type={subject.type.slug}
              className="size-7 shrink-0"
              iconClassName="size-4"
            />
          ) : undefined
        }
        name={subject.type.name}
        tone={row.tone}
      />
    );
  }

  return (
    <TipRow
      chip={row.chip}
      detail={row.detail}
      name={subject.text}
      tone={row.tone}
    />
  );
};

/*
 * The verdict on the frame, what was found in your team inside, then how
 * the card is rated.
 */
const TeamHealthTip = ({
  members,
  status,
  statusLabel,
  tip,
  title,
}: {
  members: MainlinePlayTeamMember[];
  status: TeamAnalysisHealthStatus;
  statusLabel: string;
  tip: TeamAnalysisHealthTip;
  title: string;
}) => {
  const parts = getTeamHealthTipParts(tip.rows);
  const hasRating = Boolean(tip.rule || tip.scale.length);

  return (
    <TipCard tone={statusTipTones[status]} width="lg">
      <TipHead
        name={title}
        sub={tip.summary}
        trailing={
          <TipChip tone={statusTipTones[status]}>{statusLabel}</TipChip>
        }
      />
      {parts.length || hasRating ? (
        <TipBody>
          {parts.map((part, index) =>
            part.kind === "note" ? (
              <TipNote key={index}>{part.text}</TipNote>
            ) : part.kind === "types" ? (
              <Fragment key={index}>
                <TipTitle>{part.title}</TipTitle>
                <TipMarks>
                  {part.types.map((type) =>
                    isPokemonTypeSlug(type.slug) ? (
                      <PokemonTypeBadge
                        key={type.id}
                        type={type.slug}
                        label={type.name}
                        size="sm"
                      />
                    ) : (
                      <TipChip key={type.id}>{type.name}</TipChip>
                    ),
                  )}
                  {part.more ? (
                    <TipChip>
                      +{part.more}
                      <span className="sr-only"> more</span>
                    </TipChip>
                  ) : null}
                </TipMarks>
              </Fragment>
            ) : (
              <Fragment key={index}>
                <TipTitle>In your team</TipTitle>
                <TipRows>
                  {part.rows.map((row, rowIndex) => (
                    <TeamHealthTipRow
                      key={rowIndex}
                      members={members}
                      row={row}
                    />
                  ))}
                </TipRows>
              </Fragment>
            ),
          )}
          {hasRating ? (
            <TipRating
              current={statusLabel}
              rule={tip.rule}
              scale={tip.scale}
            />
          ) : null}
        </TipBody>
      ) : null}
    </TipCard>
  );
};

/* A line of words with a type shown as its dot and name. */
const HealthLine = ({ parts }: { parts: TeamAnalysisHealthLinePart[] }) =>
  parts.map((part, index) => (
    <Fragment key={index}>
      {index > 0 ? " " : null}
      {"type" in part ? (
        <TypeName size="sm" type={part.type} className="align-[-1px]" />
      ) : (
        part.text
      )}
    </Fragment>
  ));

const TeamAnalysisHealthCard = ({
  className,
  members,
  metric,
}: {
  className?: string;
  members: MainlinePlayTeamMember[];
  metric: TeamAnalysisHealthMetric;
}) => {
  const statusLabel = teamAnalysisHealthStatusLabels[metric.status];

  return (
    /*
     * Its four lines sit on the grid's own rows (`subgrid`), so two cards
     * side by side keep their verdicts, scales and lines level even where
     * one title takes two lines. A phone has one card a row, in two lines:
     * the title and its verdict, then its line and the grade's steps.
     */
    <Card
      size="sm"
      className={cn(
        "row-span-4 grid grid-rows-subgrid gap-0 max-md:row-span-1 max-md:grid-cols-[minmax(0,1fr)_auto] max-md:grid-rows-none max-md:items-center max-md:gap-x-3 max-md:gap-y-1.5",
        className,
      )}
    >
      {/* The "i" stays on the title's first line where the title takes two. */}
      <div className="copy-strong flex items-start justify-between gap-1 leading-snug max-md:justify-start">
        <h3 className="copy-strong font-sans leading-snug tracking-normal">
          {metric.title}
        </h3>
        <span className="flex h-lh shrink-0 items-center">
          <ExplanatoryTip
            align="end"
            side="bottom"
            triggerLabel={`Why ${metric.title} reads ${statusLabel}`}
            content={
              <TeamHealthTip
                members={members}
                tip={metric.tip}
                status={metric.status}
                statusLabel={statusLabel}
                title={metric.title}
              />
            }
          />
        </span>
      </div>

      {/*
       * The verdict as a word, then where it stands on the three grades:
       * one step lit for Weak, two for Moderate, all three for Strong, in
       * the verdict's own colour. It shows the grade, not what the card
       * counts, so a Strong card is always complete. The count stays in
       * its line.
       */}
      <p
        className={cn(
          "font-display text-20 mt-3 leading-none font-semibold max-md:mt-0 max-md:text-right",
          statusWordClassNames[metric.status],
        )}
      >
        {statusLabel}
      </p>
      <GradeScale
        className="mt-2 max-md:col-start-2 max-md:row-start-2 max-md:mt-0 max-md:w-18"
        grades={grades}
        current={metric.status === "limited-data" ? null : statusLabel}
      />

      <p className="text-13 text-ink-2 mt-3 leading-normal font-medium max-md:col-start-1 max-md:row-start-2 max-md:mt-0">
        <HealthLine parts={metric.line} />
      </p>
    </Card>
  );
};

/*
 * How the team holds up: first one plain sentence and the one thing to do
 * first, then four cards, each a verdict as a word over the three grades'
 * steps lit up to it in its colour (`GradeScale`: one wine, two amber, three
 * green), backed by a line only this team could have; why it reads that way
 * is in the card's tooltip. A note under
 * them says when what the team leaves out makes it a rough read.
 */
export const TeamAnalysisHealthSection = ({
  members,
  metrics,
  roughNote,
  verdict,
}: {
  members: MainlinePlayTeamMember[];
  metrics: TeamAnalysisHealthMetric[];
  roughNote: string | null;
  verdict: TeamAnalysisVerdict | null;
}) => {
  return (
    <div className="grid gap-3">
      {verdict ? (
        <p className="text-ink-2 copy-body max-w-3xl">
          <b className="text-ink font-extrabold">{verdict.summary}</b>{" "}
          <HealthLine parts={verdict.next} />
        </p>
      ) : null}
      {/*
       * One a row on a phone, each two lines, so no title or line wraps and
       * all four show on the first screen. Two by two up to 1024px, then
       * four across. The cards' lines share the grid's rows, so the space
       * between the two rows of cards is the second row's own.
       */}
      <div className="grid gap-2 md:grid-cols-2 md:gap-x-4 md:gap-y-0 lg:grid-cols-4">
        {metrics.map((metric, index) => (
          <TeamAnalysisHealthCard
            key={metric.id}
            className={index < 2 ? undefined : "md:mt-4 lg:mt-0"}
            members={members}
            metric={metric}
          />
        ))}
      </div>
      {roughNote ? <p className="text-ink-2 copy-meta">{roughNote}</p> : null}
    </div>
  );
};
