/*
 * Story's battles for the Team Planner, another Mainline feature that can't
 * import the Play Hub: a game's battles read without a Play, how a team
 * fares in them, and the rows and report Story itself shows.
 */
export { readGameStoryBattles } from "@/modules/mainline/features/plays/hub/views/progress/progress-story/client/game-story-battles-reader";
export type {
  GameStoryBattles,
  GameStoryStep,
  GameStoryUnlock,
} from "@/modules/mainline/features/plays/hub/views/progress/progress-story/client/game-story-battles-reader";
export {
  resolveLatestAttributesByForm,
  resolveLatestAttributesByMove,
} from "@/modules/mainline/features/plays/hub/data/team-member-mappers";
export { buildPlanStoryMatchups } from "@/modules/mainline/features/plays/hub/views/progress/progress-story/data/story-matchups-model";
export type {
  StoryMatchupBattle,
  StoryTeamBattle,
} from "@/modules/mainline/features/plays/hub/views/progress/progress-story/data/story-matchups-model";
export type {
  MatchupState,
  StoryMemberReading,
} from "@/modules/mainline/features/plays/hub/views/progress/progress-story/data/story-battle-reading";
export { StoryBattleReport } from "@/modules/mainline/features/plays/hub/views/progress/progress-story/sections/battles/story-battle-report";
export {
  matchupStates,
  MatchupStateLabel,
} from "@/modules/mainline/features/plays/hub/views/progress/progress-story/sections/battles/story-matchup-state";
export {
  getStoryBattleRowId,
  StoryBattleList,
} from "@/modules/mainline/features/plays/hub/views/progress/progress-story/sections/detail/story-milestone-battles";
