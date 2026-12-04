// The person's range of a stage: the lowest and the highest model the stage
// may take, in the order the four choices stand from the least capable up,
// either end unset to leave that side open. The Settings dialog and the
// daemon both read these rules, so both refuse a range in the same words, and
// the order of precedence brings a model outside a range to its nearest end
// (daemon/stage-models.ts#modelFor, docs/iadd.md, A workflow as data).
import { MODEL_CHOICES, MODEL_WORDS, type ModelChoice, STAGE_WORDS, type StageName, isModelChoice } from "./stage-models";

/** The four choices from the least capable up, the order a range's ends are read in. */
export const MODEL_ORDER: readonly ModelChoice[] = ["haiku", "sonnet", "opus", "fable"];

/** A stage's range: its lowest and its highest model, each null where that side is open. A range with neither end is no range. */
export interface StageRange {
  lowest: ModelChoice | null;
  highest: ModelChoice | null;
}

/** A choice's place in `MODEL_ORDER`, from 0 for the least capable. */
const rankOf = (model: ModelChoice): number => MODEL_ORDER.indexOf(model);

/**
 * A range read from a file or from another process: an object whose
 * `lowest` and `highest` are each a choice or absent. It is null, no range,
 * where the value holds no object, where an end it holds is no choice, where
 * it holds neither end, and where its lowest stands above its highest.
 */
export function rangeOf(value: unknown): StageRange | null {
  if (typeof value !== "object" || value === null) return null;
  const { lowest, highest } = value as Record<string, unknown>;
  if ((lowest !== undefined && !isModelChoice(lowest)) || (highest !== undefined && !isModelChoice(highest))) return null;
  const range: StageRange = { lowest: lowest ?? null, highest: highest ?? null };
  if (range.lowest === null && range.highest === null) return null;
  return range.lowest !== null && range.highest !== null && rankOf(range.lowest) > rankOf(range.highest) ? null : range;
}

/**
 * The end of `range` a stage's `model` is brought to, or null where it stands
 * inside or there is no range. A model below the lowest goes to the lowest
 * and one above the highest to the highest. A model with no place in the
 * order, a full model's name or null for the CLI's own default, goes to the
 * highest, and where the highest is open, to the lowest: the person stated a
 * floor alone, and no stage they never pointed at Fable runs on it.
 */
export function nearestEnd(model: string | null, range: StageRange | null): ModelChoice | null {
  if (range === null || (range.lowest === null && range.highest === null)) return null;
  if (!isModelChoice(model)) return range.highest ?? range.lowest;
  if (range.lowest !== null && rankOf(model) < rankOf(range.lowest)) return range.lowest;
  return range.highest !== null && rankOf(model) > rankOf(range.highest) ? range.highest : null;
}

/** The models a range holds, in `MODEL_ORDER`: each from its lowest, or from Haiku where that side is open, up to its highest, or to Fable. */
export function modelsIn(range: StageRange): ModelChoice[] {
  const from = range.lowest === null ? 0 : rankOf(range.lowest);
  const to = range.highest === null ? MODEL_ORDER.length - 1 : rankOf(range.highest);
  return MODEL_ORDER.slice(from, to + 1);
}

/** A range as a sentence names it: "Sonnet to Opus", "Sonnet alone" where both ends are one model, "Sonnet and above", "Opus and below", or "any model" where neither end is set. */
export function rangeWords(range: StageRange): string {
  if (range.lowest !== null && range.highest !== null) return range.lowest === range.highest ? `${MODEL_WORDS[range.lowest]} alone` : `${MODEL_WORDS[range.lowest]} to ${MODEL_WORDS[range.highest]}`;
  if (range.lowest !== null) return `${MODEL_WORDS[range.lowest]} and above`;
  return range.highest === null ? "any model" : `${MODEL_WORDS[range.highest]} and below`;
}

/**
 * The refusal of a stage's range that cannot hold, in the words the Settings
 * dialog and the daemon both say, or null where it holds: a lowest above the
 * highest, or a range that leaves `model`, the model the stage runs on with
 * no work item's choice, outside it. That model is the person's default, or
 * the workflow's where the person set none, and one with no place in the
 * order stands outside every range. A range with neither end holds whatever
 * the model.
 */
export function rangeRefusal(stage: StageName, model: string | null, range: StageRange): string | null {
  const name = `"${STAGE_WORDS[stage]}"`;
  if (range.lowest !== null && range.highest !== null && rankOf(range.lowest) > rankOf(range.highest)) return `The lowest model of ${name}, ${MODEL_WORDS[range.lowest]}, stands above its highest, ${MODEL_WORDS[range.highest]}.`;
  if (nearestEnd(model, range) === null) return null;
  const runs = isModelChoice(model) ? MODEL_WORDS[model] : (model ?? "Claude Code's default");
  return `${name} runs on ${runs}, outside its range, ${rangeWords(range)}: choose its model inside the range, or widen the range.`;
}

/** The value of a range menu's option that leaves that side open. */
export const OPEN_END = "";

/** The options of the Settings dialog's menus of a range's lowest and highest: "No limit", which leaves that side open, then the four choices as the default's menu offers them. */
export const RANGE_OPTIONS: readonly { value: string; label: string }[] = [{ value: OPEN_END, label: "No limit" }, ...MODEL_CHOICES.map((choice) => ({ value: choice, label: MODEL_WORDS[choice] }))];

/** What a range menu's value asks for: null for "No limit", and any other value as it stands, a choice, which the daemon refuses where it is none. */
export function endOf(value: string): ModelChoice | null {
  return value === OPEN_END ? null : (value as ModelChoice);
}
