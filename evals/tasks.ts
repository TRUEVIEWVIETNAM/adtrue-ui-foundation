import drupal7List from "./drupal7-list/task";
import drupal7Migrate from "./drupal7-migrate/task";
import goSettings from "./go-settings/task";
import nextPlaylistForm from "./next-playlist-form/task";
import type { EvalTask } from "./lib/types";

/** Every eval task, by id. */
export const tasks: Record<string, EvalTask> = { [drupal7Migrate.id]: drupal7Migrate, [drupal7List.id]: drupal7List, [nextPlaylistForm.id]: nextPlaylistForm, [goSettings.id]: goSettings };
