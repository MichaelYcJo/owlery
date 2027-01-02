// The one place a text that can be public takes a work item's records from: a
// pull request's body with each of its sections, the chain command's body and
// the ledger a person copies out. It reads them at one commit through the
// daemon's own readers and gives each told already, so that none holds a word
// on a finding put off while it `exposes` something
// (`withheld-findings.ts`). Which findings those are is read once, here, and a
// composer is handed the records and not the findings: one that is added later
// takes its records by this class, whose constructor is its own, and has
// nothing of its own to leave out. `test/public-text-composers.test.ts` holds
// that no composer reads a record past it, and `test/public-records.test.ts`
// that no text Owlery makes of one work item says a word of such a finding.
//
// Two texts are made of records no commit of one work item gives, and tell
// them by the same module: the list of a release's decisions
// (`settle.ts#readSettle`), which runs with no native module, and the texts of
// a release. Its note reads the records beside each changelog fragment
// (`release-note-findings.ts`), and the others, which know no work item of a
// finding's name, take every one for withheld
// (`withheld-findings.ts#ANY_FINDING`).
import { join } from "node:path";
import type { BackRecords } from "../shared/protocol-back-records";
import type { WorkPath } from "../shared/protocol-path";
import type { WorkItem } from "../shared/protocol-work-item";
import { fileAt } from "./commit-reads";
import { RECORD_FILE } from "./decision-record";
import { type DecisionBlock, type DecisionRecord, readDecisionRecord } from "./decision-record-text";
import { backRecords, withheldAt } from "./inspection-sheet-records";
import { gfmLines } from "./markdown-walk";
import { type Withheld, backTold, linesTold, recordTold, textTold, valueTold } from "./withheld-findings";
import { readWorkPath } from "./work-path-reads";

/** The records of one work item at one commit, each as a public text gives it. */
export class PublicRecords {
  /** The record of decisions. Where the commit holds none, it holds no block. */
  readonly record: DecisionRecord;

  private constructor(
    private readonly worktree: string,
    /** The work item's directory, from the worktree's top. */
    readonly directory: string,
    /** The commit's id. */
    readonly head: string,
    private readonly whole: DecisionRecord,
    private readonly withheld: Withheld,
  ) {
    this.record = recordTold(whole, withheld);
  }

  /** Reads the records the commit `head` holds of the work item whose directory is `directory`, from the worktree's top. */
  static async read(worktree: string, directory: string, head: string): Promise<PublicRecords> {
    const whole = readDecisionRecord((await fileAt(worktree, head, `${directory}/${RECORD_FILE}`)) ?? "");
    return new PublicRecords(worktree, directory, head, whole, await withheldAt(worktree, head, directory, whole.decisions));
  }

  /** The ids of the decisions `holds` takes, which is asked with each one's own words, so that what the daemon knows of a decision by its words is found though the text leaves them out. */
  decisionsWhere(holds: (decision: DecisionBlock) => boolean): ReadonlySet<number> {
    return new Set(this.whole.decisions.filter(holds).map(({ id }) => id));
  }

  private at(path: string): Promise<string | null> {
    return fileAt(this.worktree, this.head, `${this.directory}/${path}`);
  }

  /** The Markdown text the commit holds at `path`, from the work item's directory, or null where it holds none. */
  async text(path: string): Promise<string | null> {
    const text = await this.at(path);
    return text === null ? null : textTold(text, this.withheld);
  }

  /** The lines of the block `find` gives of the record of blocks at `path`, from its opening fence to its closing fence, or null where it gives none. It is asked with the record's own text, which a block's reader reads whole or refuses, so a line above the block that tells of a withheld finding hinders nothing. */
  async block(path: string, find: (text: string) => { line: number; end: number } | undefined): Promise<string[] | null> {
    const lines = gfmLines((await this.at(path)) ?? "");
    const found = find(lines.join("\n"));
    return found === undefined ? null : linesTold(lines.slice(found.line - 1, found.end), this.withheld);
  }

  /** What the inspection sheet is composed from, with no inspection named, since a commit that lapses one is no part of what such a text carries. */
  async back(): Promise<BackRecords> {
    return backTold(await backRecords(this.worktree, join(this.worktree, this.directory), this.head, null), this.withheld);
  }

  /** The path of the work read against `base`, the work item's base branch and base commit, or null where the commit holds no directory of it. */
  async path(base: Pick<WorkItem, "baseBranch" | "baseCommit">): Promise<WorkPath | null> {
    return valueTold(await readWorkPath({ ...base, branch: null }, { folder: this.worktree, directory: join(this.worktree, this.directory) }, this.head, this.withheld), this.withheld);
  }
}
