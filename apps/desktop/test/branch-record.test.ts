// layer: process
// The records of a work item whose folder is gone, read from a commit of its
// branch (`src/daemon/branch-record.ts`; #1902, `frame/design.md` B5, B6 and
// B9), and the reads of the daemon's start (`src/daemon/start-reads.ts`; #1877,
// `frame/design.md` I3 and I5): the directory that names the branch, each
// branch that does not say, each record that does not read, the branch another
// work item holds, and the one limit the branches and the archived work items'
// stores are read under. Every case reads one repository, and starts no daemon.
// The daemon's own cases of such a work item are `daemon-branch-record.test.ts`'s
// and, for its issue, `daemon-archived-issue.test.ts`'s.
import { mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { EarlierStore } from "../src/daemon/archived-record";
import { RECORD_TEXTS, branchRecord, branchToAsk } from "../src/daemon/branch-record";
import { NOTHING_RECORDED } from "../src/daemon/chain-records";
import { withBatchQuestion, withDecision, withStep } from "../src/daemon/decision-record-text";
import { ISSUE_FILE, readIssueRecord } from "../src/daemon/issue-record";
import { type RecordFiles, filesOnDisk, readRecords } from "../src/daemon/record-files";
import { REPOSITORY_FILE_BYTES } from "../src/daemon/repository-file";
import type { Held } from "../src/daemon/repositories";
import { readAtStart } from "../src/daemon/start-reads";
import { issueNamed, issueText } from "./daemon-archive-cases";
import { heldGit, logged } from "./daemon-run";
import { git, temporaryRepository } from "./repositories";

const BRANCH = "owlery/work";
/** The two files of a directory that names a branch and an issue. */
const directory = (name: string, branch: string, issue: number): Record<string, string> => ({
  [`agentory/threads/${name}/routing.md`]: `| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | ${branch} |\n`,
  [`agentory/threads/${name}/issue.md`]: issueText(issue),
});
const [ROUTING, ISSUE] = ["agentory/threads/1-work/routing.md", "agentory/threads/1-work/issue.md"];

let made: ReturnType<typeof temporaryRepository>;
beforeAll(() => {
  made = temporaryRepository();
  branched(BRANCH, { ...directory("1-work", BRANCH, 7), ...directory("2-other", "owlery/other", 8) });
});
afterAll(() => made.remove());

/** Makes a branch that holds the files beside the repository's first commit, and gives its name. */
function branched(name: string, files: Record<string, string>): string {
  git(made.repo, "checkout", "--quiet", "-b", name, "main");
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(made.repo, path)), { recursive: true });
    writeFileSync(join(made.repo, path), text);
  }
  git(made.repo, "add", "--all");
  git(made.repo, "commit", "--quiet", "--allow-empty", "-m", "records");
  git(made.repo, "checkout", "--quiet", "main");
  return name;
}

/** The issue each branch of the repository names, as the start reads it. */
const issuesOf = async (...branches: string[]) => (await readAtStart([], branches.map((branch) => ({ repo: made.repo, branch })))).committed.map(issueIn);
/** The issue the files of a branch's directory name, or null where the branch gave none. */
const issueIn = (files: RecordFiles | null) => readIssueRecord(files?.text(ISSUE_FILE) ?? "");
/** The files of the directory that names a branch, as a pass reads them, and what the daemon's readers make of them. */
const filesOf = (branch: string, commit?: string) => branchRecord({ repo: made.repo, branch }, RECORD_TEXTS, AbortSignal.timeout(20_000), commit);
const recordsOf = async (branch: string, commit?: string) => {
  const files = await filesOf(branch, commit);
  return files === null ? null : readRecords(files);
};
const RECORD = "agentory/threads/1-work/decisions.md";
const decision = (what: string) => withDecision("", { kind: "scope", decided: what, grounds: "docs/roadmap.md." });

/** An earlier store of the commit the branch stands at, which keeps no file. */
function store(name: string): EarlierStore {
  const folder = join(made.base, name);
  mkdirSync(folder);
  return { store: folder, manifest: { repo: made.repo, head: { branch: BRANCH, commit: git(made.repo, "rev-parse", BRANCH).trim() }, deleted: [] }, branch: BRANCH };
}

describe("the issue a branch names", () => {
  it("is the one of the one directory whose `routing.md` names the branch, beside another work item's", async () => {
    expect(await issuesOf(BRANCH)).toEqual([issueNamed(7)]);
  });

  it("is none where the branch is gone, though a tag bears its name, where no directory or more than one names it, where its `issue.md` is missing or does not read, and where git cannot read the repository, and each other branch is read all the same (I3)", async () => {
    const said = logged();
    const gone = branched("owlery/gone", directory("1-work", "owlery/gone", 7));
    git(made.repo, "tag", gone, gone);
    git(made.repo, "branch", "-D", gone);
    const unnamed = branched("owlery/unnamed", directory("1-work", BRANCH, 7));
    const two = branched("owlery/two", { ...directory("1-work", "owlery/two", 7), ...directory("2-again", "owlery/two", 7) });
    const missing = branched("owlery/missing", { [ROUTING]: directory("1-work", "owlery/missing", 7)[ROUTING]! });
    const unread = branched("owlery/unread", { ...directory("1-work", "owlery/unread", 7), [ISSUE]: "no record\n" });
    expect(await issuesOf(gone, unnamed, two, missing, unread, BRANCH)).toEqual([null, null, null, null, null, issueNamed(7)]);
    expect((await readAtStart([], [{ repo: join(made.base, "nowhere"), branch: BRANCH }, { repo: made.repo, branch: BRANCH }])).committed.map(issueIn)).toEqual([null, issueNamed(7)]);
    expect(said).toEqual([]);
  });

  it("is asked of no branch where the daemon keeps none with the work item, and where another work item of the repository holds the name, archived or not, and is asked where one of another repository does (I3)", () => {
    const held = (id: number, branch: string | null, repository = 1, archivedAt: number | null = null) => ({ repository: { id: repository, folder: `/repository-${String(repository)}` }, item: { id, branch, archivedAt } }) as unknown as Held;
    const work = held(1, BRANCH);
    const asked = { repo: "/repository-1", branch: BRANCH };
    expect([[work], [work, held(2, "owlery/other")], [work, held(2, BRANCH, 2)], [work, held(2, BRANCH)], [work, held(2, BRANCH, 1, 5)]].map((all) => branchToAsk(work, all))).toEqual([asked, asked, asked, null, null]);
    expect(branchToAsk(held(1, null), [held(1, null)])).toBeNull();
  });
});

describe("the records a branch holds", () => {
  it("read as the same files on disk do: the decisions, the question of the batch, the step, the lines not read of the record and of the routing, the frame, the rounds, the gate's run and the verdict (B1, B5)", async () => {
    const [commit, base, fence] = ["a".repeat(40), "b".repeat(40), "```"];
    const routing = `${directory("1-work", "owlery/full", 7)[ROUTING]!}\n${fence}aicd\nroute: nowhere\n${fence}\n`;
    const text = withStep(withBatchQuestion(decision("Leave the phone out."), { asks: "May it push?", grounds: "A push needs approval.", sets: null }), { does: "Buy the name.", how: "At the registrar.", grounds: "docs/name.md.", by: null });
    const files = {
      [ROUTING]: routing,
      [RECORD]: `${text}\n${fence}aicd\ndecision: nine\n${fence}\n`,
      "agentory/threads/1-work/frame/design.md": "# Design\n",
      "agentory/threads/1-work/trail/rounds/round-1.md": "# Round 1\n",
      "agentory/threads/1-work/trail/rounds/round-01.md": "# Round 1\n",
      "agentory/threads/1-work/trail/rounds/old/round-2.md": "# Round 2\n",
      "agentory/threads/1-work/trail/gate.md": `${fence}aicd\nrun: ${commit} against ${base}\n${fence}\n`,
      "agentory/threads/1-work/inspection.md": `${fence}aicd\ntarget: ${commit} against main\nVerdict: cleared\n${fence}\n`,
    };
    const branch = branched("owlery/full", files);
    const disk = join(made.base, "disk");
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(disk, path)), { recursive: true });
      writeFileSync(join(disk, path), content);
    }
    const read = await recordsOf(branch);
    expect(read).toEqual(readRecords(filesOnDisk(join(disk, "agentory/threads/1-work"))));
    expect(read).toMatchObject({ record: { decisions: [{ id: 1 }], questions: [{ id: 2 }], steps: [{ id: 3 }], refusals: [{ why: expect.any(String) }] }, routeUnread: [{ why: expect.any(String) }], recorded: { framed: true, rounds: 1, gate: commit, verdict: { is: "cleared", commit } } });
  });

  it("are those of the commit asked for, though the branch moved on, and hold no text of a file that was not asked for, such as the issue in a pass (B4, B9)", async () => {
    const branch = branched("owlery/moved", { [ROUTING]: directory("1-work", "owlery/moved", 7)[ROUTING]!, [ISSUE]: issueText(7), [RECORD]: decision("First.") });
    const first = git(made.repo, "rev-parse", branch).trim();
    git(made.repo, "checkout", "--quiet", branch);
    writeFileSync(join(made.repo, RECORD), decision("Second."));
    git(made.repo, "commit", "--quiet", "--all", "-m", "second");
    git(made.repo, "checkout", "--quiet", "main");
    expect(await recordsOf(branch, first)).toMatchObject({ record: { decisions: [{ decided: "First." }] } });
    expect(await recordsOf(branch)).toMatchObject({ record: { decisions: [{ decided: "Second." }] } });
    const files = await filesOf(branch);
    expect(() => files?.text(ISSUE_FILE)).toThrow("issue.md was not read from the branch");
  });

  it("are none where the record is missing or a link, and one line that says why where it holds more than the daemon reads of a file (B6)", async () => {
    const named = (branch: string) => ({ [ROUTING]: directory("1-work", branch, 7)[ROUTING]! });
    const none = { decisions: [], questions: [], steps: [] };
    expect(await recordsOf(branched("owlery/no-record", named("owlery/no-record")))).toMatchObject({ record: none, recorded: NOTHING_RECORDED });
    // The link leads to a record, which the daemon does not read through it.
    const linked = branched("owlery/linked", { ...named("owlery/linked"), "elsewhere.md": decision("Elsewhere.") });
    git(made.repo, "checkout", "--quiet", linked);
    symlinkSync("../../../elsewhere.md", join(made.repo, RECORD));
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "link");
    git(made.repo, "checkout", "--quiet", "main");
    expect(await recordsOf(linked)).toMatchObject({ record: none });
    const large = branched("owlery/large", { ...named("owlery/large"), [RECORD]: `${decision("Large.")}${"x".repeat(REPOSITORY_FILE_BYTES)}` });
    expect(await recordsOf(large)).toMatchObject({ record: { cannotRead: `decisions.md holds more than the ${String(REPOSITORY_FILE_BYTES)} bytes Owlery reads of such a file` } });
  });

  it("are not said by a commit with no directory or more than one that names the branch, and the read throws where the branch is gone, where git lacks the bytes of a record and where it is cut (B5)", async () => {
    expect(await recordsOf(branched("owlery/none", directory("1-work", BRANCH, 7)))).toBeNull();
    expect(await recordsOf(branched("owlery/both", { ...directory("1-work", "owlery/both", 7), ...directory("2-again", "owlery/both", 7) }))).toBeNull();
    await expect(filesOf("owlery/never")).rejects.toThrow();
    await expect(branchRecord({ repo: made.repo, branch: BRANCH }, RECORD_TEXTS, AbortSignal.abort())).rejects.toThrow();
    const lacking = branched("owlery/lacking", { [ROUTING]: directory("1-work", "owlery/lacking", 7)[ROUTING]!, [RECORD]: decision("Lost.") });
    const object = git(made.repo, "rev-parse", `${lacking}:${RECORD}`).trim();
    rmSync(join(made.repo, ".git", "objects", object.slice(0, 2), object.slice(2)));
    await expect(filesOf(lacking)).rejects.toThrow(`git holds no bytes of ${RECORD}`);
  });
});

describe("the reads of the daemon's start", () => {
  /** What the start read, with the issue each branch's files name in place of the files. */
  const started = async (...given: Parameters<typeof readAtStart>) => {
    const { records, committed } = await readAtStart(...given);
    return { records, issues: committed.map(issueIn) };
  };

  it("read a store and a branch of one repository side by side, so neither takes the other's time (I5)", async () => {
    const said = logged();
    const base = join(made.base, "met");
    mkdirSync(base);
    // Git answers for the store's commit only once it was asked for the branch's, and for the branch's only once it was asked for the store's.
    const held = heldGit(base, `[ "$1" = ls-tree ] && { case "$4" in refs/heads/*) mine=branch other=store ;; *) mine=store other=branch ;; esac; touch '${base}/'$mine; while [ ! -e '${base}/'$other ] && [ -e "$0" ]; do sleep 0.02; done; false; }`);
    try {
      expect(await started([store("met-store")], [{ repo: made.repo, branch: BRANCH }])).toEqual({ records: [{ record: "agentory/threads/1-work", issue: issueNamed(7) }], issues: [issueNamed(7)] });
    } finally {
      held.release();
    }
    expect(said).toEqual([]);
  });

  it("end at one limit where git answers for neither the stores nor the branches of a repository, with a line of the log for each kind, while the branch of another repository is read (I5)", async () => {
    const said = logged();
    const other = temporaryRepository();
    git(other.repo, "fetch", "--quiet", made.repo, `${BRANCH}:${BRANCH}`);
    const held = heldGit(other.base, `[ "$(pwd -P)" = '${made.repo}' ]`);
    try {
      const branches = [made.repo, made.repo, other.repo].map((repo) => ({ repo, branch: BRANCH }));
      expect(await started([store("cut-store")], branches, 2_000)).toEqual({ records: [{ record: null, issue: null }], issues: [null, null, issueNamed(7)] });
      expect(held.waiting()).toBe(true);
    } finally {
      held.release();
      other.remove();
    }
    expect(said).toEqual([
      "the records of 1 archived work items were not read in 2000 ms, so those work items have none until a later start of the daemon reads them",
      "the records of 2 work items whose folders are gone were not read from their branches in 2000 ms, so those work items start with none: while their folders are gone, a later start of the daemon tries again, and so does a pass over the work items for one that is not archived, but for its issue",
    ]);
    // Nothing of the cut read stays, so a later start reads both.
    rmSync(join(made.base, "cut-store"), { recursive: true });
    expect(await started([store("cut-store")], [{ repo: made.repo, branch: BRANCH }])).toEqual({ records: [{ record: "agentory/threads/1-work", issue: issueNamed(7) }], issues: [issueNamed(7)] });
  });
});
