import type { PlayTracking } from "@/config/play-tracking";
import type {
  MainlinePlayTeamMember,
  MainlinePlayTeamMemberRow,
  MainlinePlayTeamMove,
  MainlinePlaySummary,
  MainlinePlayTimelineEvent,
} from "@/modules/mainline/features/plays/shared/types";
import type {
  AbilityAttribute,
  Game,
  MoveAttribute,
  Nature,
  PokemonAttributes,
  PokemonEvolutionEdge,
  Region,
  Type,
  VersionGroup,
} from "@/modules/reference/types";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import type { MemberBattle } from "@/modules/reference/features/pokemon/data/battle-mechanics";
import type { BadgeCase } from "@/modules/mainline/features/plays/hub/views/overview/data/badge-case-mapper";
import type { StoryMilestone } from "@/modules/mainline/features/plays/hub/views/progress/progress-story/types";
import type { OverviewMilestone } from "@/modules/mainline/features/plays/hub/views/overview/data/overview-milestones-mapper";
import type { OverviewCatch } from "@/modules/mainline/features/plays/hub/views/overview/data/latest-catches-mapper";
import type { OverviewPartnerChoice } from "@/modules/mainline/features/plays/hub/views/overview/data/partner-choice-mapper";
import type { OverviewStartStep } from "@/modules/mainline/features/plays/hub/views/overview/data/start-here";
import type {
  ChapterProgress,
  JourneyPosition,
} from "@/modules/mainline/features/plays/shared/data/play-milestones";
import type { PlayMomentContextEntries } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import type {
  RuleBreaks,
  RuleCheckContext,
} from "@/modules/mainline/features/plays/shared/data/rule-checks";
import type { PlaySettingsStatus } from "@/modules/mainline/features/plays/hub/views/settings/types";
import type { ViewRow } from "@/shared/types/database-helpers";

export type MainlinePlayMilestone = ViewRow<"mainline_play_milestone_detail">;
export type MainlinePlayMilestoneCategorySummary =
  ViewRow<"mainline_play_milestone_category_summary">;
export type MainlinePlayOverview = ViewRow<"mainline_play_overview">;
export type MainlinePlayTeamPlanRow = ViewRow<"mainline_play_team_plan_detail">;

export type MainlinePlayTeamPreviewRow = Pick<
  MainlinePlayTeamMemberRow,
  | "form_id"
  | "form_name"
  | "is_default_form"
  | "is_shiny"
  | "level"
  | "nickname"
  | "play_pokemon_id"
  | "roster_state_slug"
  | "slot"
  | "species_name"
  | "species_slug"
  | "form_slug"
>;

export type MainlinePlayTeamPreviewAttribute = Pick<
  PokemonAttributes,
  "form_id" | "generation_start_id" | "primary_type_id" | "secondary_type_id"
>;

export type MainlinePlayTeamPreviewType = Pick<Type, "id" | "name" | "slug">;

export type MainlinePlayTeamPreviewMember = MainlinePlayTeamPreviewRow & {
  primaryType: MainlinePlayTeamPreviewType | null;
  secondaryType: MainlinePlayTeamPreviewType | null;
};

export type MainlinePlayTeamPreviewRows = {
  attributes: MainlinePlayTeamPreviewAttribute[];
  members: MainlinePlayTeamPreviewRow[];
  types: MainlinePlayTeamPreviewType[];
};

export type MainlinePlayGameContextRows = {
  game: Game | null;
  region: Region | null;
};

/* A rule this Play keeps, labelled with its options ("Monotype: Water"). */
export type MainlinePlayRule = {
  description: string | null;
  id: string;
  label: string;
};

export type MainlinePlayTeamRows = {
  abilityAttributes: AbilityAttribute[];
  /* What each recorded held item does, by its id. */
  heldItemEffects?: Record<number, string>;
  /* Each recorded held item's and Poké Ball's slug, for its sprite. */
  itemSlugs?: Record<number, string>;
  attributes: PokemonAttributes[];
  evolutionEdges?: PokemonEvolutionEdge[];
  members: MainlinePlayTeamMemberRow[];
  moveAttributes: MoveAttribute[];
  natures: Nature[];
  types: Type[];
  validBallItemIds: number[];
  versionGroupId: number | null;
  versionGroups: VersionGroup[];
};

export type MainlinePlayTeamPlanRows = {
  attributes: PokemonAttributes[];
  rows: MainlinePlayTeamPlanRow[];
  types: Type[];
};

export type MainlinePlayTeamPlanRelation =
  | "exact"
  | "alternate-form"
  | "earlier-evolution"
  | "later-evolution"
  | "branched-evolution";

export type MainlinePlayTeamPlanStatus =
  | "exact-match"
  | "build-differs"
  | MainlinePlayTeamPlanRelation
  | "retired"
  | "replaced"
  | "not-found";

export type MainlinePlayTeamPlanCriterion = {
  actual: string | null;
  matches: boolean | null;
  planned: string | null;
};

export type MainlinePlayTeamPlanMoveTarget = {
  id: number;
  name: string;
  slot: number;
};

export type MainlinePlayTeamPlanMoveComparison = {
  actual: MainlinePlayTeamMove | null;
  matches: boolean | null;
  planned: MainlinePlayTeamPlanMoveTarget | null;
};

/* A form on a target's road, with what it takes to draw it. */
export type TeamPlanGuideForm = {
  id: number;
  name: string;
  slug: string;
  typeSlugs: readonly string[];
};

/* One place this Play's game has a form, in the order its ways sort. */
export type TeamPlanCatchSpot = {
  formId: number;
  levelMin: number | null;
  place: string;
  waySortOrder: number;
};

/* How to reach a target: where to catch it, then what to evolve it into. */
export type TeamPlanGuide = {
  /* Where this game has the target or a stage before it, nearest first. */
  catchSpots: { form: TeamPlanGuideForm; spots: TeamPlanCatchSpot[] }[];
  /* Each evolution still to go, with its condition ("Level 36"). */
  evolve: { condition: string | null; form: TeamPlanGuideForm }[];
  /* Whether this game's places were read: none found then means none listed. */
  placesKnown: boolean;
};

export type MainlinePlayTeamPlanMemberComparison = {
  build: {
    ability: MainlinePlayTeamPlanCriterion;
    gender: MainlinePlayTeamPlanCriterion;
    heldItem: MainlinePlayTeamPlanCriterion;
    nature: MainlinePlayTeamPlanCriterion;
  };
  /* How to reach it from where this Play stands; empty when there is no road. */
  guide: TeamPlanGuide;
  memberNotes: string | null;
  moves: MainlinePlayTeamPlanMoveComparison[];
  planMemberId: string;
  plannedFormId: number;
  plannedFormName: string;
  plannedFormSlug: string;
  plannedName: string;
  plannedPrimaryType: Type | null;
  plannedSecondaryType: Type | null;
  plannedSpeciesId: number;
  playMember: MainlinePlayTeamMember | null;
  relation: MainlinePlayTeamPlanRelation | null;
  slot: number;
  status: MainlinePlayTeamPlanStatus;
};

export type MainlinePlayTeamPlanSummary = {
  comparisons: MainlinePlayTeamPlanMemberComparison[];
  doneCount: number;
  mechanics: GameMechanicsProfile;
  notes: string | null;
  offPlanCount: number;
  onItsWayCount: number;
  /* Recorded in the Play, but not matched to any of the Plan's targets. */
  offPlanMembers: MainlinePlayTeamMember[];
  planId: string;
  /*
   * Planned forms another game of the version group has to itself, by form
   * id, with that game's name: a Plan is for either game, and this Play
   * can't catch them in its own.
   */
  otherVersionExclusives: Record<number, string>;
  planName: string;
  statusName: string;
  targetCount: number;
};

/* What the Play head's tap-to-edit dialogs offer: every status and quick-pick trainer names. */
export type PlayHeaderEditing = {
  statuses: PlaySettingsStatus[];
  trainerNames: string[];
};

export type MainlinePlayShellData = {
  /* The game has collectibles; whether this Play tracks them is `tracking`. */
  collectiblesAvailable: boolean;
  coverImageUrl: string | null;
  game: Game | null;
  play: MainlinePlaySummary;
  region: Region | null;
  /* The rules the team breaks now, for the head's chip and its sheet. */
  ruleBreaks: RuleBreaks;
  /* What Play details' tip beside a rule says (Level caps' cap), by rule id. */
  ruleNotes: Record<string, string>;
  rules: MainlinePlayRule[];
  /* The Play's tags by name, shown in Play details. */
  tags: string[];
  /* What this Play tracks: an area it doesn't track is hidden from its tabs. */
  tracking: PlayTracking;
};

export type MainlinePlayOverviewData = {
  badgeCase: BadgeCase | null;
  /*
   * How many Pokédexes the Pokédex card's count covers (a game's own and
   * its expansions'), so the card names its scope when that is over one.
   */
  countedPokedexCount: number;
  /* The newest catches, each species once, for Overview's Pokédex card. */
  latestCatches: OverviewCatch[];
  nextMilestone: OverviewMilestone | null;
  /*
   * The next milestone as Story's record form needs it, read only when it
   * is a choice (Choose Starter), so Overview records it in place.
   */
  nextDecisionMilestone: StoryMilestone | null;
  /* The next objective's chapter and how far through it, as Story heads it. */
  nextMilestoneChapter: ChapterProgress | null;
  /* Its place in its journey, for the toast's count once recorded. */
  nextMilestonePosition: JourneyPosition | null;
  overview: MainlinePlayOverview | null;
  /*
   * The partner still to choose, while that is the next objective: its card
   * offers the options to tap. Null once recorded, and in a game that hands
   * you your partner.
   */
  partnerChoice: OverviewPartnerChoice | null;
  play: MainlinePlaySummary;
  /* What "Start here" still offers a Play that is getting going. */
  startSteps: OverviewStartStep[];
  teamPreview: MainlinePlayTeamPreviewMember[];
  /* Milestones that are trophies, gold in Latest moments as in History. */
  trophyMilestoneIds: number[];
  timelinePreview: MainlinePlayTimelineEvent[];
};

export type MainlinePlayTeamRosterData = {
  /* Each member's battle forms and Z-Moves, by Play Pokémon id. */
  battles: Record<string, MemberBattle>;
  mechanics: GameMechanicsProfile;
  /*
   * The latest moments of each Pokémon on the team or in reserve, and of the
   * one a link opened on, by Play Pokémon id. A member without an entry (any
   * other past member, or all of them when the read failed) shows none.
   */
  moments: {
    byPokemonId: Record<string, MainlinePlayTimelineEvent[]>;
    context: PlayMomentContextEntries;
  };
  play: MainlinePlaySummary;
  roster: MainlinePlayTeamMember[];
  /* What the Play's rules check, for the team's note and Add Pokémon. */
  ruleChecks: RuleCheckContext;
};

/*
 * What Add Pokémon needs of a Play beyond the choices it loads itself: the
 * game's mechanics, how full the team and reserve are, and the rules to warn
 * about. Read on demand for a Play the page isn't showing (the Codex's "Add to
 * a Play").
 */
export type MainlinePlayAddPokemonData = {
  mechanics: GameMechanicsProfile;
  reserveCount: number;
  ruleChecks: RuleCheckContext;
  teamCount: number;
};

/* One of your Plans this Play could follow: same version group, either game. */
export type MainlinePlayFollowablePlan = {
  memberCount: number;
  name: string;
  planId: string;
  updatedAt: string | null;
};

export type MainlinePlayTeamPlanData = {
  /* Your other Plans for this game, for "Follow a different Plan". */
  followablePlans: MainlinePlayFollowablePlan[];
  /* The Play's version, which a new Plan from here is for. */
  gameSlug: string | null;
  teamPlan: MainlinePlayTeamPlanSummary | null;
  versionGroupSlug: string | null;
};

export type MainlinePlayHistoryData = {
  /* Badge and form types for the moments' medallions. */
  context: PlayMomentContextEntries;
  events: MainlinePlayTimelineEvent[];
  play: MainlinePlaySummary;
};
