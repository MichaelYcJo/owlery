// The clause a stage's failure takes where a merge of the base was taken back,
// or could not be, after the stage was stored as failed, and a copy of what
// was written in the merge stands (#1875, H2): its words, the stored chain
// with it on its newest stage (`withCopyNamed`), and the failure without it
// (`failureAlone`), which each reader that decides something from a failure
// takes: `chain-restart.ts#cutStage` and `chain-start-refusal.ts#whyNoStart`.
// A failure handed to an agent (`chain/step.ts#failedPass`) is
// `failureForAgent`, which also leaves out a copy the stage's own sentence
// names, as that of a pass that made no merge does, and a command that is the
// person's to run (`says.ts#withoutPassOver`). The
// window shows the failure whole, so the person reads where the copy stands.
// Nothing here reads or writes a file or the store.
import type { Chain, ChainStage } from "../../shared/protocol-chain";
import type { TakenBack } from "../merge-take-back";
import { copySays, withoutCopies } from "../taken-back-copies";
import { withoutPassOver } from "./says";

/** What opens the clause, from its semicolon to the base's name. A base's name holds no space, and no failure the daemon words holds these words otherwise. */
const CLAUSE = /; Owlery (?:took back|could not take back) its merge of /u;

/** The clause for a take-back of the merge of `base` whose copies stand, with why where the merge could not be taken back. */
function clause(base: string, { failed, copies }: TakenBack): string {
  return `; Owlery ${failed === null ? `took back its merge of ${base}` : `could not take back its merge of ${base}: ${failed}`}${copySays(copies)}`;
}

/** A stage's failure as it was stored before any clause was written after it, and null for none. */
export function failureAlone(failure: string | null): string | null {
  return failure === null ? null : (failure.split(CLAUSE, 1)[0] ?? "");
}

/** A stage's failure as an agent is handed it, and null for none: without any clause written after it, and without the clause that names a copy in the failure's own sentence, what follows that clause kept, and without the command that has the chain pass over files (`says.ts#withoutPassOver`). */
export function failureForAgent(failure: string | null): string | null {
  const alone = failureAlone(failure);
  return alone === null ? null : withoutPassOver(withoutCopies(alone));
}

/**
 * The chain with the clause written after the failure of its newest stage, or
 * null, which owes no write, where the take-back left no copy, where the work
 * item holds no chain, and where the newest stage is no failed fix pass or is
 * `before`, the newest one there was before the pass that left the merge, so
 * the pass listed none of its own.
 */
export function withCopyNamed(chain: Chain | null | undefined, base: string, back: TakenBack, before?: ChainStage): Chain | null {
  const newest = chain?.stages.at(-1);
  if (!chain || back.copies.length === 0 || newest === undefined || newest === before || newest.kind !== "fix-pass" || newest.state !== "failed") return null;
  return { ...chain, stages: [...chain.stages.slice(0, -1), { ...newest, failure: `${newest.failure ?? ""}${clause(base, back)}` }] };
}
