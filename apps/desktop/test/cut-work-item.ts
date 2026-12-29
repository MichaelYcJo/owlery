// A work item whose build the daemon's end cut, over a repository of its own,
// with the subject that tells what the stage left (`src/daemon/cut-stage-files.ts`)
// and the one that puts its session's records back
// (`src/daemon/cut-session-records.ts`) over the acts of a daemon whose state a
// case sets, for the cases of both. No daemon runs and no agent starts.
import { existsSync, mkdtempSync, readFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, vi } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { DAEMON_ENDED } from "../src/daemon/chain/store";
import { CutSessionRecords } from "../src/daemon/cut-session-records";
import { CutStageFilesSubject, type CutStageFilesUses } from "../src/daemon/cut-stage-files";
import { WordSubject } from "../src/daemon/daemon-word";
import { addedBlocks, readDecisionRecord } from "../src/daemon/decision-record-text";
import { envAround } from "../src/daemon/env-files";
import type { Held, RepositoryStore } from "../src/daemon/repositories";
import { readRunFiles } from "../src/daemon/run-files";
import { type ReadOf, keepRunFiles, keptRunFiles } from "../src/daemon/run-files-kept";
import { keepSessionTexts } from "../src/daemon/session-texts-kept";
import type { KeptCommit } from "../src/daemon/stage-commit-kept";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import { MARKER } from "../src/shared/protocol-repository";
import { DIRECTORY, NAME, TODAY, commitAll, commitsAfterMain, write } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { git, temporaryRepository } from "./repositories";

/** What a case leaves to remove after it. */
export const removes: (() => void)[] = [];
afterEach(() => {
  vi.restoreAllMocks();
  removes.splice(0).reverse().forEach((remove) => remove());
});

export const DECISIONS = `${DIRECTORY}/decisions.md`;
export const CUT = { kind: "build", round: 1, state: "failed", failure: DAEMON_ENDED, startedAt: 5, endedAt: null, headlessId: null, refusals: 0, gate: null, runFiles: [".mcp.json"] } as ChainStage;

/** A work item whose build was cut after the daemon kept its reads, with nothing kept of its records but that nothing is, `before` ran and `wrote` then changed the worktree, with git ignoring `.env`, and the subject over the acts of a daemon whose state the case sets. */
export async function cut(wrote: (repo: string) => void = (repo) => write(repo, ".mcp.json", "{}\n"), before: (at: { repo: string; runDir: string; item: ReadOf; from: string }) => void = () => undefined) {
  const { repo, remove } = temporaryRepository();
  removes.push(remove);
  const runDir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-cut-files-")));
  removes.push(() => removeFolder(runDir));
  git(repo, "switch", "--quiet", "--create", "work");
  write(repo, "agentory/README.md", `${MARKER}\n`);
  write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, "work", TODAY));
  write(repo, ".gitignore", ".env\n");
  const from = commitAll(repo, "chore: declare the work item's routing");
  const item = { id: 1, createdAt: 5, worktree: repo, branch: "work", baseBranch: "main", chain: { state: "stopped", says: "", since: 1, stages: [CUT] } as Chain };
  const held = { item } as unknown as Held;
  /** The ids of the decisions the record holds now, as the daemon keeps them before a stage's session. */
  const stood = (): number[] => (existsSync(join(repo, DECISIONS)) ? readDecisionRecord(readFileSync(join(repo, DECISIONS), "utf8")).decisions.map(({ id }) => id) : []);
  const keeps = async (): Promise<void> => keepRunFiles(runDir, item, { files: await readRunFiles(repo), env: await envAround(repo), stood: stood() });
  await keeps();
  keepSessionTexts(runDir, item, CUT, null);
  before({ repo, runDir, item, from });
  wrote(repo);

  const state = { gone: null as string | null, works: false, pane: null as unknown, closed: false, read: 0 };
  const chains = new Map<number, unknown>();
  // The turns alone, with no daemon around them.
  const word = Object.create(WordSubject.prototype) as WordSubject;
  const recordCommits = new Map<string, Promise<void>>();
  Object.assign(word, { wordCommits: new Map(), recordCommits });
  const store = { workItem: () => held, workItems: () => [held], setWorkItem: (_id: number, fields: { chain: Chain }) => (Object.assign(item, fields), true) } as unknown as RepositoryStore;
  const sessions = new CutSessionRecords({ runDir }, store);
  const uses = {
    store,
    sessions,
    chains,
    workItems: { whyNoRun: () => state.gone, works: () => state.works, paneStageOf: () => state.pane },
    word,
    record: { readRecord: () => ((state.read += 1), true), flushTimes: () => undefined },
    commitBounds: () => ({}),
    isClosed: () => state.closed,
    broadcastInbox: () => undefined,
  } as unknown as CutStageFilesUses;
  const subject = new CutStageFilesSubject({ runDir }, uses);
  return {
    repo,
    from,
    runDir,
    subject,
    store,
    sessions,
    uses,
    held,
    item,
    state,
    chains,
    word,
    recordCommits,
    keeps,
    stage: () => subject.beforeStage(held),
    merge: () => subject.beforeMerge(held),
    merged: (also: (text: string) => string = (text) => text) => subject.afterMerge(held, also),
    kept: () => keptRunFiles(runDir, item).is,
    names: () => item.chain.stages[0]?.runFiles,
    decided: () => (existsSync(join(repo, DECISIONS)) ? readDecisionRecord(readFileSync(join(repo, DECISIONS), "utf8")).decisions.map(({ decided }) => decided) : []),
    commits: () => commitsAfterMain(repo).slice(1).map(({ subject: of, paths }) => [of, paths]),
  };
}
export type On = Awaited<ReturnType<typeof cut>>;

export const PUBLISH = { does: "Publish.", how: "`publish`", grounds: "It leaves the machine.", by: "crafter" };
/** A commit the daemon keeps of the cut build, which adds the blocks of a record's text to the record. */
export const keptOf = (head: string, text: string): KeptCommit => ({ stage: { kind: "build", round: 1, startedAt: 5, refusals: 0 }, directory: DIRECTORY, head, texts: [], paths: [DECISIONS], cell: null, blocks: addedBlocks("", text), reversals: [], subject: "chore: record phase 1 of the build", trailers: ["A: b"], refused: null, then: { asks: null, stops: null } });
