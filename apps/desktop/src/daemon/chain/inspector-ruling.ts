// What marks a ruling of the orchestrator on an inspector's question in a
// work item's record of decisions: the `grounds:` line of the decision or
// the step the ruling writes opens with the number of the inspection's run
// that asked and the blob `inspection.md` had then. The daemon writes the ruling before the commit that carries
// it, so a daemon that ended between the two leaves it in the worktree with
// no commit of its own. The chain's next run finds it there by that opening
// and commits it in place of asking again
// (`daemon-chain-run.ts#ChainRunSubject.runInspection`), and the standing
// reads it in the record the head holds, where a commit of something else
// carried it there (`Standing.unruled`). This module writes the opening and
// reads it back. It also reads the question itself from the text of an
// inspection, for the step Owlery leaves over it where no run of the chain
// comes to rule on it (`unruled-questions.ts`), and whether a record of
// decisions ended it. It starts no process and reads no file.
import { createHash } from "node:crypto";
import { INSPECTOR_ASKED, UNRULED_OPENS, asksInspectors } from "../../shared/finding-step";
import { oneLine, readDecisionRecord } from "../decision-record-text";
import { INSPECTION_FILE, readInspection } from "../inspection-records";
import { ORCHESTRATOR } from "./judgments";

/** The question a ruling answers: the run of the inspection that asked it, the verdict's place in the inspection counted from 1, and the short id of the blob `inspection.md` had at the branch's head when it was ruled on (`commit-reads.ts#blobIdAt`). A run's number starts again once a person takes its verdict off the branch, and the text of another inspection has another id. */
export interface AskedIn {
  run: number;
  blob: string;
}

/** The `grounds:` line of a ruling on that question: the opening first, so the cut of a long text leaves it, and then the orchestrator's grounds. */
export function rulingGrounds({ run, blob }: AskedIn, grounds: string): string {
  return `${INSPECTOR_ASKED}${String(run)}, ${INSPECTION_FILE} at blob ${blob}: ${grounds}`;
}

/**
 * Whether the text of a record of decisions holds a ruling on the question
 * `asked` names: a decision or a step by `orchestrator` whose `grounds:` line
 * opens as `rulingGrounds` writes it for that run and that blob. Its
 * state is not read, so one the person reversed, or a step the person took,
 * is the same ruling. A ruling an earlier build of Owlery wrote has no such
 * opening and is not found.
 */
export function holdsRuling(text: string | null, asked: AskedIn): boolean {
  if (text === null) return false;
  const { decisions, steps } = readDecisionRecord(text);
  return [...decisions, ...steps].some(({ by, grounds }) => by === ORCHESTRATOR.role && grounds.startsWith(rulingGrounds(asked, "")));
}

/** The question the newest verdict of an inspection asks in place of a verdict: the run that asked it, its words, and the short ids the text's blob can have, one for each hash a repository names its objects by. */
export interface InspectorQuestion {
  run: number;
  question: string;
  blobs: readonly string[];
}

/** The question of the inspection's newest verdict, or null where that verdict reads otherwise, where none stands and where the reader refuses a line of the text. */
export function inspectorQuestion(inspection: string): InspectorQuestion | null {
  const { verdicts, refusals } = readInspection(inspection);
  const newest = verdicts.at(-1);
  if (refusals.length > 0 || newest?.is !== "undecided") return null;
  const bytes = Buffer.from(inspection, "utf8");
  const blobs = ["sha1", "sha256"].map((hash) => createHash(hash).update(`blob ${String(bytes.length)}\0`).update(bytes).digest("hex").slice(0, 12));
  return { run: verdicts.length, question: newest.says ?? "", blobs };
}

/** Whether the inspection holds another verdict in the place of the one that asked the question, or one after it, so the question no longer waits for an answer. A run that comes after a refused commit takes the refused run's number, since no commit holds that run. */
export function askedBefore(inspection: string, { run, question }: InspectorQuestion): boolean {
  const { verdicts, refusals } = readInspection(inspection);
  const same = verdicts[run - 1];
  return verdicts.length > run || (refusals.length === 0 && same !== undefined && !(same.is === "undecided" && (same.says ?? "") === question));
}

/** What the step Owlery leaves over an inspector's question does, and what its grounds open with. */
export function inspectorStep({ run, question }: InspectorQuestion): { does: string; opens: string } {
  return { does: `${UNRULED_OPENS}${question}`, opens: `${INSPECTOR_ASKED}${String(run)}: ` };
}

/** What the text of a record of decisions says of the question: `ended` where it holds the orchestrator's ruling on it or Owlery's step over it, taken; `told` where that step stands left; and null where it holds neither. The step is told by the run and the question's words, since a run's number starts again once a person takes its verdict off the branch. */
export function inspectorQuestionIn(text: string, asked: InspectorQuestion): "ended" | "told" | null {
  if (asked.blobs.some((blob) => holdsRuling(text, { run: asked.run, blob }))) return "ended";
  const { does, opens } = inspectorStep(asked);
  const steps = readDecisionRecord(text).steps.filter((step) => asksInspectors(step) && step.does === oneLine(does) && step.grounds.startsWith(opens));
  return steps.length === 0 ? null : steps.some(({ state }) => state === "taken") ? "ended" : "told";
}
