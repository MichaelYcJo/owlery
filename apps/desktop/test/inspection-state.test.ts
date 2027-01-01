// layer: process
// The inspection a work item's branch holds at its head commit, as the daemon reads
// it: `cleared`, `lapsed` or none, from git and the committed records alone.
// Each case commits the records to a temporary repository as the daemon's
// writers write them (`inspection-records.ts#gateText` and `#inspectionText`), and
// no case starts an agent or reaches a remote. One group runs the pull request
// check from the tree with `python3` beside the daemon's reading, on the
// closing records the two read alike (#1189): one case asks the check's list
// and the daemon's about each name, and one runs both readings end to end.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type RouteAnswer, routingText } from "../src/daemon/chain/routing";
import { recordsOnlyFixes, roundBase, standingOf } from "../src/daemon/chain/standing";
import { readRoundRecord } from "../src/daemon/round-record";
import { batchRecordText } from "../src/daemon/comment-batch";
import { closingRecord, stepOwed } from "../src/daemon/chain/step";
import { withDecision, withQuestion, withStageQuestion } from "../src/daemon/decision-record-text";
import { MARKER } from "../src/shared/protocol-repository";
import { gateText } from "../src/daemon/inspection-records";
import { routeAt, workItemInspection } from "../src/daemon/inspection-state";
import { type Workflow, WorkflowRefusal } from "../src/daemon/workflow";
import type { WorkflowReader } from "../src/daemon/workflow-choice";
import { closeFinding, commitInspection, inspectionWith, roundRecord } from "./chain-roles";
import { type Cleanups, commitAll, head, write } from "./chain-work-item";
import { ownPath } from "./own-repository";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { bytecode, check, featureBuild, REFUSED_CALLS, runsTheCheck } from "./pr-check-cases";
import { world } from "./worlds";

runsTheCheck(__filename);

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const NAME = "1795396351-cleared-work";
const DIRECTORY = `agentory/threads/${NAME}`;
const BRANCH = "feat/cleared-work";
const INSPECTION = `${DIRECTORY}/inspection.md`;
const HEADING = (round: number): string => `# Review round ${String(round)}: ${NAME}`;
/** How many more times the read of a head starts git for each further round record it holds: the one `git cat-file` of the record's text. */
const GIT_STARTS_PER_RECORD = 1;
/**
 * A repository whose `main` holds the records root, checked out on a branch
 * that adds a source file and then the records of a chain that cleared it
 * (`chain-roles.ts#commitInspection`), with the options that helper takes.
 * `before` commits what the branch holds before the records, and `against`
 * gives, from the commit of `main` the branch left, the word the verdict's
 * `target:` line names the base by.
 */
function clearedBranch({ against, ...options }: { inspection?: boolean; verdict?: string; target?: string; route?: RouteAnswer; before?: (repo: string) => void; against?: (base: string) => string } = {}) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const repo = made.repo;
  write(repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
  write(repo, "agentory/config.json", `${JSON.stringify({ "Record language": "English" }, null, 2)}\n`);
  write(repo, ".gitignore", "ignored.log\n");
  const base = commitAll(repo, "chore: add the place for work records");
  git(repo, "checkout", "--quiet", "-b", BRANCH);
  write(repo, "feature.txt", "A greeting\n");
  commitAll(repo, "feat: greet");
  options.before?.(repo);
  const gate = commitInspection(repo, { workItem: NAME, branch: BRANCH, base, ...options, ...(against === undefined ? {} : { against: against(base) }) });
  const item = { worktree: repo, branch: BRANCH, baseBranch: "main", baseCommit: base };
  return { repo, base, gate, item, inspection: () => workItemInspection(item, head(repo)) };
}

/** Commits a change of `feature.txt` in the folder, and gives the commit. */
function commitSource(folder: string, text = "A greeting.\n"): string {
  writeFileSync(join(folder, "feature.txt"), text);
  return commitAll(folder, "fix: end the greeting");
}

/** The sentence of an inspection a commit changed a path after. */
const changedAfter = (path: string, gate: string): string => `\`${path}\` changed after the cleared commit \`${gate.slice(0, 7)}\`.`;

describe("the inspection a branch's head holds", () => {
  it("is cleared, with the cleared commit whole, where the head holds an inspection of the gate's commit and only closing records were committed after it, and stays so after a commit that changes the inspection below its block", async () => {
    const { repo, gate, inspection } = clearedBranch();
    expect(await inspection()).toEqual({ state: "cleared", commit: gate, why: null });
    // Only closing records follow the cleared commit: the gate's record and the inspection.
    expect(git(repo, "diff", "--name-only", gate, "HEAD").trim().split("\n")).toEqual([`${DIRECTORY}/inspection.md`, `${DIRECTORY}/trail/gate.md`]);
    write(repo, INSPECTION, `${git(repo, "show", `HEAD:${INSPECTION}`)}\nThe inspector's notes end here.\n`);
    commitAll(repo, "docs: note below the verdict");
    expect(await inspection()).toEqual({ state: "cleared", commit: gate, why: null });
    write(repo, `${DIRECTORY}/trail/refusals.md`, "# Refusals\n");
    commitAll(repo, "chore: record the refusals");
    expect(await inspection()).toEqual({ state: "cleared", commit: gate, why: null });
  });

  it("reads the order against the base round 1's record names, whatever base the work item stores, and the inspection holds, and reads a merge of that base after the inspection against it too", async () => {
    const { repo, gate, base } = clearedBranch();
    // The work item stores another base than the one its first round read the branch against, as after the branch was moved.
    git(repo, "branch", "develop", base);
    const item = { worktree: repo, branch: BRANCH, baseBranch: "develop", baseCommit: base };
    expect((await standingOf(repo, join(repo, DIRECTORY), head(repo), roundBase(item.baseBranch, item.baseCommit, head(repo)), "head")).base).toBe("main");
    expect(await workItemInspection(item, head(repo))).toEqual({ state: "cleared", commit: gate, why: null });
    // `main` gains a file and the branch merges it: read against `main`, the head holds the file as the base holds it, and the gate is owed; read against `develop`, the file would be the branch's own change.
    git(repo, "checkout", "--quiet", "main");
    write(repo, "other.txt", "Another file\n");
    commitAll(repo, "feat: another file");
    git(repo, "checkout", "--quiet", BRANCH);
    git(repo, "merge", "--quiet", "--no-edit", "main");
    expect(await workItemInspection(item, head(repo))).toEqual({ state: "lapsed", commit: gate, why: `The broad gate is owed after the cleared commit \`${gate.slice(0, 7)}\`.` });
  });

  it("is lapsed, with the cleared commit and the first path that differs, after a commit that changes a source file, one that changes decisions.md, and one that adds a round record", async () => {
    const histories: [string, (repo: string) => void][] = [
      ["feature.txt", (repo) => commitSource(repo)],
      [
        `${DIRECTORY}/decisions.md`,
        (repo) => {
          write(repo, `${DIRECTORY}/decisions.md`, `# Decisions and questions: ${NAME}\n`);
          commitAll(repo, "chore: record a decision");
        },
      ],
      [
        `${DIRECTORY}/trail/rounds/round-2.md`,
        (repo) => {
          write(repo, `${DIRECTORY}/trail/rounds/round-2.md`, roundRecord(HEADING(2), `${head(repo)}, fixes ${head(repo)}..${head(repo)}`));
          commitAll(repo, "chore: record review round 2");
        },
      ],
    ];
    for (const [path, commit] of histories) {
      const { repo, gate, inspection } = clearedBranch();
      commit(repo);
      expect(await inspection(), path).toEqual({ state: "lapsed", commit: gate, why: changedAfter(path, gate) });
    }
  });

  it("is lapsed after a merge of a base that gained a commit until the gate runs at the merge, and cleared at the commit the inspector cleared once it has, with no round owed for the base's commit; and lapsed after a merge commit that itself changes a source file, naming the merge whose resolution changed it", async () => {
    const merged = clearedBranch();
    git(merged.repo, "checkout", "--quiet", "main");
    write(merged.repo, "other.txt", "Another file\n");
    commitAll(merged.repo, "feat: another file");
    git(merged.repo, "checkout", "--quiet", BRANCH);
    git(merged.repo, "merge", "--quiet", "--no-edit", "main");
    expect(git(merged.repo, "rev-list", "--parents", "-n", "1", "HEAD").trim().split(" ")).toHaveLength(3);
    // The head holds `other.txt` as the base holds it, so no path lapses the inspection, and the order owes the gate at the merge.
    expect(await merged.inspection()).toEqual({ state: "lapsed", commit: merged.gate, why: `The broad gate is owed after the cleared commit \`${merged.gate.slice(0, 7)}\`.` });
    write(merged.repo, `${DIRECTORY}/trail/gate.md`, gateText(git(merged.repo, "show", `HEAD:${DIRECTORY}/trail/gate.md`), NAME, { head: head(merged.repo), base: git(merged.repo, "rev-parse", "main").trim() }));
    commitAll(merged.repo, "chore: record the broad gate's run");
    expect(await merged.inspection()).toEqual({ state: "cleared", commit: merged.gate, why: null });

    const edited = clearedBranch();
    git(edited.repo, "checkout", "--quiet", "main");
    write(edited.repo, "other.txt", "Another file\n");
    commitAll(edited.repo, "feat: another file");
    git(edited.repo, "checkout", "--quiet", BRANCH);
    git(edited.repo, "merge", "--quiet", "--no-commit", "--no-ff", "main");
    writeFileSync(join(edited.repo, "feature.txt"), "A greeting, edited in the merge\n");
    git(edited.repo, "add", "feature.txt");
    git(edited.repo, "commit", "--quiet", "--no-edit");
    expect(git(edited.repo, "rev-list", "--parents", "-n", "1", "HEAD").trim().split(" ")).toHaveLength(3);
    const merge = head(edited.repo);
    expect(await edited.inspection()).toEqual({ state: "lapsed", commit: edited.gate, why: `The resolution of merge \`${merge.slice(0, 7)}\` changed \`feature.txt\` after the cleared commit \`${edited.gate.slice(0, 7)}\`.` });
  });

  it("is lapsed once the base gains a file of another branch that the cleared commit had taken back, and names the file and the base, where the head holds no run of the broad gate and the base names no check that runs it (S9 of #1948)", async () => {
    const { repo, gate, inspection } = clearedBranch({
      against: (base) => `main@${base}`,
      before: (at) => {
        git(at, "checkout", "--quiet", "-b", "other", "main");
        write(at, "other.txt", "Work of the other branch\n");
        commitAll(at, "feat: the other branch's file");
        git(at, "checkout", "--quiet", BRANCH);
        git(at, "merge", "--quiet", "--no-edit", "other");
        rmSync(join(at, "other.txt"));
        commitAll(at, "refactor: take the other branch's file out");
      },
    });
    rmSync(join(repo, DIRECTORY, "trail/gate.md"));
    commitAll(repo, "chore: take the broad gate's record out");
    expect(await inspection()).toEqual({ state: "lapsed", commit: gate, why: `The broad gate is owed after the cleared commit \`${gate.slice(0, 7)}\`.` });
    git(repo, "checkout", "--quiet", "main");
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", "other");
    git(repo, "checkout", "--quiet", BRANCH);
    expect(await inspection()).toEqual({ state: "lapsed", commit: gate, why: `The base's \`other.txt\` changed after the cleared commit \`${gate.slice(0, 7)}\` forked from it, and the head does not hold the base's content there.` });
  });

  it("is lapsed after two commits of which the second takes the first back, and says which step the order owes, since no path differs from the cleared commit: the gate, whose run the two commits follow, as the pull request check's gate arm walks them, and no verifying round, since the two are small by count", async () => {
    const { repo, gate, inspection } = clearedBranch();
    commitSource(repo);
    commitSource(repo, "A greeting\n");
    expect(git(repo, "diff", "--name-only", gate, "HEAD").trim().split("\n")).toEqual([`${DIRECTORY}/inspection.md`, `${DIRECTORY}/trail/gate.md`]);
    expect(await inspection()).toEqual({ state: "lapsed", commit: gate, why: `The broad gate is owed after the cleared commit \`${gate.slice(0, 7)}\`.` });
  });

  it("is lapsed where the routing the cleared commit held takes no inspection, as records written by hand can, and says that the route takes none", async () => {
    const { gate, inspection } = clearedBranch({ route: { route: "review", destination: "stop", answered: "2026-11-29" } });
    expect(await inspection()).toEqual({ state: "lapsed", commit: gate, why: `The work item's route takes no inspection, so the order owes none after the cleared commit \`${gate.slice(0, 7)}\`.` });
  });

  it("is lapsed where the routing the cleared commit held leaves the route to the orchestrator with no judgment, as records written by hand can, and says that the orchestrator's judgment of the route is owed on the branch as it stands", async () => {
    const { gate, inspection } = clearedBranch({ route: { route: "left", destination: "pull-request", answered: "2026-11-29" } });
    expect(await inspection()).toEqual({ state: "lapsed", commit: gate, why: "The route was left to the orchestrator, and its judgment is owed on the branch as it stands." });
  });

  it("is lapsed under `Review` `straight to the PR`, which owes no round, where a commit of the branch's own removes the file the work added and the gate runs after it, and names the file, since the head holds the path as the base does only because the commit took the work's change back", async () => {
    const { repo, base, gate, inspection } = clearedBranch({ route: { route: "inspection", destination: "pull-request", answered: "2026-11-29" } });
    git(repo, "rm", "--quiet", "feature.txt");
    commitAll(repo, "revert: drop the greeting");
    write(repo, `${DIRECTORY}/trail/gate.md`, gateText(git(repo, "show", `HEAD:${DIRECTORY}/trail/gate.md`), NAME, { head: head(repo), base }));
    commitAll(repo, "chore: record the broad gate's run");
    expect(await inspection()).toEqual({ state: "lapsed", commit: gate, why: changedAfter("feature.txt", gate) });
  });

  it("is lapsed where the head holds an open question that the cleared commit held too, as records written by hand can, and says that the work item waits for its answers", async () => {
    const { repo, gate, inspection } = clearedBranch({
      before: (folder) => {
        write(folder, `${DIRECTORY}/decisions.md`, withQuestion(`# Decisions and questions: ${NAME}\n\n`, { asks: "May the pass change the protocol?", grounds: "The frame names no such change.", by: "proofer", options: [], default: null }));
        commitAll(folder, "chore: record a question");
      },
    });
    expect(git(repo, "diff", "--name-only", gate, "HEAD").trim().split("\n")).toEqual([`${DIRECTORY}/inspection.md`, `${DIRECTORY}/trail/gate.md`]);
    expect(await inspection()).toEqual({ state: "lapsed", commit: gate, why: `The work item waits for the answers to its open questions after the cleared commit \`${gate.slice(0, 7)}\`.` });
  });

  it("is lapsed where the head holds a stage's question with no ruling that the cleared commit held too, says that the orchestrator's ruling is owed, and reads no ruling the worktree alone holds, and is cleared where the head holds the ruling (#1969, Q17)", async () => {
    const asked = withStageQuestion("", { asks: "Which store holds the drafts?", grounds: "The frame names none.", by: "proofer", at: { stage: "round", number: 1 }, options: [], default: null });
    const ruled = withDecision(asked, { kind: "chosen", decided: "The draft store.", grounds: "On question 1: it is the easiest to undo.", by: "orchestrator" });
    const holding = (text: string) =>
      clearedBranch({
        before: (folder) => {
          write(folder, `${DIRECTORY}/decisions.md`, text);
          commitAll(folder, "chore: record a question of a stage");
        },
      });
    const { repo, gate, inspection } = holding(asked);
    const lapsed = { state: "lapsed", commit: gate, why: `The orchestrator's ruling on a stage's question is owed after the cleared commit \`${gate.slice(0, 7)}\`.` };
    expect(await inspection()).toEqual(lapsed);
    write(repo, `${DIRECTORY}/decisions.md`, ruled);
    expect(await inspection()).toEqual(lapsed);
    const settled = holding(ruled);
    expect(await settled.inspection()).toEqual({ state: "cleared", commit: settled.gate, why: null });
  });

  it("is lapsed where the routing the cleared commit held names a crafter and no round record stands, as records written by hand can, and says that the build of the plan's open phase is owed, or a plan where none stands and nothing is built (Scope item 11 of #54)", async () => {
    /** A branch whose commit holds a routing that names a crafter, the files given and no round record, with the gate's run and a cleared inspection of that commit after it. */
    const handWritten = (files: Record<string, string>): { gate: string; inspection: () => ReturnType<typeof workItemInspection> } => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const repo = made.repo;
      write(repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
      const base = commitAll(repo, "chore: add the place for work records");
      git(repo, "checkout", "--quiet", "-b", BRANCH);
      write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, "2026-11-30", null, { route: "inspection", destination: "stop", answered: "2026-11-30" }).replace("| Implementation | the session |", "| Implementation | crafter |"));
      for (const [path, text] of Object.entries(files)) write(repo, path, text);
      const gate = commitAll(repo, "chore: record the frame by hand");
      write(repo, `${DIRECTORY}/trail/gate.md`, gateText(null, NAME, { head: gate, base }));
      commitAll(repo, "chore: record the broad gate's run");
      write(repo, INSPECTION, inspectionWith(null, NAME, 1, `${gate} against main`));
      commitAll(repo, "chore: record the inspector's verdict");
      const item = { worktree: repo, branch: BRANCH, baseBranch: "main", baseCommit: base };
      return { gate, inspection: () => workItemInspection(item, head(repo)) };
    };
    const planned = handWritten({ "feature.txt": "A greeting\n", [`${DIRECTORY}/frame/plan.md`]: "# Plan\n\n## Phases\n\n| Phase | Status |\n|---|---|\n| 1 | `0123abcd` |\n| 2 |  |\n" });
    expect(await planned.inspection()).toEqual({ state: "lapsed", commit: planned.gate, why: `The build of phase 2 is owed after the cleared commit \`${planned.gate.slice(0, 7)}\`.` });
    const unplanned = handWritten({});
    expect(await unplanned.inspection()).toEqual({ state: "lapsed", commit: unplanned.gate, why: `A plan for the crafter to build to is owed after the cleared commit \`${unplanned.gate.slice(0, 7)}\`.` });
    // A batch of the person's line comments with a comment open is owed its pass before the build (#65, design H5).
    const batch = batchRecordText({ workItem: NAME, batch: 1, sent: "2026-11-30", head: "c".repeat(40), comments: [{ source: { kind: "branch" }, sides: { from: "index", to: "worktree" }, path: "feature.txt", side: "new", first: 1, last: 1, lines: [{ kind: "added", text: "A greeting" }], text: "End it with a full stop." }] });
    const commented = handWritten({ "feature.txt": "A greeting\n", [`${DIRECTORY}/trail/comments/batch-1.md`]: batch });
    expect(await commented.inspection()).toEqual({ state: "lapsed", commit: commented.gate, why: `The pass of the person's line comments, batch 1, is owed after the cleared commit \`${commented.gate.slice(0, 7)}\`.` });
  });

  it("is lapsed where a record of the head does not read, and says what the reader refuses", async () => {
    const { repo, gate, inspection } = clearedBranch();
    write(repo, `${DIRECTORY}/trail/rounds/round-2.md`, "# Review round 2\n\nNo round block.\n");
    commitAll(repo, "chore: record review round 2");
    const read = await inspection();
    expect(read).toMatchObject({ state: "lapsed", commit: gate });
    expect(read?.why).toMatch(new RegExp(`^The records at the head do not read: the reader refuses ${DIRECTORY}/trail/rounds/round-2\\.md: no round block: .*\\.$`, "u"));
  });

  it("counts only what a commit holds: an inspection the worktree holds and no commit does is none, and an edit, an untracked file, an ignored file and an open question that no commit holds leave an inspection cleared", async () => {
    const uninspected = clearedBranch({ inspection: false });
    write(uninspected.repo, INSPECTION, inspectionWith(null, NAME, 1, `${uninspected.gate} against main`));
    expect(await uninspected.inspection()).toBeNull();

    const { repo, gate, inspection } = clearedBranch();
    writeFileSync(join(repo, "feature.txt"), "An edit nobody committed\n");
    write(repo, "untracked.txt", "A file git does not track\n");
    write(repo, "ignored.log", "A file git ignores\n");
    write(repo, `${DIRECTORY}/decisions.md`, withQuestion(`# Decisions and questions: ${NAME}\n\n`, { asks: "May the pass change the protocol?", grounds: "The frame names no such change.", by: "proofer", options: [], default: null }));
    expect(git(repo, "status", "--porcelain", "--untracked-files=all", "--ignored").split("\n").filter((line) => line !== "").sort()).toEqual([" M feature.txt", "!! ignored.log", `?? ${DIRECTORY}/decisions.md`, "?? untracked.txt"]);
    expect(await inspection()).toEqual({ state: "cleared", commit: gate, why: null });
  });

  it("is none where the head holds no inspection, where the newest verdict block is withheld or undecided, where the reader refuses a line of the inspection, and on a branch reset to the commit before the inspection", async () => {
    expect(await clearedBranch({ inspection: false }).inspection()).toBeNull();
    expect(await clearedBranch({ verdict: "withheld reason: x" }).inspection()).toBeNull();
    expect(await clearedBranch({ verdict: "undecided question: May it?" }).inspection()).toBeNull();
    // An inspection followed by a withheld verdict: the newest block decides.
    const withheld = clearedBranch();
    write(withheld.repo, INSPECTION, inspectionWith(git(withheld.repo, "show", `HEAD:${INSPECTION}`), NAME, 2, `${withheld.gate} against main`, "withheld reason: x"));
    commitAll(withheld.repo, "chore: record the inspector's verdict");
    expect(await withheld.inspection()).toBeNull();

    const refused = clearedBranch();
    write(refused.repo, INSPECTION, git(refused.repo, "show", `HEAD:${INSPECTION}`).replace("Verdict: cleared\n", "Verdict: cleared\ngate: passed\n"));
    commitAll(refused.repo, "chore: write a line the reader refuses");
    expect(await refused.inspection()).toBeNull();

    const reset = clearedBranch();
    expect(await reset.inspection()).toMatchObject({ state: "cleared" });
    git(reset.repo, "reset", "--quiet", "--hard", "HEAD~1");
    expect(await reset.inspection()).toBeNull();
  });

  it("is none for a work item whose worktree holds no directory that names its branch, and for one whose worktree holds two", async () => {
    const { repo, item } = clearedBranch();
    expect(await workItemInspection({ ...item, branch: "feat/another" }, head(repo))).toBeNull();
    write(repo, "agentory/threads/1795396352-twin/routing.md", routingText("1795396352-twin", BRANCH, "2026-11-23"));
    expect(await workItemInspection(item, head(repo))).toBeNull();
  });

  it("is lapsed where the inspection names a commit the head does not hold, and where it names no commit of the repository, and says so", async () => {
    // The commit the inspection names stands on another branch of the same repository.
    const made = clearedBranch({ inspection: false });
    git(made.repo, "checkout", "--quiet", "-b", "aside", "main");
    write(made.repo, "aside.txt", "Aside\n");
    const aside = commitAll(made.repo, "feat: aside");
    git(made.repo, "checkout", "--quiet", BRANCH);
    write(made.repo, INSPECTION, inspectionWith(null, NAME, 1, `${aside} against main`));
    commitAll(made.repo, "chore: record the inspector's verdict");
    expect(await made.inspection()).toEqual({ state: "lapsed", commit: aside, why: `The branch no longer holds the cleared commit \`${aside.slice(0, 7)}\`.` });
    // The order reads no path of an inspection the head does not hold, and owes the inspection on the gate's commit.
    const read = await standingOf(made.repo, join(made.repo, DIRECTORY), head(made.repo), "main", "head");
    expect([read.clearedCommit, read.sinceCleared, stepOwed(read)]).toEqual([aside, null, { is: "inspection", round: 1, commit: made.gate, run: 2, owed: [] }]);

    const none = "d".repeat(40);
    const nowhere = clearedBranch({ target: none });
    expect(await nowhere.inspection()).toEqual({ state: "lapsed", commit: none, why: `The repository holds no cleared commit \`${none.slice(0, 7)}\`.` });
  });

  it("reads a small last fix pass as cleared where the newest verdict confirms its close, whoever wrote the records, and as lapsed, owing the verifying round, where a cleared verdict confirms none, and over the bound as lapsed whatever the verdict confirms, and leaves a merge of the base out of the count (S9, S8)", async () => {
    /** A branch whose round 1 left finding 1, closed `fixed` by a commit of `feature.txt`, then the gate's run and a cleared verdict on the head with the confirms lines given; `config` is the records root's `config.json`. */
    const fixedBranch = (confirms: string[], config: Record<string, unknown> = { "Record language": "English" }, onBranch: Record<string, unknown> | null = null) => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const repo = made.repo;
      write(repo, "agentory/README.md", `${MARKER}\n`);
      write(repo, "agentory/config.json", `${JSON.stringify(config, null, 2)}\n`);
      const base = commitAll(repo, "chore: add the place for work records");
      git(repo, "checkout", "--quiet", "-b", BRANCH);
      // `onBranch` is the `config.json` the branch commits before round 1's target, so the head holds another key than the base.
      if (onBranch !== null) write(repo, "agentory/config.json", `${JSON.stringify(onBranch, null, 2)}\n`);
      write(repo, "feature.txt", "A greeting\n");
      write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, "2026-11-23"));
      const target = commitAll(repo, "feat: greet");
      const record = `${DIRECTORY}/trail/rounds/round-1.md`;
      write(repo, record, roundRecord(HEADING(1), `${target} against main`, [1]));
      commitAll(repo, "chore: record review round 1");
      const fix = commitSource(repo);
      closeFinding(repo, record, 1, `fixed ${fix}`);
      const gate = commitAll(repo, "chore: record the fix pass of round 1");
      write(repo, `${DIRECTORY}/trail/gate.md`, gateText(null, NAME, { head: gate, base }));
      commitAll(repo, "chore: record the broad gate's run");
      write(repo, INSPECTION, inspectionWith(null, NAME, 1, `${gate} against main`, "cleared", confirms));
      commitAll(repo, "chore: record the inspector's verdict");
      return { repo, gate, read: () => workItemInspection({ worktree: repo, branch: BRANCH, baseBranch: "main", baseCommit: base }, head(repo)) };
    };
    const confirmed = fixedBranch(["round-1#1"]);
    expect(await confirmed.read()).toEqual({ state: "cleared", commit: confirmed.gate, why: null });
    // A cleared verdict with no confirms line, as a pane's session of an earlier build may write one.
    const unconfirmed = fixedBranch([]);
    expect(await unconfirmed.read()).toEqual({ state: "lapsed", commit: unconfirmed.gate, why: `The verdict that cleared \`${unconfirmed.gate.slice(0, 7)}\` holds no \`confirms:\` line for \`round-1#1\`, so Review round 2, the verifying round, is owed.` });
    const over = fixedBranch(["round-1#1"], { "Record language": "English", "Small change": { lines: 1 } });
    expect(await over.read()).toEqual({ state: "lapsed", commit: over.gate, why: `Review round 2 is owed after the cleared commit \`${over.gate.slice(0, 7)}\`.` });
    // The count reads `Small change` as the head holds it: not the base's key, and not an edit of the worktree's file that no commit holds.
    const overOnBranch = fixedBranch(["round-1#1"], { "Record language": "English" }, { "Record language": "English", "Small change": { lines: 1 } });
    expect(await overOnBranch.read()).toMatchObject({ state: "lapsed", why: `Review round 2 is owed after the cleared commit \`${overOnBranch.gate.slice(0, 7)}\`.` });
    write(confirmed.repo, "agentory/config.json", `${JSON.stringify({ "Record language": "English", "Small change": { lines: 1 } }, null, 2)}\n`);
    expect(await confirmed.read()).toEqual({ state: "cleared", commit: confirmed.gate, why: null });
    git(confirmed.repo, "checkout", "--quiet", "--", "agentory/config.json");
    // S8: a merge of the base that brings 60 lines of another file is left out of the count, so the merge owes the gate and no round.
    git(confirmed.repo, "checkout", "--quiet", "main");
    write(confirmed.repo, "other.txt", Array.from({ length: 60 }, (_, line) => `line ${String(line)}\n`).join(""));
    commitAll(confirmed.repo, "feat: another file");
    git(confirmed.repo, "checkout", "--quiet", BRANCH);
    git(confirmed.repo, "merge", "--quiet", "--no-edit", "main");
    const merged = await standingOf(confirmed.repo, join(confirmed.repo, DIRECTORY), head(confirmed.repo), "main", "head");
    expect([merged.count?.small, merged.count?.paths, stepOwed(merged).is]).toEqual([true, ["feature.txt"], "gate"]);
    expect(await confirmed.read()).toEqual({ state: "lapsed", commit: confirmed.gate, why: `The broad gate is owed after the cleared commit \`${confirmed.gate.slice(0, 7)}\`.` });
  });

  it("takes as a records-only fix a finding whose location lines all stand in the work item's directory and whose fixed commit changed only paths there, and no other fixed finding (S5)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const repo = made.repo;
    write(repo, "agentory/README.md", `${MARKER}\n`);
    commitAll(repo, "chore: add the place for work records");
    git(repo, "checkout", "--quiet", "-b", BRANCH);
    write(repo, "feature.txt", "A greeting\n");
    const target = commitAll(repo, "feat: greet");
    const notes = `${DIRECTORY}/notes.md`;
    write(repo, notes, "a note\n");
    const inRecords = commitAll(repo, "docs: note the work item");
    write(repo, notes, "a note\nanother\n");
    write(repo, "feature.txt", "A greeting.\n");
    const both = commitAll(repo, "fix: note and greet");
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "fix: nothing");
    const empty = head(repo);
    const finding = (number: number, at: string, closeAt: string | null, commit: string): string =>
      [`### ${String(number)}. A note`, "", "```iadd", "severity: must", `location: \`${at}:1\``, "evidence: read", "```", "", "Why it matters: it.", "", "```iadd", `verdict: fixed ${commit}`, ...(closeAt === null ? [] : [`location: \`${closeAt}:1\``]), "answer: done.", "```", ""].join("\n");
    const record = [HEADING(1), "", "```iadd", `target: ${target} against main`, "```", "", "## Findings", "", finding(1, notes, null, inRecords), finding(2, notes, "feature.txt", inRecords), finding(3, notes, null, both), finding(4, "feature.txt", null, inRecords), finding(5, notes, notes, "f".repeat(40)), finding(6, notes, null, empty)].join("\n");
    const read = readRoundRecord(record);
    expect(read.refusals).toEqual([]);
    // 1 is a records-only fix; 2 has a close located outside, 3 a commit that changed `feature.txt` too, 4 a finding located outside, 5 a commit git does not hold, and 6 a commit that changed no path.
    expect(await recordsOnlyFixes(repo, { round: 1, target: read.target!, findings: read.findings }, DIRECTORY)).toEqual([1]);
  });

  /** A branch whose head holds `rounds` round records, each a commit of its own, then the gate's record and a cleared inspection of the last round's commit, with the work item and that commit. */
  const roundsBranch = (rounds: number) => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const repo = made.repo;
    write(repo, "agentory/README.md", `${MARKER}\n`);
    const base = commitAll(repo, "chore: add the place for work records");
    git(repo, "checkout", "--quiet", "-b", BRANCH);
    write(repo, "feature.txt", "A greeting\n");
    write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, "2026-11-23"));
    let target = commitAll(repo, "feat: greet");
    for (let round = 1; round <= rounds; round += 1) {
      write(repo, `${DIRECTORY}/trail/rounds/round-${String(round)}.md`, roundRecord(HEADING(round), round === 1 ? `${target} against main` : `${target}, fixes ${target}..${target}`));
      target = commitAll(repo, `chore: record review round ${String(round)}`);
    }
    write(repo, `${DIRECTORY}/trail/gate.md`, gateText(null, NAME, { head: target, base }));
    commitAll(repo, "chore: record the broad gate's run");
    write(repo, INSPECTION, inspectionWith(null, NAME, 1, `${target} against main`));
    commitAll(repo, "chore: record the inspector's verdict");
    return { base: made.base, item: { worktree: repo, branch: BRANCH, baseBranch: "main", baseCommit: base }, target };
  };

  /** The inspection the work item's head holds, read with a `git` before the real one on the path that notes each start in a file of `folder`, and how many times git started for it. */
  const countedRead = async (folder: string, item: Parameters<typeof workItemInspection>[0]) => {
    const at = head(item.worktree);
    const bin = join(folder, "bin");
    const noted = join(folder, "git-starts.txt");
    const path = process.env.PATH ?? "";
    mkdirSync(bin);
    writeFileSync(noted, "");
    standIn(join(bin, "git"), `echo started >> '${noted}'\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    try {
      const read = await workItemInspection(item, at);
      return { read, starts: readFileSync(noted, "utf8").split("\n").filter((line) => line !== "").length };
    } finally {
      process.env.PATH = path;
    }
  };

  it(`reads a head of 10 round records as cleared, and starts git no more than ${String(GIT_STARTS_PER_RECORD)} times more for each round record past the first`, async () => {
    const one = roundsBranch(1);
    const ten = roundsBranch(10);
    const fromOne = await countedRead(one.base, one.item);
    const fromTen = await countedRead(ten.base, ten.item);
    expect(fromOne.read).toEqual({ state: "cleared", commit: one.target, why: null });
    expect(fromTen.read).toEqual({ state: "cleared", commit: ten.target, why: null });
    // The part of the count that stands whatever the records is free to change; what each further record adds is not.
    expect(fromTen.starts - fromOne.starts, `git started ${String(fromOne.starts)} times for a head of 1 round record and ${String(fromTen.starts)} times for a head of 10`).toBeLessThanOrEqual(9 * GIT_STARTS_PER_RECORD);
  });
});

describe("the route and the skeleton a head's reading holds (`routeAt`)", () => {
  const REVIEW: RouteAnswer = { route: "review", destination: "stop", answered: "2026-12-04" };
  /** A reader that counts its reads and answers as `answer` says: a workflow of the skeleton, or a refusal, or a git failure it throws. */
  const reading = (answer: Partial<Workflow> | WorkflowRefusal | Error): { reader: WorkflowReader; reads: () => number } => {
    let reads = 0;
    const reader: WorkflowReader = () => {
      reads += 1;
      return answer instanceof Error ? Promise.reject(answer) : Promise.resolve(answer as Workflow);
    };
    return { reader, reads: () => reads };
  };

  it("reads the workflow once at a head whose routing takes no inspection, and gives the head as reviewed under the Owl Chain's skeleton where the rounds hold", async () => {
    const { item, repo } = clearedBranch({ route: REVIEW, inspection: false });
    const { reader, reads } = reading({ skeleton: "rounds-then-inspection" });
    const read = await routeAt(item, head(repo), reader);
    expect([read.skeleton, read.reviewed, reads()]).toEqual(["rounds-then-inspection", head(repo), 1]);
  });

  it("gives no `reviewed` once a commit after the round owes another, and keeps the route the routing at the head names", async () => {
    const { item, repo } = clearedBranch({ route: REVIEW, inspection: false });
    const { reader } = reading({ skeleton: "rounds-then-inspection" });
    expect((await routeAt(item, head(repo), reader)).reviewed).toBe(head(repo));
    commitSource(repo);
    const read = await routeAt(item, head(repo), reader);
    expect([read.route, read.reviewed]).toEqual([{ route: "review", destination: "stop" }, null]);
  });

  it("reads the workflow once and gives no `reviewed` where the skeleton holds no route with the routing's `Review` answer, and sends the skeleton", async () => {
    const { item, repo } = clearedBranch({ route: REVIEW, inspection: false });
    const { reader, reads } = reading({ skeleton: "inspection-alone" });
    const read = await routeAt(item, head(repo), reader);
    expect([read.skeleton, read.reviewed, reads()]).toEqual(["inspection-alone", null, 1]);
  });

  it("reads the workflow once and gives no skeleton and no `reviewed` where the choice or the file does not read", async () => {
    const { item, repo } = clearedBranch({ route: REVIEW, inspection: false });
    const { reader, reads } = reading(new WorkflowRefusal("the workflow does not read"));
    const read = await routeAt(item, head(repo), reader);
    expect([read.skeleton, read.reviewed, reads()]).toEqual([null, null, 1]);
  });

  it("throws what git throws, as the reader throws it", async () => {
    const { item, repo } = clearedBranch({ route: REVIEW, inspection: false });
    const { reader } = reading(new Error("git cannot read the commit"));
    await expect(routeAt(item, head(repo), reader)).rejects.toThrow("git cannot read the commit");
  });

  it("reads the workflow once where the routing takes the inspection, and gives no `reviewed`", async () => {
    const { item, repo } = clearedBranch();
    const { reader, reads } = reading({ skeleton: "rounds-then-inspection" });
    const read = await routeAt(item, head(repo), reader);
    expect([read.skeleton, read.reviewed, reads()]).toEqual(["rounds-then-inspection", null, 1]);
  });

  it("names the workflow and the inspector module of the one read of the workflow (H6 of #350)", async () => {
    const { item, repo } = clearedBranch();
    const { reader, reads } = reading({ skeleton: "rounds-then-inspection", workflow: "team", inspector: "checks" });
    expect([(await routeAt(item, head(repo), reader)).workflow, reads()]).toEqual([{ name: "team", inspector: "checks" }, 1]);
  });

  it("names the workflow the head chooses and its module where the reader gives none, as in a daemon given no role bundle (H6 of #350)", async () => {
    const { item, repo } = clearedBranch();
    write(repo, "agentory/config.json", '{ "Workflow": "team" }\n');
    write(repo, "agentory/workflows/team.json", '{ "inspector": "checks" }');
    commitAll(repo, "chore: choose the workflow team");
    expect((await routeAt(item, head(repo), () => Promise.resolve(null))).workflow).toEqual({ name: "team", inspector: "checks" });
  });

  it("names, where the loaders refuse the workflow, the one the head chooses and the module its file names there, whatever the worktree holds, and no module where the file is not held or names none (H6 of #350)", async () => {
    const { item, repo } = clearedBranch();
    const FILE = "agentory/workflows/team.json";
    const { reader } = reading(new WorkflowRefusal("the workflow does not read"));
    const named = async (): Promise<unknown> => {
      const { skeleton, workflow } = await routeAt(item, head(repo), reader);
      expect(skeleton).toBeNull();
      return workflow;
    };
    expect(await named()).toEqual({ name: "owl-chain", inspector: "owl-chain" });
    write(repo, "agentory/config.json", '{ "Workflow": "team" }\n');
    commitAll(repo, "chore: choose the workflow team");
    expect(await named()).toEqual({ name: "team", inspector: null });
    for (const [text, inspector] of [['{ "inspector": "checks", "stages": 1 }', "checks"], ['{ "inspector": "owl-chain" }', "owl-chain"], ['{ "inspector": "No Name" }', null], ["{", null]] as const) {
      write(repo, FILE, text);
      commitAll(repo, "chore: change the workflow");
      expect(await named()).toEqual({ name: "team", inspector });
    }
    // An edit no commit holds changes neither name, and a key that holds no name leaves nothing to say.
    write(repo, FILE, '{ "inspector": "checks" }');
    expect(await named()).toEqual({ name: "team", inspector: null });
    write(repo, "agentory/config.json", '{ "Workflow": 1 }\n');
    commitAll(repo, "chore: a key that does not read");
    expect(await named()).toBeNull();
  });

  it("names the workflow the row `Workflow` of the routing chooses before the key's, and the key's where the head holds no routing of the branch, whose route it leaves unsaid (H6 of #350)", async () => {
    const { item, repo } = clearedBranch();
    write(repo, "agentory/config.json", '{ "Workflow": "team" }\n');
    const routing = `${DIRECTORY}/routing.md`;
    const text = readFileSync(join(repo, routing), "utf8");
    write(repo, routing, text.replace(/^\| Branch \|.*$/mu, (row) => `${row}\n| Workflow | solo |`));
    commitAll(repo, "chore: choose two workflows");
    const { reader } = reading(new WorkflowRefusal("the workflow does not read"));
    expect((await routeAt(item, head(repo), reader)).workflow).toEqual({ name: "solo", inspector: null });
    expect(await routeAt({ ...item, branch: null }, head(repo), reader)).toEqual({ route: null, reviewed: null, roles: null, skeleton: null, workflow: { name: "team", inspector: null } });
  });
});

describe("the closing records, in the pull request check and in the daemon (#1189)", () => {
  const WORK = "agentory/threads/1-x";
  /** The branch `feature` of the check's cases, whose `config.json` names the records root as the broad gate's input, then the records of a chain that cleared it. */
  const declaredWork = world(() => {
    const built = featureBuild();
    write(built.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", "Check inputs": { "Broad gate": ["agentory/"] } }, null, 2)}\n`);
    commitAll(built.repo, "chore: name the broad gate's input");
    return { ...built, gate: commitInspection(built.repo, { workItem: "1-x", branch: "feature", base: built.baseCommit }) };
  });
  type Declared = Awaited<ReturnType<typeof declaredWork.copy>>;

  /** What the check says at the head: the path its inspection arm names as lapsed, `cleared` where neither that arm nor the gate's prints a line, and otherwise those lines. */
  const checkSays = (made: Declared): string => {
    const lines = check(made, "ready", false, false)
      .output.split("\n")
      .filter((line) => line.startsWith(`${WORK}/inspection.md:`) || line.startsWith(`${WORK}/trail/gate.md:`));
    const lapsed = lines.map((line) => /the inspection lapsed: `([^`]+)` changed after the cleared commit/u.exec(line)?.[1]).find((path) => path !== undefined);
    return lapsed ?? (lines.length === 0 ? "cleared" : lines.join("\n"));
  };
  /** What the daemon says at the head: `cleared`, the path its reading names as lapsed, or its sentence. */
  const daemonSays = async (made: Declared): Promise<string> => {
    const read = await workItemInspection({ worktree: made.repo, branch: "feature", baseBranch: "main", baseCommit: made.baseCommit }, head(made.repo));
    if (read?.state === "cleared") return "cleared";
    return /^`([^`]+)` changed after the cleared commit/u.exec(read?.why ?? "")?.[1] ?? String(read?.why);
  };
  /** Whether the check takes each path given for a closing record of `WORK` (`chain_check.py#closing_records`), in the paths' order, asked of its script in one start of `python3`. */
  const checkTakes = (paths: readonly string[]): boolean[] => {
    const script = ["import importlib.util, json, sys", "spec = importlib.util.spec_from_file_location('chain_check', sys.argv[1])", "cc = importlib.util.module_from_spec(spec)", "sys.modules['chain_check'] = cc", "spec.loader.exec_module(cc)", "records = cc.closing_records(sys.argv[2])", "json.dump([path in records for path in json.load(sys.stdin)], sys.stdout)"].join("\n");
    const ran = spawnSync("python3", ["-I", "-X", `pycache_prefix=${bytecode}`, "-c", script, join(ownPath("pr-check", __filename), "skills", "code-review", "scripts", "chain_check.py"), WORK], { input: JSON.stringify(paths), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
    expect(ran.status, ran.stderr).toBe(0);
    return JSON.parse(ran.stdout) as boolean[];
  };
  /** Writes each file, or removes it where its text is null, and commits them together. */
  const committed = (repo: string, files: Record<string, string | null>, subject: string): void => {
    for (const [path, text] of Object.entries(files)) {
      if (text === null) git(repo, "rm", "--quiet", path);
      else write(repo, path, text);
    }
    commitAll(repo, subject);
  };

  it("takes the same names for closing records in the check and in the daemon: the gate's record, the inspection, the refused calls, `pr.md` and a `pr.<lang>.md` directly in the work item's directory, and no name that only looks like one (S5, S6, S7)", () => {
    const owed: [string, boolean][] = [
      ...["trail/gate.md", "inspection.md", "trail/refusals.md", "pr.md", "pr.ko.md"].map((name): [string, boolean] => [`${WORK}/${name}`, true]),
      ...["trail/pr.md", "PR.md", "pr.md.txt", "pr.ko.md.txt", "trail/pr.ko.md", "pr.ko/x.md", "pr.ko.txt"].map((name): [string, boolean] => [`${WORK}/${name}`, false]),
      ["agentory/threads/2-y/pr.md", false],
      ["pr.md", false],
    ];
    const paths = owed.map(([path]) => path);
    expect(paths.map((path) => [path, closingRecord(path, WORK)])).toEqual(owed);
    const taken = checkTakes(paths);
    expect(paths.map((path, at) => [path, taken[at]])).toEqual(owed);
  });

  it("gives one answer in the check and in the daemon at a head after the cleared commit, where the broad gate's input names the records root: cleared where commits wrote and edited `pr.md`, wrote a `pr.<lang>.md` and the refused calls and noted the inspection and the gate's record below their blocks, and once one removed `pr.md`; and lapsed, naming it, at a name that only looks like a closing record, within the gate's input and out of it (S5, S6, S7)", async () => {
    const made = await declaredWork.copy(cleanups);
    const noted = (path: string, note: string): string => `${git(made.repo, "show", `HEAD:${path}`)}\n${note}\n`;
    const said: [string, string][] = [];
    // One commit after another, as a run under the AgenticSeal plugin writes its report after the verdict.
    committed(made.repo, { [`${WORK}/pr.md`]: "The report\n", [`${WORK}/pr.ko.md`]: "보고\n", [`${WORK}/trail/refusals.md`]: REFUSED_CALLS }, "chore: write the report");
    committed(made.repo, { [`${WORK}/pr.md`]: "The report, edited\n", [`${WORK}/inspection.md`]: noted(`${WORK}/inspection.md`, "The inspector's notes end here."), [`${WORK}/trail/gate.md`]: noted(`${WORK}/trail/gate.md`, "A note below the run.") }, "chore: edit the report");
    said.push([checkSays(made), await daemonSays(made)]);
    committed(made.repo, { [`${WORK}/pr.md`]: null }, "chore: remove the report");
    said.push([checkSays(made), await daemonSays(made)]);
    // The broad gate's input names the records root, so `pr.md` at the repository's top lapses the inspection alone, and `PR.md` in the work item's directory the gate's run too.
    committed(made.repo, { "pr.md": "Report\n" }, "chore: write a report at the top");
    said.push([checkSays(made), await daemonSays(made)]);
    committed(made.repo, { [`${WORK}/PR.md`]: "Report\n" }, "chore: write a report under another name");
    said.push([checkSays(made), await daemonSays(made)]);
    expect(said).toEqual([["cleared", "cleared"], ["cleared", "cleared"], ["pr.md", "pr.md"], [`${WORK}/PR.md`, `${WORK}/PR.md`]]);
  });
});
