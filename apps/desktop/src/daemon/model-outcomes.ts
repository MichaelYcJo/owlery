// The record of the work items that cleared (`model-outcomes.jsonl` of the
// daemon's run folder), which a recommendation of a model at routing reads
// beside the ledger (`stage-models.ts#modelRecord`). The ledger cannot say
// that an inspection cleared, so the daemon writes one line when it reads a
// work item's inspection as cleared at a commit the file holds no line for
// (docs/architecture.md, "State lives in three places"). The judgments here
// are pure functions over values; the class reads and appends the file, and
// the chain command reads the same file from the run folder its environment
// names.
import { appendFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { LedgerEntry } from "../shared/protocol-ledger";

/** The file of the run folder the record stands in. */
export const OUTCOMES_FILE = "model-outcomes.jsonl";

/** One work item that cleared, as the file holds it: the work item, its repository's top-level folder and branch, the commit its inspection cleared, the daemon's clock, the highest round among its `round` entries, and the model every one of them names, or null where they name two models or none. */
export interface ModelOutcome {
  workItemId: number;
  repo: string;
  branch: string | null;
  commit: string;
  at: number;
  rounds: number;
  model: string | null;
}

/** What a model's cleared work items took, for a line of the record of the `round` stage (`stage-models.ts#ModelLine`): the work items whose newest line names the model, the mean of their rounds to two places, and how many took more rounds than that mean before it is rounded. */
export interface ClearedPart {
  workItems: number;
  meanRounds: number;
  above: number;
}

/** Where a work item's line stands: its id, the top-level folder of its repository's main checkout, and its branch. */
export interface OutcomePlace {
  workItemId: number;
  repo: string;
  branch: string | null;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** The line a value is, with the file's fields alone, or nothing where it is no whole record. */
function lineOf(value: unknown): ModelOutcome | undefined {
  if (!isRecord(value)) return undefined;
  const { workItemId, repo, branch, commit, at, rounds, model } = value;
  if (typeof workItemId !== "number" || typeof repo !== "string" || (typeof branch !== "string" && branch !== null) || typeof commit !== "string" || commit === "" || typeof at !== "number") return undefined;
  if (typeof rounds !== "number" || !Number.isInteger(rounds) || rounds < 1 || (typeof model !== "string" && model !== null) || model === "") return undefined;
  return { workItemId, repo, branch, commit, at, rounds, model };
}

/**
 * The line a work item that cleared at `commit` gets, from its ledger entries
 * (those of any work item may be given): its highest round among the entries
 * of the `round` stage, and the model every one of them names, or null where
 * they name two models or one of them names none. An entry no chain started
 * names no round. None where the work item has no `round` entry, as an
 * inspection-only work item has none, and none where no entry names a round,
 * or where the line would be one `read` refuses: the line is judged as the
 * reader sees it, after the JSON the file holds, so the file never holds a line
 * its own reader skips, which `noteCleared` would append again at each read.
 */
export function outcomeOf(place: OutcomePlace, commit: string, entries: readonly LedgerEntry[], at: number): ModelOutcome | null {
  const rounds = entries.filter((entry) => entry.workItemId === place.workItemId && entry.stage !== null && entry.stage.role !== null && entry.stage.stage === "round");
  if (rounds.length === 0) return null;
  const models = new Set(rounds.map(({ model }) => (model === undefined || model === "" ? null : model)));
  const [only] = [...models];
  const written: ModelOutcome = { ...place, commit, at, rounds: Math.max(0, ...rounds.map(({ chain }) => chain?.round ?? 0)), model: models.size === 1 && only !== undefined ? only : null };
  return lineOf(JSON.parse(JSON.stringify(written))) ?? null;
}

/** A number to two places. */
const placed = (value: number): number => Math.round(value * 100) / 100;

/**
 * What each model's cleared work items took, from the lines of one repository:
 * a work item counts by its newest line alone, which is its last in the file,
 * for the model that line names, and a line that names no model counts for
 * none. A model no work item's newest line names is not a key.
 */
export function clearedOf(lines: readonly ModelOutcome[]): Map<string, ClearedPart> {
  const newest = new Map<number, ModelOutcome>();
  for (const line of lines) newest.set(line.workItemId, line);
  const byModel = new Map<string, number[]>();
  for (const { model, rounds } of newest.values()) if (model !== null) byModel.set(model, [...(byModel.get(model) ?? []), rounds]);
  return new Map([...byModel].map(([model, taken]) => {
    const mean = taken.reduce((sum, rounds) => sum + rounds, 0) / taken.length;
    return [model, { workItems: taken.length, meanRounds: placed(mean), above: taken.filter((rounds) => rounds > mean).length }];
  }));
}

/**
 * The record's file in the run folder, readable by the user alone, one line as
 * JSON for each work item and commit it cleared at, appended and never
 * rewritten. A line that is no whole record stays in the file and is skipped
 * and counted. A line whose append fails is logged and held in memory, and
 * written before the next line. Given no run folder, the lines are kept in
 * memory alone. Only the daemon appends.
 */
export class ModelOutcomes {
  private readonly file: string | undefined;
  // The lines no line of the file holds, in the order they were added: every line where there is no file, and otherwise the ones whose append failed.
  private held: ModelOutcome[] = [];

  constructor(runDir: string | undefined) {
    this.file = runDir === undefined ? undefined : join(runDir, OUTCOMES_FILE);
  }

  /** The lines of the file in its order, then those held, and how many lines of the file are no whole record. A file that cannot be read is logged, and gives no line. */
  read(): { lines: ModelOutcome[]; unread: number } {
    let text = "";
    if (this.file !== undefined) {
      try {
        text = readFileSync(this.file, "utf8");
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(`the record of cleared work items was not read: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    const lines: ModelOutcome[] = [];
    let unread = 0;
    for (const each of text.split("\n")) {
      if (each === "") continue;
      let line: ModelOutcome | undefined;
      try {
        line = lineOf(JSON.parse(each));
      } catch {
        line = undefined;
      }
      if (line === undefined) unread++;
      else lines.push(line);
    }
    return { lines: [...lines, ...this.held], unread };
  }

  /** The lines of the repository whose main checkout's top folder is `repo`, in order. */
  ofRepository(repo: string): ModelOutcome[] {
    return this.read().lines.filter((line) => line.repo === repo);
  }

  /**
   * Appends the work item's line where its inspection cleared at `commit` and
   * the file holds no line for that work item and commit, and gives the line,
   * or null where it appended none.
   */
  noteCleared(place: OutcomePlace, commit: string, entries: readonly LedgerEntry[], at: number): ModelOutcome | null {
    if (this.read().lines.some((line) => line.repo === place.repo && line.workItemId === place.workItemId && line.commit === commit)) return null;
    const line = outcomeOf(place, commit, entries, at);
    if (line === null) return null;
    this.add(line);
    return line;
  }

  /** Whether the file's last byte is no line break. A file that does not exist or cannot be read has none. */
  private endsInsideALine(): boolean {
    try {
      const text = readFileSync(this.file ?? "", "utf8");
      return text !== "" && !text.endsWith("\n");
    } catch {
      return false;
    }
  }

  private add(line: ModelOutcome): void {
    this.held.push(line);
    if (this.file === undefined) return;
    try {
      // One append for each held line, which leaves the held list once its append returns.
      while (this.held.length > 0) {
        // A line a crash or a failed append cut stays, and the next line starts a line of its own after it.
        appendFileSync(this.file, `${this.endsInsideALine() ? "\n" : ""}${JSON.stringify(this.held[0])}\n`, { mode: 0o600 });
        this.held.shift();
      }
    } catch (error) {
      console.error(`a line of the record of cleared work items was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
