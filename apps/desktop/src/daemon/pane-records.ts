// The pane records: the daemon's state of each pane whose conversation it
// resumes, kept in `panes.json` of its run folder so that it outlives the
// daemon, and nothing of it in the person's repository (docs/architecture.md,
// "What a session survives" and "State lives in three places"). The resume
// (`daemon-resume.ts`) says when a record is added, written again and taken
// out; this module reads the file, gives the ids and writes it whole.
import { TAB_COLOURS, type PaneKind, type TabColour } from "../shared/protocol-sessions";
import { PANE_KINDS } from "./pane-kinds";
import { type AsideWords, type SetAside, StateFile, type Taken, asideSays } from "./state-file";

export const PANES_FILE = "panes.json";

/**
 * One pane's record (`frame/design.md` H1 of issue #61's work): its id, which
 * the store gives and never gives again within the file; its work item; its
 * kind; the latest id of its conversation; the account it runs under, or
 * null; the name and the colour of its tab, as `SessionInfo` holds them;
 * whether work was under way at its last event, its session's own turn or an
 * agent the session started, which its process's end then cuts; and the
 * daemon's clock when its process ended, or null while it runs or where its daemon ended
 * first.
 */
export interface PaneRecord {
  id: number;
  workItemId: number;
  kind: PaneKind;
  conversation: string;
  accountId: number | null;
  name: string | null;
  colour: TabColour | null;
  working: boolean;
  endedAt: number | null;
}

/** What a record holds beside its id. */
export type PaneRecordFields = Omit<PaneRecord, "id">;

/** The form of a conversation's id, which alone a record holds. */
const CONVERSATION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const isWhole = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value);

/** The record an entry of the file holds, or null where this build cannot read it: an entry that is no object, or whose fields are not the ones H1 gives, a kind this build offers no pane of among them. */
function recordOf(entry: unknown): PaneRecord | null {
  if (typeof entry !== "object" || entry === null || Array.isArray(entry)) return null;
  const { id, workItemId, kind, conversation, accountId, name, colour, working, endedAt } = entry as Record<string, unknown>;
  if (!isWhole(id) || id < 1 || !isWhole(workItemId)) return null;
  if (!PANE_KINDS.some((offered) => offered.kind === kind)) return null;
  if (typeof conversation !== "string" || !CONVERSATION_ID.test(conversation)) return null;
  if (accountId !== null && !isWhole(accountId)) return null;
  if (name !== null && typeof name !== "string") return null;
  if (colour !== null && !(TAB_COLOURS as readonly unknown[]).includes(colour)) return null;
  if (typeof working !== "boolean") return null;
  if (endedAt !== null && typeof endedAt !== "number") return null;
  return { id, workItemId, kind: kind as PaneKind, conversation, accountId, name, colour: colour as TabColour | null, working, endedAt };
}

/** One entry of the file as the store holds it: what the file held, every field this build does not know among it, and the record read from it, or null where this build cannot read it. */
interface Entry {
  raw: unknown;
  record: PaneRecord | null;
}

/** What the store says of a `panes.json` it could not read (`state-file.ts#asideSays`). */
const WORDS: AsideWords = { what: "its list of the panes whose conversations can be resumed", did: "started with none", lost: "no way back to a pane's conversation" };

/** The store's reading of its file (`state-file.ts#Reading`): an object whose `records` is a list. An entry of the list this build cannot read makes no file unread, since the store keeps it as it stands. */
function storeRead(value: unknown): Taken<Record<string, unknown> & { records: unknown[] }> {
  const records = typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>).records : undefined;
  return Array.isArray(records) ? { taken: { ...(value as Record<string, unknown>), records }, unread: false } : { taken: null, unread: true };
}

/**
 * The daemon's pane records. A missing file reads as no records. A file that
 * holds no JSON, or whose shape this build does not read, an object whose
 * `records` is a list, is kept aside at the store's start or, where it
 * cannot be moved, never written over (`state-file.ts#StateFile`), the store
 * starts with no records, and `setAside()` answers what became of the file.
 * A record this build cannot read, inside a
 * file it reads, is kept in the file at each write and is in no list, and its
 * id is given no second time. A field this build does not know, in a record
 * or beside `records`, is kept as it stands. The next id stands beside the
 * records as `nextId`, so an id is given once whatever leaves the file, and
 * a file that states none gives one past its highest. The store writes the
 * whole file at each change (`whole-file.ts#writeWholeFile`); a write that
 * fails keeps the records in memory, and its log says so once until a write
 * succeeds. Given no run folder, the store is kept in memory alone.
 */
export class PaneRecords {
  private readonly entries: Entry[] = [];
  private top: Record<string, unknown> = {};
  private nextId = 1;
  private readonly file: StateFile;
  private unwritten = false;

  constructor(runDir: string | undefined, now: () => number = Date.now) {
    this.file = new StateFile(runDir, PANES_FILE);
    const read = this.file.start(storeRead, (refused) => asideSays(WORDS, refused), now);
    if (read === null) return;
    const { records, ...top } = read;
    this.top = top;
    for (const raw of records) this.entries.push({ raw, record: recordOf(raw) });
    // An id stands in an entry this build cannot read too, and is given no second time.
    const ids = records.flatMap((raw) => (typeof raw === "object" && raw !== null && isWhole((raw as { id?: unknown }).id) ? [(raw as { id: number }).id] : []));
    const stated = isWhole(top.nextId) ? top.nextId : 1;
    this.nextId = Math.max(stated, ...ids.map((id) => id + 1));
  }

  /** What became of a file the store could not read at its start, or null where it read its file or found none. */
  setAside(): SetAside | null {
    return this.file.setAside();
  }

  /** The records this build reads, in the file's order. */
  records(): PaneRecord[] {
    return this.entries.flatMap(({ record }) => (record === null ? [] : [{ ...record }]));
  }

  /** What each entry of the file holds as its pane's account, those this build cannot read among them: an id, null for none, or whatever else an entry it cannot read holds there. */
  accountIds(): unknown[] {
    return this.entries.map(({ raw }) => (raw as { accountId?: unknown } | null)?.accountId);
  }

  /** The record of an id, or nothing where the store holds none this build reads. */
  record(id: number): PaneRecord | undefined {
    const found = this.entries.find(({ record }) => record?.id === id)?.record;
    return found === undefined || found === null ? undefined : { ...found };
  }

  /** Adds a record under the next id, writes the file, and answers the record. */
  add(fields: PaneRecordFields): PaneRecord {
    const record: PaneRecord = { id: this.nextId++, ...fields };
    this.entries.push({ raw: { ...record }, record });
    this.write();
    return { ...record };
  }

  /** Sets fields of the record of an id, and writes the file where one changed. It answers whether one changed, and changes nothing for an id it holds no readable record under. */
  set(id: number, fields: Partial<PaneRecordFields>): boolean {
    const entry = this.entries.find(({ record }) => record?.id === id);
    if (entry?.record === undefined || entry.record === null) return false;
    const { record } = entry;
    const changed = (Object.keys(fields) as (keyof PaneRecordFields)[]).filter((key) => fields[key] !== undefined && fields[key] !== record[key]);
    if (changed.length === 0) return false;
    Object.assign(record, fields);
    entry.raw = { ...(entry.raw as object), ...record };
    this.write();
    return true;
  }

  /** Takes the record of an id out, and writes the file. */
  remove(id: number): void {
    this.drop((record) => record.id === id);
  }

  /** Takes out each record of the work items given, and writes the file where one went. */
  removeWorkItems(ids: ReadonlySet<number>): void {
    this.drop((record) => ids.has(record.workItemId));
  }

  private drop(which: (record: PaneRecord) => boolean): void {
    const before = this.entries.length;
    for (let index = this.entries.length - 1; index >= 0; index--) {
      const { record } = this.entries[index] as Entry;
      if (record !== null && which(record)) this.entries.splice(index, 1);
    }
    if (this.entries.length !== before) this.write();
  }

  /** Writes the whole file: the fields beside the records as they stood, the records, each as its entry holds it, and the next id. */
  private write(): void {
    if (this.file.path === undefined) return;
    try {
      this.file.write(`${JSON.stringify({ ...this.top, records: this.entries.map(({ raw }) => raw), nextId: this.nextId }, null, 2)}\n`);
      this.unwritten = false;
    } catch (error) {
      if (!this.unwritten) console.error(`the pane records were not written, so the next daemon reads them as they last stood: ${error instanceof Error ? error.message : String(error)}`);
      this.unwritten = true;
    }
  }
}
