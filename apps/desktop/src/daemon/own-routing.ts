// Whether a change of a work item's `routing.md` that no commit holds is
// Owlery's own, so a commit it makes for the person takes the file, or holds
// anything somebody else wrote there, so the file waits. Owlery writes the
// file for a renamed branch, for its judgment of the route, for a change of
// the route in the work item's view, and for the route and the models the
// person's answers in the batch chose. The text decides: the change is
// Owlery's where those writers give that very text, byte for byte, from the
// head's, with the values read back from the worktree's own text, and a text
// no writer gives again reads as another's.
//
// The values are held against what Owlery keeps, where it keeps them: a change
// in the view counts only while the store holds one (`StoredWorkItem.routeChange`,
// which stands until a commit holds the change), and a route or a model of the
// batch only as the record answers it. A judgment of the route counts only as
// the one Owlery holds that waits to be committed (`judgment-waits.ts`), so one
// a hand or a pane's session wrote reads as another's, whatever its bytes.
//
// The line the person's word on a wait adds (`daemon-wait-word.ts`) is none
// of these: that word is refused over a loose file and is committed at once,
// so no later commit finds its line loose but where the daemon ended between
// the two.
//
// `ownRouting`, `answersOf` and `answersMove` take texts and give values.
// `routingStands` reads the files and git, and writes no file.
import { join, relative } from "node:path";
import { type DestinationChoice, JUDGED_LABEL } from "../shared/protocol-route";
import { MODEL_CHOICES, MODEL_WORDS, type ModelChoice, type StageName } from "../shared/stage-models";
import { type BatchRoute, type ViewChoice, changedInView, rerouted, routeChoiceOf, viewWords } from "./chain/routing";
import { fileAt, fileReadAt } from "./commit-reads";
import { RECORD_FILE, ROUTING_FILE } from "./decision-record";
import { owedWords, readDecisionRecord } from "./decision-record-text";
import { textAsCommitted } from "./given-back";
import { repositoryFileText } from "./repository-file";
import { heldJudgment } from "./judgment-waits";
import { type JudgmentWaits, isHeldJudgment, judgmentOf, judgmentWritten } from "./route-left";
import { chosenModels, routeRows, withBranch, withModels } from "./routing-declaration";

/** What the person's answers of the batch set, each by its option's label: the route, or null for none, and the model of each stage. */
export interface SetAnswers {
  route: string | null;
  models: { stage: StageName; label: string }[];
}

/** What the answered questions of a record set, those of `ids` alone where ids are given, a later answer over an earlier one of the same stage. */
export function answersOf(record: string | null, ids?: readonly number[]): SetAnswers {
  const models = new Map<StageName, string>();
  let route: string | null = null;
  for (const { id, sets, state } of record === null ? [] : readDecisionRecord(record).questions) {
    if (sets === null || state.is !== "answered" || ids?.includes(id) === false) continue;
    if (sets === "route") route = state.answer;
    else models.set(sets.slice("model ".length) as StageName, state.answer);
  }
  return { route, models: [...models].map(([stage, label]) => ({ stage, label })) };
}

/** The model of each stage a routing's `Models` row names. It throws where the text declares no route and where the row does not read. */
function modelsIn(text: string): ReadonlyMap<StageName, ModelChoice> {
  const rows = routeRows(text);
  if (rows === null) throw new Error("the routing declares no route");
  return chosenModels(rows.models);
}

/**
 * Whether a commit of the answers without the worktree's `routing.md` would
 * leave the head at another route or another model than the worktree holds for
 * what they answer: the answer's route is none the head's rows hold, or a
 * stage they answer the model of has another model in one of the texts than
 * in the other. A text that does not read counts as another.
 */
export function answersMove(head: string, worktree: string, { route, models }: SetAnswers): boolean {
  try {
    const rows = routeRows(head);
    if (route !== null && (rows === null || JUDGED_LABEL[routeChoiceOf(rows).route] !== route)) return true;
    if (models.length === 0) return false;
    const [held, now] = [modelsIn(head), modelsIn(worktree)];
    return models.some(({ stage }) => held.get(stage) !== now.get(stage));
  } catch {
    return true;
  }
}

/** Every choice of a route and a destination the work item's view offers with records, by the words its line says it in. */
const VIEW_CHOICES: readonly [string, ViewChoice][] = (["whole", "left", "inspection", "review"] as const).flatMap((route) => (["stop", "pull-request", "merge"] as const satisfies readonly DestinationChoice[]).map((destination): [string, ViewChoice] => [viewWords({ route, destination }), { route, destination }]));

/** The line a change of the route adds to the file, in the view or in the batch. */
const CHANGED = /^Changed (\d{4}-\d{2}-\d{2}) by the person, in the (batch|work item's view): (.+)$/u;

/** One write of the file by Owlery, from its text before to its text after. It throws what the writer throws. */
type Write = (text: string) => string;

/** The writes the lines of the worktree's text tell of that the head's does not hold as often, in the file's order: each change of the route in the view, with the grounds its line gives, where `viewed` says that the store holds such a change, and the batch's route where the record answers it. A line that names neither is none of these, and the text it stands in is then no text they give. */
function routeWrites(head: string, worktree: string, answered: string | null, viewed: boolean): Write[] {
  const held = head.split(/\r?\n/u);
  return worktree.split(/\r?\n/u).flatMap((line): Write[] => {
    const [, day, where, said = ""] = CHANGED.exec(line) ?? [];
    if (day === undefined) return [];
    const at = held.indexOf(line);
    if (at >= 0) {
      held.splice(at, 1);
      return [];
    }
    if (where === "batch") {
      const route = (Object.keys(JUDGED_LABEL) as BatchRoute[]).find((each) => JUDGED_LABEL[each] === answered && said === `${JUDGED_LABEL[each]}.`);
      return route === undefined ? [] : [(text) => rerouted(text, route, day)];
    }
    if (!viewed) return [];
    const [words, choice] = VIEW_CHOICES.find(([each]) => said.startsWith(`${each}. Grounds: `)) ?? [];
    return words === undefined || choice === undefined ? [] : [(text) => changedInView(text, choice, said.slice(`${words}. Grounds: `.length), day)];
  });
}

/**
 * Whether the worktree's text of a routing is the head's with Owlery's own
 * writes alone (the module's comment): the branch's name first, then each
 * change of the route in the order of its lines, a judgment of the route after
 * them, and the models of the answered stages at any one place among them,
 * since a change of the route takes out models a judgment put in. `record` is
 * the work item's record of decisions in the worktree, which holds the answers
 * those writes come from, `committed` the head's, and `viewed` whether the
 * store holds a change of the route in the view that no commit holds. `waits`
 * is what Owlery holds of a judgment of the route that waits, or null for none.
 *
 * A stage's model is written as the worktree's text holds it: the answered one
 * named, or the stage left out, as Owlery leaves out a model the stage runs on
 * without a row. A stage left out whose answer a commit holds already, and
 * which the text before named on that very model, is somebody's change.
 */
export function ownRouting(head: string, worktree: string, record: string | null, committed: string | null, viewed: boolean, waits: JudgmentWaits | null): boolean {
  if (worktree === head) return true;
  const rows = routeRows(worktree);
  if (rows === null) return false;
  const { route, models } = answersOf(record);
  const owed = new Set(record === null || models.length === 0 ? [] : answersOf(record, owedWords(committed, record).answered).models.map(({ stage }) => stage));
  const chooses: Write = (text) => {
    const [choice, now] = [new Map(modelsIn(text)), modelsIn(worktree)];
    for (const { stage, label } of models) {
      const answer = MODEL_CHOICES.find((each) => MODEL_WORDS[each] === label);
      if (answer !== undefined && now.get(stage) === answer) choice.set(stage, answer);
      else if (!now.has(stage) && (owed.has(stage) || choice.get(stage) !== answer)) choice.delete(stage);
    }
    return withModels(text, choice);
  };
  const judgment = isHeldJudgment(waits, head, worktree) ? judgmentOf(rows) : null;
  const named = rows.models.reads ? [...rows.models.choice.keys()] : [];
  // An answer that left a judged stage out took its model from the row and not from the judgment's `applies:` lines, so the judgment is read with that stage named and without.
  const judges: Write[] = judgment === null ? [] : [named, [...named, ...models.map(({ stage }) => stage)]].map((stages) => (text) => judgmentWritten(text, worktree, judgment, rows.left?.judged?.day ?? "", new Set(stages)));
  const changes: Write[] = [(text) => withBranch(text, rows.branch), ...routeWrites(head, worktree, route, viewed)];
  const gives = (writes: readonly Write[]): boolean => {
    try {
      return writes.reduce((text, write) => write(text), head) === worktree;
    } catch {
      // What the writers refuse to write, Owlery did not leave.
      return false;
    }
  };
  return [changes, ...judges.map((judge) => [...changes, judge])].some((writes) => gives(writes) || (models.length > 0 && writes.some((_, at) => gives([...writes.slice(0, at + 1), chooses, ...writes.slice(at + 1)]))));
}

/** What a work item's `routing.md` holds beside the head's: `none` where the head or the worktree holds none, `same`, `own` where the change is Owlery's alone, and `other` where somebody else's stands in it or in the index; with both texts, the worktree's as the file holds it. */
export type RoutingStands = { is: "none" } | { is: "same" | "own" | "other"; head: string; text: string };

/**
 * What the `routing.md` of a work item's directory holds beside the head's
 * (`RoutingStands`). The worktree's text is read with the line ends git
 * commits it with. A change that stands in the index alone counts too, since
 * the commit of a write of Owlery's writes over it. It throws where git
 * cannot read the head, so a read that failed once takes no change along.
 * `viewed` is `ownRouting`'s.
 */
export async function routingStands(worktree: string, directory: string, viewed: boolean): Promise<RoutingStands> {
  const file = join(directory, ROUTING_FILE);
  const [path, recordPath] = [relative(worktree, file), relative(worktree, join(directory, RECORD_FILE))];
  const head = await fileReadAt(worktree, "HEAD", path);
  const text = repositoryFileText(file);
  if (head === null || text === null) return { is: "none" };
  const now = await textAsCommitted(worktree, path, text, head);
  const staged = await fileAt(worktree, "", path);
  if (now === head && staged === head) return { is: "same", head, text };
  const record = repositoryFileText(join(directory, RECORD_FILE));
  const committed = answersOf(record).models.length === 0 ? null : await fileAt(worktree, "HEAD", recordPath);
  const waits = await heldJudgment(worktree);
  if (staged === null || ![now, staged].every((each) => ownRouting(head, each, record, committed, viewed, waits))) return { is: "other", head, text };
  return { is: now === head ? "same" : "own", head, text };
}

/** Why a commit of a file waits where the change there is not Owlery's own (`RoutingStands` `other`), from the worktree and the work item's directory: half a sentence, as a refusal of git's is said. */
export function notOwnSays(worktree: string, directory: string): string {
  return `${relative(worktree, join(directory, ROUTING_FILE))} holds a change Owlery did not write: commit the file, or take out that change alone, since the file can also hold what Owlery wrote there for you`;
}

/** The refusal of the batch's answers where one of them changes a routing that holds a change Owlery did not write, from the worktree and the work item's directory. */
export function answerRefusedSays(worktree: string, directory: string): string {
  return `Nothing was written: your answer changes ${relative(worktree, join(directory, ROUTING_FILE))}, which holds a change Owlery did not write. Commit the file, or take out that change alone, and answer again.`;
}
