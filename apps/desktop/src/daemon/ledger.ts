import { appendFileSync, closeSync, fstatSync, openSync, readFileSync, readSync } from "node:fs";
import { join } from "node:path";
import type { LedgerEntry, LedgerStage, ModelUsage, Usage } from "../shared/protocol-ledger";
import { storedKind, storedRoleStage } from "./chain/store";

/** The file of the run folder the ledger stands in. */
export const LEDGER_FILE = "ledger.jsonl";

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isCount = (value: unknown): value is number | null => value === null || typeof value === "number";
const isWhole = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0;

/** What one model used, where a value is one with every field in its type: the protocol's fields alone. */
function modelOf(value: unknown): ModelUsage | undefined {
  if (!isRecord(value) || typeof value.model !== "string") return undefined;
  const { inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens, costUsd } = value;
  if (!isCount(inputTokens) || !isCount(outputTokens) || !isCount(cacheReadTokens) || !isCount(cacheWriteTokens) || !isCount(costUsd)) return undefined;
  return { model: value.model, inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens, costUsd };
}

/** What a turn used, null, or nothing where a value is neither, as one whose mark of a guess is any value but true. A line written before entries named the mark holds none. */
function usageOf(value: unknown): Usage | null | undefined {
  if (value === null) return null;
  if (!isRecord(value) || !isCount(value.costUsd) || typeof value.converted !== "boolean" || !Array.isArray(value.models)) return undefined;
  if (value.guessed !== undefined && value.guessed !== true) return undefined;
  const models: ModelUsage[] = [];
  for (const model of value.models as unknown[]) {
    const read = modelOf(model);
    if (read === undefined) return undefined;
    models.push(read);
  }
  return { costUsd: value.costUsd, converted: value.converted, ...(value.guessed === true ? { guessed: true as const } : {}), models };
}

/** The stage a value names: a pair of `ROLE_STAGES`, one an earlier build named otherwise among them (`chain/store.ts#storedRoleStage`), the gate, null, or nothing where it names none. */
function stageOf(value: unknown): LedgerStage | undefined {
  if (value === null) return null;
  if (isRecord(value) && value.role === null && value.stage === "gate") return { role: null, stage: "gate" };
  return storedRoleStage(value);
}

/** The chain's stage a value names: a kind of `CHAIN_STAGE_KINDS`, or one an earlier build named otherwise (`chain/store.ts#storedKind`), with a whole round, null, or nothing where it names none. A line written before entries named the chain's stage holds none, and names none. */
function chainOf(value: unknown): LedgerEntry["chain"] | undefined {
  if (value === undefined || value === null) return null;
  const kind = isRecord(value) ? storedKind(value.kind) : undefined;
  if (!isRecord(value) || kind === undefined || !isWhole(value.round)) return undefined;
  return { kind, round: value.round };
}

/** The account a value names: a whole id with a name, null, or nothing where it names none. A line written before entries named the account holds none, and names none. */
function accountOf(value: unknown): LedgerEntry["account"] | undefined {
  if (value === undefined || value === null) return null;
  if (!isRecord(value) || !isWhole(value.id) || typeof value.name !== "string") return undefined;
  return { id: value.id, name: value.name };
}

/** The name a value of an optional field gives, a model's, a commit's, a session's or a conversation's: a name, null, or nothing where it is neither. A line written before entries named the field holds none, and names none. */
function nameOf(value: unknown): string | null | undefined {
  if (value === undefined || value === null) return null;
  return typeof value === "string" && value !== "" ? value : undefined;
}

/** What a stage's launch was given, as a value names it: an agent's path with a list of documents' paths, null, or nothing where it is neither. A line written before entries named it holds none, and names none. */
function givenOf(value: unknown): LedgerEntry["given"] | undefined {
  if (value === undefined || value === null) return null;
  if (!isRecord(value) || typeof value.agent !== "string" || value.agent === "" || !Array.isArray(value.documents)) return undefined;
  const documents = value.documents as unknown[];
  if (!documents.every((document): document is string => typeof document === "string")) return undefined;
  return { agent: value.agent, documents };
}

/** The used share a value names: a number from 0 to 1, or nothing where it is none. */
const isShare = (value: unknown): value is number => typeof value === "number" && value >= 0 && value <= 1;

/** A stage's windows, as a value names them: a list of at least one window, each with a name or none, a used share at its first value and at its last that is not below it, and a reset time, null, or nothing where it is neither. A line written before entries named them holds none, and names none. */
function windowsOf(value: unknown): LedgerEntry["windows"] | undefined {
  if (value === undefined || value === null) return null;
  if (!Array.isArray(value) || value.length === 0) return undefined;
  const windows: NonNullable<LedgerEntry["windows"]> = [];
  for (const item of value as unknown[]) {
    if (!isRecord(item) || (item.window !== null && (typeof item.window !== "string" || item.window === ""))) return undefined;
    const { from, to, resetsAt } = item;
    if (!isShare(from) || !isShare(to) || to < from || typeof resetsAt !== "number" || !Number.isFinite(resetsAt)) return undefined;
    windows.push({ window: item.window, from, to, resetsAt });
  }
  return windows;
}

/** How a stage's session stood as it ended, as a value names it: a whole context, a time and a digest of its rules, null, or nothing where it is neither. A line written before entries named it holds none, and names none. */
function keptOf(value: unknown): LedgerEntry["kept"] | undefined {
  if (value === undefined || value === null) return null;
  if (!isRecord(value) || !isWhole(value.context) || typeof value.until !== "number" || !Number.isFinite(value.until) || typeof value.rules !== "string" || value.rules === "") return undefined;
  return { context: value.context, until: value.until, rules: value.rules };
}

/** The entry a line's value is, with the protocol's fields alone, or nothing where it is no entry. */
function entryOf(value: unknown): LedgerEntry | undefined {
  if (!isRecord(value)) return undefined;
  const { workItemId, repo, branch, startedAt, endedAt, state, stopped } = value;
  if (typeof workItemId !== "number" || typeof repo !== "string" || (typeof branch !== "string" && branch !== null) || typeof startedAt !== "number" || typeof endedAt !== "number") return undefined;
  if (state !== "finished" && state !== "failed") return undefined;
  if (stopped !== "limit" && stopped !== "request" && stopped !== "daemon" && stopped !== null) return undefined;
  const stage = stageOf(value.stage);
  const chain = chainOf(value.chain);
  const usage = usageOf(value.usage);
  const account = accountOf(value.account);
  const model = nameOf(value.model);
  const head = nameOf(value.head);
  const session = nameOf(value.session);
  const given = givenOf(value.given);
  const windows = windowsOf(value.windows);
  const kept = keptOf(value.kept);
  const resumed = nameOf(value.resumed);
  if (stage === undefined || chain === undefined || usage === undefined || account === undefined || model === undefined || head === undefined || session === undefined || given === undefined || windows === undefined || kept === undefined || resumed === undefined) return undefined;
  return { workItemId, repo, branch, stage, chain, startedAt, endedAt, state, stopped, usage, account, model, head, session, given, windows, kept, resumed };
}

/** Whether the file's last byte is no line break: a crash or a failed append cut its last line. A file that does not exist has none. */
function endsInsideALine(file: string): boolean {
  let fd: number;
  try {
    fd = openSync(file, "r");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw error;
  }
  try {
    const { size } = fstatSync(fd);
    if (size === 0) return false;
    const last = Buffer.alloc(1);
    readSync(fd, last, 0, 1, size - 1);
    return last[0] !== 0x0a;
  } finally {
    closeSync(fd);
  }
}

/**
 * The cost ledger: one entry for each stage of a work item that ended, which
 * the daemon keeps in `ledger.jsonl` in its run directory, readable by the
 * user alone, one entry as JSON on each line in the order the stages ended
 * (docs/architecture.md, "State lives in three places"). Nothing rewrites or
 * removes a line, so no write loses an entry that was written, and a delete
 * of a work item leaves its entries. The store holds no entry it wrote in
 * memory: `read` reads the file each time. An append that fails is
 * logged, and its entry is held in memory, written before the next entry's
 * line and given in every read meanwhile. Given no run directory, the entries
 * are kept in memory alone.
 */
export class Ledger {
  private readonly file: string | undefined;
  // The entries no line of the file holds, in the order they were added: every entry where there is no file, and otherwise the ones whose append failed.
  private held: LedgerEntry[] = [];
  // The entries on their way (`addLater`), each as the promise of its write, with its work item.
  private readonly coming = new Map<Promise<void>, number>();

  constructor(runDir: string | undefined) {
    this.file = runDir === undefined ? undefined : join(runDir, LEDGER_FILE);
  }

  /** Appends one entry, after the entries held since an append failed. */
  add(entry: LedgerEntry): void {
    this.held.push(entry);
    if (this.file === undefined) return;
    try {
      // One append for each held entry, which leaves the held list once its append returns. An append that fails part way
      // keeps only the entries whose line is not whole in the file, so no entry is written twice. That rests on
      // `appendFileSync` throwing only where its text is not whole in the file: one whose close fails after a whole write
      // keeps its entry held, and the next append writes it a second time.
      while (this.held.length > 0) {
        const line = `${JSON.stringify(this.held[0])}\n`;
        // A line a crash or a failed append cut stays, and the next entry starts a line of its own after it.
        appendFileSync(this.file, endsInsideALine(this.file) ? `\n${line}` : line, { mode: 0o600 });
        this.held.shift();
      }
    } catch (error) {
      console.error(`an entry of the ledger was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Adds an entry of the work item once it is known, as a stopped session's
   * is once its process has ended, and gives the promise of its write.
   * `entry` never rejects. An entry of a chain's stage is dropped where the
   * ledger, read again right before the append, holds one of the same stage,
   * start and session: a daemon that starts while the one before it still
   * closes reads that one's working stage as cut, and each of the two comes
   * here with an entry of it. What is left between two processes is the time
   * of that read.
   */
  addLater(workItemId: number, entry: Promise<LedgerEntry>): Promise<void> {
    const written = entry.then((known) => {
      const { chain, startedAt, session = null } = known;
      const entered = chain && this.read(workItemId, startedAt).entries.some((each) => each.chain?.kind === chain.kind && each.chain.round === chain.round && each.startedAt === startedAt && (each.session ?? null) === session);
      if (!entered) this.add(known);
      this.coming.delete(written);
    });
    this.coming.set(written, workItemId);
    return written;
  }

  /** The write of each entry of the work item that is on its way now, or of every work item's where none is named, which a reader waits for so that it finds them, and nothing where none is. */
  settled(workItemId?: number): Promise<void> | undefined {
    const waits = [...this.coming].flatMap(([written, of]) => (workItemId === undefined || of === workItemId ? [written] : []));
    return waits.length === 0 ? undefined : Promise.all(waits).then(() => undefined);
  }

  /**
   * The entries of one work item whose stage started at `since` or later, in
   * the order they were added, and how many lines of the file, of any work
   * item, are no entry. A line that is no entry stays in the file. A file
   * that cannot be read is logged, and gives no line.
   */
  read(workItemId: number, since: number): { entries: LedgerEntry[]; unread: number } {
    return this.kept((entry) => entry.workItemId === workItemId && entry.startedAt >= since);
  }

  /** The entries of the work item as `read` gives them, once each of its entries on its way now stands (`settled`), for a reader that can wait. */
  async readSettled(workItemId: number, since: number): Promise<{ entries: LedgerEntry[]; unread: number }> {
    await this.settled(workItemId);
    return this.read(workItemId, since);
  }

  /** The entries of the repository whose main checkout is the folder given, of every work item, in the order they were added, and how many lines of the file are no entry, as `read` reads them. */
  readRepository(repo: string): { entries: LedgerEntry[]; unread: number } {
    return this.kept((entry) => entry.repo === repo);
  }

  /** The entries of every work item of the repository whose main checkout's top folder is `repo`, in the order they were added, read as `read` reads them. */
  ofRepository(repo: string): LedgerEntry[] {
    return this.kept((entry) => entry.repo === repo).entries;
  }

  /** The entries the filter keeps, in the order they were added, and how many lines of the file are no entry. */
  private kept(keep: (entry: LedgerEntry) => boolean): { entries: LedgerEntry[]; unread: number } {
    let text = "";
    if (this.file !== undefined) {
      try {
        text = readFileSync(this.file, "utf8");
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(`the ledger was not read: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    const lines = text.split("\n");
    // The text after the last line break, which is empty where the last line is whole.
    if (lines.at(-1) === "") lines.pop();
    const entries: LedgerEntry[] = [];
    let unread = 0;
    for (const line of lines) {
      let entry: LedgerEntry | undefined;
      try {
        entry = entryOf(JSON.parse(line));
      } catch {
        entry = undefined;
      }
      if (entry === undefined) unread++;
      else if (keep(entry)) entries.push(entry);
    }
    return { entries: [...entries, ...this.held.filter(keep)], unread };
  }
}
