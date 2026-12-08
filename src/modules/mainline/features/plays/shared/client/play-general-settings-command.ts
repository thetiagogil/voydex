import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

import {
  parsePlayGeneralSettings,
  type PlayGeneralSettingsInput,
  type PlayHeaderChange,
} from "@/modules/mainline/features/plays/shared/utils/play-general-settings";

/*
 * General: name, trainer, start day, playtime and status. One database call
 * saves them and, when the status actually changes, adds its moment to
 * History (titled with the new status) in the same transaction.
 */
export const updatePlayGeneralSettings = async (
  supabase: ServerSupabaseClient,
  { input, play }: { input: PlayGeneralSettingsInput; play: { id: string } },
) => {
  const statusesResult = await supabase
    .schema("gameplay")
    .from("mainline_play_statuses")
    .select("id");

  if (statusesResult.error) {
    throw new Error("Unable to read the Play statuses.");
  }

  const settings = parsePlayGeneralSettings(
    input,
    (statusesResult.data ?? []).map((status) => status.id),
  );
  const saveResult = await supabase
    .schema("gameplay")
    .rpc("update_mainline_play_general_settings", {
      p_name: settings.name,
      p_play_id: play.id,
      p_playtime_minutes: settings.playtime_minutes ?? undefined,
      p_started_on: settings.started_on ?? undefined,
      p_status_id: settings.status_id,
      p_trainer_name: settings.trainer_name ?? undefined,
    });

  if (saveResult.error) {
    throw new Error(
      saveResult.error.message.includes("completed_not_before_started")
        ? "The start day can't be after the day the Play was completed."
        : "Unable to save these settings.",
    );
  }
};

/*
 * The Play head's status, trainer or playtime on its own. It takes the
 * Play's other General values as they are and saves through the same call as
 * the settings page, so a status change still joins History. The Play is
 * read just before the save; a Settings save from another tab in that
 * instant is the one race we accept, as you are the only writer.
 */
export const updatePlayHeaderField = async (
  supabase: ServerSupabaseClient,
  { change, play }: { change: PlayHeaderChange; play: { id: string } },
) => {
  const playResult = await supabase
    .schema("gameplay")
    .from("mainline_plays")
    .select("name, trainer_name, started_on, playtime_minutes, status_id")
    .eq("id", play.id)
    .single();

  if (playResult.error) {
    throw new Error("Unable to read this Play.");
  }

  const current = playResult.data;
  const input: PlayGeneralSettingsInput = {
    name: current.name,
    playtimeHours:
      current.playtime_minutes === null
        ? ""
        : String(Math.floor(current.playtime_minutes / 60)),
    playtimeMinutes:
      current.playtime_minutes === null
        ? ""
        : String(current.playtime_minutes % 60),
    startedOn: current.started_on ?? "",
    statusId: current.status_id,
    trainerName: current.trainer_name ?? "",
  };

  if (change.field === "name") {
    input.name = change.name;
  } else if (change.field === "status") {
    input.statusId = change.statusId;
  } else if (change.field === "trainer") {
    input.trainerName = change.trainerName;
  } else {
    input.playtimeHours = change.hours;
    input.playtimeMinutes = change.minutes;
  }

  await updatePlayGeneralSettings(supabase, { input, play });
};
