// What the "New work item" form's "Open" stands on at a pick of one issue,
// given the choice a person asked the app to remember: the question where
// none is remembered, the remembered option where one is, and the words and
// the box each of them brings. Like every module of this folder, it draws
// nothing, and the choice itself is kept by the main process
// (src/main/create-choice.ts).
import type { PaneKind, PaneKindInfo } from "../../shared/protocol-sessions";
import { HAND_OVER_OPTION } from "./form";

/** What a remembered choice reads as for the hand-over, in `create-choice.json`'s `create`; a kind of pane is there by the name the daemon sends. */
export const HAND_OVER_CHOICE = "hand-over";

/** The first option of "Open" where the form asks what Create does: its value, which names no kind of pane, its words, and the sentence under the field while it is chosen. */
export const ASK_OPTION = { value: "ask", label: "Choose what Create does", hint: "Choose whether Owlery builds the issue while you are away, or a pane opens for you to work on it." } as const;
/** The words of the box under "Open" while the form asks. */
export const REMEMBER_BOX = "Remember my choice, and don't ask again";
/** The sentence under "Open" while it stands on the remembered choice. */
export const REMEMBERED_SAYS = "Your remembered choice. Settings changes it.";
/** What the form says where Create is pressed while "Open" still stands on the question. */
export const ASK_REFUSAL = 'Choose in "Open" what Create does.';
/** What the window's status line says where the app could not keep the choice the box asked it to keep. */
export const KEEP_FAILED = "Owlery could not keep your choice, so the form asks again at the next pick.";

/**
 * What "Open" is doing: `asks`, standing on the question or on the option
 * chosen after it, with the box under it; `remembered`, standing on the
 * remembered option with its sentence; or `free`, as the form always was,
 * which is where it stands for no issue or for two or more, with "Register the
 * repository only" taken, under the direct route, after a change of route
 * that left the hand-over unoffered, and after a choice made while it showed
 * the remembered one.
 */
export type OpenMode = "asks" | "remembered" | "free";

/** The value of the option of "Open" that `remembered`, what `create-choice.json` holds, names among the kinds of pane the daemon offers and the hand-over, or null where it names none: no choice, a kind of pane the daemon does not offer, or anything else. */
export function rememberedOption(remembered: string | null, kinds: readonly PaneKindInfo[]): string | null {
  if (remembered === HAND_OVER_CHOICE) return HAND_OVER_OPTION.value;
  return remembered !== null && kinds.some((offered) => offered.kind === remembered) ? remembered : null;
}

/** What a value of "Open" is as a choice to remember: `HAND_OVER_CHOICE` for the hand-over's, otherwise the kind of pane; null for the question, which is no choice. */
export function choiceOf(value: string): string | null {
  if (value === HAND_OVER_OPTION.value) return HAND_OVER_CHOICE;
  return value === ASK_OPTION.value ? null : (value as PaneKind);
}

/**
 * What "Open" stands on at a change of the pick that leaves one issue
 * picked, where it `offers` the hand-over: the remembered option, with its
 * sentence, or the question. Where it offers none, `free` and no value:
 * "Open" keeps what it held.
 */
export function openAt(offers: boolean, remembered: string | null, kinds: readonly PaneKindInfo[]): { mode: OpenMode; value: string | null } {
  if (!offers) return { mode: "free", value: null };
  const option = rememberedOption(remembered, kinds);
  return option === null ? { mode: "asks", value: ASK_OPTION.value } : { mode: "remembered", value: option };
}

/** What `mode` becomes once "Open" is drawn on `value`, offering the hand-over or not: the question ends where the form no longer offers the hand-over, and the remembered sentence goes where "Open" stands on another option than the remembered one, which then holds for this creation alone. */
export function openStays(mode: OpenMode, offers: boolean, value: string, remembered: string | null, kinds: readonly PaneKindInfo[]): OpenMode {
  if (!offers) return "free";
  return mode === "remembered" && value !== rememberedOption(remembered, kinds) ? "free" : mode;
}

/** The words and the box under "Open" for `mode` and the `value` it holds, and whether the hand-over's sentence stands where `handsOver`: the sentence of the question while it is chosen, otherwise the hand-over's where it is chosen; the remembered sentence in the mode that has it; and the box while the form asks. */
export function openWords(mode: OpenMode, value: string, handsOver: boolean): { hint: string; remembered: string; box: boolean } {
  const hint = value === ASK_OPTION.value ? ASK_OPTION.hint : handsOver ? HAND_OVER_OPTION.hint : "";
  return { hint, remembered: mode === "remembered" ? REMEMBERED_SAYS : "", box: mode === "asks" };
}

/** What a Create does with the box: the choice to keep, the value of "Open" being `value`, where the form asks and the box is `checked` and "Open" no more stands on the question; null for nothing to keep. */
export function toKeep(mode: OpenMode, value: string, checked: boolean): string | null {
  return mode === "asks" && checked ? choiceOf(value) : null;
}

/** Whether Create is refused for "Open" still standing on the question while the form `mode` asks. */
export function refusedForQuestion(mode: OpenMode, value: string): boolean {
  return mode === "asks" && value === ASK_OPTION.value;
}

/** The label of the Settings dialog's field that holds the remembered choice, and the sentence under it. */
export const SETTINGS_LABEL = "Open, with one issue picked";
export const SETTINGS_SAYS = 'What Create does in the "New work item" form with one issue picked. "Ask each time" forgets a remembered choice.';
/** What the Settings dialog's refusal line says where the app could not keep the field's choice. */
export const SETTINGS_KEEP_FAILED = 'Owlery could not keep the choice of "Open, with one issue picked".';

/** The menu of the Settings dialog's field: "Ask each time" first, whose value is the question's, then the kinds of pane the daemon offers by their labels, then the hand-over. */
export function settingsOptions(kinds: readonly PaneKindInfo[]): { value: string; label: string }[] {
  return [{ value: ASK_OPTION.value, label: "Ask each time" }, ...kinds.map(({ kind, label }) => ({ value: kind, label })), { value: HAND_OVER_OPTION.value, label: HAND_OVER_OPTION.label }];
}

/** What the field stands on: the remembered choice's option, or "Ask each time" where none is remembered or the remembered one is no option of the menu. */
export function settingsValue(remembered: string | null, kinds: readonly PaneKindInfo[]): string {
  return rememberedOption(remembered, kinds) ?? ASK_OPTION.value;
}

/** What a Save keeps of the field standing on `value`: undefined where the person did not `changed` it, so a remembered choice the menu cannot show stays; otherwise the choice to keep, null forgetting it. */
export function settingsChoice(changed: boolean, value: string): string | null | undefined {
  return changed ? choiceOf(value) : undefined;
}
