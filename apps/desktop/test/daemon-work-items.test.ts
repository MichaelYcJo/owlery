// layer: pty
// The daemon's work items and repositories: a work item's creation, the route
// it stores and the branches its repository's person merges, the setup
// of its worktree, the fetch of its base, the repositories and their records
// place, and what a person sets on a work item. Every daemon runs on the fake
// adapter, on a temporary repository, and no case starts an agent.
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon, type DaemonOptions } from "../src/daemon/daemon";
import { dayOf, routingText } from "../src/daemon/chain";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { RECORD_FILE, routingAnswer, withBatchQuestion } from "../src/daemon/decision-record";
import { MARKER, SUBJECT, workflowText } from "../src/daemon/records-place";
import { DIRECT_NO_CHAIN } from "../src/daemon/daemon-chain-start";
import type { PaneStart } from "../src/daemon/daemon-panes";
import { readSetup } from "../src/daemon/worktree-setup";
import { createWorktree, readLoss } from "../src/daemon/worktrees";
import { generateName } from "../src/shared/names";
import { type ClientMessage, type ServerMessage, type WorkItem, type WorkItemLoss } from "../src/shared/protocol";
import { branchOf, commitFile, git, runs, temporaryClone, temporaryRepository, unansweringOrigin, writeStore } from "./repositories";
import { standIn } from "./stand-ins";
import { commitInspection, judges, roles, roundRecord, standing } from "./chain-run";
import { TOKEN, NO_STATE, NO_MARKS, NOTHING_NEW, SESSION_FIELDS, WORK_ITEM_FIELDS, SETUP_FIELDS, UNSET, NO_RECORD, NOTHING_RECORDED, NO_RECORDS, NO_CHAIN, PLAIN, cleanups, daemon, client, heldGit, READ_OF_THE_BRANCHES, standingIn, clone, runFolderWithWorkItem, daemonWithoutBranch, branchedByRename, daemonWithWorkItem, onDisk, NONE_RUNNING, PROOFER, startedWith, withDirectory, paneWorkWorld, noBranchWorld, parkedByHand } from "./daemon-run";
import { world } from "./worlds";

/** The world of `daemonWithWorkItem`, built once for this file. */
const paneWork = world(paneWorkWorld);
/** The world of `daemonWithoutBranch`, built once for this file. */
const noBranch = world(() => noBranchWorld());

describe("work items", () => {
  // A pane that prints the folder its process runs in, and stays alive.
  const printsItsFolder = () => ({ command: "/bin/sh", args: ["-c", 'echo "cwd=$(pwd -P)"; sleep 30'], env: {} });

  function repository() {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    return made;
  }

  it("creates a work item and opens a pane whose process runs in its worktree, which stands detached at the base, and the repository gains no branch", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ commandFor: printsItsFolder, worktreesRoot: root, now: () => 1234 });
    const c = await client(url);
    expect((await c.message("ready")).workItems).toEqual([]);
    const branches = () => git(repo, "for-each-ref", "refs/heads");
    const before = branches();
    c.send({ type: "createWorkItem", requestId: 3, repo, title: "Fix the login bug", kind: "claude", cols: 80, rows: 24 });
    const created = await c.message("workItemCreated", (m) => m.requestId === 3);
    const worktree = join(root, "project", "fix-the-login-bug");
    const baseCommit = git(repo, "rev-parse", "HEAD").trim();
    // The repository's HEAD is on `main`, and its folder is named `project`. No branch was picked, so the creation made none.
    expect(created.workItem).toEqual({ id: 1, title: "Fix the login bug", repoId: 1, repo, repoName: "project", ...UNSET, accountId: null, machineWait: null, wordOwed: null, routeOwed: null, paneStage: null, ...NO_RECORD, recorded: NOTHING_RECORDED, inspection: null, took: null, branch: null, ownsBranch: false, worktree, createdAt: 1234, baseCommit, baseBranch: "main", ...NOTHING_NEW });
    expect(created.session).toEqual({ id: created.session.id, kind: "claude", alive: true, workItemId: 1, accountId: 0, signsIn: null, ...NO_MARKS, ...NO_STATE });
    expect(git(repo, "worktree", "list", "--porcelain")).toContain(`worktree ${worktree}\nHEAD ${baseCommit}\ndetached\n`);
    expect([branches(), git(worktree, "branch", "--show-current").trim()]).toEqual([before, ""]);
    // The creating client receives the pane's output, as with a pane it started.
    await c.until(() => (c.messages.some((m) => m.type === "output" && m.id === created.session.id && m.data.includes(`cwd=${worktree}\r`)) ? true : undefined));
    const later = await client(url);
    const ready = await later.message("ready");
    expect(ready.workItems).toEqual([created.workItem]);
    expect(ready.sessions).toEqual([created.session]);
  });

  it("carries only the fields the protocol names, none of them a vendor's", async () => {
    const { repo, root } = repository();
    const { daemon: d, url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Keys", kind: "shell", cols: 80, rows: 24 });
    const created = await c.message("workItemCreated");
    // The reversal is committed on the work item's branch, which a rename gives it.
    const directory = withDirectory(await branchedByRename(c, created.workItem, 9));
    // Two decisions, one of them reversed, a question an earlier build parked the work item with that names options, and a block the reader refuses, so that the lists carry a decision, a question, an option and an unread line.
    d.decided(created.workItem.id, { kind: "default", says: "Start from main.", grounds: "The repository's default base." });
    d.decided(created.workItem.id, { kind: "route", says: "Build it with no framer.", grounds: "The issue names one file." });
    c.send({ type: "reverseDecision", requestId: 2, workItemId: created.workItem.id, decisionId: 1, message: "Frame it first." });
    await c.message("done", (m) => m.requestId === 2);
    await parkedByHand(c, created.workItem.id, directory, { by: "inspector", questions: [{ asks: "Which base?", grounds: "No document names it.", options: [{ label: "main", implies: "The default." }], default: "main" }] });
    writeFileSync(join(directory, RECORD_FILE), `${readFileSync(join(directory, RECORD_FILE), "utf8")}\n\`\`\`iadd\n\`\`\`\n`);
    // A verdict, so that what the records say of the chain carries one.
    writeFileSync(join(directory, "inspection.md"), `\`\`\`iadd\ntarget: ${"a".repeat(40)} against main\nVerdict: withheld reason: The suite failed.\n\`\`\`\n`);
    expect(Object.keys(created).sort()).toEqual(["requestId", "session", "type", "workItem"]);
    expect(Object.keys(created.workItem).sort()).toEqual(WORK_ITEM_FIELDS);
    expect(Object.keys(created.session).sort()).toEqual(SESSION_FIELDS);
    expect(Object.keys(created.workItem.changes!).sort()).toEqual(["added", "files", "list", "removed"]);
    // The daemon commits the reversal, so the lists carry a commit and a changed file. The case's own commit waits for it, since two commits of one worktree do not run at once.
    await c.message("inbox", (m) => m.workItems[0]?.commits?.length === 1);
    writeFileSync(join(created.workItem.worktree, "one.txt"), "one\n");
    git(created.workItem.worktree, "add", "one.txt");
    git(created.workItem.worktree, "commit", "--quiet", "-m", "add one");
    const inbox = await c.message("inbox", (m) => m.workItems[0]?.commits?.length === 2);
    // A look, so that `ready` carries one; the `attach` after it is answered once the daemon has handled both.
    c.send({ type: "looked" });
    c.send({ type: "attach", id: created.session.id });
    await c.message("replay");
    const ready = await (await client(url)).message("ready");
    expect(Object.keys(ready).sort()).toEqual(["accounts", "agentNotice", "answersUnknown", "archived", "defaultAccountId", "headless", "lastLook", "paneKinds", "refreshesUsage", "repositories", "sessions", "stageModels", "type", "workItems"]);
    expect(Object.keys(ready.repositories[0]!).sort()).toEqual(["accountId", "chain", "customName", "defaultBase", "folder", "groups", "hidden", "icon", "id", "name", "personMerges", "records"]);
    expect(Object.keys(ready.repositories[0]!.records).sort()).toEqual(["broadGate", "check", "earlier", "olderCheck", "root"]);
    expect(Object.keys(ready.repositories[0]!.chain).sort()).toEqual(["owl"]);
    expect(Object.keys(ready.lastLook!).sort()).toEqual(["at", "sessions", "workItems"]);
    expect(Object.keys(ready.paneKinds[0]!).sort()).toEqual(["accounts", "continues", "kind", "label", "reportsState"]);
    expect(Object.keys(inbox).sort()).toEqual(["archived", "repositories", "sessions", "type", "workItems"]);
    for (const lists of [inbox, ready, ready.lastLook!]) {
      // The look keeps no account a pane was launched under, as it keeps none set on a work item, nor the name and the colour of a pane's tab.
      expect(Object.keys(lists.sessions[0]!).sort()).toEqual(lists === ready.lastLook ? SESSION_FIELDS.filter((key) => key !== "accountId" && key !== "signsIn" && key !== "name" && key !== "colour") : SESSION_FIELDS);
      const workItem = lists.workItems[0]!;
      // The look keeps nothing of what the records say of the chain, of the issue the work item was picked from or of the steps left for the person, nor the account set on the work item, nor what a heavy command or a word of the person's waits for, nor whether Owlery made its branch, nor the stage a pane's session runs, nor the work its branch took from another work item's branch, and keeps the inspection reading the lists carried.
      expect(Object.keys(workItem).sort()).toEqual(lists === ready.lastLook ? WORK_ITEM_FIELDS.filter((key) => key !== "recorded" && key !== "issue" && key !== "steps" && key !== "accountId" && key !== "machineWait" && key !== "wordOwed" && key !== "routeOwed" && key !== "ownsBranch" && key !== "paneStage" && key !== "took") : WORK_ITEM_FIELDS);
      if (lists !== ready.lastLook) {
        expect(Object.keys(workItem.recorded!).sort()).toEqual(["framed", "gate", "rounds", "verdict"]);
        expect(Object.keys(workItem.recorded!.verdict!).sort()).toEqual(["commit", "is", "says"]);
      }
      expect(Object.keys(workItem.commits![0]!).sort()).toEqual(["added", "at", "hash", "removed", "subject"]);
      expect(Object.keys(workItem.changes!).sort()).toEqual(["added", "files", "list", "removed"]);
      expect(Object.keys(workItem.changes!.list[0]!).sort()).toEqual(["added", "path", "removed"]);
      const DECISION_FIELDS = ["by", "grounds", "id", "kind", "landed", "reversal", "says", "since", "state"];
      expect(workItem.decisions.map((decision) => Object.keys(decision).sort())).toEqual([DECISION_FIELDS, DECISION_FIELDS]);
      expect(workItem.questions.map((question) => Object.keys(question).sort())).toEqual([["answer", "asks", "by", "default", "grounds", "id", "options", "since"]]);
      expect(Object.keys(workItem.questions[0]!.options[0]!).sort()).toEqual(["implies", "label"]);
      expect(workItem.unread.map((unread) => Object.keys(unread).sort())).toEqual([["line", "why"]]);
    }
  });

  it("gives a second work item of the same title a folder ending in -2, though both are asked at once, and neither a branch", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Fix the login bug", kind: "shell", cols: 80, rows: 24 });
    c.send({ type: "createWorkItem", requestId: 2, repo, title: "Fix the login bug", kind: "shell", cols: 80, rows: 24 });
    const first = await c.message("workItemCreated", (m) => m.requestId === 1);
    const second = await c.message("workItemCreated", (m) => m.requestId === 2);
    expect(first.workItem).toMatchObject({ id: 1, branch: null, worktree: join(root, "project", "fix-the-login-bug") });
    expect(second.workItem).toMatchObject({ id: 2, branch: null, worktree: join(root, "project", "fix-the-login-bug-2") });
  });

  it("names a work item nobody named with one generated name, as its title and its folder, and stores a typed title without the white space at its ends", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, random: () => 0.5 });
    const name = generateName(() => 0.5);
    const c = await client(url);
    await c.message("ready");
    const create = async (requestId: number, fields: object) => {
      c.send({ type: "createWorkItem", requestId, repo, kind: "shell", cols: 80, rows: 24, ...fields });
      return (await c.message("workItemCreated", (m) => m.requestId === requestId)).workItem;
    };
    expect(await create(1, { title: "" })).toMatchObject({ title: name, branch: null, worktree: join(root, "project", name) });
    expect(git(repo, "worktree", "list", "--porcelain")).toContain(`worktree ${join(root, "project", name)}\n`);
    // The same draw again: the title carries the number the folder got.
    expect(await create(2, { title: " \t" })).toMatchObject({ title: `${name}-2`, worktree: join(root, "project", `${name}-2`) });
    // A title that leaves no slug is the work item's title as typed, and the name sent names its folder.
    expect(await create(3, { title: " 로그인 버그 ", name: "amber-heron" })).toMatchObject({ title: "로그인 버그", worktree: join(root, "project", "amber-heron") });
    expect(await create(4, { title: " Fix the login bug ", name: "amber-heron" })).toMatchObject({ title: "Fix the login bug", worktree: join(root, "project", "fix-the-login-bug") });
    // An empty title with a name sent is called by that name.
    expect(await create(5, { title: "", name: "quiet-otter" })).toMatchObject({ title: "quiet-otter", worktree: join(root, "project", "quiet-otter") });
    expect(git(repo, "for-each-ref", "refs/heads/owlery")).toBe("");
  });

  it("starts a work item at the base its creation names, detached at it: a local branch, a remote's branch no local branch bears, and the local branch where both bear the name", async () => {
    const { repo, origin, root } = clone();
    git(origin, "branch", "--quiet", "shadow");
    git(origin, "checkout", "--quiet", "-b", "remote-only");
    const remoteOnly = commitFile(origin, "remote.txt");
    git(repo, "fetch", "--quiet", "origin");
    git(repo, "checkout", "--quiet", "-b", "feature");
    const feature = commitFile(repo, "feature.txt");
    // A local branch that bears the name of the remote's `shadow`, at another commit than it.
    git(repo, "branch", "--quiet", "origin/shadow");
    git(repo, "checkout", "--quiet", "main");
    const first = git(repo, "rev-parse", "refs/remotes/origin/shadow").trim();
    expect(new Set([first, feature, remoteOnly]).size).toBe(3);
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    const create = async (requestId: number, base: string) => {
      c.send({ type: "createWorkItem", requestId, repo, title: `From ${requestId}`, base, kind: "shell", cols: 80, rows: 24 });
      const { workItem } = await c.message("workItemCreated", (m) => m.requestId === requestId);
      expect([workItem.branch, git(workItem.worktree, "rev-parse", "HEAD").trim()]).toEqual([null, workItem.baseCommit]);
      return [workItem.baseBranch, workItem.baseCommit, workItem.aheadOfBase, workItem.behindBase];
    };
    expect(await create(1, "feature")).toEqual(["feature", feature, 0, 0]);
    expect(await create(2, "origin/remote-only")).toEqual(["origin/remote-only", remoteOnly, 0, 0]);
    expect(await create(3, "origin/shadow")).toEqual(["origin/shadow", feature, 0, 0]);
  });

  it("answers a creation whose base is none of the repository's with an error that names it, and creates no branch, folder or list entry", async () => {
    const { repo, root } = clone();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    const refused = async (requestId: number, base: unknown) => {
      c.send({ type: "createWorkItem", requestId, repo, title: "Refused", base, kind: "shell", cols: 80, rows: 24 });
      return (await c.message("error", (m) => m.requestId === requestId)).message;
    };
    expect(await refused(1, "nope")).toBe(`${repo} has no branch nope to start a work item from`);
    // A remote's HEAD entry is a ref of the clone, and no base.
    expect(git(repo, "rev-parse", "--verify", "refs/remotes/origin/HEAD").trim()).toBe(git(repo, "rev-parse", "HEAD").trim());
    expect(await refused(2, "origin/HEAD")).toBe(`${repo} has no branch origin/HEAD to start a work item from`);
    // A name that only begins a branch's is none, and neither is one git reads as a pattern.
    git(repo, "branch", "--quiet", "feat/login");
    expect(await refused(3, "feat")).toBe(`${repo} has no branch feat to start a work item from`);
    expect(await refused(4, "ma*")).toBe(`${repo} has no branch ma* to start a work item from`);
    expect(await refused(5, "")).toBe(`${repo} has no branch  to start a work item from`);
    expect(await refused(6, 7)).toBe("a work item starts from a branch's name, and 7 is none");
    expect(await refused(7, null)).toBe("a work item starts from a branch's name, and null is none");
    expect(git(repo, "for-each-ref", "refs/heads/owlery")).toBe("");
    expect(existsSync(root)).toBe(false);
    const ready = await (await client(url)).message("ready");
    expect(ready.workItems).toEqual([]);
    expect(ready.sessions).toEqual([]);
    expect(c.messages.some((m) => m.type === "workItemCreated")).toBe(false);
  });

  it("checks out a local branch a creation names as it stands, adds no branch, keeps it as one Owlery did not make and reads what it holds since the commit it shares with the base; and checks out a remote's branch as a local branch of its name that tracks it, which is Owlery's", async () => {
    const { repo, origin, root } = clone();
    const fork = git(repo, "rev-parse", "HEAD").trim();
    git(repo, "checkout", "--quiet", "-b", "feat/login");
    commitFile(repo, "login.txt");
    git(repo, "checkout", "--quiet", "main");
    git(origin, "checkout", "--quiet", "-b", "remote-only");
    const remoteOnly = commitFile(origin, "remote.txt");
    git(origin, "checkout", "--quiet", "main");
    git(repo, "fetch", "--quiet", "origin");
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    const branches = () => git(repo, "for-each-ref", "--format=%(refname:short)", "refs/heads").trim().split("\n");
    expect(branches()).toEqual(["feat/login", "main"]);
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "On the feature", branch: "feat/login", kind: "shell", cols: 80, rows: 24 });
    const local = (await c.message("workItemCreated", (m) => m.requestId === 1)).workItem;
    expect(local).toMatchObject({ branch: "feat/login", ownsBranch: false, baseCommit: fork, baseBranch: "origin/main", newCommits: 1, aheadOfBase: 1, behindBase: 0 });
    expect([local.commits?.map(({ subject }) => subject), branches(), git(local.worktree, "branch", "--show-current").trim()]).toEqual([["add login.txt"], ["feat/login", "main"], "feat/login"]);
    c.send({ type: "createWorkItem", requestId: 2, repo, title: "From the remote", branch: "origin/remote-only", kind: "shell", cols: 80, rows: 24 });
    const tracking = (await c.message("workItemCreated", (m) => m.requestId === 2)).workItem;
    expect(tracking).toMatchObject({ branch: "remote-only", ownsBranch: true, baseCommit: fork, newCommits: 1 });
    expect([branches(), git(repo, "for-each-ref", "--format=%(upstream:short)", "refs/heads/remote-only").trim(), git(repo, "rev-parse", "refs/heads/remote-only").trim()]).toEqual([["feat/login", "main", "remote-only"], "origin/remote-only", remoteOnly]);
  });

  it("names in a plan each branch a worktree has checked out with that worktree's folder, and refuses a creation that names one, or none of the repository's, saying so, and creates nothing", async () => {
    const { repo, root } = repository();
    git(repo, "branch", "--quiet", "feat/login");
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "First", branch: "feat/login", kind: "shell", cols: 80, rows: 24 });
    const first = (await c.message("workItemCreated", (m) => m.requestId === 1)).workItem;
    c.send({ type: "planWorkItem", requestId: 2, repo, title: "Second" });
    expect((await c.message("workItemPlan", (m) => m.requestId === 2)).held).toEqual([{ branch: "main", folder: repo }, { branch: "feat/login", folder: first.worktree }]);
    const held = () => [git(repo, "for-each-ref"), git(repo, "worktree", "list", "--porcelain"), readdirSync(join(root, "project"))];
    const before = held();
    const refused = async (requestId: number, branch: unknown) => {
      c.send({ type: "createWorkItem", requestId, repo, title: "Second", branch, kind: "shell", cols: 80, rows: 24 });
      return (await c.message("error", (m) => m.requestId === requestId)).message;
    };
    expect(await refused(3, "feat/login")).toBe(`The branch feat/login is checked out in ${first.worktree}, so a new work item cannot check it out.`);
    expect(await refused(4, "main")).toBe(`The branch main is checked out in ${repo}, so a new work item cannot check it out.`);
    expect(await refused(5, "nope")).toBe(`${repo} has no branch nope to check out`);
    expect(await refused(6, 7)).toBe("a work item checks out a branch by its name, and 7 is none");
    expect(held()).toEqual(before);
    expect((await (await client(url)).message("ready")).workItems.map(({ id }) => id)).toEqual([first.id]);
  });

  it("answers a plan with the branch and the folder a creation would get, and creates nothing", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, random: () => 0.5 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Fix the login bug", kind: "shell", cols: 80, rows: 24 });
    await c.message("workItemCreated");
    const held = () => [git(repo, "for-each-ref"), git(repo, "worktree", "list", "--porcelain"), readdirSync(join(root, "project"))];
    const before = held();
    const plan = async (requestId: number, fields: object) => {
      c.send({ type: "planWorkItem", requestId, repo, ...fields });
      return await c.message("workItemPlan", (m) => m.requestId === requestId);
    };
    // The work item made first has no branch yet, so the branch a making of this title gives is free, and the folder is taken.
    const planned = await plan(2, { title: "Fix the login bug" });
    expect(planned).toEqual({ type: "workItemPlan", requestId: 2, branch: "owlery/fix-the-login-bug", worktree: join(root, "project", "fix-the-login-bug-2"), held: [{ branch: "main", folder: repo }], localBases: ["main"], remoteBases: [], defaultBase: "main", setupCommand: null, includes: false, defaultBranch: null, owl: false, personMerges: ["~DEFAULT_BRANCH"] });
    expect(Object.keys(planned).sort()).toEqual(["branch", "defaultBase", "defaultBranch", "held", "includes", "localBases", "owl", "personMerges", "remoteBases", "requestId", "setupCommand", "type", "worktree"]);
    // The name sent names the branch where the title leaves no slug, and a generated name where neither does.
    expect(await plan(3, { title: "로그인 버그", name: "amber-heron" })).toMatchObject({ branch: "owlery/amber-heron", worktree: join(root, "project", "amber-heron") });
    const name = generateName(() => 0.5);
    expect(await plan(4, { title: "" })).toMatchObject({ branch: `owlery/${name}`, worktree: join(root, "project", name) });
    expect(held()).toEqual(before);
    expect((await (await client(url)).message("ready")).workItems).toHaveLength(1);
    expect(c.messages.filter((m) => m.type === "inbox")).toHaveLength(1);
  });

  it("lists in a plan the local branches, the checkout's first, and the remote's branches without its HEAD entry and without a name a local branch bears, each newest commit first, with the remote's default branch as the default base", async () => {
    const { repo, origin, root } = clone();
    // Every dated commit is older than the first one, which the clock dated.
    const T = 1_000_000_000;
    git(origin, "branch", "--quiet", "shadow");
    git(origin, "checkout", "--quiet", "-b", "older");
    commitFile(origin, "older.txt", T + 100);
    git(origin, "checkout", "--quiet", "-b", "remote-only", "main");
    commitFile(origin, "remote-only.txt", T + 200);
    git(origin, "checkout", "--quiet", "main");
    git(repo, "fetch", "--quiet", "origin");
    git(repo, "checkout", "--quiet", "-b", "recent");
    commitFile(repo, "recent.txt", T + 300);
    git(repo, "checkout", "--quiet", "-b", "feature", "main");
    commitFile(repo, "feature.txt", T + 50);
    git(repo, "branch", "--quiet", "origin/shadow");
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "planWorkItem", requestId: 1, repo, title: "Listed" });
    expect(await c.message("workItemPlan")).toEqual({
      type: "workItemPlan",
      requestId: 1,
      branch: "owlery/listed",
      worktree: join(root, "project", "listed"),
      held: [{ branch: "feature", folder: repo }],
      localBases: ["feature", "main", "recent", "origin/shadow"],
      remoteBases: ["origin/main", "origin/remote-only", "origin/older"],
      defaultBase: "origin/main",
      setupCommand: null,
      includes: false,
      defaultBranch: "main",
      owl: false,
      personMerges: ["~DEFAULT_BRANCH"],
    });
    expect(existsSync(root)).toBe(false);
  });

  it("answers a plan in a folder outside any git repository, one whose fields are not the protocol's, and one in a folder that is not absolute, with an error", async () => {
    const { base, repo, root } = repository();
    const folder = join(base, "plain");
    mkdirSync(folder);
    standingIn(repo);
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    const refused = async (requestId: number, fields: object) => {
      c.send({ type: "planWorkItem", requestId, ...fields });
      return await c.message("error", (m) => m.requestId === requestId);
    };
    expect(await refused(8, { repo: folder, title: "Anything" })).toEqual({ type: "error", requestId: 8, message: `${folder} is not inside a git repository` });
    expect((await refused(9, { repo, title: 7 })).message).toBe("a work item needs a repository folder and a title");
    expect((await refused(10, { repo, title: "Named", name: 7 })).message).toBe("a work item's name, where one is sent, is a string");
    // A relative folder would have git answer for the folder the daemon runs in, which is inside a repository here.
    for (const [requestId, relative] of [[11, "."], [12, "src"], [13, ""]] as const) expect((await refused(requestId, { repo: relative, title: "Anything" })).message).toBe(`the repository folder has to be a whole path from /, and ${JSON.stringify(relative)} is not`);
    expect(c.messages.some((m) => m.type === "workItemPlan")).toBe(false);
    expect(existsSync(root)).toBe(false);
  });

  it("answers a plan while a creation is still under way", async () => {
    const { repo, root, base } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    const held = heldGit(base);
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Slow", kind: "shell", cols: 80, rows: 24 });
    c.send({ type: "planWorkItem", requestId: 2, repo, title: "Meanwhile" });
    expect(await c.message("workItemPlan")).toMatchObject({ requestId: 2, branch: "owlery/meanwhile" });
    expect(c.messages.some((m) => m.type === "workItemCreated")).toBe(false);
    held.release();
    await c.message("workItemCreated");
  });

  it("answers a folder outside any git repository with an error, and creates no branch, folder, list entry or pane", async () => {
    const { base, root } = repository();
    const folder = join(base, "plain");
    mkdirSync(folder);
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 9, repo: folder, title: "Anything", kind: "shell", cols: 80, rows: 24 });
    const error = await c.message("error");
    expect(error).toEqual({ type: "error", requestId: 9, message: `${folder} is not inside a git repository` });
    expect(existsSync(root)).toBe(false);
    expect(readdirSync(folder)).toEqual([]);
    const ready = await (await client(url)).message("ready");
    expect(ready.workItems).toEqual([]);
    expect(ready.sessions).toEqual([]);
    expect(c.messages.some((m) => m.type === "workItemCreated")).toBe(false);
  });

  it("answers a creation whose fields are not the protocol's, and one in a folder that is not absolute, with an error, and stays up", async () => {
    const { repo, root } = repository();
    standingIn(repo);
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 4, repo, title: 7, kind: "shell", cols: 80, rows: 24 });
    expect(await c.message("error")).toEqual({ type: "error", requestId: 4, message: "a work item needs a repository folder and a title" });
    expect(existsSync(root)).toBe(false);
    c.send({ type: "createWorkItem", requestId: 6, repo, title: "Named", name: 7, kind: "shell", cols: 80, rows: 24 });
    expect(await c.message("error", (m) => m.requestId === 6)).toEqual({ type: "error", requestId: 6, message: "a work item's name, where one is sent, is a string" });
    expect(existsSync(root)).toBe(false);
    // A relative folder would have git answer for the folder the daemon runs in, which is inside a repository here.
    for (const [requestId, relative] of [[7, "."], [8, "src"], [9, ""]] as const) {
      c.send({ type: "createWorkItem", requestId, repo: relative, title: "Relative", kind: "shell", cols: 80, rows: 24 });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: `the repository folder has to be a whole path from /, and ${JSON.stringify(relative)} is not` });
    }
    expect(existsSync(root)).toBe(false);
    expect(git(repo, "for-each-ref", "refs/heads/owlery")).toBe("");
    expect((await (await client(url)).message("ready")).repositories).toEqual([]);
    c.send({ type: "createWorkItem", requestId: 5, repo, title: "After", kind: "shell", cols: 80, rows: 24 });
    await c.message("workItemCreated", (m) => m.requestId === 5);
  });

  it("lists after a restart the work items made before it, in a file the user alone can read", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const first = new Daemon({ token: TOKEN, paneKinds: PANE_KINDS, roleAdapter: fakeAdapter(), commandFor: printsItsFolder, runDir, worktreesRoot: root });
    const c = await client(`ws://127.0.0.1:${await first.listen(0)}`);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Outlives the daemon", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    git(workItem.worktree, "commit", "--quiet", "--allow-empty", "-m", "one");
    git(workItem.worktree, "commit", "--quiet", "--allow-empty", "-m", "two");
    await first.close();
    expect(statSync(join(runDir, "repositories.json")).mode & 0o777).toBe(0o600);

    const { url } = await daemon({ runDir, worktreesRoot: root });
    const second = await client(url);
    const ready = await second.message("ready");
    const read = { aheadOfBase: 2, newCommits: 2, commits: [expect.objectContaining({ subject: "two" }), expect.objectContaining({ subject: "one" })] };
    // The daemon that starts holds no count, and reads each before it answers its first hello. A read of the two commits, the first daemon's or this one's, finds them in a worktree with no branch and queues the making of its branch (`daemon-reads.ts#ReadsSubject.branchUp`), which can end before this `ready` or after it, so the branch is not read here.
    expect(ready.workItems.map(({ aheadOfBase, newCommits, commits }) => ({ aheadOfBase, newCommits, commits }))).toEqual([read]);
    expect(ready.workItems[0]).toMatchObject({ id: workItem.id, repoName: "project", baseBranch: "main" });
    // Sessions do not outlive the daemon.
    expect(ready.sessions).toEqual([]);
    // Either order comes to the work item on the branch made at the two commits, which a message lists once it is made.
    const listed = (): unknown => second.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems : [])).find((item) => item.branch === "owlery/outlives-the-daemon");
    expect(await second.until(listed)).toEqual({ ...workItem, branch: "owlery/outlives-the-daemon", ownsBranch: true, ...read });
  });

  it("starts a pane in the worktree of the work item the start message names", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ commandFor: printsItsFolder, worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Second pane", kind: "claude", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    const { session } = await c.message("started", (m) => m.requestId === 2);
    expect(session).toEqual({ id: session.id, kind: "shell", alive: true, workItemId: workItem.id, accountId: 0, signsIn: null, ...NO_MARKS, ...NO_STATE });
    await c.until(() => (c.messages.some((m) => m.type === "output" && m.id === session.id && m.data.includes(`cwd=${workItem.worktree}\r`)) ? true : undefined));
  });

  it("refuses a start that names no work item with an error, and starts nothing, a start that asks to continue among them", async () => {
    const asked: unknown[][] = [];
    const { url } = await daemon({
      commandFor: (...given) => {
        asked.push(given);
        return printsItsFolder();
      },
    });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1 });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: "a pane opens in a work item" });
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, continueLatest: true });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "a pane opens in a work item" });
    // A work item's id that is no number names none either.
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 3, workItemId: "1" });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: "a pane opens in a work item" });
    expect(asked).toEqual([]);
    expect((await (await client(url)).message("ready")).sessions).toEqual([]);
  });

  it("starts a pane on the latest conversation where the start asks it of a kind that continues: its command is the one asked to continue, in the work item's worktree, and the pane is of the kind asked and takes its agent's state", async () => {
    const { repo, root } = repository();
    const asked: unknown[][] = [];
    const { daemon: d, url } = await daemon({
      worktreesRoot: root,
      commandFor: (...given) => {
        asked.push(given);
        return printsItsFolder();
      },
    });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Back to it", kind: "shell", cols: 80, rows: 24 });
    const { workItem, session: first } = await c.message("workItemCreated");
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id, continueLatest: true });
    const { session } = await c.message("started", (m) => m.requestId === 2);
    // The pane a work item is created with is asked nothing, and the continuing pane is the one asked.
    expect(asked).toEqual([
      ["shell", first.id, { continueLatest: false, folder: workItem.worktree, base: "main", route: null, accountDir: null }],
      ["claude", session.id, { continueLatest: true, folder: workItem.worktree, base: "main", route: null, accountDir: null }],
    ]);
    expect(session).toEqual({ id: session.id, kind: "claude", alive: true, workItemId: workItem.id, accountId: 0, signsIn: null, ...NO_MARKS, ...NO_STATE });
    await c.until(() => (c.messages.some((m) => m.type === "output" && m.id === session.id && m.data.includes(`cwd=${workItem.worktree}\r`)) ? true : undefined));
    // A continued session is listed and told as any pane of its kind is.
    d.agentEvent(session.id, "UserPromptSubmit", {});
    await c.message("inbox", (m) => m.sessions.find((s) => s.id === session.id)?.state === "working");
  });

  it("asks the command of a pane to continue nothing where the start does not ask it, and names the pane's folder and the work item's base", async () => {
    const asked: unknown[][] = [];
    const { url, workItem } = await daemonWithWorkItem(paneWork, {
      commandFor: (...given) => {
        asked.push(given);
        return printsItsFolder();
      },
    });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    expect(asked).toEqual([["claude", session.id, { continueLatest: false, folder: workItem.worktree, base: workItem.baseBranch, route: null, accountDir: null }]]);
  });

  it("answers a start that asks a kind that does not continue to continue with an error, and starts nothing", async () => {
    const asked: unknown[][] = [];
    const { url } = await daemonWithWorkItem(paneWork, {
      commandFor: (...given) => {
        asked.push(given);
        return printsItsFolder();
      },
    });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 7, continueLatest: true, workItemId: 1 });
    expect(await c.message("error")).toEqual({ type: "error", requestId: 7, message: "a pane of kind shell continues no conversation" });
    expect(asked).toEqual([]);
    expect((await (await client(url)).message("ready")).sessions).toEqual([]);
  });

  it("answers a start that names a work item it does not hold with an error, and starts nothing", async () => {
    const { url } = await daemon();
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 6, workItemId: 42 });
    expect(await c.message("error")).toEqual({ type: "error", requestId: 6, message: "no work item 42" });
    expect((await (await client(url)).message("ready")).sessions).toEqual([]);
  });

  it("answers a start in a work item whose folder is gone with an error, and starts nothing", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Removed by hand", kind: "shell", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    rmSync(workItem.worktree, { recursive: true, force: true });
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    expect(await c.message("error")).toEqual({ type: "error", requestId: 2, message: `the folder of work item ${workItem.id} is gone: ${workItem.worktree}` });
    expect((await (await client(url)).message("ready")).sessions.map((s) => s.id)).toEqual([session.id]);
  });
});

describe("a work item made from an issue", () => {
  const NOW = Date.UTC(2026, 10, 29, 10, 0, 0);
  const URL = "https://github.com/owner/project/issues/7";
  const LISTED = [{ number: 7, title: "Start from an issue", url: URL, labels: [{ name: "enhancement" }], assignees: [{ login: "owner" }], updatedAt: "2026-11-28T00:00:00Z" }];
  const VIEWED = {
    ...LISTED[0],
    state: "OPEN",
    author: { login: "owner" },
    createdAt: "2026-11-20T09:00:00Z",
    body: "Steps:\r\n```\r\nrun it\r\n```\r\n",
    comments: [{ author: { login: "reviewer" }, authorAssociation: "MEMBER", createdAt: "2026-11-22T07:19:51Z", body: "Carried.", isMinimized: false }],
  };

  /**
   * A stand-in for the person's `gh` in a folder under `base`, which notes
   * each call's arguments and answers `issue list`, the search among it, and
   * `issue view` from the files `answer` writes, a read of one number from
   * the file `view-<number>` names where one stands, `[]` and nothing where
   * none stands, and exits 97 for every other call. A call whose answer is
   * `hold` notes its process id in `held` and then stands for a minute, a
   * `sleep` in its place, until a signal ends it.
   */
  function issueGh(base: string): { gh: [string]; calls: () => string[]; held: () => number[]; answer: (call: "list" | "search" | "view" | `view-${number}`, answer: { out?: string; err?: string; exit?: number; hold?: true }) => void } {
    const folder = join(base, "gh-issues");
    mkdirSync(folder);
    standIn(
      join(folder, "gh"),
      [
        `d='${folder}'`,
        'printf \'%s\\n\' "$*" >> "$d/calls"',
        'case "$1 $2" in "issue list"|"issue view") ;; *) exit 97 ;; esac',
        'k=$2; case "$*" in *" --search "*) k=search ;; esac',
        // A read of one number is answered from its own file where one stands, so two issues can be read apart.
        'if [ "$2" = view ] && [ -e "$d/view-$3.out" ]; then k="view-$3"; fi',
        'if [ -e "$d/$k.hold" ]; then echo $$ >> "$d/held"; exec sleep 60; fi',
        'if [ -e "$d/$k.err" ]; then cat "$d/$k.err" >&2; fi',
        'if [ -e "$d/$k.out" ]; then cat "$d/$k.out"; elif [ "$2" = list ]; then echo "[]"; fi',
        'exit "$(cat "$d/$k.exit" 2>/dev/null || echo 0)"',
      ].join("\n"),
    );
    return {
      gh: [join(folder, "gh")],
      calls: () => (existsSync(join(folder, "calls")) ? readFileSync(join(folder, "calls"), "utf8").split("\n").filter((line) => line !== "") : []),
      held: () => (existsSync(join(folder, "held")) ? readFileSync(join(folder, "held"), "utf8").split("\n").filter((line) => line !== "").map(Number) : []),
      answer: (call, answer) => {
        for (const end of ["out", "err", "exit", "hold"] as const) {
          const value = answer[end];
          if (value === undefined) rmSync(join(folder, `${call}.${end}`), { force: true });
          else writeFileSync(join(folder, `${call}.${end}`), String(value));
        }
      },
    };
  }

  /** A temporary repository whose `main` holds the records place where `place` is true, a stand-in for `gh` that answers issue 7, and a daemon that runs that `gh`, with a client that was told what it holds. */
  async function picking(place = true, more: Partial<DaemonOptions> = {}, config: Record<string, string> | null = null) {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    if (config !== null) writeFileSync(join(made.repo, "agentory", "config.json"), `${JSON.stringify(config, null, 2)}\n`);
    if (place) {
      git(made.repo, "add", "agentory");
      git(made.repo, "commit", "--quiet", "-m", "chore: the records place");
    }
    const gh = issueGh(made.base);
    gh.answer("list", { out: JSON.stringify(LISTED) });
    gh.answer("view", { out: JSON.stringify(VIEWED) });
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, now: () => NOW, commitPollMs: 60_000, ...more });
    const c = await client(url);
    await c.message("ready");
    return { ...made, gh, d, url, c };
  }

  const create = (repo: string, requestId: number, more: Record<string, unknown> = {}) => ({ type: "createWorkItem", requestId, repo, title: "Start from an issue", kind: "shell", cols: 80, rows: 24, issues: [7], ...more });

  it("lists the open issues and reads one, and makes a work item from one: it reads the issue again, makes the branch at once, commits routing.md, issue.md and the record of its batch in one new directory with the routing trailer, and lists the work item with its issue; gh is called for issue list and issue view alone", async () => {
    const { repo, root, gh, c, url } = await picking();
    c.send({ type: "listIssues", requestId: 1, repo });
    // The stand-in answers the list of the issues assigned to the person as it answers the newest.
    const listed = [{ number: 7, title: "Start from an issue", url: URL, labels: ["enhancement"], assignees: ["owner"], updatedAt: "2026-11-28T00:00:00Z" }];
    expect(await c.message("issues", (m) => m.requestId === 1)).toEqual({ type: "issues", requestId: 1, issues: listed, assigned: listed, cut: false });
    c.send({ type: "readIssue", requestId: 2, repo, number: 7 });
    expect((await c.message("issue", (m) => m.requestId === 2)).issue).toMatchObject({ number: 7, state: "open" });
    c.send(create(repo, 3));
    const created = await c.message("workItemCreated", (m) => m.requestId === 3);
    const worktree = join(root, "project", "start-from-an-issue");
    const branch = "owlery/start-from-an-issue";
    const name = `${String(Math.floor(NOW / 1000))}-start-from-an-issue`;
    expect(created.workItem).toMatchObject({ branch, ownsBranch: true, worktree, issue: { number: 7, title: "Start from an issue", url: URL } });
    expect(git(worktree, "branch", "--show-current").trim()).toBe(branch);
    // One commit on the base, holding the three files of the new directory and nothing else.
    expect(git(repo, "rev-list", "--count", `main..${branch}`).trim()).toBe("1");
    expect(git(repo, "show", "--name-only", "--format=", branch).trim().split("\n")).toEqual([`agentory/threads/${name}/${RECORD_FILE}`, `agentory/threads/${name}/issue.md`, `agentory/threads/${name}/routing.md`]);
    expect(git(repo, "log", "-1", "--format=%B", branch)).toContain(`\n\nIADD-Routing: ${name}\n`);
    const record = git(repo, "show", `${branch}:agentory/threads/${name}/issue.md`);
    expect(record).toContain("\nissue: 7\n");
    expect(record).toContain("\n````markdown\nSteps:\n```\nrun it\n```\n````\n");
    expect(git(repo, "show", `${branch}:agentory/threads/${name}/routing.md`)).toContain(`| Branch | ${branch} |`);
    expect(git(worktree, "status", "--porcelain").trim()).toBe("");
    // A client that comes later reads the issue from the record.
    const later = await client(url);
    expect((await later.message("ready")).workItems.map((item) => item.issue)).toEqual([{ number: 7, title: "Start from an issue", url: URL }]);
    // The list's two calls run at once, so they are noted in either order, before the reads.
    expect([...gh.calls().slice(0, 2).sort(), ...gh.calls().slice(2)]).toEqual(["issue list --state open --assignee @me --limit 100 --json number,title,url,labels,assignees,updatedAt", "issue list --state open --limit 100 --json number,title,url,labels,assignees,updatedAt", "issue view 7 --json number,title,url,state,labels,assignees,updatedAt", "issue view 7 --json number,title,url,state,labels,assignees,updatedAt,body,author,createdAt,comments"]);
  });

  it("ends at its close a creation's read of its issue under way, through the close's signal, makes no work item and leaves the read's gh running nowhere", async () => {
    const { repo, gh, d, c } = await picking();
    // The read of the issue stands until a signal ends it, as a gh that waits on the network does.
    gh.answer("view", { out: JSON.stringify(VIEWED), hold: true });
    c.send(create(repo, 1));
    await vi.waitFor(() => expect(gh.held()).toHaveLength(1), { timeout: 10_000, interval: 20 });
    const before = Date.now();
    await d.close();
    // The close ends the read once its wait for the words and the commits is over, well inside the 5 s the app gives a daemon to stop, and not at gh's own limit.
    expect(Date.now() - before).toBeLessThan(5000);
    expect(gh.held().map(runs)).toEqual([false]);
    expect(git(repo, "worktree", "list", "--porcelain").match(/^worktree /gmu)).toHaveLength(1);
  });

  it("searches the open issues for the words a client sends and answers with those words and the issues, says gh's failure, refuses words that are blank or no text before gh runs, and through a search, a read and a creation calls gh for issue list and issue view alone (#397)", async () => {
    const { repo, gh, c } = await picking();
    const scroll = { number: 38, title: "Keep the scroll position of a pane", url: "https://github.com/owner/project/issues/38", labels: [], assignees: [{ login: "sam" }], updatedAt: "2026-11-20T00:00:00Z" };
    gh.answer("search", { out: JSON.stringify([{ ...scroll, state: "OPEN" }]) });
    c.send({ type: "searchIssues", requestId: 1, repo, words: "scroll" });
    expect(await c.message("foundIssues", (m) => m.requestId === 1)).toEqual({ type: "foundIssues", requestId: 1, words: "scroll", issues: [{ ...scroll, assignees: ["sam"] }], cut: false });
    for (const [requestId, words] of [[2, "  "], [3, ""], [4, 7]] as const) {
      c.send({ type: "searchIssues", requestId, repo, words });
      expect((await c.message("error", (m) => m.requestId === requestId)).message).toBe(`issues are searched by words, and ${JSON.stringify(words)} holds none`);
    }
    expect(gh.calls()).toEqual(["issue list --state open --search scroll --limit 100 --json number,title,url,labels,assignees,updatedAt,state"]);
    // The answer repeats the words as the request gave them.
    c.send({ type: "searchIssues", requestId: 8, repo, words: "Scroll  position " });
    expect((await c.message("foundIssues", (m) => m.requestId === 8)).words).toBe("Scroll  position ");
    gh.answer("search", { err: "To get started with GitHub CLI, please run:  gh auth login\n", exit: 4 });
    c.send({ type: "searchIssues", requestId: 5, repo, words: "scroll" });
    expect((await c.message("error", (m) => m.requestId === 5)).message).toBe("gh is not logged in to GitHub, so Owlery cannot search the issues: run `gh auth login` in a terminal, then type the words again");
    c.send({ type: "readIssue", requestId: 6, repo, number: 7 });
    await c.message("issue", (m) => m.requestId === 6);
    c.send(create(repo, 7));
    await c.message("workItemCreated", (m) => m.requestId === 7);
    expect(gh.calls().filter((call) => !call.startsWith("issue list ") && !call.startsWith("issue view "))).toEqual([]);
  });

  it("starts each pane of a work item made from an issue with the issue's number and the path of the issue.md its creation committed, its first pane among them, and names none for a work item made with no issue or once the reader refuses the record (scenario 12, #399)", async () => {
    const starts: PaneStart[] = [];
    const { repo, root, c } = await picking(true, { commitPollMs: 100, commandFor: (_kind, _id, start) => (starts.push(start), { command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    c.send(create(repo, 1));
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const issueRecord = { number: 7, path: `agentory/threads/${String(Math.floor(NOW / 1000))}-start-from-an-issue/issue.md` };
    expect(starts.map((start) => start.issueRecord)).toEqual([issueRecord]);
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    await c.message("started", (m) => m.requestId === 2);
    expect(starts.at(-1)?.issueRecord).toEqual(issueRecord);
    // A work item made with no issue names no record, so its starts compare as they did before.
    c.send(create(repo, 3, { title: "Made with no issue", issues: undefined }));
    await c.message("workItemCreated", (m) => m.requestId === 3);
    expect("issueRecord" in (starts.at(-1) ?? {})).toBe(false);
    // A record the reader refuses names no issue, so a later pane is told of none.
    writeFileSync(join(root, "project", "start-from-an-issue", issueRecord.path), "# Issue\n");
    await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.issue === null));
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id });
    await c.message("started", (m) => m.requestId === 4);
    expect("issueRecord" in (starts.at(-1) ?? {})).toBe(false);
  });

  it("judges, right after a creation from an issue whose route is left to the orchestrator, that route alone: the routing's block reads nothing built, no round runs, and the chain rests parked saying that the route is asked in the batch, on the question screen; an answer the stage refuses leaves the work item and the unjudged block, and its line says why (scenario 7)", async () => {
    const answers = ["inspection", "none"];
    const orchestrator = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? `\`\`\`iadd\nroute: ${answers.shift() ?? "whole"}\ngrounds: The issue names one heading's words.\n\`\`\`\n` : judges(prompt));
    const { repo, c } = await picking(true, { roleAdapter: roles({ orchestrator }) }, { "Record language": "English", "Broad gate": "true" });
    const left = { route: "left", destination: "pull-request" } as const;
    const chainOf = async (id: number, state: string) => (await c.message("inbox", (m) => m.workItems.some((item) => item.id === id && item.chain?.state === state))).workItems.find((item) => item.id === id)?.chain;
    c.send(create(repo, 1, { title: "Judged at its creation", route: left }));
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const parked = await chainOf(workItem.id, "parked");
    expect(parked?.says).toBe("The orchestrator judged the route: the inspection alone. The route is asked in the work item's batch, on the question screen.");
    expect(parked?.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["route", 0, "finished"]]);
    const branch = workItem.branch ?? "";
    const name = `${String(Math.floor(NOW / 1000))}-judged-at-its-creation`;
    const judged = git(repo, "show", `${branch}:agentory/threads/${name}/routing.md`);
    expect(judged).toContain("| Review | straight to the PR |");
    expect(judged).toContain("\nread: nothing built\nby: orchestrator\ngrounds: The issue names one heading's words.\n");
    expect(git(repo, "log", "--format=%s", `main..${branch}`).trim().split("\n")).toEqual(["chore: record the orchestrator's judgment of the work item's route", "chore: declare the routing of the work item made from issue #7, and record the issue"]);

    c.send(create(repo, 2, { title: "Refused at its creation", route: left }));
    const refused = (await c.message("workItemCreated", (m) => m.requestId === 2)).workItem;
    const stopped = await chainOf(refused.id, "stopped");
    expect(stopped?.says).toBe("The orchestrator's judgment of the route failed: the orchestrator chooses the whole Owl Chain, the inspection alone, the review alone or direct, and the answer named `none`.");
    const other = `${String(Math.floor(NOW / 1000))}-refused-at-its-creation`;
    expect(git(repo, "show", `${refused.branch ?? ""}:agentory/threads/${other}/routing.md`)).toContain("\n```iadd\nroute: left to the orchestrator\n```\n");
    expect(git(repo, "rev-list", "--count", `main..${refused.branch ?? ""}`).trim()).toBe("1");
  });

  it("writes the batch in the commit of the step before the build and gives each creation from an issue a request of its own: `batch: none` in the creation's commit where the person chose the route, and the route question in the judgment's commit where the person left it, its default the judged route and its grounds the judgment's; a work item made with no issue gets neither (scenario 3)", async () => {
    const orchestrator = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? "```iadd\nroute: inspection\ngrounds: The issue names one heading's words.\n```\n" : judges(prompt));
    const { repo, c } = await picking(true, { roleAdapter: roles({ orchestrator }) }, { "Record language": "English", "Broad gate": "true" });
    const directoryOf = (title: string): string => `agentory/threads/${String(Math.floor(NOW / 1000))}-${title.toLowerCase().replaceAll(" ", "-")}`;
    c.send(create(repo, 1, { title: "Chosen", route: { route: "inspection", destination: "pull-request" } }));
    const chosen = (await c.message("workItemCreated", (m) => m.requestId === 1)).workItem;
    const chosenAt = directoryOf("Chosen");
    expect(git(repo, "show", "--name-only", "--format=", chosen.branch ?? "").trim().split("\n")).toEqual([`${chosenAt}/${RECORD_FILE}`, `${chosenAt}/issue.md`, `${chosenAt}/routing.md`]);
    expect(git(repo, "show", `${chosen.branch ?? ""}:${chosenAt}/${RECORD_FILE}`)).toContain("\n```iadd\nbatch: none\ngrounds: The routing declares the work item's route, and the route runs no design stage.\n```\n");
    expect(chosen.noBatch).toBe("The routing declares the work item's route, and the route runs no design stage.");

    c.send(create(repo, 2, { title: "Left", route: { route: "left", destination: "pull-request" } }));
    const left = (await c.message("workItemCreated", (m) => m.requestId === 2)).workItem;
    const leftAt = directoryOf("Left");
    await c.message("inbox", (m) => m.workItems.some((item) => item.id === left.id && item.chain?.state === "parked"));
    const [judgment, creation] = git(repo, "log", "--format=%H", `main..${left.branch ?? ""}`).trim().split("\n");
    expect(git(repo, "show", "--name-only", "--format=", creation ?? "").trim().split("\n")).toEqual([`${leftAt}/issue.md`, `${leftAt}/routing.md`]);
    expect(git(repo, "show", "--name-only", "--format=%s", judgment ?? "").trim().split("\n").filter(Boolean)).toEqual(["chore: record the orchestrator's judgment of the work item's route", `${leftAt}/${RECORD_FILE}`, `${leftAt}/routing.md`]);
    const asked = git(repo, "show", `${judgment ?? ""}:${leftAt}/${RECORD_FILE}`);
    expect(asked).toContain(
      [
        "question: 1",
        "asks: Which route does this work item take?",
        "grounds: The issue names one heading's words.",
        "by: orchestrator",
        "asked: batch",
        "sets: route",
        "option: `Whole Owl Chain` Review rounds, the broad gate, and an inspection by an agent that built none of the work.",
        "option: `Inspection only` The broad gate and an inspection, with no review round.",
        "default: `Inspection only`",
        "state: open",
      ].join("\n"),
    );
    // Each creation from one issue hands its work item over in a request of its own.
    expect([typeof chosen.request, typeof left.request, chosen.request === left.request]).toEqual(["number", "number", false]);

    c.send({ type: "createWorkItem", requestId: 3, repo, title: "No issue", kind: "shell", cols: 80, rows: 24 });
    const plain = (await c.message("workItemCreated", (m) => m.requestId === 3)).workItem;
    expect([plain.request, plain.noBatch]).toEqual([undefined, undefined]);
  });

  it("stops the judgment run after a creation from an issue where the chain cannot start, with why on its line, and leaves the routing's block with no judgment", async () => {
    // The records place names no broad gate, so no chain starts on the branch (`daemon-chain-start.ts#ChainStartSubject.whyNoChain`).
    const { repo, c } = await picking();
    c.send(create(repo, 1, { title: "Not judged", route: { route: "left", destination: "pull-request" } }));
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const stopped = (await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.chain?.state === "stopped"))).workItems.find((item) => item.id === workItem.id)?.chain;
    expect(stopped?.says).toContain('names no command under "Broad gate"');
    expect(stopped?.stages).toEqual([]);
    expect(git(repo, "rev-list", "--count", `main..${workItem.branch ?? ""}`).trim()).toBe("1");
  });

  it("judges the route alone after a creation from an issue on a picked branch that holds a build, and rests parked with the judgment's sentence, which says that the route is asked in the batch, and no stage after it (*Scope* item 6)", async () => {
    const orchestrator = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? "```iadd\nroute: inspection\ngrounds: The issue names one heading's words.\n```\n" : judges(prompt));
    const { repo, c } = await picking(true, { roleAdapter: roles({ orchestrator }) }, { "Record language": "English", "Broad gate": "true" });
    git(repo, "switch", "--quiet", "-c", "built", "main");
    writeFileSync(join(repo, "feature.txt"), "A greeting\n");
    git(repo, "add", "feature.txt");
    git(repo, "commit", "--quiet", "-m", "feat: a greeting");
    git(repo, "switch", "--quiet", "main");
    c.send(create(repo, 1, { title: "Built", branch: "built", route: { route: "left", destination: "pull-request" } }));
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const ended = (await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.chain !== null && item.chain !== undefined && item.chain.state !== "running"))).workItems.find((item) => item.id === workItem.id)?.chain;
    expect(ended?.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["route", 0, "finished"]]);
    // The judgment's commit wrote the route question, so the chain parks on it though the branch holds a build.
    expect([ended?.state, ended?.says]).toEqual(["parked", "The orchestrator judged the route: the inspection alone. The route is asked in the work item's batch, on the question screen."]);
  });

  it("runs no stage after a creation from an issue left to the orchestrator on a picked branch whose own routing holds no `route` block, and rests saying that no judgment is owed", async () => {
    const { repo, c } = await picking(true, { roleAdapter: roles({}) }, { "Record language": "English", "Broad gate": "true" });
    git(repo, "switch", "--quiet", "-c", "declared", "main");
    const directory = join(repo, "agentory", "threads", "1-declared");
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, "routing.md"), routingText("1-declared", "declared", "2026-11-29"));
    writeFileSync(join(repo, "feature.txt"), "A greeting\n");
    git(repo, "add", "agentory", "feature.txt");
    git(repo, "commit", "--quiet", "-m", "feat: declared, with a greeting");
    git(repo, "switch", "--quiet", "main");
    c.send(create(repo, 1, { title: "Declared", branch: "declared", route: { route: "left", destination: "pull-request" } }));
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const ended = (await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.chain !== null && item.chain !== undefined && item.chain.state !== "running"))).workItems.find((item) => item.id === workItem.id)?.chain;
    expect(ended?.stages).toEqual([]);
    expect(ended?.says).toBe("The records owe no judgment of the route, so the chain ran no stage.");
  });

  it("commits, for a creation from an issue, the routing of the route the person chose in the form, with each route the form offers that keeps records, and refuses the direct route, which makes no records, before anything is made", async () => {
    const { repo, root, gh, c, url } = await picking();
    const day = dayOf(NOW);
    // A merge's destination is refused before the issue is read where the clone names no default branch, as this repository with no remote, so its rows are `chain.test.ts`'s.
    const routes = [
      { route: "whole", destination: "pull-request" },
      { route: "left", destination: "stop" },
      { route: "inspection", destination: "pull-request" },
      { route: "review", destination: "stop" },
    ] as const;
    for (const [at, route] of routes.entries()) {
      const title = `From an issue ${String(at)}`;
      c.send(create(repo, 10 + at, { title, route }));
      const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 10 + at);
      const branch = `owlery/from-an-issue-${String(at)}`;
      const name = `${String(Math.floor(NOW / 1000))}-from-an-issue-${String(at)}`;
      expect(workItem).toMatchObject({ branch, issue: { number: 7 } });
      expect(git(repo, "show", `${branch}:agentory/threads/${name}/routing.md`), `${route.route} ${route.destination}`).toBe(routingText(name, branch, day, null, { ...route, answered: day }, 7));
    }
    const views = gh.calls().filter((call) => call.startsWith("issue view")).length;
    c.send(create(repo, 20, { title: "Direct", route: { route: "direct", destination: null } }));
    expect((await c.message("error", (m) => m.requestId === 20)).message).toBe("the direct route makes no records, and a work item made from an issue keeps the issue's record in them, so no work item was created. Choose another route, or clear the issue.");
    expect(gh.calls().filter((call) => call.startsWith("issue view"))).toHaveLength(views);
    expect(existsSync(join(root, "project", "direct"))).toBe(false);
    expect((await (await client(url)).message("ready")).workItems.map((item) => item.title)).toEqual(routes.map((_, at) => `From an issue ${String(at)}`));
  });

  it("refuses an issue that is no whole number from 1, and a number gh answers with a pull request, before anything is made, and a read or a list that names no whole number or no whole folder", async () => {
    const { repo, root, gh, c } = await picking();
    for (const [requestId, issue] of [[1, 0], [2, 1.5], [3, "7"]] as const) {
      c.send(create(repo, requestId, { issues: [issue] }));
      expect((await c.message("error", (m) => m.requestId === requestId)).message).toBe(`a work item starts from an issue by its number, and ${JSON.stringify(issue)} is none`);
    }
    // The issues are a list, each named once.
    c.send(create(repo, 10, { issues: 7 }));
    expect((await c.message("error", (m) => m.requestId === 10)).message).toBe("a work item starts from issues named by their numbers, and 7 names none");
    c.send(create(repo, 11, { issues: [7, 8, 7] }));
    expect((await c.message("error", (m) => m.requestId === 11)).message).toBe("issue #7 is named twice, so no work item was created");
    c.send(create(repo, 12, { issues: [7, 8], route: { route: "direct", destination: null } }));
    expect((await c.message("error", (m) => m.requestId === 12)).message).toBe("the direct route makes no records, and a work item made from an issue keeps the issue's record in them, so no work item was created. Choose another route, or clear the issues.");
    // A hand-over hands over the issues it names, and says so with true alone (#55, Scope item 1).
    c.send(create(repo, 13, { issues: [], handOver: true }));
    expect((await c.message("error", (m) => m.requestId === 13)).message).toBe("a hand-over hands over the issues a creation names, and this one names none, so no work item was created");
    c.send(create(repo, 14, { handOver: "yes" }));
    expect((await c.message("error", (m) => m.requestId === 14)).message).toBe('a creation hands its issues over with true, and "yes" is not it, so no work item was created');
    c.send(create(repo, 15, { handOver: true, route: { route: "direct", destination: null } }));
    expect((await c.message("error", (m) => m.requestId === 15)).message).toBe("the direct route makes no records, and a work item made from an issue keeps the issue's record in them, so no work item was created. Choose another route, or clear the issue.");
    expect(gh.calls().filter((call) => call.startsWith("issue view"))).toEqual([]);
    gh.answer("view", { out: JSON.stringify({ ...VIEWED, number: 7, url: "https://github.com/owner/project/pull/7", state: "MERGED" }) });
    c.send(create(repo, 4));
    expect((await c.message("error", (m) => m.requestId === 4)).message).toBe("#7 is a pull request's number, and a work item starts from an issue");
    c.send({ type: "readIssue", requestId: 5, repo, number: 7 });
    expect((await c.message("error", (m) => m.requestId === 5)).message).toBe("#7 is a pull request's number, and a work item starts from an issue");
    // A read names a whole number from 1, and a list or a read names a whole folder's path.
    c.send({ type: "readIssue", requestId: 6, repo, number: 0 });
    expect((await c.message("error", (m) => m.requestId === 6)).message).toBe("an issue is read by its number, and 0 is none");
    c.send({ type: "listIssues", requestId: 7, repo: "project" });
    expect((await c.message("error", (m) => m.requestId === 7)).message).toBe('the repository folder has to be a whole path from /, and "project" is not');
    expect(gh.calls().filter((call) => call.startsWith("issue list"))).toEqual([]);
    expect(existsSync(root)).toBe(false);
    expect(git(repo, "branch", "--list", "owlery/*").trim()).toBe("");
  });

  it("says that no gh stands on the login shell's PATH, naming what Owlery cannot do and where GitHub's CLI is", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const empty = join(made.base, "no-gh");
    mkdirSync(empty);
    // The harness's `gh` answers no call, so the case asks for the `PATH`'s.
    const { url } = await daemon({ worktreesRoot: made.root, gh: undefined, gateEnv: { PATH: empty } });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "listIssues", requestId: 1, repo: made.repo });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe("no gh stands on the PATH of the login shell, so Owlery cannot list the issues; GitHub's CLI is at https://cli.github.com");
  });

  it("refuses a creation from an issue where the base holds no records place, saying so, and leaves no worktree, no branch and no work item", async () => {
    const { repo, root, c, url } = await picking(false);
    c.send(create(repo, 1));
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe("the base main holds no records place, and a work item made from an issue keeps the issue's record there: the records place has to stand on main first");
    expect(existsSync(join(root, "project", "start-from-an-issue"))).toBe(false);
    expect(git(repo, "branch", "--list", "owlery/*").trim()).toBe("");
    expect(git(repo, "worktree", "list", "--porcelain").split("\n").filter((line) => line.startsWith("worktree "))).toHaveLength(1);
    expect((await (await client(url)).message("ready")).workItems).toEqual([]);
  });

  it("undoes a creation from an issue whose commit a hook refuses: it says the hook's words, and the worktree's folder, the branch and the work item are gone", async () => {
    const { repo, root, c, url } = await picking();
    standIn(join(repo, ".git", "hooks", "pre-commit"), 'echo "lint refused the commit" >&2\nexit 1');
    c.send(create(repo, 1));
    const refused = (await c.message("error", (m) => m.requestId === 1)).message;
    expect(refused).toMatch(/^the commit of the issue's record failed: /u);
    expect(refused).toContain("lint refused the commit");
    expect(existsSync(join(root, "project", "start-from-an-issue"))).toBe(false);
    expect(git(repo, "branch", "--list", "owlery/*").trim()).toBe("");
    expect((await (await client(url)).message("ready")).workItems).toEqual([]);
  });

  it("undoes a creation from an issue whose branch's switch a post-checkout hook refuses after git made the branch: it says the hook's words, and the worktree's folder, the branch and the work item are gone", async () => {
    const { repo, root, c, url } = await picking();
    // The worktree's detached checkout hands the hook an old head of zeros and passes; the switch to the new branch hands it one commit twice and fails, after git wrote the branch.
    standIn(join(repo, ".git", "hooks", "post-checkout"), '[ "$1" = "$2" ] && { echo "post-checkout refused" >&2; exit 1; }\nexit 0');
    c.send(create(repo, 1));
    expect((await c.message("error", (m) => m.requestId === 1)).message).toContain("post-checkout refused");
    expect(existsSync(join(root, "project", "start-from-an-issue"))).toBe(false);
    expect(git(repo, "branch", "--list", "owlery/*").trim()).toBe("");
    expect((await (await client(url)).message("ready")).workItems).toEqual([]);
  });

  const SECOND = { ...VIEWED, number: 8, title: "Hand over a second issue", url: "https://github.com/owner/project/issues/8" };

  it("hands over two issues in one creation: two work items under one request, each named by its issue's title, on a branch of its own whose one commit holds its issue.md and a routing that names the framer and the crafter, and no batch, which its frame writes, with no pane, and answers done after the lists that hold them, reading neither the title, the name nor the branch it was sent (scenario 11; #55, Scope item 2)", async () => {
    const { repo, root, gh, c, url } = await picking();
    gh.answer("view-8", { out: JSON.stringify(SECOND) });
    c.send(create(repo, 1, { title: "Not read", name: "not-read", branch: "not/read", issues: [7, 8], route: { route: "whole", destination: "pull-request" } }));
    await c.message("done", (m) => m.requestId === 1);
    const lists = c.messages.findIndex((m) => m.type === "inbox" && m.workItems.length === 2);
    expect(lists).toBeGreaterThan(-1);
    expect(lists).toBeLessThan(c.messages.findIndex((m) => m.type === "done" && m.requestId === 1));
    expect(c.messages.some((m) => m.type === "workItemCreated")).toBe(false);
    const ready = await (await client(url)).message("ready");
    expect(ready.workItems.map(({ title, branch, ownsBranch, worktree, issue }) => ({ title, branch, ownsBranch, worktree, issue: issue?.number }))).toEqual([
      { title: "Start from an issue", branch: "owlery/start-from-an-issue", ownsBranch: true, worktree: join(root, "project", "start-from-an-issue"), issue: 7 },
      { title: "Hand over a second issue", branch: "owlery/hand-over-a-second-issue", ownsBranch: true, worktree: join(root, "project", "hand-over-a-second-issue"), issue: 8 },
    ]);
    // The request as the lists before `done` hold it: the chains the hand-over starts can stop before their batch since, which gives each a request of its own.
    const listed = c.messages[lists];
    const [first, second] = (listed?.type === "inbox" ? listed.workItems : []).map((item) => item.request);
    expect(first).toEqual(expect.any(Number));
    expect(second).toBe(first);
    // No pane of the creation's kind started, and no setup ran.
    expect(ready.sessions).toEqual([]);
    for (const slug of ["start-from-an-issue", "hand-over-a-second-issue"]) {
      const branch = `owlery/${slug}`;
      const name = `${String(Math.floor(NOW / 1000))}-${slug}`;
      expect(git(repo, "rev-list", "--count", `main..${branch}`).trim()).toBe("1");
      expect(git(repo, "show", "--name-only", "--format=", `main..${branch}`).trim().split("\n")).toEqual([`agentory/threads/${name}/issue.md`, `agentory/threads/${name}/routing.md`]);
      const routing = git(repo, "show", `${branch}:agentory/threads/${name}/routing.md`);
      expect([routingAnswer(routing, "Planning"), routingAnswer(routing, "Implementation")], slug).toEqual(["framer", "crafter"]);
    }
    expect(git(repo, "branch", "--list", "not/read").trim()).toBe("");
  });

  it("hands over one issue where the creation says so: one work item in a request of its own, named by its issue's title, on a branch made from it, with no pane, whose one commit holds its issue.md and a routing that names the framer and the crafter and says the person handed it over, and no batch; it answers done after the lists that hold it, reads neither the title, the name nor the branch it was sent, and starts the work item's chain at its frame (#55, Scope items 1 to 3)", async () => {
    // The broad gate's command stands, so nothing refuses the chain's start.
    const { repo, root, c, url } = await picking(true, {}, { "Broad gate": "true" });
    c.send(create(repo, 1, { title: "Not read", name: "not-read", branch: "not/read", handOver: true, route: { route: "whole", destination: "pull-request" } }));
    await c.message("done", (m) => m.requestId === 1);
    const lists = c.messages.findIndex((m) => m.type === "inbox" && m.workItems.length === 1);
    expect(lists).toBeGreaterThan(-1);
    expect(lists).toBeLessThan(c.messages.findIndex((m) => m.type === "done" && m.requestId === 1));
    expect(c.messages.some((m) => m.type === "workItemCreated")).toBe(false);
    const listed = c.messages[lists];
    expect((listed?.type === "inbox" ? listed.workItems : []).map(({ title, branch, ownsBranch, worktree, issue, request }) => ({ title, branch, ownsBranch, worktree, issue: issue?.number, request }))).toEqual([{ title: "Start from an issue", branch: "owlery/start-from-an-issue", ownsBranch: true, worktree: join(root, "project", "start-from-an-issue"), issue: 7, request: expect.any(Number) }]);
    const ready = await (await client(url)).message("ready");
    expect(ready.sessions).toEqual([]);
    const branch = "owlery/start-from-an-issue";
    const name = `${String(Math.floor(NOW / 1000))}-start-from-an-issue`;
    expect(git(repo, "show", "--name-only", "--format=", `main..${branch}`).trim().split("\n")).toEqual([`agentory/threads/${name}/issue.md`, `agentory/threads/${name}/routing.md`]);
    const routing = git(repo, "show", `${branch}:agentory/threads/${name}/routing.md`);
    expect([routingAnswer(routing, "Planning"), routingAnswer(routing, "Implementation")]).toEqual(["framer", "crafter"]);
    expect(routing).toContain(`Handed over ${dayOf(NOW)} by the person, in the "New work item" form of Owlery's window.`);
    expect(git(repo, "branch", "--list", "not/read").trim()).toBe("");
    // The chain started with no person's word, and its first stage is the frame, which the fake adapter's framer leaves nothing of.
    const [id] = ready.workItems.map((item) => item.id);
    const started = await c.until(() => c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems : [])).find((item) => item.id === id && (item.chain?.stages.length ?? 0) > 0)?.chain ?? undefined, 20_000);
    expect(started.stages[0]?.kind).toBe("frame");
  });

  it("undoes a hand-over of two issues whose second commit a hook refuses: it names the issue it failed at with the hook's words, and both worktrees, both branches and every work item are gone (scenario 11)", async () => {
    const { repo, root, gh, c, url } = await picking();
    gh.answer("view-8", { out: JSON.stringify(SECOND) });
    standIn(join(repo, ".git", "hooks", "pre-commit"), 'if git diff --cached --name-only | grep -q hand-over-a-second-issue; then echo "lint refused the second" >&2; exit 1; fi\nexit 0');
    c.send(create(repo, 1, { issues: [7, 8] }));
    const refused = (await c.message("error", (m) => m.requestId === 1)).message;
    expect(refused).toMatch(/^Issue #8 could not be handed over, so no work item was created: the commit of the issue's record failed: /u);
    expect(refused).toContain("lint refused the second");
    expect(existsSync(join(root, "project", "start-from-an-issue"))).toBe(false);
    expect(existsSync(join(root, "project", "hand-over-a-second-issue"))).toBe(false);
    expect(git(repo, "branch", "--list", "owlery/*").trim()).toBe("");
    expect(git(repo, "worktree", "list", "--porcelain").split("\n").filter((line) => line.startsWith("worktree "))).toHaveLength(1);
    expect((await (await client(url)).message("ready")).workItems).toEqual([]);
  });

  it("writes issue.md and the record of its batch, and no routing, into the directory that names a branch the person picked, and refuses one whose directory holds an issue.md already, leaving that branch as it was", async () => {
    const { repo, root, c } = await picking();
    const declare = (branch: string, issue: boolean): void => {
      git(repo, "switch", "--quiet", "-c", branch, "main");
      const directory = join(repo, "agentory", "threads", `1-${branch}`);
      mkdirSync(directory, { recursive: true });
      writeFileSync(join(directory, "routing.md"), routingText(`1-${branch}`, branch, "2026-11-29"));
      if (issue) writeFileSync(join(directory, "issue.md"), "# Issue #3: earlier\n");
      git(repo, "add", "agentory");
      git(repo, "commit", "--quiet", "-m", `chore: declare ${branch}`);
      git(repo, "switch", "--quiet", "main");
    };
    declare("picked", false);
    declare("carried", true);
    c.send(create(repo, 1, { branch: "picked" }));
    const created = await c.message("workItemCreated", (m) => m.requestId === 1);
    expect(created.workItem).toMatchObject({ branch: "picked", ownsBranch: false, issue: { number: 7 } });
    expect(git(repo, "show", "--name-only", "--format=", "picked").trim().split("\n")).toEqual([`agentory/threads/1-picked/${RECORD_FILE}`, "agentory/threads/1-picked/issue.md"]);
    expect(git(repo, "log", "-1", "--format=%B", "picked")).toContain("\n\nIADD-Routing: 1-picked\n");
    const tip = git(repo, "rev-parse", "carried").trim();
    c.send(create(repo, 2, { branch: "carried", title: "Carried" }));
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe("agentory/threads/1-carried/issue.md stands already, so the work item carries an issue, and it takes no second one");
    expect(existsSync(join(root, "project", "carried"))).toBe(false);
    expect(git(repo, "rev-parse", "carried").trim()).toBe(tip);
  });

  it("writes no batch at the creation on a picked branch whose routing names a framer, whose frame writes it, nor on one whose record holds its batch already, and commits issue.md alone there (scenario 3)", async () => {
    const { repo, c } = await picking();
    const declare = (branch: string, routing: string, record: string | null): void => {
      git(repo, "switch", "--quiet", "-c", branch, "main");
      const directory = join(repo, "agentory", "threads", `1-${branch}`);
      mkdirSync(directory, { recursive: true });
      writeFileSync(join(directory, "routing.md"), routing);
      if (record !== null) writeFileSync(join(directory, RECORD_FILE), record);
      git(repo, "add", "agentory");
      git(repo, "commit", "--quiet", "-m", `chore: declare ${branch}`);
      git(repo, "switch", "--quiet", "main");
    };
    const BATCHED = "```iadd\nbatch: none\ngrounds: Written before.\n```\n";
    declare("framed", routingText("1-framed", "framed", "2026-11-29").replace("| Planning | the session |", "| Planning | framer |"), null);
    declare("batched", routingText("1-batched", "batched", "2026-11-29"), BATCHED);
    for (const [requestId, branch] of [[1, "framed"], [2, "batched"]] as const) {
      c.send(create(repo, requestId, { branch, title: branch }));
      await c.message("workItemCreated", (m) => m.requestId === requestId);
      expect(git(repo, "show", "--name-only", "--format=", branch).trim(), branch).toBe(`agentory/threads/1-${branch}/issue.md`);
    }
    expect(git(repo, "show", `batched:agentory/threads/1-batched/${RECORD_FILE}`)).toBe(BATCHED);
  });
});

describe("the route of a work item", () => {
  const WORKFLOW = ".github/workflows/owlery-inspection.yml";

  it("stores the route a creation carries, sends it on the work item, and starts each pane of it with the route and the day it was given (scenarios 6 and 7)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const starts: PaneStart[] = [];
    const { url } = await daemon({ worktreesRoot: made.root, now: () => Date.UTC(2026, 10, 29, 12), commandFor: (_kind, _id, start) => (starts.push(start), { command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Review it", kind: "claude", cols: 80, rows: 24, route: { route: "review", destination: "stop" } });
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    expect(workItem.route).toEqual({ route: "review", destination: "stop" });
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    await c.message("started", (m) => m.requestId === 2);
    const day = dayOf(Date.UTC(2026, 10, 29, 12));
    expect(starts.map(({ route }) => route)).toEqual([{ route: "review", destination: "stop", answered: day }, { route: "review", destination: "stop", answered: day }]);
    // A creation with no route stores none, and its work item and panes carry none.
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "As before", kind: "claude", cols: 80, rows: 24 });
    const before = (await c.message("workItemCreated", (m) => m.requestId === 3)).workItem;
    expect(["route" in before, starts.at(-1)?.route]).toEqual([false, null]);
    // A daemon started again reads the stored route.
    const later = await client(url);
    expect((await later.message("ready")).workItems.find((item) => item.id === workItem.id)?.route).toEqual({ route: "review", destination: "stop" });
  });

  it("keeps a pane's answer as the route of the work item whose worktree the folder is, sends it on the work item with no routing on the branch, answers it at a later ask, and starts each later pane with it and `in` `pane`, the direct route among them (scenarios 4 and 5)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const starts: PaneStart[] = [];
    const now = Date.UTC(2026, 10, 29, 12);
    const day = dayOf(now);
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, now: () => now, commandFor: (_kind, _id, start) => (starts.push(start), { command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    const create = async (requestId: number, title: string): Promise<WorkItem> => {
      c.send({ type: "createWorkItem", requestId, repo: made.repo, title, kind: "shell", cols: 80, rows: 24 });
      return (await c.message("workItemCreated", (m) => m.requestId === requestId)).workItem;
    };
    const workItem = await create(1, "Pane it");
    expect(d.routeAsked(workItem.worktree)).toEqual({ is: "route", stands: null });
    expect(d.routeKept({ is: "keep-route", folder: workItem.worktree, route: "inspection", destination: "stop" })).toEqual({ is: "route", stands: { route: "inspection", destination: "stop", answered: day, in: "pane" } });
    const inbox = await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.route !== undefined && item.route !== null));
    expect(inbox.workItems.find((item) => item.id === workItem.id)?.route).toEqual({ route: "inspection", destination: "stop" });
    expect(d.routeAsked(`${workItem.worktree}/`)).toEqual({ is: "route", stands: { route: "inspection", destination: "stop", answered: day, in: "pane" } });
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    await c.message("started", (m) => m.requestId === 2);
    expect(starts.at(-1)?.route).toEqual({ route: "inspection", destination: "stop", answered: day, in: "pane" });
    // The direct route a pane answers is stored as the work item's, with no routing on the branch.
    const direct = await create(3, "Direct it");
    expect(d.routeKept({ is: "keep-route", folder: direct.worktree, route: "direct", destination: null })).toEqual({ is: "route", stands: { route: "direct", destination: null, answered: day, in: "pane" } });
    const directInbox = await c.message("inbox", (m) => m.workItems.some((item) => item.id === direct.id && item.route !== undefined && item.route !== null));
    expect(directInbox.workItems.find((item) => item.id === direct.id)?.route).toEqual({ route: "direct", destination: null });
    // A form's route is answered as the form's.
    c.send({ type: "createWorkItem", requestId: 4, repo: made.repo, title: "Formed", kind: "shell", cols: 80, rows: 24, route: { route: "review", destination: "stop" } });
    const formed = (await c.message("workItemCreated", (m) => m.requestId === 4)).workItem;
    expect(d.routeAsked(formed.worktree)).toEqual({ is: "route", stands: { route: "review", destination: "stop", answered: day, in: "form" } });
  });

  it("refuses to keep a pane's answer, with its sentence and with nothing stored, for a folder of no work item, a work item that stores a route, a choice that names no route and the merge (scenario 5)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Refuse it", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const keep = (route: unknown, destination: unknown, folder = workItem.worktree) => d.routeKept({ is: "keep-route", folder, route, destination });
    expect(keep("inspection", "stop", made.repo)).toEqual({ is: "refused", why: `${made.repo} is the worktree of no work item Owlery keeps, so no route is kept for it.` });
    expect(d.routeAsked(made.repo)).toEqual({ is: "refused", why: `${made.repo} is the worktree of no work item Owlery keeps, so no route is kept for it.` });
    expect(keep("review", "pull-request")).toEqual({ is: "refused", why: '{"route":"review","destination":"pull-request"} names no route of a work item, so no route is kept.' });
    expect(keep("chain", "stop")).toEqual({ is: "refused", why: '{"route":"chain","destination":"stop"} names no route of a work item, so no route is kept.' });
    expect(keep("whole", "merge")).toEqual({ is: "refused", why: "Owlery merges a pull request only where the person chose it in Owlery's window, so a pane keeps no merge." });
    expect(d.routeAsked(workItem.worktree)).toEqual({ is: "route", stands: null });
    expect(keep("review", "stop")).toMatchObject({ is: "route" });
    expect(keep("whole", "pull-request")).toEqual({ is: "refused", why: 'The work item\'s route stands: "Review only". The person changes it with "Route…" in the work item\'s menu.' });
    // A choice that names no route is named so, whether or not a route stands.
    expect(keep("chain", "stop")).toEqual({ is: "refused", why: '{"route":"chain","destination":"stop"} names no route of a work item, so no route is kept.' });
    expect(d.routeAsked(workItem.worktree)).toMatchObject({ is: "route", stands: { route: "review", destination: "stop", in: "pane" } });
  });

  it("refuses a route that does not read, a merge into a base the branches the person merges match and a merge into the default branch, and creates nothing; takes a merge into any other base (scenario 6)", async () => {
    const made = clone();
    git(made.repo, "branch", "release/v1", "main");
    git(made.repo, "branch", "feature/y", "main");
    const { url } = await daemon({ worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    const create = async (requestId: number, fields: object): Promise<ServerMessage> => {
      c.send({ type: "createWorkItem", requestId, repo: made.repo, title: `Work ${String(requestId)}`, kind: "shell", cols: 80, rows: 24, ...fields });
      return await c.until(() => c.messages.find((m) => (m.type === "error" || m.type === "workItemCreated") && m.requestId === requestId));
    };
    const folders = () => (existsSync(join(made.root, "project")) ? readdirSync(join(made.root, "project")) : []);
    for (const [at, route] of [{ route: "review", destination: "pull-request" }, { route: "direct", destination: "stop" }, { route: "chain", destination: "stop" }, "whole"].entries()) {
      expect(await create(10 + at, { route })).toEqual({ type: "error", requestId: 10 + at, message: `${JSON.stringify(route)} names no route of a work item, so no work item was created.` });
    }
    // The clone's default branch is `main`, which the default pattern names, read with and without its remote's name.
    for (const [at, base] of ["origin/main", "main"].entries()) {
      expect(await create(20 + at, { base, route: { route: "whole", destination: "merge" } })).toEqual({ type: "error", requestId: 20 + at, message: `${base} matches the branches you merge (~DEFAULT_BRANCH) in the repository's settings, so Owlery does not merge into it. Choose "Open the pull request" or another base.` });
    }
    expect(folders()).toEqual([]);
    const merged = await create(30, { base: "release/v1", route: { route: "inspection", destination: "merge" } });
    expect(merged.type === "workItemCreated" && merged.workItem.route).toEqual({ route: "inspection", destination: "merge" });
    // The settings name the branches the person merges as patterns, and a base they match is refused.
    const repoId = merged.type === "workItemCreated" ? merged.workItem.repoId : 0;
    c.send({ type: "setRepository", requestId: 40, id: repoId, personMerges: ["release/*"] });
    await c.message("done", (m) => m.requestId === 40);
    expect(await create(41, { base: "release/v1", route: { route: "whole", destination: "merge" } })).toMatchObject({ type: "error", message: `release/v1 matches the branches you merge (release/*) in the repository's settings, so Owlery does not merge into it. Choose "Open the pull request" or another base.` });
    // The default branch stays the person's to merge though the patterns leave it out.
    for (const [at, base] of ["main", "origin/main"].entries()) {
      expect(await create(42 + at, { base, route: { route: "whole", destination: "merge" } })).toMatchObject({ type: "error", message: `${base} is the repository's default branch, which Owlery never merges into, whatever the branches you merge hold. Choose "Open the pull request" or another base.` });
    }
    expect(await create(44, { base: "feature/y", route: { route: "whole", destination: "merge" } })).toMatchObject({ type: "workItemCreated" });
  });

  it("refuses a merge where the work item would start from no branch, and where Owlery cannot tell the repository's default branch, each naming the form's \"Open the pull request\", and creates nothing (scenario 6)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const empty = join(made.base, "empty");
    mkdirSync(empty);
    git(empty, "init", "--quiet");
    const { url } = await daemon({ worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    const create = async (requestId: number, repo: string, fields: object): Promise<ServerMessage> => {
      c.send({ type: "createWorkItem", requestId, repo, title: `Work ${String(requestId)}`, kind: "shell", cols: 80, rows: 24, route: { route: "whole", destination: "merge" }, ...fields });
      return await c.until(() => c.messages.find((m) => (m.type === "error" || m.type === "workItemCreated") && m.requestId === requestId));
    };
    expect(await create(1, empty, {})).toEqual({ type: "error", requestId: 1, message: 'The work item would start from no branch, so Owlery has no base to merge its pull request into. Choose "Open the pull request" or a base.' });
    // A repository with no remote names no default branch, which the default pattern then reads as every branch, so the patterns leave it out.
    git(made.repo, "branch", "feature/z", "main");
    const registered = await create(2, made.repo, { route: { route: "whole", destination: "pull-request" } });
    c.send({ type: "setRepository", requestId: 3, id: registered.type === "workItemCreated" ? registered.workItem.repoId : 0, personMerges: ["release/*"] });
    await c.message("done", (m) => m.requestId === 3);
    expect(await create(4, made.repo, { base: "feature/z" })).toEqual({ type: "error", requestId: 4, message: 'Owlery cannot tell the repository\'s default branch, which it never merges into, so it merges into no base. Choose "Open the pull request".' });
  });

  it("keeps the patterns of the branches the person merges a setting sets, sends them on the repository and in a plan, reads none and an empty list as the default, and refuses one that is no list of texts (scenario 6)", async () => {
    const made = clone();
    const { url } = await daemon({ worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    const plan = async (requestId: number) => {
      c.send({ type: "planWorkItem", requestId, repo: made.repo, title: "Planned" });
      return await c.message("workItemPlan", (m) => m.requestId === requestId);
    };
    // A folder the daemon keeps no repository of plans with the default, and the clone's default branch.
    expect(await plan(1)).toMatchObject({ owl: false, defaultBranch: "main", personMerges: ["~DEFAULT_BRANCH"] });
    c.send({ type: "addRepository", requestId: 2, folder: made.repo });
    await c.message("done", (m) => m.requestId === 2);
    const set = async (requestId: number, personMerges: unknown) => {
      c.send({ type: "setRepository", requestId, id: 1, personMerges } as ClientMessage);
      return await c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === requestId));
    };
    expect(await set(3, [" main ", "release/*", "", "main"])).toMatchObject({ type: "done" });
    await c.until(() => (c.messages.some((m) => m.type === "inbox" && m.repositories[0]?.personMerges?.join() === "main,release/*") ? true : undefined));
    expect((await plan(4)).personMerges).toEqual(["main", "release/*"]);
    expect(await set(5, [])).toMatchObject({ type: "done" });
    expect((await plan(6)).personMerges).toEqual(["~DEFAULT_BRANCH"]);
    expect(await set(7, "main")).toEqual({ type: "error", requestId: 7, message: "the branches you merge are a list of patterns, each a text" });
    // The plan says whether the main checkout is on the owl chain.
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, WORKFLOW), "name: inspection\n");
    expect((await plan(8)).owl).toBe(true);
  });

  it("refuses a setting whose patterns hold a part of the ruleset syntax Owlery does not read, naming each such pattern, and keeps the patterns the repository held (scenario 11)", async () => {
    const made = clone();
    const { url } = await daemon({ worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: made.repo });
    await c.message("done", (m) => m.requestId === 1);
    const set = async (requestId: number, personMerges: unknown) => {
      c.send({ type: "setRepository", requestId, id: 1, personMerges } as ClientMessage);
      return await c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === requestId));
    };
    expect(await set(2, ["hotfix/**"])).toMatchObject({ type: "done" });
    expect(await set(3, ["release/*", "release/v?", "~ALL"])).toEqual({ type: "error", requestId: 3, message: "Owlery does not read release/v?, ~ALL: of a GitHub ruleset's syntax it reads *, ** and ~DEFAULT_BRANCH, and no ?, no [ ], no backslash, no other ~ name and no refs/heads/. The settings were not changed." });
    c.send({ type: "planWorkItem", requestId: 4, repo: made.repo, title: "Planned" });
    expect((await c.message("workItemPlan", (m) => m.requestId === 4)).personMerges).toEqual(["hotfix/**"]);
  });

  it("starts no chain for a work item on the direct route where no directory names its branch, and passes over the route where one does (scenario 6)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    git(made.repo, "branch", "feat/direct");
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Direct", kind: "shell", cols: 80, rows: 24, branch: "feat/direct", route: { route: "direct", destination: null } });
    const { workItem } = await c.message("workItemCreated");
    await expect(d.startChain(workItem.id, true)).rejects.toThrow(DIRECT_NO_CHAIN);
    // A routing that names the branch stands over the person's answer, so the next reason is another one.
    writeFileSync(join(workItem.worktree, "README.md"), "a change\n");
    mkdirSync(join(workItem.worktree, "agentory", "threads", "1-direct"), { recursive: true });
    writeFileSync(join(workItem.worktree, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(workItem.worktree, "agentory", "threads", "1-direct", "routing.md"), routingText("1-direct", "feat/direct", "2026-11-29"));
    git(workItem.worktree, "add", "--all");
    git(workItem.worktree, "commit", "--quiet", "-m", "chore: route it");
    const why = await d.startChain(workItem.id, true).then(() => "started", (error: Error) => error.message);
    expect(why).not.toBe(DIRECT_NO_CHAIN);
  });

  it("refuses the person's change of the route in the work item's view with its sentence, and stores nothing and writes no file: a repository off the Owl Chain, a route that does not read, empty grounds, no branch, an archived work item, the direct route where the records stand, a batch that asks the route, a routing the writer refuses, two directories that name the branch, a change that changes nothing and a merge into a base Owlery does not merge into (#393 scenarios 3, 20, 24 and 29; round 1, finding 2)", async () => {
    const made = clone();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: records");
    git(made.repo, "branch", "feat/routed", "main");
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const now = Date.UTC(2026, 10, 30, 12);
    const day = dayOf(now);
    const { url } = await daemon({ runDir, worktreesRoot: made.root, now: () => now, commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Routed", kind: "shell", cols: 80, rows: 24, base: "main", branch: "feat/routed", route: { route: "whole", destination: "pull-request" } });
    const routed = (await c.message("workItemCreated", (m) => m.requestId === 1)).workItem;
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Unbranched", kind: "shell", cols: 80, rows: 24 });
    const unbranched = await c.message("workItemCreated", (m) => m.requestId === 2);
    const name = "1795925900-routed";
    const place = `agentory/threads/${name}`;
    const routing = join(routed.worktree, place, "routing.md");
    mkdirSync(join(routed.worktree, place), { recursive: true });
    writeFileSync(routing, routingText(name, "feat/routed", day, null, { route: "whole", destination: "pull-request", answered: day }));
    git(routed.worktree, "add", "--all");
    git(routed.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing");
    const head = git(routed.worktree, "rev-parse", "HEAD").trim();
    const change = async (requestId: number, workItemId: number, route: unknown, grounds = "The diff is one file of copy."): Promise<ServerMessage> => {
      c.send({ type: "changeRoute", requestId, workItemId, route, grounds });
      return await c.until(() => c.messages.find((m) => (m.type === "error" || m.type === "done") && m.requestId === requestId));
    };
    const refused = (requestId: number, message: string) => ({ type: "error", requestId, message });
    const inspection = { route: "inspection", destination: "pull-request" };
    expect(await change(10, routed.id, inspection)).toEqual(refused(10, "The repository is not on the Owl Chain, so the work item has no route to change."));
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, WORKFLOW), "name: inspection\n");
    for (const [at, route] of [{ route: "chain", destination: "stop" }, { route: "review", destination: "pull-request" }, { route: "direct", destination: "stop" }, "whole"].entries()) {
      expect(await change(20 + at, routed.id, route)).toEqual(refused(20 + at, `${JSON.stringify(route)} names no route of a work item, so the route was not changed.`));
    }
    expect(await change(30, routed.id, inspection, "  \n ")).toEqual(refused(30, "Say why the route changes."));
    expect(await change(31, unbranched.workItem.id, inspection)).toEqual(refused(31, "Nothing was written: the work item has no branch yet."));
    expect(await change(32, routed.id, { route: "direct", destination: null })).toEqual(refused(32, `The work item's records stand in ${place}, and the direct route makes none, so Owlery does not change it to the direct route.`));
    // The question of the batch that sets the route is the person's to answer there, as the record holds it before its commit.
    const record = join(routed.worktree, place, RECORD_FILE);
    writeFileSync(record, withBatchQuestion("", { asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", sets: "route", options: [{ label: "Whole Owl Chain", implies: "" }, { label: "Inspection only", implies: "" }], default: "Whole Owl Chain" }));
    expect(await change(33, routed.id, inspection)).toEqual(refused(33, "The work item's batch asks its route. Answer it there."));
    rmSync(record);
    // A routing in the worktree that still names the branch, and whose Merge row is written twice, is one the writer cannot rewrite.
    const text = readFileSync(routing, "utf8");
    writeFileSync(routing, text.replace("| Merge | the person |\n", "| Merge | the person |\n| Merge | Owlery |\n"));
    expect(await change(34, routed.id, inspection)).toEqual(refused(34, `${place}/routing.md cannot take the change: the routing's rows cannot be rewritten to the route: a row is written twice, or stands where a renderer hides it.`));
    writeFileSync(routing, text);
    // A branch name used again before the settle removed the earlier work's directory leaves two directories that name the branch, and Owlery cannot tell which is the work item's.
    const earlier = "agentory/threads/1795000000-earlier";
    mkdirSync(join(routed.worktree, earlier));
    writeFileSync(join(routed.worktree, earlier, "routing.md"), routingText("1795000000-earlier", "feat/routed", day, null, { route: "whole", destination: "pull-request", answered: day }));
    expect(await change(39, routed.id, inspection)).toEqual(refused(39, `Two directories of the worktree's records name the branch feat/routed: ${earlier} and ${place}. Owlery cannot tell which is the work item's, so it does not change its route.`));
    rmSync(join(routed.worktree, earlier), { recursive: true });
    expect(await change(35, routed.id, { route: "whole", destination: "pull-request" })).toEqual(refused(35, 'The work item\'s route is already "Whole Owl Chain" and "Open the pull request".'));
    // The merge goes into the base the work item was made on, which is the clone's default branch.
    expect(await change(36, routed.id, { route: "whole", destination: "merge" })).toEqual(refused(36, `main matches the branches you merge (~DEFAULT_BRANCH) in the repository's settings, so Owlery does not merge into it. Choose "Open the pull request".`));
    c.send({ type: "archiveWorkItem", requestId: 37, id: unbranched.workItem.id, running: { panes: [unbranched.session.id], headless: [] } });
    await c.until(() => c.messages.find((m) => m.type === "done" && m.requestId === 37));
    expect(await change(38, unbranched.workItem.id, inspection)).toEqual(refused(38, `Work item ${String(unbranched.workItem.id)} is archived. Restore it to change its route.`));
    // Nothing was stored, and no file of the worktree changed.
    const stored = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; route: unknown; routeChange?: unknown }[] }[] };
    const items = stored.repositories.flatMap(({ workItems }) => workItems);
    expect(items.map(({ id, route, routeChange }) => ({ id, route: route === null ? null : { ...(route as object), answeredAt: 0 }, routeChange }))).toEqual([
      { id: routed.id, route: { route: "whole", destination: "pull-request", answeredAt: 0 }, routeChange: null },
      { id: unbranched.workItem.id, route: null, routeChange: null },
    ]);
    expect(git(routed.worktree, "rev-parse", "HEAD").trim()).toBe(head);
    expect(git(routed.worktree, "status", "--porcelain", "--untracked-files=all").trim()).toBe("");
  });

  it("writes the routing of a first chain start from the route the person chose in the form (scenario 6)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "agentory", "config.json"), `${JSON.stringify({ "Broad gate": "true" })}\n`);
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: records");
    git(made.repo, "branch", "feat/routed");
    const now = Date.UTC(2026, 10, 29, 12);
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, now: () => now });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Routed", kind: "shell", cols: 80, rows: 24, base: "main", branch: "feat/routed", route: { route: "review", destination: "stop" } });
    const { workItem } = await c.message("workItemCreated");
    writeFileSync(join(workItem.worktree, "feature.txt"), "a change\n");
    git(workItem.worktree, "add", "--all");
    git(workItem.worktree, "commit", "--quiet", "-m", "feat: a change");
    await d.startChain(workItem.id, true);
    // The routing's commit is the chain's first; the later ones of the fake adapter's stages may follow it.
    const routing = (): string | undefined => {
      const paths = git(workItem.worktree, "log", "--format=", "--name-only", "--diff-filter=A", "--", "agentory/threads").split("\n").filter((path) => path.endsWith("/routing.md"));
      return paths[0] === undefined ? undefined : git(workItem.worktree, "show", `HEAD:${paths[0]}`);
    };
    const text = await c.until(routing, 15_000);
    expect(text).toContain("| Review | through the review chain |\n| Destination | stop before the pull request |\n| Inspection | none |\n");
    expect(text).toContain(`Answered ${dayOf(now)} by the person, in the "New work item" form of Owlery's window.`);
  });

  it("writes the routing of a first chain start from the route the person answered in a pane, with the pane's answered line (scenario 6)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "agentory", "config.json"), `${JSON.stringify({ "Broad gate": "true" })}\n`);
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: records");
    git(made.repo, "branch", "feat/paned");
    const now = Date.UTC(2026, 10, 29, 12);
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, now: () => now });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Paned", kind: "shell", cols: 80, rows: 24, base: "main", branch: "feat/paned" });
    const { workItem } = await c.message("workItemCreated");
    expect(d.routeKept({ is: "keep-route", folder: workItem.worktree, route: "review", destination: "stop" })).toMatchObject({ is: "route" });
    writeFileSync(join(workItem.worktree, "feature.txt"), "a change\n");
    git(workItem.worktree, "add", "--all");
    git(workItem.worktree, "commit", "--quiet", "-m", "feat: a change");
    await d.startChain(workItem.id, true);
    const routing = (): string | undefined => {
      const paths = git(workItem.worktree, "log", "--format=", "--name-only", "--diff-filter=A", "--", "agentory/threads").split("\n").filter((path) => path.endsWith("/routing.md"));
      return paths[0] === undefined ? undefined : git(workItem.worktree, "show", `HEAD:${paths[0]}`);
    };
    const text = await c.until(routing, 15_000);
    expect(text).toContain("| Review | through the review chain |\n| Destination | stop before the pull request |\n| Inspection | none |\n");
    expect(text).toContain(`\nAnswered ${dayOf(now)} by the person, in a Claude Code pane of Owlery.\n`);
  });
});

describe("the setup of a new worktree", () => {
  /** The app's setup command, with `/bin/sh` in place of the person's login shell. */
  const setupCommandFor = (command: string, id: number) => ({ command: "/bin/sh", args: ["-c", command], env: { OWLERY_PANE_ID: String(id) } });

  /** A temporary repository whose `.gitignore` ignores `.env`, `.env.*` and `node_modules/`, holding the ignored `.env`, and naming the files given at the top of its main checkout. */
  function repositoryNaming(files: { include?: string; command?: string }) {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    writeFileSync(join(made.repo, ".gitignore"), ".env\n.env.*\nnode_modules/\n");
    git(made.repo, "add", ".gitignore");
    git(made.repo, "commit", "--quiet", "-m", "ignore");
    writeFileSync(join(made.repo, ".env"), "KEY=main\n");
    if (files.include !== undefined) writeFileSync(join(made.repo, ".worktreeinclude"), files.include);
    if (files.command !== undefined) writeFileSync(join(made.repo, ".worktreesetup"), files.command);
    return made;
  }

  /** A daemon and a client, and the answer to a creation of a Claude Code pane's work item in the repository, which carries `shown`, or where none is given the command `.worktreesetup` holds, as the form shows it from its plan. */
  async function createdIn(made: { repo: string; root: string }, options: Partial<DaemonOptions> = {}, shown?: string | null) {
    const { url, daemon: d } = await daemon({ worktreesRoot: made.root, setupCommandFor, now: () => 1234, ...options });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Set up", kind: "claude", cols: 80, rows: 24, setupCommand: shown === undefined ? (await readSetup(made.repo)).command : shown });
    return { url, d, c, answer: await c.message("workItemCreated", (m) => m.requestId === 1) };
  }

  /** The first inbox in which the work item's setup no longer runs. */
  const setupEnded = (c: Awaited<ReturnType<typeof client>>, paneId?: number) => c.message("inbox", (m) => [...m.workItems, ...m.archived].some((w) => w.setup !== null && w.setup.state !== "running" && (paneId === undefined || w.setup.paneId === paneId)));

  it("copies the included ignored paths and runs the command in a shell pane of the work item, started before the pane the creation names, sends the creating client its output, and records its success", async () => {
    const made = repositoryNaming({ include: ".env\n", command: "echo setting-up; echo made > made.txt" });
    const { c, answer } = await createdIn(made);
    const setup = answer.workItem.setup!;
    expect(setup).toEqual({ copied: [".env"], copiedCount: 1, failedCopies: [], command: "echo setting-up; echo made > made.txt", paneId: answer.session.id - 1, state: "running", exitCode: null, failure: null, startedAt: 1234, endedAt: null });
    expect(Object.keys(setup).sort()).toEqual(SETUP_FIELDS);
    // The answer carries the pane the creation named.
    expect(answer.session).toMatchObject({ kind: "claude", workItemId: answer.workItem.id });
    const ended = await setupEnded(c);
    expect(ended.workItems[0]!.setup).toEqual({ ...setup, state: "succeeded", exitCode: 0, endedAt: 1234 });
    expect(ended.sessions.map(({ id, kind, workItemId }) => [id, kind, workItemId])).toEqual([[setup.paneId, "shell", answer.workItem.id], [answer.session.id, "claude", answer.workItem.id]]);
    expect(c.messages.some((m) => m.type === "output" && m.id === setup.paneId && m.data.includes("setting-up"))).toBe(true);
    expect(readFileSync(join(answer.workItem.worktree, "made.txt"), "utf8")).toBe("made\n");
    expect(readFileSync(join(answer.workItem.worktree, ".env"), "utf8")).toBe("KEY=main\n");
  });

  it("records a command that exits with another code than 0 as failed, and leaves the work item listed, the pane the creation named alive, and a new pane able to start", async () => {
    const { c, answer } = await createdIn(repositoryNaming({ command: "exit 3" }));
    const ended = await setupEnded(c);
    expect(ended.workItems.map((w) => w.id)).toEqual([answer.workItem.id]);
    expect(ended.workItems[0]!.setup).toMatchObject({ copied: [], state: "failed", exitCode: 3, failure: null });
    expect(ended.sessions.find((s) => s.id === answer.session.id)?.alive).toBe(true);
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 2, workItemId: answer.workItem.id });
    expect((await c.message("started", (m) => m.requestId === 2)).session).toMatchObject({ alive: true, workItemId: answer.workItem.id });
  });

  it("records a command whose process a signal ended as failed, with the signal, though its exit code reads 0", async () => {
    const { c } = await createdIn(repositoryNaming({ command: "kill -TERM $$" }));
    const ended = await setupEnded(c);
    expect(ended.workItems[0]!.setup).toMatchObject({ state: "failed", exitCode: 0, failure: "The setup command was ended by SIGTERM." });
  });

  it("runs the command though an included path failed to copy, and records the setup as failed with the path and why", async () => {
    const made = repositoryNaming({ include: ".env\n.env.secret\n", command: "echo ran > ran.txt" });
    writeFileSync(join(made.repo, ".env.secret"), "SECRET=1\n");
    chmodSync(join(made.repo, ".env.secret"), 0o000);
    cleanups.push(() => chmodSync(join(made.repo, ".env.secret"), 0o600));
    const { c, answer } = await createdIn(made);
    const ended = await setupEnded(c);
    expect(ended.workItems[0]!.setup).toMatchObject({ copied: [".env"], copiedCount: 1, failedCopies: [{ path: ".env.secret", why: expect.stringContaining("EACCES") }], state: "failed", exitCode: 0, failure: null });
    expect(readFileSync(join(answer.workItem.worktree, "ran.txt"), "utf8")).toBe("ran\n");
  });

  it("gives a work item in a repository that names neither file no setup, the one pane the creation named, and a worktree that holds no ignored file", async () => {
    const made = repositoryNaming({});
    const { url, answer } = await createdIn(made);
    expect(answer.workItem.setup).toBeNull();
    const ready = await (await client(url)).message("ready");
    expect(ready.sessions.map((s) => s.id)).toEqual([answer.session.id]);
    expect((await readLoss(made.repo, answer.workItem.branch, answer.workItem.worktree)).ignored).toEqual([]);
  });

  it("runs at a creation no command but the one the creation carries: where .worktreesetup changed after the plan, or the creation carries none, it copies, starts no setup pane and says why", async () => {
    const changed = ".worktreesetup changed after the setup was shown, so no command ran.";
    const made = repositoryNaming({ include: ".env\n", command: "echo ran > ran.txt" });
    const { url, c, answer } = await createdIn(made, {}, "pnpm install\n");
    expect(answer.workItem.setup).toEqual({ copied: [".env"], copiedCount: 1, failedCopies: [], command: "echo ran > ran.txt", paneId: null, state: "failed", exitCode: null, failure: changed, startedAt: 1234, endedAt: 1234 });
    // A client that carries no command showed none.
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Unshown", kind: "shell", cols: 80, rows: 24 });
    const second = await c.message("workItemCreated", (m) => m.requestId === 2);
    expect(second.workItem.setup).toMatchObject({ command: "echo ran > ran.txt", paneId: null, state: "failed", failure: changed });
    expect((await (await client(url)).message("ready")).sessions.map((s) => s.id)).toEqual([answer.session.id, second.session.id]);
  });

  it("records a setup whose pane the person closed, and one whose work item was archived, as failed: its pane ended before its command did", async () => {
    const made = repositoryNaming({ command: "sleep 30" });
    const { c, answer } = await createdIn(made);
    const closed = answer.workItem.setup!.paneId!;
    c.send({ type: "close", id: closed });
    const afterClose = await setupEnded(c, closed);
    expect(afterClose.workItems[0]!.setup).toMatchObject({ paneId: closed, state: "failed", failure: "The setup pane ended before its command did." });
    expect(afterClose.sessions.map((s) => s.id)).toEqual([answer.session.id]);
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Archived", kind: "shell", cols: 80, rows: 24, setupCommand: "sleep 30" });
    const second = await c.message("workItemCreated", (m) => m.requestId === 2);
    const archived = second.workItem.setup!.paneId!;
    c.send({ type: "archiveWorkItem", requestId: 3, id: second.workItem.id, running: { panes: [archived, second.session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 3);
    const after = await c.message("inbox", (m) => m.archived.some((w) => w.id === second.workItem.id));
    expect(after.archived[0]!.setup).toMatchObject({ paneId: archived, state: "failed", failure: "The setup pane ended before its command did." });
  });

  it("keeps a setup running while its command runs, though another pane of the work item exits", async () => {
    const { c, answer } = await createdIn(repositoryNaming({ command: "sleep 30" }), { commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 4"], env: {} }) });
    const exited = await c.message("inbox", (m) => m.sessions.some((s) => s.id === answer.session.id && !s.alive));
    expect(exited.workItems[0]!.setup).toMatchObject({ paneId: answer.workItem.setup!.paneId, state: "running", exitCode: null });
  });

  it("leaves a setup that runs as the daemon stops for the next daemon to read as failed, since the daemon stopped before it ended, and naming no pane", async () => {
    const made = repositoryNaming({ command: "sleep 30" });
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const { d, answer } = await createdIn(made, { runDir });
    await d.close();
    // A wait that measures time on purpose: the killed pane's exit has had time to arrive within it.
    await new Promise((resolve) => setTimeout(resolve, 500));
    const { url } = await daemon({ runDir, worktreesRoot: made.root, setupCommandFor });
    const ready = await (await client(url)).message("ready");
    expect(ready.workItems[0]!.setup).toEqual({ ...answer.workItem.setup, paneId: null, state: "failed", failure: "The daemon stopped before the setup command ended." });
  });

  it("names after a restart no pane of the setup, so the pane the next daemon gives the same id is no setup pane, and a run again leaves it listed", async () => {
    const made = repositoryNaming({ command: "true" });
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const { d, c, answer } = await createdIn(made, { runDir });
    const old = answer.workItem.setup!.paneId!;
    await setupEnded(c);
    await d.close();
    // The next daemon counts its pane ids from 1 again, and its panes exit at once.
    const { url } = await daemon({ runDir, worktreesRoot: made.root, setupCommandFor, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    const next = await client(url);
    expect((await next.message("ready")).workItems[0]!.setup).toMatchObject({ paneId: null, state: "succeeded" });
    next.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 2, workItemId: answer.workItem.id });
    const pane = (await next.message("started", (m) => m.requestId === 2)).session.id;
    expect(pane).toBe(old);
    await next.message("inbox", (m) => m.sessions.some((s) => s.id === pane && !s.alive));
    next.send({ type: "runSetup", requestId: 3, workItemId: answer.workItem.id, cols: 80, rows: 24, setupCommand: "true" });
    const started = await next.message("started", (m) => m.requestId === 3);
    const ended = await setupEnded(next, started.session.id);
    expect(ended.sessions.map((s) => s.id)).toEqual([pane, started.session.id]);
  });

  it("runs the setup again at a person's request: copies what is missing, takes the earlier setup pane off the lists, runs only the command the press carries, answers with the new pane, and records the new setup in place of the old", async () => {
    const made = repositoryNaming({ include: ".env\n", command: "test -e fixed" });
    const { c, answer } = await createdIn(made);
    const first = answer.workItem.setup!.paneId!;
    expect((await setupEnded(c, first)).workItems[0]!.setup).toMatchObject({ state: "failed", exitCode: 1 });
    writeFileSync(join(made.repo, ".worktreesetup"), "touch fixed");
    // The press carries the command the view showed, which the file no longer holds: the earlier pane leaves the lists, and no command runs.
    c.send({ type: "runSetup", requestId: 2, workItemId: answer.workItem.id, cols: 80, rows: 24, setupCommand: "test -e fixed" });
    await c.message("done", (m) => m.requestId === 2);
    const refused = await c.message("inbox", (m) => m.workItems[0]?.setup?.command === "touch fixed");
    expect(refused.workItems[0]!.setup).toEqual({ copied: [], copiedCount: 0, failedCopies: [], command: "touch fixed", paneId: null, state: "failed", exitCode: null, failure: ".worktreesetup changed after the setup was shown, so no command ran.", startedAt: 1234, endedAt: 1234 });
    expect(refused.sessions.map((s) => s.id)).toEqual([answer.session.id]);
    expect(existsSync(join(answer.workItem.worktree, "fixed"))).toBe(false);
    // The next press carries the command the view shows now.
    rmSync(join(answer.workItem.worktree, ".env"));
    c.send({ type: "runSetup", requestId: 3, workItemId: answer.workItem.id, cols: 80, rows: 24, setupCommand: "touch fixed" });
    const started = await c.message("started", (m) => m.requestId === 3);
    expect(started.session).toMatchObject({ kind: "shell", alive: true, workItemId: answer.workItem.id });
    const ended = await setupEnded(c, started.session.id);
    expect(ended.workItems[0]!.setup).toEqual({ copied: [".env"], copiedCount: 1, failedCopies: [], command: "touch fixed", paneId: started.session.id, state: "succeeded", exitCode: 0, failure: null, startedAt: 1234, endedAt: 1234 });
    expect(ended.sessions.map((s) => s.id)).toEqual([answer.session.id, started.session.id]);
    expect(readFileSync(join(answer.workItem.worktree, ".env"), "utf8")).toBe("KEY=main\n");
    // Where only .worktreeinclude stands and the press shows no command, the setup ends by the copy and the answer is `done`.
    rmSync(join(made.repo, ".worktreesetup"));
    c.send({ type: "runSetup", requestId: 4, workItemId: answer.workItem.id, cols: 80, rows: 24, setupCommand: null });
    await c.message("done", (m) => m.requestId === 4);
    const copied = await c.message("inbox", (m) => m.workItems[0]?.setup?.command === null);
    expect(copied.workItems[0]!.setup).toEqual({ copied: [], copiedCount: 0, failedCopies: [], command: null, paneId: null, state: "succeeded", exitCode: null, failure: null, startedAt: 1234, endedAt: 1234 });
    expect(copied.sessions.map((s) => s.id)).toEqual([answer.session.id]);
  });

  it("refuses to run the setup again while its command runs, for a work item it does not list, in a repository that names neither file now, and in an archived work item, and changes nothing", async () => {
    const made = repositoryNaming({ command: "sleep 30" });
    const { url, c, answer } = await createdIn(made);
    const id = answer.workItem.id;
    const held = async () => {
      const ready = await (await client(url)).message("ready");
      return [ready.sessions, ready.workItems, ready.archived];
    };
    const refused = async (requestId: number, workItemId: number) => {
      const before = await held();
      c.send({ type: "runSetup", requestId, workItemId, cols: 80, rows: 24 });
      const { message } = await c.message("error", (m) => m.requestId === requestId);
      expect(await held()).toEqual(before);
      return message;
    };
    expect(await refused(2, id)).toBe(`The setup of work item ${id} is still running.`);
    expect(await refused(3, 99)).toBe("no work item 99");
    c.send({ type: "close", id: answer.workItem.setup!.paneId! });
    await setupEnded(c);
    rmSync(join(made.repo, ".worktreesetup"));
    expect(await refused(4, id)).toBe(`${made.repo} names no setup: it holds neither .worktreeinclude nor .worktreesetup.`);
    writeFileSync(join(made.repo, ".worktreesetup"), "true");
    c.send({ type: "archiveWorkItem", requestId: 5, id, running: { panes: [answer.session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 5);
    expect(await refused(6, id)).toBe(`work item ${id} is archived, restore it first`);
  });

  it("records a setup whose pane could not start as failed, and says why", async () => {
    const { url, answer } = await createdIn(repositoryNaming({ command: "true" }), {
      setupCommandFor: () => {
        throw new Error("no shell here");
      },
    });
    expect(answer.workItem.setup).toMatchObject({ command: "true", paneId: null, state: "failed", exitCode: null, failure: "The setup pane could not start: no shell here", endedAt: 1234 });
    expect((await (await client(url)).message("ready")).sessions.map((s) => s.id)).toEqual([answer.session.id]);
  });

  it("starts no setup pane where an archive of the work item began while the setup ran again copied, and says so", async () => {
    const made = repositoryNaming({ include: ".env\n", command: "true" });
    const { url, c, answer } = await createdIn(made);
    await setupEnded(c);
    const held = heldGit(made.base, '[ "$1" = check-ignore ]');
    c.send({ type: "runSetup", requestId: 2, workItemId: answer.workItem.id, cols: 80, rows: 24 });
    await c.until(() => (held.waiting() ? true : undefined));
    c.send({ type: "archiveWorkItem", requestId: 3, id: answer.workItem.id, running: { panes: [answer.session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 3);
    held.release();
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe(`work item ${answer.workItem.id} is archived, restore it first`);
    const ready = await (await client(url)).message("ready");
    expect(ready.sessions.filter((s) => s.alive)).toEqual([]);
    expect(ready.archived[0]!.setup).toEqual(answer.workItem.setup && { ...answer.workItem.setup, state: "succeeded", exitCode: 0, endedAt: 1234 });
  });

  it("names in a plan the command .worktreesetup holds, whole, and whether .worktreeinclude stands", async () => {
    const made = repositoryNaming({ include: ".env\n", command: "pnpm install\n" });
    const { url } = await daemon({ worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "planWorkItem", requestId: 1, repo: made.repo, title: "Planned" });
    expect(await c.message("workItemPlan", (m) => m.requestId === 1)).toMatchObject({ branch: "owlery/planned", setupCommand: "pnpm install\n", includes: true });
    rmSync(join(made.repo, ".worktreeinclude"));
    c.send({ type: "planWorkItem", requestId: 2, repo: made.repo, title: "Planned" });
    expect(await c.message("workItemPlan", (m) => m.requestId === 2)).toMatchObject({ setupCommand: "pnpm install\n", includes: false });
  });
});

describe("the fetch of a base", () => {
  /** Waits until no process of these ids runs, and says whether that came within two seconds. */
  async function ended(pids: number[]): Promise<boolean> {
    const end = Date.now() + 2000;
    while (pids.some(runs)) {
      if (Date.now() > end) return false;
      await new Promise((r) => setTimeout(r, 20));
    }
    return true;
  }

  it("answers a fetch of a remote's branch with the remote's commit, a local base with no fetch, and a folder or a base that names none with an error", async () => {
    const { base, origin, repo, root } = clone();
    const local = git(repo, "rev-parse", "refs/heads/main").trim();
    const moved = commitFile(origin, "moved.txt");
    const folder = join(base, "plain");
    mkdirSync(folder);
    standingIn(repo);
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "fetchBase", requestId: 1, repo, base: "origin/main" });
    expect(await c.message("baseFetched", (m) => m.requestId === 1)).toEqual({ type: "baseFetched", requestId: 1, base: "origin/main", commit: moved, fetch: "fetched", failure: null, since: null });
    expect(git(repo, "rev-parse", "refs/remotes/origin/main").trim()).toBe(moved);
    c.send({ type: "fetchBase", requestId: 2, repo, base: "main" });
    expect(await c.message("baseFetched", (m) => m.requestId === 2)).toEqual({ type: "baseFetched", requestId: 2, base: "main", commit: local, fetch: "none", failure: null, since: null });
    const refused = async (requestId: number, fields: object) => {
      c.send({ type: "fetchBase", requestId, ...fields });
      return await c.message("error", (m) => m.requestId === requestId);
    };
    expect(await refused(3, { repo: folder, base: "origin/main" })).toEqual({ type: "error", requestId: 3, message: `${folder} is not inside a git repository` });
    expect(await refused(4, { repo, base: "origin/never" })).toEqual({ type: "error", requestId: 4, message: `${repo} has no branch origin/never to start a work item from` });
    expect((await refused(5, { repo, base: 7 })).message).toBe("a fetch names a branch, and 7 is none");
    // A relative folder would have git answer for the folder the daemon runs in, which is inside a repository here.
    expect((await refused(6, { repo: "src", base: "origin/main" })).message).toBe('the repository folder has to be a whole path from /, and "src" is not');
    expect(c.messages.filter((m) => m.type === "baseFetched")).toHaveLength(2);
  });

  it("cuts a creation soon after a fetch where that fetch left the branch, and fetches again for one made later", async () => {
    const { origin, repo, root } = clone();
    let clock = 1000;
    const { url } = await daemon({ worktreesRoot: root, now: () => clock, baseFreshMs: 500 });
    const c = await client(url);
    await c.message("ready");
    const said = commitFile(origin, "said.txt");
    c.send({ type: "fetchBase", requestId: 1, repo, base: "origin/main" });
    expect((await c.message("baseFetched")).commit).toBe(said);
    const later = commitFile(origin, "later.txt");
    clock += 499;
    c.send({ type: "createWorkItem", requestId: 2, repo, title: "Soon", base: "origin/main", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 2)).workItem.baseCommit).toBe(said);
    clock += 1;
    c.send({ type: "createWorkItem", requestId: 3, repo, title: "Later", base: "origin/main", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 3)).workItem.baseCommit).toBe(later);
    // A client's own request asks the remote again, however lately a fetch ended.
    const again = commitFile(origin, "again.txt");
    c.send({ type: "fetchBase", requestId: 4, repo, base: "origin/main" });
    expect((await c.message("baseFetched", (m) => m.requestId === 4)).commit).toBe(again);
  });

  it("has a creation join the fetch of its base that is under way: one fetch runs, and the work item is made after its answer", async () => {
    // As in the fetch's own case (`worktrees.test.ts`, issue #202): under load git may not have started its transport
    // when the wait passes, and the stand-in then records no start. Each attempt has a clone and a daemon of its own,
    // whose wait is three times the last one's, so the stand-in's end is asserted in the attempt where git started it.
    let started: number[] = [];
    for (const waitMs of [2000, 6000, 18_000]) {
      const made = clone();
      const held = git(made.repo, "rev-parse", "refs/remotes/origin/main").trim();
      const standIn = unansweringOrigin(made);
      cleanups.push(standIn.stop);
      const { url } = await daemon({ worktreesRoot: made.root, baseFetchMs: waitMs });
      const c = await client(url);
      await c.message("ready");
      c.send({ type: "fetchBase", requestId: 1, repo: made.repo, base: "origin/main" });
      c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Joined", base: "origin/main", kind: "shell", cols: 80, rows: 24 });
      // The answer comes after the wait, which can be longer than the client's own give-up.
      await c.until(() => (c.messages.some((m) => m.type === "baseFetched") ? true : undefined), 2 * waitMs);
      const created = await c.message("workItemCreated", (m) => m.requestId === 2);
      expect(created.workItem.baseCommit).toBe(held);
      const order = c.messages.filter((m) => m.type === "baseFetched" || m.type === "workItemCreated").map((m) => m.type);
      expect(order).toEqual(["baseFetched", "workItemCreated"]);
      expect(c.messages.find((m) => m.type === "baseFetched")).toMatchObject({ requestId: 1, commit: held, fetch: "kept", failure: `origin did not answer in ${String(waitMs / 1000)} seconds` });
      started = standIn.started();
      if (started.length > 0) break;
    }
    // Where no attempt started the stand-in, this fails: the case has not seen the end it guards.
    expect(started).toHaveLength(1);
    expect(await ended(started)).toBe(true);
    // The limit is past the three waits and the time each attempt is allowed, twice its wait.
  }, 60_000);

  it("leaves no fetch under way once the daemon has closed, and resolves its close once the fetch's git has exited", async () => {
    const made = clone();
    const remote = unansweringOrigin(made);
    cleanups.push(remote.stop);
    // A git before the real one on the path, whose fetch takes 300 ms after the signal to exit and notes its exit, so a close that did not wait for it resolves before the note.
    const bin = join(made.base, "slow-bin");
    const exited = join(made.base, "fetch-exited");
    const path = process.env.PATH ?? "";
    mkdirSync(bin);
    standIn(join(bin, "git"), `if [ "$1" = fetch ]; then trap 'sleep 0.3; touch '"'"'${exited}'"'"'; exit 1' TERM; PATH='${path}' git "$@" & wait; exit; fi\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => {
      process.env.PATH = path;
    });
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, baseFetchMs: 60_000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "fetchBase", requestId: 1, repo: made.repo, base: "origin/main" });
    await c.until(() => (remote.started().length === 1 ? true : undefined));
    expect(remote.started().every(runs)).toBe(true);
    await d.close();
    expect(existsSync(exited)).toBe(true);
    expect(await ended(remote.started())).toBe(true);
  });

  it("asks no remote for a plan", async () => {
    const { origin, repo, root } = clone();
    commitFile(origin, "moved.txt");
    const before = git(repo, "for-each-ref", "refs/remotes");
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "planWorkItem", requestId: 1, repo, title: "Planned" });
    expect((await c.message("workItemPlan")).remoteBases).toEqual(["origin/main"]);
    expect(git(repo, "for-each-ref", "refs/remotes")).toBe(before);
  });
});

describe("repositories", () => {
  function repository(name?: string) {
    const made = temporaryRepository(name);
    cleanups.push(made.remove);
    return made;
  }

  /** A run folder whose store holds what is given, made before the daemon that reads it. */
  function runFolder(base: string, repositories: object[]): string {
    const runDir = join(base, "run");
    mkdirSync(runDir);
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify(repositories));
    return runDir;
  }

  /** A work item as the store keeps one that git is never asked about: it has no base commit. */
  const stored = (id: number, fields: object = {}) => ({ id, title: `Work item ${id}`, branch: `owlery/work-item-${id}`, worktree: `/w/project/work-item-${id}`, createdAt: id, baseCommit: null, baseBranch: null, ...UNSET, ...fields });
  const storedRepository = (id: number, folder: string, fields: object = {}) => ({ id, folder, name: null, icon: null, defaultBase: null, hidden: false, addedAt: 1, groups: [], workItems: [], ...fields });

  /** Sends a start the daemon refuses, and waits for the refusal: every message the daemon sent for what was asked before has then arrived. */
  let refused = 700;
  async function settled(c: Awaited<ReturnType<typeof client>>): Promise<void> {
    const requestId = refused++;
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId, workItemId: 999 });
    await c.message("error", (m) => m.requestId === requestId);
  }

  it("carries in `ready` and in an `inbox` the repository of a work item, which the work item names by its id", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    const ready = await c.message("ready");
    expect([ready.repositories, ready.workItems, ready.archived]).toEqual([[], [], []]);
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "In a repository", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    const kept = { id: 1, folder: repo, name: "project", ...PLAIN };
    const inbox = await c.message("inbox");
    expect(inbox.repositories).toEqual([kept]);
    expect(inbox.workItems).toEqual([workItem]);
    expect(inbox.archived).toEqual([]);
    expect(workItem).toMatchObject({ repoId: 1, repo, repoName: "project", ...UNSET });
    const later = await (await client(url)).message("ready");
    expect(later.repositories).toEqual([kept]);
    expect(later.workItems).toEqual([workItem]);
    expect(later.archived).toEqual([]);
  });

  it("lists an archived work item in `archived` and not in `workItems`, each under its repository's id, folder and name, the name a person gave where one is set", async () => {
    const { base } = repository();
    const runDir = runFolder(base, [
      storedRepository(1, "/r/project", { name: "The project", workItems: [stored(1), stored(2, { archivedAt: 50 })] }),
      storedRepository(4, "/r/docs", { hidden: true, icon: "D", defaultBase: "origin/main", groups: [{ id: 3, name: "Later" }], workItems: [stored(3, { pinned: true, muted: true, groupId: 3 })] }),
    ]);
    const { url } = await daemon({ runDir });
    const c = await client(url);
    const ready = await c.message("ready");
    expect(ready.repositories).toEqual([
      { id: 1, folder: "/r/project", name: "The project", ...PLAIN, customName: "The project" },
      { id: 4, folder: "/r/docs", name: "docs", customName: null, icon: "D", defaultBase: "origin/main", hidden: true, groups: [{ id: 3, name: "Later" }], records: NO_RECORDS, chain: NO_CHAIN, accountId: null, personMerges: null },
    ]);
    expect(ready.workItems.map((w) => [w.id, w.repoId, w.repo, w.repoName, w.pinned, w.muted, w.groupId, w.archivedAt])).toEqual([
      [1, 1, "/r/project", "The project", false, false, null, null],
      [3, 4, "/r/docs", "docs", true, true, 3, null],
    ]);
    expect(ready.archived.map((w) => [w.id, w.repoId, w.repo, w.repoName, w.archivedAt])).toEqual([[2, 1, "/r/project", "The project", 50]]);
    // The daemon reads no archived work item's branch, so one it has not read since it started carries no `inspection` and no `took`.
    expect(Object.keys(ready.archived[0]!).sort()).toEqual(WORK_ITEM_FIELDS.filter((key) => key !== "inspection" && key !== "took"));
    // An inbox carries the same lists: a change to a work item sends one.
    c.send({ type: "setWorkItem", requestId: 1, id: 1, pinned: true });
    const inbox = await c.message("inbox");
    expect([inbox.repositories, inbox.workItems, inbox.archived]).toEqual([ready.repositories, ready.workItems.map((w) => (w.id === 1 ? { ...w, pinned: true } : w)), ready.archived]);
    // The look holds the work items an inbox lists, so none that is archived.
    c.send({ type: "looked" });
    await settled(c);
    expect((await (await client(url)).message("ready")).lastLook?.workItems.map((w) => w.id)).toEqual([1, 3]);
  });

  it("adds the repository a folder is inside, with no work item, answers before the inbox that lists it, and changes nothing in the repository", async () => {
    const { repo, root, base } = repository();
    const inside = join(repo, "src", "deep");
    mkdirSync(inside, { recursive: true });
    const read = () => [git(repo, "status", "--porcelain=v1", "--ignored"), git(repo, "for-each-ref"), git(repo, "worktree", "list", "--porcelain"), readdirSync(repo, { recursive: true }).sort()];
    const before = read();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const { url } = await daemon({ runDir, worktreesRoot: root });
    const c = await client(url);
    const other = await client(url);
    await c.message("ready");
    await other.message("ready");
    c.send({ type: "addRepository", requestId: 5, folder: inside });
    const inbox = await c.message("inbox");
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "done", "inbox"]);
    expect(c.messages[1]).toEqual({ type: "done", requestId: 5 });
    const kept = { id: 1, folder: repo, name: "project", ...PLAIN };
    expect([inbox.repositories, inbox.workItems, inbox.archived]).toEqual([[kept], [], []]);
    // Every client is told, and the one that asked alone is answered.
    expect((await other.message("inbox")).repositories).toEqual([kept]);
    expect(other.messages.map((m) => m.type)).toEqual(["ready", "inbox"]);
    expect(read()).toEqual(before);
    expect(existsSync(root)).toBe(false);
    // The repository outlives the daemon.
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8"))).toMatchObject({ nextRepositoryId: 2, repositories: [{ id: 1, folder: repo, workItems: [] }] });
  });

  it("keeps aside a `repositories.json` it cannot read, writes a new one beside it that goes on from the refused file's counts, and says where the file was kept in each `ready`", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    // A store of a shape this build does not read: a work item whose branch is a number.
    const refused = JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [storedRepository(1, "/r/later", { workItems: [stored(1, { branch: 7 })] })] });
    writeFileSync(join(runDir, "repositories.json"), refused, { mode: 0o600 });
    const { url } = await daemon({ runDir, worktreesRoot: root, now: () => Date.UTC(2026, 10, 26, 12, 30, 5) });
    const c = await client(url);
    const ready = await c.message("ready");
    expect([ready.repositories, ready.workItems, ready.archived]).toEqual([[], [], []]);
    c.send({ type: "addRepository", requestId: 1, folder: repo });
    await c.message("inbox");
    const kept = join(runDir, "repositories-unread-20261126T123005Z.json");
    expect(readFileSync(kept, "utf8")).toBe(refused);
    expect(readdirSync(runDir).filter((name) => name.startsWith("repositories")).sort()).toEqual(["repositories-unread-20261126T123005Z.json", "repositories.json"]);
    // The repository takes the id the refused file's count gives, and not one that file already gave.
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8"))).toMatchObject({ nextRepositoryId: 3, repositories: [{ id: 2, folder: repo, workItems: [] }] });
    const notice = `Owlery could not read its list of repositories, so it kept the file as ${kept} and started with none. Nothing in that file was changed.`;
    expect(ready.storeNotice).toBe(notice);
    // The notice stands while the daemon runs, a change of the store notwithstanding: a window that connects later is told too.
    expect((await (await client(url)).message("ready")).storeNotice).toBe(notice);
  });

  it("adds a repository it keeps no second time: the second add is answered, and no inbox follows it", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: repo });
    await c.message("inbox");
    c.send({ type: "addRepository", requestId: 2, folder: repo });
    expect(await c.message("done", (m) => m.requestId === 2)).toEqual({ type: "done", requestId: 2 });
    // An inbox for the second add would have arrived before the refusal of a start sent after its answer.
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "done", "inbox", "done", "error"]);
    expect((await (await client(url)).message("ready")).repositories.map((r) => r.folder)).toEqual([repo]);
    // A work item made in it stands under the repository that was added, and adds no other.
    c.send({ type: "createWorkItem", requestId: 3, repo, title: "Inside", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated")).workItem.repoId).toBe(1);
    expect((await (await client(url)).message("ready")).repositories.map((r) => r.id)).toEqual([1]);
  });

  it("answers an add in a folder outside any git repository with the sentence a creation there gets, and one whose folder is no absolute folder's name with an error, and adds nothing", async () => {
    const { base, repo } = repository();
    const folder = join(base, "plain");
    mkdirSync(folder);
    standingIn(repo);
    const { url } = await daemon();
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: `${folder} is not inside a git repository` });
    // A relative folder would have git answer for the folder the daemon runs in, which is inside a repository here.
    for (const [requestId, wrong] of [[2, 7], [3, ""], [4, undefined], [5, "."], [6, "src"]] as const) {
      c.send({ type: "addRepository", requestId, folder: wrong });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "a repository is added by a folder inside it" });
    }
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "error", "error", "error", "error", "error", "error"]);
    expect((await (await client(url)).message("ready")).repositories).toEqual([]);
  });

  it("shows a hidden repository again when its folder is added, and when a work item is created in it", async () => {
    const one = repository();
    const two = repository("docs");
    const runDir = runFolder(one.base, [storedRepository(1, one.repo, { hidden: true }), storedRepository(2, two.repo, { hidden: true })]);
    const { url } = await daemon({ runDir, worktreesRoot: one.root });
    const c = await client(url);
    expect((await c.message("ready")).repositories.map((r) => r.hidden)).toEqual([true, true]);
    c.send({ type: "addRepository", requestId: 1, folder: one.repo });
    expect((await c.message("inbox")).repositories.map((r) => [r.id, r.hidden])).toEqual([[1, false], [2, true]]);
    c.send({ type: "createWorkItem", requestId: 2, repo: two.repo, title: "Shown again", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    expect(workItem.repoId).toBe(2);
    expect((await c.message("inbox", (m) => m.workItems.length === 1)).repositories.map((r) => [r.id, r.hidden])).toEqual([[1, false], [2, false]]);
  });

  it("starts from the work items a build before the repositories listed, each under the repository of its folder", async () => {
    const made = repository();
    const { runDir, workItem } = await runFolderWithWorkItem(made, "Made before");
    const { url } = await daemon({ runDir, worktreesRoot: made.root });
    const ready = await (await client(url)).message("ready");
    expect(ready.repositories).toEqual([{ id: 1, folder: made.repo, name: "project", ...PLAIN }]);
    expect(ready.workItems).toMatchObject([{ id: workItem.id, title: "Made before", repoId: 1, repo: made.repo, newCommits: 1, ...UNSET }]);
    expect(readdirSync(runDir).sort()).toEqual(["work-items.json"]);
  });

  it("adds the repository a linked worktree belongs to, by a folder inside the worktree, once with its main checkout's folder, and puts a work item created in the worktree's folder under it", async () => {
    const { repo, root, base } = repository();
    const linked = join(base, "linked");
    git(repo, "worktree", "add", "--quiet", "-b", "side", linked);
    mkdirSync(join(linked, "src"));
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: join(linked, "src") });
    const kept = { id: 1, folder: repo, name: "project", ...PLAIN };
    expect((await c.message("inbox")).repositories).toEqual([kept]);
    // The main checkout's folder names the repository the worktree's folder named.
    c.send({ type: "addRepository", requestId: 2, folder: repo });
    await c.message("done", (m) => m.requestId === 2);
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "done", "inbox", "done", "error"]);
    c.send({ type: "planWorkItem", requestId: 3, repo: linked, title: "From the worktree" });
    expect((await c.message("workItemPlan")).worktree).toBe(join(root, "project", "from-the-worktree"));
    c.send({ type: "createWorkItem", requestId: 4, repo: linked, title: "From the worktree", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated")).workItem).toMatchObject({ repoId: 1, repo, repoName: "project", worktree: join(root, "project", "from-the-worktree") });
    expect((await (await client(url)).message("ready")).repositories).toEqual([kept]);
  });

  it("answers an add, a plan and a creation in a linked worktree of a bare repository with the sentence that it has no checkout to keep, and adds nothing", async () => {
    const { repo, root, base } = repository();
    const bare = join(base, "bare.git");
    git(base, "clone", "--quiet", "--bare", repo, bare);
    const linked = join(base, "of-bare");
    git(bare, "worktree", "add", "--quiet", "-b", "side", linked);
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    const message = `${linked} belongs to a bare repository, which has no checkout to keep`;
    c.send({ type: "addRepository", requestId: 1, folder: linked });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message });
    c.send({ type: "planWorkItem", requestId: 2, repo: linked, title: "Anything" });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message });
    c.send({ type: "createWorkItem", requestId: 3, repo: linked, title: "Anything", kind: "shell", cols: 80, rows: 24 });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message });
    expect((await (await client(url)).message("ready")).repositories).toEqual([]);
    expect(existsSync(root)).toBe(false);
  });

  it("removes a repository with no work item and leaves everything of it on disk, and gives its id to no repository added after, in this daemon or in one that reads the store again", async () => {
    const one = repository();
    const two = repository("docs");
    const before = onDisk(one.repo);
    const runDir = join(one.base, "run");
    mkdirSync(runDir);
    const { url } = await daemon({ runDir, worktreesRoot: one.root });
    const c = await client(url);
    const other = await client(url);
    await c.message("ready");
    await other.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: one.repo });
    expect((await c.message("inbox")).repositories.map((r) => r.id)).toEqual([1]);
    c.send({ type: "removeRepository", requestId: 2, id: 1, workItems: [], running: NONE_RUNNING });
    expect((await c.message("inbox", (m) => m.repositories.length === 0)).workItems).toEqual([]);
    // The answer stands before the inbox that carries the removal, and every client is told.
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "done", "inbox", "done", "inbox"]);
    expect(c.messages[3]).toEqual({ type: "done", requestId: 2 });
    expect((await other.message("inbox", (m) => m.repositories.length === 0)).repositories).toEqual([]);
    expect(onDisk(one.repo)).toEqual(before);
    c.send({ type: "addRepository", requestId: 3, folder: one.repo });
    expect((await c.message("inbox", (m) => m.repositories[0]?.id !== undefined && m.repositories[0].id !== 1)).repositories).toEqual([{ id: 2, folder: one.repo, name: "project", ...PLAIN }]);
    c.send({ type: "removeRepository", requestId: 4, id: 2, workItems: [], running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 4);
    // A daemon that starts on the same run folder reads the store from its file, which holds no repository.
    const later = await daemon({ runDir, worktreesRoot: one.root });
    const l = await client(later.url);
    expect((await l.message("ready")).repositories).toEqual([]);
    l.send({ type: "addRepository", requestId: 1, folder: two.repo });
    expect((await l.message("inbox")).repositories.map((r) => [r.id, r.folder])).toEqual([[3, two.repo]]);
    // A removal of a repository the daemon does not keep, and one that does not say what the person was told of, is refused.
    l.send({ type: "removeRepository", requestId: 2, id: 2, workItems: [], running: NONE_RUNNING });
    expect(await l.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "no repository 2" });
    for (const [requestId, wrong] of [[3, { workItems: undefined }], [4, { workItems: ["1"] }], [5, { running: undefined }], [6, { running: { panes: [] } }], [7, { running: { panes: ["1"], headless: [] } }]] as const) {
      l.send({ type: "removeRepository", requestId, id: 3, ...{ workItems: [], running: NONE_RUNNING }, ...wrong });
      expect(await l.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "a removal names the repository's work items and its running sessions" });
    }
    expect((await (await client(later.url)).message("ready")).repositories.map((r) => r.id)).toEqual([3]);
  });

  it("gives a repository the name a person sets, without the white space at its ends, in its work items' `repoName` too, and the last part of its folder again for an empty one", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const { url } = await daemon({ runDir, worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Named", kind: "shell", cols: 80, rows: 24 });
    await c.message("inbox", (m) => m.workItems.length === 1);
    const names = (m: { repositories: { name: string; customName: string | null }[]; workItems: { repoName: string }[] }) => [m.repositories.map((r) => [r.name, r.customName]), m.workItems.map((w) => w.repoName)];
    c.send({ type: "setRepository", requestId: 2, id: 1, name: "  The project " });
    expect(names(await c.message("inbox", (m) => m.repositories[0]?.customName !== null))).toEqual([[["The project", "The project"]], ["The project"]]);
    const at = c.messages.findIndex((m) => m.type === "done" && m.requestId === 2);
    // The pane the creation opened prints meanwhile, and its output is no answer.
    const since = () => c.messages.slice(at).flatMap((m) => (m.type === "output" ? [] : [m.type]));
    expect(since()).toEqual(["done", "inbox"]);
    // The name outlives the daemon.
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8"))).toMatchObject({ repositories: [{ id: 1, name: "The project" }] });
    // A set that changes nothing is answered, and no inbox follows it.
    c.send({ type: "setRepository", requestId: 3, id: 1, name: "The project" });
    await c.message("done", (m) => m.requestId === 3);
    await settled(c);
    expect(since()).toEqual(["done", "inbox", "done", "error"]);
    c.send({ type: "setRepository", requestId: 4, id: 1, name: "   " });
    expect(names(await c.message("inbox", (m) => m.repositories[0]?.customName === null))).toEqual([[["project", null]], ["project"]]);
    c.send({ type: "setRepository", requestId: 5, id: 1, name: "Again" });
    await c.message("inbox", (m) => m.repositories[0]?.customName === "Again");
    c.send({ type: "setRepository", requestId: 6, id: 1, name: null });
    expect(names(await c.message("inbox", (m) => m.repositories[0]?.customName === null && m.repositories[0]?.name === "project" && c.messages.some((d) => d.type === "done" && d.requestId === 6)))).toEqual([[["project", null]], ["project"]]);
    c.send({ type: "setRepository", requestId: 7, id: 9, name: "Nowhere" });
    expect(await c.message("error", (m) => m.requestId === 7)).toEqual({ type: "error", requestId: 7, message: "no repository 9" });
    for (const [requestId, wrong] of [[8, { name: 7 }], [9, { icon: 7 }], [10, { defaultBase: 7 }], [11, { hidden: "yes" }]] as const) {
      c.send({ type: "setRepository", requestId, id: 1, ...wrong });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "a repository's name, its icon and its base are each a text or null, and whether it is hidden is true or false" });
    }
  });

  it("starts a repository's new work items from the base a person set for it, in a plan and in a creation without a base, and from the repository's default base where that branch is gone", async () => {
    const { repo, root } = repository();
    git(repo, "branch", "--quiet", "develop");
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: repo });
    await c.message("inbox");
    c.send({ type: "planWorkItem", requestId: 2, repo, title: "Planned" });
    expect((await c.message("workItemPlan", (m) => m.requestId === 2)).defaultBase).toBe("main");
    c.send({ type: "setRepository", requestId: 3, id: 1, defaultBase: "develop" });
    expect((await c.message("inbox", (m) => m.repositories[0]?.defaultBase === "develop")).repositories[0]).toEqual({ id: 1, folder: repo, name: "project", ...PLAIN, defaultBase: "develop" });
    c.send({ type: "planWorkItem", requestId: 4, repo, title: "Planned" });
    expect((await c.message("workItemPlan", (m) => m.requestId === 4)).defaultBase).toBe("develop");
    c.send({ type: "createWorkItem", requestId: 5, repo, title: "On develop", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 5)).workItem.baseBranch).toBe("develop");
    git(repo, "branch", "--quiet", "-D", "develop");
    c.send({ type: "planWorkItem", requestId: 6, repo, title: "Planned" });
    expect((await c.message("workItemPlan", (m) => m.requestId === 6)).defaultBase).toBe("main");
    c.send({ type: "createWorkItem", requestId: 7, repo, title: "Develop is gone", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 7)).workItem.baseBranch).toBe("main");
    // Null gives the repository its default base again.
    c.send({ type: "setRepository", requestId: 8, id: 1, defaultBase: null });
    expect((await c.message("inbox", (m) => m.repositories[0]?.defaultBase === null && c.messages.some((d) => d.type === "done" && d.requestId === 8))).repositories[0]?.defaultBase).toBeNull();
  });

  it("stores an icon of one character, an emoji of several code points among them, takes it away for an empty one, and refuses one of two characters", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: repo });
    await c.message("inbox");
    const icon = async (requestId: number, sent: string | null): Promise<string | null | undefined> => {
      c.send({ type: "setRepository", requestId, id: 1, icon: sent });
      await c.message("done", (m) => m.requestId === requestId);
      return (await (await client(url)).message("ready")).repositories[0]?.icon;
    };
    expect(await icon(2, "P")).toBe("P");
    expect(await icon(3, " 🦉 ")).toBe("🦉");
    // A family of three people is seven code points and one character.
    const family = "\u{1F469}\u200D\u{1F469}\u200D\u{1F467}";
    expect(await icon(4, family)).toBe(family);
    for (const [requestId, two] of [[5, "ab"], [6, "🦉🦉"], [7, "a b"]] as const) {
      c.send({ type: "setRepository", requestId, id: 1, icon: two });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "An icon is one character." });
    }
    expect((await (await client(url)).message("ready")).repositories[0]?.icon).toBe(family);
    expect(await icon(8, "  ")).toBeNull();
    expect(await icon(9, "한")).toBe("한");
    expect(await icon(10, null)).toBeNull();
  });

  it("hides a repository and shows it again: it stays in `repositories`, hidden, and its work items stay in `workItems`", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Stays listed", kind: "shell", cols: 80, rows: 24 });
    await c.message("inbox", (m) => m.workItems.length === 1);
    c.send({ type: "setRepository", requestId: 2, id: 1, hidden: true });
    const hidden = await c.message("inbox", (m) => m.repositories[0]?.hidden === true);
    expect(hidden.repositories).toEqual([{ id: 1, folder: repo, name: "project", ...PLAIN, hidden: true }]);
    expect(hidden.workItems.map((w) => [w.id, w.repoId])).toEqual([[1, 1]]);
    c.send({ type: "setRepository", requestId: 3, id: 1, hidden: false });
    const shown = await c.message("inbox", (m) => m.repositories[0]?.hidden === false && c.messages.some((d) => d.type === "done" && d.requestId === 3));
    expect([shown.repositories.map((r) => r.hidden), shown.workItems.map((w) => w.id)]).toEqual([[false], [1]]);
  });

  it("removes a repository whose work item has a running pane only where the removal names the work item and the pane: it ends the pane, takes both out of the lists, leaves the folder, the branch and the repository as they were, and gives the next work item an id, a count and a pane the removed one did not bear", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const { url } = await daemon({ runDir, worktreesRoot: root, commitPollMs: 50 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Runs a pane", kind: "shell", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    commitFile(workItem.worktree, "work.txt");
    writeFileSync(join(workItem.worktree, "untracked.txt"), "kept\n");
    // A read of the commit gives the work item its branch in a turn of its own, which can end after the read's inbox (issue #292): the case reads the disk once the branch is made, so nothing the daemon does by itself changes it after.
    await c.message("inbox", (m) => m.workItems[0]?.newCommits === 1 && m.workItems[0]?.branch === "owlery/runs-a-pane");
    const before = onDisk(repo, workItem.worktree);
    const refusals = [
      [2, { workItems: [], running: NONE_RUNNING }, "A work item was added since you looked. Read it again."],
      [3, { workItems: [workItem.id], running: NONE_RUNNING }, "A session started since you looked. Read it again."],
      [4, { workItems: [workItem.id], running: { panes: [session.id + 1], headless: [session.id] } }, "A session started since you looked. Read it again."],
    ] as const;
    for (const [requestId, told, message] of refusals) {
      c.send({ type: "removeRepository", requestId, id: 1, ...told });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message });
    }
    // The refusals ended nothing and removed nothing.
    const still = await (await client(url)).message("ready");
    expect([still.repositories.map((r) => r.id), still.workItems.map((w) => w.id), still.sessions.map((s) => [s.id, s.alive])]).toEqual([[1], [1], [[session.id, true]]]);
    const sent = Date.now();
    c.send({ type: "removeRepository", requestId: 5, id: 1, workItems: [workItem.id], running: { panes: [session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 5);
    // The answer comes when the pane's process has exited, and does not wait out the three seconds a process is given.
    expect(Date.now() - sent).toBeLessThan(2000);
    const removed = await c.message("inbox", (m) => m.repositories.length === 0);
    expect([removed.workItems, removed.archived, removed.sessions]).toEqual([[], [], []]);
    expect((await c.message("exit")).id).toBe(session.id);
    expect(onDisk(repo, workItem.worktree)).toEqual(before);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8"))).toEqual({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, nextRequestId: 1, repositories: [] });
    // The repository is added again by a creation in it, and nothing of the removed work item is the new one's.
    c.send({ type: "createWorkItem", requestId: 6, repo, title: "Made after", kind: "shell", cols: 80, rows: 24 });
    const next = await c.message("workItemCreated", (m) => m.requestId === 6);
    expect(next.workItem).toMatchObject({ id: 2, repoId: 2, ...NOTHING_NEW });
    const after = await (await client(url)).message("ready");
    expect([after.repositories.map((r) => r.id), after.workItems.map((w) => [w.id, w.repoId, w.newCommits, w.commits]), after.sessions.map((s) => [s.id, s.workItemId])]).toEqual([[2], [[2, 2, 0, []]], [[next.session.id, 2]]]);
    expect(next.session.id).not.toBe(session.id);
  });

  it("ends a working headless session of a repository it removes, where the removal names it, and refuses one that does not", async () => {
    const { repo, root } = repository();
    let stopped = 0;
    const slow = fakeAdapter({ delayMs: 60_000 });
    const quick = fakeAdapter();
    // The prompt "Quick?" is answered at once, and any other after a minute.
    const roleAdapter: RoleAdapter = { name: slow.name, features: slow.features, notice: slow.notice, start: async (options, listener) => { const run = await (startedWith(options) === "Quick?" ? quick : slow).start(options, listener); return { ...run, stop: () => { stopped++; return run.stop(); } }; } };
    const { daemon: d, url } = await daemon({ worktreesRoot: root, roleAdapter, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Asked in", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    await c.message("exit");
    await d.startRoleSession(workItem.id, "Quick?", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    // The pane has exited and the first headless session has finished, so the second is the one that runs, and the one a removal has to name.
    c.send({ type: "removeRepository", requestId: 3, id: 1, workItems: [workItem.id], running: NONE_RUNNING });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: "A session started since you looked. Read it again." });
    expect(stopped).toBe(0);
    c.send({ type: "removeRepository", requestId: 4, id: 1, workItems: [workItem.id], running: { panes: [], headless: [headless.id] } });
    await c.message("done", (m) => m.requestId === 4);
    // The stop can arrive while git still names the repository's folder the proofer's commands are refused, before the run has started; the run is stopped once it starts.
    await c.until(() => (stopped === 1 ? true : undefined));
    const after = await (await client(url)).message("ready");
    expect([after.repositories, after.workItems, after.sessions, after.headless]).toEqual([[], [], [], []]);
  });

  it("stops the run of a headless session a removal ended while its adapter was still starting, once it has started", async () => {
    const { repo, root } = repository();
    let stopped = 0;
    const inner = fakeAdapter({ delayMs: 60_000 });
    // The adapter takes a moment to start a run, as one that launches a process does.
    const roleAdapter: RoleAdapter = { name: inner.name, features: inner.features, notice: inner.notice, start: async (options, listener) => { await new Promise((r) => setTimeout(r, 300)); const run = await inner.start(options, listener); return { ...run, stop: () => { stopped++; return run.stop(); } }; } };
    const { daemon: d, url } = await daemon({ worktreesRoot: root, roleAdapter, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Asked in", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    await c.message("exit");
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    c.send({ type: "removeRepository", requestId: 3, id: 1, workItems: [workItem.id], running: { panes: [], headless: [headless.id] } });
    await c.message("done", (m) => m.requestId === 3);
    // Every client was told that the session failed, and why, before it left the lists.
    expect(c.messages.flatMap((m) => (m.type === "headless" && m.headless.state === "failed" ? [[m.headless.error, m.headless.stopped]] : []))).toEqual([["ended when a removal of its repository began", "request"]]);
    expect(stopped).toBe(0);
    await c.until(() => (stopped === 1 ? true : undefined));
  });

  it("removes a repository only after a creation in it that is under way, so the work item that creation adds is one the removal has to name", async () => {
    const { repo, root, base } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: repo });
    await c.message("inbox");
    const held = heldGit(base);
    c.send({ type: "createWorkItem", requestId: 2, repo, title: "Under way", kind: "shell", cols: 80, rows: 24 });
    await c.until(() => (held.waiting() ? true : undefined));
    c.send({ type: "removeRepository", requestId: 3, id: 1, workItems: [], running: NONE_RUNNING });
    // A removal that did not wait would be answered before the refusal of a start sent after it.
    await settled(c);
    expect(c.messages.flatMap((m) => (m.type === "done" || m.type === "error" ? [m.requestId] : [])).filter((requestId) => requestId < 700)).toEqual([1]);
    held.release();
    const { workItem } = await c.message("workItemCreated");
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: "A work item was added since you looked. Read it again." });
    expect((await (await client(url)).message("ready")).workItems.map((w) => [w.id, w.repoId])).toEqual([[workItem.id, 1]]);
  });

  it("refuses a removal where a pane's process has not exited within the wait, and one where a session started while it waited, and removes nothing", async () => {
    const { repo, root } = repository();
    // The pane's process ignores the signal that ends it, says so, and exits by itself after a moment.
    const deaf = (c: Awaited<ReturnType<typeof client>>, id: number) => c.until(() => (c.messages.some((m) => m.type === "output" && m.id === id && m.data.includes("deaf")) ? true : undefined));
    const { url } = await daemon({ worktreesRoot: root, endWaitMs: 200, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; sleep 0.8"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Slow to end", kind: "shell", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    const told = { workItems: [workItem.id], running: { panes: [session.id], headless: [] } };
    await deaf(c, session.id);
    c.send({ type: "removeRepository", requestId: 2, id: 1, ...told });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "A session did not end in time, so nothing was removed. Try again." });
    const still = await (await client(url)).message("ready");
    expect([still.repositories.map((r) => r.id), still.workItems.map((w) => w.id)]).toEqual([[1], [1]]);
    await c.message("exit", (m) => m.id === session.id);
    // A pane that starts in the work item while a removal waits for another to end is one the person was not told of.
    const later = await daemon({ worktreesRoot: root, endWaitMs: 5000, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; sleep 0.6"], env: {} }) });
    const l = await client(later.url);
    await l.message("ready");
    l.send({ type: "createWorkItem", requestId: 1, repo, title: "Gains a pane", kind: "shell", cols: 80, rows: 24 });
    const made = await l.message("workItemCreated");
    await deaf(l, made.session.id);
    l.send({ type: "removeRepository", requestId: 2, id: 1, workItems: [made.workItem.id], running: { panes: [made.session.id], headless: [] } });
    // A wait that measures time on purpose: within it the removal reads the sessions and waits, so the start arrives after that read: two messages sent together are read in one turn, the start before the removal's first read.
    await new Promise((r) => setTimeout(r, 150));
    expect(l.messages.some((m) => (m.type === "done" || m.type === "error") && m.requestId === 2)).toBe(false);
    l.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 3, workItemId: made.workItem.id });
    await l.message("started", (m) => m.requestId === 3);
    expect(await l.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "A session started since you looked. Read it again." });
    expect((await (await client(later.url)).message("ready")).repositories.map((r) => r.id)).toEqual([1]);
    // Two daemons, and two processes that each outlive the signal for a moment.
  }, 15_000);

  it("removes a repository with its work items deleted from disk, one after another: without the force it deletes the one that loses nothing, stops at the one that holds an untracked file, whose pane it leaves running, and keeps the repository; with the force both worktrees and both branches are gone, the repository leaves the lists, and its folder stands", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const { url } = await daemon({ runDir, worktreesRoot: root, commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    // Each work item is given its branch by a rename, so the removal has a branch to delete.
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Nothing to lose", kind: "shell", cols: 80, rows: 24 });
    const createdClean = await c.message("workItemCreated", (m) => m.requestId === 1);
    const clean = { ...createdClean, workItem: await branchedByRename(c, createdClean.workItem, 21) };
    c.send({ type: "createWorkItem", requestId: 2, repo, title: "Holds a file", kind: "shell", cols: 80, rows: 24 });
    const createdHeld = await c.message("workItemCreated", (m) => m.requestId === 2);
    const held = { ...createdHeld, workItem: await branchedByRename(c, createdHeld.workItem, 22) };
    writeFileSync(join(held.workItem.worktree, "untracked.txt"), "kept\n");
    const stamps = { [clean.workItem.id]: (await readLoss(repo, clean.workItem.branch, clean.workItem.worktree)).stamp, [held.workItem.id]: (await readLoss(repo, held.workItem.branch, held.workItem.worktree)).stamp };
    const told = { workItems: [clean.workItem.id, held.workItem.id], running: { panes: [clean.session.id, held.session.id], headless: [] } };
    // A removal that deletes names the stamp of every work item's loss, and one that does not ends and removes nothing.
    const refusals = [
      [3, { stamps: { [clean.workItem.id]: stamps[clean.workItem.id] }, force: false }],
      [4, { stamps, force: "yes" }],
      [5, { stamps: [], force: false }],
      [6, true],
      [10, { stamps: null, force: false }],
      [11, { stamps: "stamps", force: false }],
    ] as const;
    for (const [requestId, chosen] of refusals) {
      c.send({ type: "removeRepository", requestId, id: 1, ...told, delete: chosen });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "a removal that deletes names the stamp of each work item's loss, and whether it is forced" });
    }
    // A removal that deletes ends no session where one runs that it does not name, the first work item's neither.
    c.send({ type: "removeRepository", requestId: 9, id: 1, workItems: told.workItems, running: { panes: [clean.session.id], headless: [] }, delete: { stamps, force: true } });
    expect(await c.message("error", (m) => m.requestId === 9)).toEqual({ type: "error", requestId: 9, message: "A session started since you looked. Read it again." });
    const before = onDisk(repo, clean.workItem.worktree, held.workItem.worktree);
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.sessions.map((s) => s.alive)]).toEqual([[1, 2], [true, true]]);
    expect(onDisk(repo, clean.workItem.worktree, held.workItem.worktree)).toEqual(before);

    c.messages.length = 0;
    c.send({ type: "removeRepository", requestId: 7, id: 1, ...told, delete: { stamps, force: false } });
    expect(await c.message("error", (m) => m.requestId === 7)).toEqual({ type: "error", requestId: 7, message: "Holds a file: The work item holds work a delete would lose. Check Force delete to delete it anyway." });
    // The first work item is gone, from the lists and from disk, and the second and the repository are as they were.
    const partly = await c.message("inbox", (m) => m.workItems.length === 1);
    expect([partly.repositories.map((r) => r.id), partly.workItems.map((w) => w.id), partly.sessions.map((s) => [s.id, s.alive])]).toEqual([[1], [held.workItem.id], [[held.session.id, true]]]);
    expect([existsSync(clean.workItem.worktree), git(repo, "branch", "--list", "owlery/*").trim()]).toEqual([false, `+ ${held.workItem.branch}`]);
    expect(readFileSync(join(held.workItem.worktree, "untracked.txt"), "utf8")).toBe("kept\n");

    c.send({ type: "removeRepository", requestId: 8, id: 1, workItems: [held.workItem.id], running: { panes: [held.session.id], headless: [] }, delete: { stamps: { [held.workItem.id]: stamps[held.workItem.id] }, force: true } });
    await c.message("done", (m) => m.requestId === 8);
    const removed = await c.message("inbox", (m) => m.repositories.length === 0);
    expect([removed.workItems, removed.archived, removed.sessions]).toEqual([[], [], []]);
    expect([existsSync(held.workItem.worktree), git(repo, "branch", "--list", "owlery/*").trim(), git(repo, "worktree", "list", "--porcelain").split("\n\n").filter((block) => block.trim() !== "").length]).toEqual([false, "", 1]);
    // The repository's own folder is no worktree a delete removes.
    expect([readFileSync(join(repo, "README.md"), "utf8"), git(repo, "status", "--porcelain")]).toEqual(["a repository\n", ""]);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8"))).toEqual({ nextWorkItemId: 3, nextRepositoryId: 2, nextGroupId: 1, nextRequestId: 1, repositories: [] });
  });

  it("starts no pane in a work item of a repository whose removal is deleting its work items, names the work item whose delete it was refused at, and starts one again after the refusal", async () => {
    const { repo, root } = repository();
    // The pane's process ignores the signal that ends it, says so, and exits by itself after a moment.
    const { url } = await daemon({ worktreesRoot: root, endWaitMs: 400, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; sleep 1.5"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Slow to end", kind: "shell", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    await c.until(() => (c.messages.some((m) => m.type === "output" && m.id === session.id && m.data.includes("deaf")) ? true : undefined));
    const { stamp } = await readLoss(repo, workItem.branch, workItem.worktree);
    c.send({ type: "removeRepository", requestId: 2, id: 1, workItems: [workItem.id], running: { panes: [session.id], headless: [] }, delete: { stamps: { [workItem.id]: stamp }, force: false } });
    // A wait that measures time on purpose: within it the removal's delete comes to wait for the pane to end, so the start arrives during that wait.
    await new Promise((r) => setTimeout(r, 150));
    expect(c.messages.some((m) => (m.type === "done" || m.type === "error") && m.requestId === 2)).toBe(false);
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 3, workItemId: workItem.id });
    const answer = (requestId: number) => c.until(() => c.messages.find((m) => (m.type === "started" || m.type === "done" || m.type === "error") && m.requestId === requestId));
    expect(await answer(3)).toEqual({ type: "error", requestId: 3, message: `work item ${workItem.id} is being deleted` });
    expect(await answer(2)).toEqual({ type: "error", requestId: 2, message: "Slow to end: A session did not end in time, so nothing was deleted. Try again." });
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id });
    expect((await answer(4))?.type).toBe("started");
    expect((await (await client(url)).message("ready")).repositories.map((r) => r.id)).toEqual([1]);
  });
});

describe("the records place of a repository", () => {
  const WORKFLOW = ".github/workflows/owlery-inspection.yml";
  const status = (repo: string): string => git(repo, "status", "--porcelain=v1", "--untracked-files=all");

  function repository() {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    return made;
  }

  /** A daemon of version 1.2.3 that keeps one repository, number 1, and a client that was told so. Its pass over the branches comes once, at the hello, so an `inbox` a case waits for is the answer's own. */
  async function kept() {
    const made = repository();
    const { url } = await daemon({ worktreesRoot: made.root, version: "1.2.3", commitPollMs: 60_000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: made.repo });
    const inbox = await c.message("inbox");
    return { ...made, url, c, inbox };
  }

  it("answers planRecords with a recordsPlan that names the branch, the subject, each file with its text and a stamp, and writes nothing; a repository it does not keep is an error", async () => {
    const { repo, c, inbox } = await kept();
    expect(inbox.repositories[0]?.records).toEqual(NO_RECORDS);
    c.send({ type: "planRecords", requestId: 2, id: 1, broadGate: "pnpm test" });
    const answer = await c.message("recordsPlan");
    expect(answer).toMatchObject({ requestId: 2, id: 1, plan: { branch: "main", subject: SUBJECT, blocked: null, proposedBroadGate: null } });
    expect(answer.plan.stamp).toMatch(/^[0-9a-f]{64}$/);
    expect(answer.plan.files.map((file) => file.path)).toEqual(["agentory/README.md", "agentory/config.json", WORKFLOW]);
    expect(answer.plan.files[1]?.text).toContain('"Broad gate": "pnpm test"');
    // The workflow is written for the version the daemon was given.
    expect(answer.plan.files[2]?.text).toBe(workflowText("1.2.3"));
    expect(status(repo)).toBe("");
    expect(existsSync(join(repo, "agentory"))).toBe(false);
    c.send({ type: "planRecords", requestId: 3, id: 9, broadGate: "pnpm test" });
    expect(await c.message("error", (m) => m.requestId === 3)).toMatchObject({ message: "no repository 9" });
    c.send({ type: "setUpRecords", requestId: 4, id: 9, broadGate: "pnpm test", stamp: answer.plan.stamp });
    expect(await c.message("error", (m) => m.requestId === 4)).toMatchObject({ message: "no repository 9" });
  });

  it("names a main checkout whose records stand in the earlier form, reads no record of it, answers planRecords with the move of its records and setUpRecords with that move's one commit, after which the repository carries IADD's root and no earlier one", async () => {
    const made = repository();
    const { repo } = made;
    mkdirSync(join(repo, "seal", "threads", "1-x"), { recursive: true });
    mkdirSync(join(repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(repo, "seal", "README.md"), "# What AgenticSeal maintains in seal/\n");
    writeFileSync(join(repo, "seal", "config.json"), '{ "Broad gate": "pnpm test" }\n');
    writeFileSync(join(repo, "seal", "threads", "1-x", "guarantee.md"), "# Guarantee: 1-x\n\n```seal\ntarget: abcdef1 against main\nVerdict: sealed\n```\n");
    writeFileSync(join(repo, ".github", "workflows", "owlery-seal.yml"), "name: seal\n");
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "chore: the plugin's records");
    const { url } = await daemon({ worktreesRoot: made.root, version: "1.2.3", commitPollMs: 60_000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: repo });
    expect((await c.message("inbox")).repositories[0]?.records).toEqual({ root: null, check: null, broadGate: null, olderCheck: null, earlier: "seal" });
    c.send({ type: "planRecords", requestId: 2, id: 1, broadGate: "" });
    const { plan } = await c.message("recordsPlan");
    expect(plan).toMatchObject({ branch: "main", subject: "chore: move the work records and the pull request check to IADD's forms", blocked: null, move: null, proposedBroadGate: null, unread: [] });
    expect(plan.files).toEqual([{ path: WORKFLOW, text: workflowText("1.2.3") }]);
    expect(plan.migration).toEqual({
      from: "seal",
      moves: [
        { from: "seal/README.md", to: "agentory/README.md", rewritten: true },
        { from: "seal/config.json", to: "agentory/config.json", rewritten: false },
        { from: "seal/threads/1-x/guarantee.md", to: "agentory/threads/1-x/inspection.md", rewritten: true },
      ],
      removes: [".github/workflows/owlery-seal.yml"],
    });
    c.send({ type: "setUpRecords", requestId: 3, id: 1, broadGate: "", stamp: plan.stamp });
    expect(await c.message("done", (m) => m.requestId === 3)).toEqual({ type: "done", requestId: 3 });
    const inbox = await c.message("inbox", (m) => m.repositories[0]?.records.root !== null);
    expect(inbox.repositories[0]?.records).toEqual({ root: "agentory", check: WORKFLOW, broadGate: "pnpm test", olderCheck: null, earlier: null });
    expect(git(repo, "log", "-1", "--format=%s").trim()).toBe("chore: move the work records and the pull request check to IADD's forms");
    expect([existsSync(join(repo, "seal")), existsSync(join(repo, ".github", "workflows", "owlery-seal.yml")), status(repo)]).toEqual([false, false, ""]);
  });

  it("sets up at setUpRecords with the plan's stamp: one commit of the plan's files alone, answered with done before the inbox, whose repository carries the root, the workflow and the command", async () => {
    const { repo, c } = await kept();
    writeFileSync(join(repo, "other.txt"), "staged by the person\n");
    git(repo, "add", "other.txt");
    const before = git(repo, "rev-parse", "HEAD").trim();
    c.send({ type: "planRecords", requestId: 2, id: 1, broadGate: "pnpm test" });
    const { plan } = await c.message("recordsPlan");
    c.send({ type: "setUpRecords", requestId: 3, id: 1, broadGate: "pnpm test", stamp: plan.stamp });
    const inbox = await c.message("inbox", (m) => m.repositories[0]?.records.root !== null);
    expect(inbox.repositories[0]?.records).toEqual({ root: "agentory", check: WORKFLOW, broadGate: "pnpm test", olderCheck: null, earlier: null });
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "done", "inbox", "recordsPlan", "done", "inbox"]);
    expect(c.messages[4]).toEqual({ type: "done", requestId: 3 });
    expect(git(repo, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(git(repo, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n").filter((line) => line !== "")).toEqual([SUBJECT, WORKFLOW, "agentory/README.md", "agentory/config.json"]);
    expect(status(repo)).toBe("A  other.txt\n");
  });

  it("refuses a setup the person did not read: a commit landed since the plan, so the old stamp is answered with an error and the tree holds no file of the setup", async () => {
    const { repo, c } = await kept();
    c.send({ type: "planRecords", requestId: 2, id: 1, broadGate: "pnpm test" });
    const { plan } = await c.message("recordsPlan");
    const landed = commitFile(repo, "landed.txt");
    c.send({ type: "setUpRecords", requestId: 3, id: 1, broadGate: "pnpm test", stamp: plan.stamp });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: "The repository changed since the plan was read. Read the plan again." });
    expect(git(repo, "rev-parse", "HEAD").trim()).toBe(landed);
    expect(existsSync(join(repo, "agentory"))).toBe(false);
    expect(existsSync(join(repo, ".github"))).toBe(false);
    expect(status(repo)).toBe("");
    // A setup that names no stamp is refused before git is asked.
    c.send({ type: "setUpRecords", requestId: 4, id: 1, broadGate: "pnpm test" });
    expect(await c.message("error", (m) => m.requestId === 4)).toMatchObject({ message: "a setup of the records place names the broad gate command and the stamp of the plan the person read" });
  });

  it("reads what a repository holds of the records place at its addition and in the pass that reads the branches, from the working tree, and a daemon given no version refuses the plan", async () => {
    const made = repository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), "# What IADD keeps in agentory/\n");
    const { url } = await daemon({ worktreesRoot: made.root, commitPollMs: 30 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: made.repo });
    // Not committed: the place is read from the working tree.
    expect((await c.message("inbox")).repositories[0]?.records).toEqual({ root: "agentory", check: null, broadGate: null, olderCheck: null, earlier: null });
    writeFileSync(join(made.repo, "agentory", "config.json"), JSON.stringify({ "Broad gate": "make check" }));
    expect((await c.message("inbox", (m) => m.repositories[0]?.records.broadGate !== null)).repositories[0]?.records).toEqual({ root: "agentory", check: null, broadGate: "make check", olderCheck: null, earlier: null });
    // A client that connects later is told the same in its `ready`.
    expect((await (await client(url)).message("ready")).repositories[0]?.records).toEqual({ root: "agentory", check: null, broadGate: "make check", olderCheck: null, earlier: null });
    c.send({ type: "planRecords", requestId: 2, id: 1, broadGate: "" });
    expect(await c.message("error", (m) => m.requestId === 2)).toMatchObject({ message: "This build of Owlery names no version, so it cannot write the workflow of the pull request check." });
  });

  it("reads the records place of a repository a creation adds, so the inbox that lists the repository says what it holds", async () => {
    const made = repository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), "# What IADD keeps in agentory/\n");
    const { url } = await daemon({ worktreesRoot: made.root, commitPollMs: 60_000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "First", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("inbox")).repositories[0]?.records).toEqual({ root: "agentory", check: null, broadGate: null, olderCheck: null, earlier: null });
  });

  it("tells the window that a repository's check is older than the daemon: the version Owlery's workflow in the main checkout pins, read again in the pass that reads the branches, and none once it pins the daemon's version or once it is gone, though AgenticSeal's hygiene.yml stands in its place", async () => {
    const made = repository();
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, WORKFLOW), workflowText("1.2.2"));
    const { url } = await daemon({ worktreesRoot: made.root, version: "1.2.3", commitPollMs: 30 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: made.repo });
    expect((await c.message("inbox")).repositories[0]?.records).toEqual({ root: null, check: WORKFLOW, broadGate: null, olderCheck: "1.2.2", earlier: null });
    writeFileSync(join(made.repo, WORKFLOW), workflowText("1.2.3"));
    expect((await c.message("inbox", (m) => m.repositories[0]?.records.olderCheck === null)).repositories[0]?.records).toEqual({ root: null, check: WORKFLOW, broadGate: null, olderCheck: null, earlier: null });
    rmSync(join(made.repo, WORKFLOW));
    const hygiene = join(made.repo, ".github", "workflows", "hygiene.yml");
    writeFileSync(hygiene, 'jobs:\n  hygiene:\n    steps:\n      - run: |\n          git clone --branch v1.2.2 \\\n          || git clone --branch release/v1.2.2 \\\n          python3 "$RUNNER_TEMP/agentic/skills/code-review/scripts/chain_check.py"\n');
    const read = await c.message("inbox", (m) => m.repositories[0]?.records.check === null);
    expect(read.repositories[0]?.records).toEqual({ root: null, check: null, broadGate: null, olderCheck: null, earlier: null });
  });

  it("names, in a plan that moves the check, each work item of the repository whose records at its branch's head the daemon's readers refuse, by its id and title with the reader's sentence, and not one whose head holds no records; a plan that moves nothing names none", { timeout: 60_000 }, async () => {
    const NAME = "1795696248-refused-records";
    const { made, c, workItems } = await standing(cleanups, ["Refused work", "Plain work"], { version: "1.2.3", commitPollMs: 50 });
    const [a] = workItems as [(typeof workItems)[number]];
    commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit, inspection: false });
    const record = `agentory/threads/${NAME}/trail/rounds/round-2.md`;
    writeFileSync(join(a.worktree, record), roundRecord(`# Review round 2: ${NAME}`, "x"));
    git(a.worktree, "add", record);
    git(a.worktree, "commit", "--quiet", "-m", "chore: record review round 2");
    const refused = git(a.worktree, "rev-parse", "HEAD").trim();
    // The lists name a commit by its short hash.
    await c.until(() => (refused.startsWith(c.workItem(a.id)?.commits?.[0]?.hash ?? "-") ? true : undefined));
    // The repository holds no workflow yet, so the plan sets the place up and moves nothing.
    const setup = await c.asked({ type: "planRecords", requestId: 2, id: 1, broadGate: "" });
    expect(setup).toMatchObject({ type: "recordsPlan", plan: { move: null, unread: [] } });
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, WORKFLOW), workflowText("1.2.2"));
    git(made.repo, "add", WORKFLOW);
    git(made.repo, "commit", "--quiet", "-m", "ci: the check of 1.2.2");
    const moving = await c.asked({ type: "planRecords", requestId: 3, id: 1, broadGate: "" });
    if (moving.type !== "recordsPlan") throw new Error(`no plan: ${JSON.stringify(moving)}`);
    expect([moving.plan.move, moving.plan.blocked]).toEqual([{ from: "1.2.2", to: "1.2.3" }, null]);
    expect(moving.plan.unread).toEqual([{ id: a.id, title: "Refused work", why: expect.stringMatching(new RegExp(`^the reader refuses line 4 of ${record.replace(/\./gu, "\\.")}: `, "u")) }]);
  });

  it("names, in a plan that moves the check, a work item whose records git could not read at its branch's head, with git's words, so the dialog does not say that the readers refuse none", { timeout: 60_000 }, async () => {
    const NAME = "1795696248-unreadable-records";
    const { made, c, workItems } = await standing(cleanups, ["Unreadable work"], { version: "1.2.3", commitPollMs: 50 });
    const [a] = workItems as [(typeof workItems)[number]];
    commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit, inspection: false });
    const head = git(a.worktree, "rev-parse", "HEAD").trim();
    await c.until(() => (head.startsWith(c.workItem(a.id)?.commits?.[0]?.hash ?? "-") ? true : undefined));
    // The worktree's link to its repository breaks after the daemon read the branch's head, so git cannot list the records at that head, though their directory stands on disk.
    writeFileSync(join(a.worktree, ".git"), "gitdir: /nonexistent/owlery-gitdir\n");
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, WORKFLOW), workflowText("1.2.2"));
    git(made.repo, "add", WORKFLOW);
    git(made.repo, "commit", "--quiet", "-m", "ci: the check of 1.2.2");
    const moving = await c.asked({ type: "planRecords", requestId: 2, id: 1, broadGate: "" });
    if (moving.type !== "recordsPlan") throw new Error(`no plan: ${JSON.stringify(moving)}`);
    expect([moving.plan.move, moving.plan.blocked]).toEqual([{ from: "1.2.2", to: "1.2.3" }, null]);
    // Git's words for the broken link differ between git's versions, so the case reads them from the same git, by the command the daemon's reading of the records runs first (`filesAt`).
    const said = spawnSync("git", ["ls-tree", "-z", "--name-only", head, "--", `agentory/threads/${NAME}/trail/rounds/`], { cwd: a.worktree, encoding: "utf8" }).stderr.trim();
    expect(said).toMatch(/^fatal: /u);
    expect(moving.plan.unread).toEqual([{ id: a.id, title: "Unreadable work", why: `Owlery could not read these records, so whether the moved check refuses them is not known: ${said}` }]);
  });

  it("names, in a plan that moves the check, a work item whose worktree's folder is gone after the daemon read its branch's head, with the sentence that the folder is gone, though the branch still holds its records", { timeout: 60_000 }, async () => {
    const NAME = "1795696248-records-of-a-gone-folder";
    const { made, c, workItems } = await standing(cleanups, ["Gone work"], { version: "1.2.3", commitPollMs: 50 });
    const [a] = workItems as [(typeof workItems)[number]];
    commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit, inspection: false });
    const head = git(a.worktree, "rev-parse", "HEAD").trim();
    await c.until(() => (head.startsWith(c.workItem(a.id)?.commits?.[0]?.hash ?? "-") ? true : undefined));
    // A person removes the worktree's folder by hand. The daemon reads the branch's head from the repository, so it still holds that head.
    rmSync(a.worktree, { recursive: true, force: true });
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, WORKFLOW), workflowText("1.2.2"));
    git(made.repo, "add", WORKFLOW);
    git(made.repo, "commit", "--quiet", "-m", "ci: the check of 1.2.2");
    const moving = await c.asked({ type: "planRecords", requestId: 2, id: 1, broadGate: "" });
    if (moving.type !== "recordsPlan") throw new Error(`no plan: ${JSON.stringify(moving)}`);
    expect(moving.plan.move).toEqual({ from: "1.2.2", to: "1.2.3" });
    expect(moving.plan.unread).toEqual([{ id: a.id, title: "Gone work", why: `Owlery could not read these records, so whether the moved check refuses them is not known: the folder of work item ${String(a.id)} is gone: ${a.worktree}` }]);
  });

  it("names, in a plan that moves the check, a work item with a branch whose head the daemon holds no reading of, with the sentence that its records were not read, so the dialog does not say that the readers refuse none", { timeout: 60_000 }, async () => {
    const { made, c, workItems } = await standing(cleanups, ["Unread work"], { version: "1.2.3", commitPollMs: 50 });
    const [a] = workItems as [(typeof workItems)[number]];
    const branch = branchOf(a);
    const head = commitFile(a.worktree, "work.ts");
    await c.until(() => (head.startsWith(c.workItem(a.id)?.commits?.[0]?.hash ?? "-") ? true : undefined));
    // The branch's ref goes, so the daemon drops what it read of the branch and holds no head of it, as before its first reading.
    git(made.repo, "update-ref", "-d", `refs/heads/${branch}`);
    await c.until(() => (c.workItem(a.id)?.commits === null ? true : undefined));
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, WORKFLOW), workflowText("1.2.2"));
    git(made.repo, "add", WORKFLOW);
    git(made.repo, "commit", "--quiet", "-m", "ci: the check of 1.2.2");
    const moving = await c.asked({ type: "planRecords", requestId: 2, id: 1, broadGate: "" });
    if (moving.type !== "recordsPlan") throw new Error(`no plan: ${JSON.stringify(moving)}`);
    expect(moving.plan.move).toEqual({ from: "1.2.2", to: "1.2.3" });
    expect(moving.plan.unread).toEqual([{ id: a.id, title: "Unread work", why: "Owlery has not read this work item's branch yet, so its records were not read, and whether the moved check refuses them is not known." }]);
  });
});

describe("what a person sets on a work item", () => {
  function repository() {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    return made;
  }

  // A pane that prints nothing, so a client's messages are the daemon's answers and its lists alone.
  const silent = () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} });

  /** A daemon on a run folder of the repository's temporary folder, a client of it, and a work item the client created, given its branch `owlery/first-name` by a rename (`branchedByRename`). */
  async function withWorkItem(made: { repo: string; root: string; base: string }, options: Partial<DaemonOptions> = {}) {
    const title = "First name";
    const runDir = join(made.base, "run");
    mkdirSync(runDir, { recursive: true });
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent, ...options });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 100, repo: made.repo, title, kind: "shell", cols: 80, rows: 24 });
    const { workItem: created, session } = await c.message("workItemCreated", (m) => m.requestId === 100);
    const workItem = await branchedByRename(c, created, 101);
    c.messages.length = 0;
    return { daemon: d, c, url, runDir, workItem, session };
  }

  /** Sends a start the daemon refuses, and waits for the refusal: every message the daemon sent for what was asked before has then arrived. */
  let refused = 900;
  async function settled(c: Awaited<ReturnType<typeof client>>): Promise<void> {
    const requestId = refused++;
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId, workItemId: 999 });
    await c.message("error", (m) => m.requestId === requestId);
  }

  it("pins and mutes a work item at a `setWorkItem`, answers before the inbox that carries it, and keeps both after the daemon starts again", async () => {
    const made = repository();
    const { c, url, runDir, workItem } = await withWorkItem(made);
    const other = await client(url);
    await other.message("ready");
    c.send({ type: "setWorkItem", requestId: 1, id: workItem.id, pinned: true });
    const inbox = await c.message("inbox");
    expect(c.messages.slice(0, 2).map((m) => m.type)).toEqual(["done", "inbox"]);
    expect(c.messages[0]).toEqual({ type: "done", requestId: 1 });
    expect(inbox.workItems).toEqual([{ ...workItem, pinned: true }]);
    // Every client is told, and the one that asked alone is answered.
    expect((await other.message("inbox")).workItems).toEqual([{ ...workItem, pinned: true }]);
    expect(other.messages.map((m) => m.type)).toEqual(["ready", "inbox"]);
    c.send({ type: "setWorkItem", requestId: 2, id: workItem.id, muted: true });
    expect((await c.message("inbox", (m) => m.workItems[0]?.muted === true)).workItems).toEqual([{ ...workItem, pinned: true, muted: true }]);
    c.send({ type: "setWorkItem", requestId: 3, id: workItem.id, pinned: false });
    expect((await c.message("inbox", (m) => m.workItems[0]?.pinned === false)).workItems).toEqual([{ ...workItem, muted: true }]);
    c.send({ type: "setWorkItem", requestId: 4, id: workItem.id, pinned: true });
    await c.message("done", (m) => m.requestId === 4);

    const later = await daemon({ runDir, worktreesRoot: made.root });
    expect((await (await client(later.url)).message("ready")).workItems).toMatchObject([{ id: workItem.id, pinned: true, muted: true }]);
  });

  it("answers a `setWorkItem` that changes nothing, and sends no inbox for it", async () => {
    const { c, workItem } = await withWorkItem(repository());
    c.send({ type: "setWorkItem", requestId: 1, id: workItem.id, pinned: false, muted: false });
    expect(await c.message("done")).toEqual({ type: "done", requestId: 1 });
    // An inbox for it would have arrived before the refusal of a start sent after its answer.
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(["done", "error"]);
  });

  it("answers a `setWorkItem` that names no work item it holds, and one whose pin or mute is no boolean, with an error, and sets nothing", async () => {
    const { c, url, workItem } = await withWorkItem(repository());
    c.send({ type: "setWorkItem", requestId: 1, id: 9, pinned: true });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: "no work item 9" });
    for (const [requestId, fields] of [[2, { pinned: "yes" }], [3, { muted: 1 }], [4, { pinned: true, muted: null }]] as const) {
      c.send({ type: "setWorkItem", requestId, id: workItem.id, ...fields });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "a work item's pin and its mute are each true or false" });
    }
    expect(c.messages.map((m) => m.type)).toEqual(["error", "error", "error", "error"]);
    expect((await (await client(url)).message("ready")).workItems).toMatchObject([{ id: workItem.id, pinned: false, muted: false }]);
  });

  it("adds a group to a repository at an `addGroup`, under the name without the white space at its ends and after the groups it has, answers before the inbox that carries it, and keeps it after the daemon starts again", async () => {
    const made = repository();
    const { c, url, runDir } = await withWorkItem(made);
    const other = await client(url);
    await other.message("ready");
    c.send({ type: "addGroup", requestId: 1, repoId: 1, name: "  Later " });
    const inbox = await c.message("inbox");
    expect(c.messages.slice(0, 2).map((m) => m.type)).toEqual(["done", "inbox"]);
    expect(c.messages[0]).toEqual({ type: "done", requestId: 1 });
    expect(inbox.repositories.map((r) => r.groups)).toEqual([[{ id: 1, name: "Later" }]]);
    // Every client is told, and the one that asked alone is answered.
    expect((await other.message("inbox")).repositories[0]?.groups).toEqual([{ id: 1, name: "Later" }]);
    expect(other.messages.map((m) => m.type)).toEqual(["ready", "inbox"]);
    c.send({ type: "addGroup", requestId: 2, repoId: 1, name: "Drafts" });
    expect((await c.message("inbox", (m) => m.repositories[0]?.groups.length === 2)).repositories[0]?.groups).toEqual([{ id: 1, name: "Later" }, { id: 2, name: "Drafts" }]);

    const later = await daemon({ runDir, worktreesRoot: made.root });
    expect((await (await client(later.url)).message("ready")).repositories[0]?.groups).toEqual([{ id: 1, name: "Later" }, { id: 2, name: "Drafts" }]);
  });

  it("answers an `addGroup` with an empty name, with a name that is no text, and one that names no repository it holds, with an error, and adds no group", async () => {
    const { c, url } = await withWorkItem(repository());
    for (const [requestId, name] of [[1, ""], [2, "   "]] as const) {
      c.send({ type: "addGroup", requestId, repoId: 1, name });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "Give the group a name." });
    }
    c.send({ type: "addGroup", requestId: 3, repoId: 1, name: 7 });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: "a group is added to a repository under a name" });
    c.send({ type: "addGroup", requestId: 4, repoId: 9, name: "Later" });
    expect(await c.message("error", (m) => m.requestId === 4)).toEqual({ type: "error", requestId: 4, message: "no repository 9" });
    expect(c.messages.map((m) => m.type)).toEqual(["error", "error", "error", "error"]);
    expect((await (await client(url)).message("ready")).repositories.map((r) => r.groups)).toEqual([[]]);
  });

  it("moves a work item into a group of its repository at a `setWorkItem` with the group's id, and out of it with null, answers before the inbox that carries each, leaves the group at a set that names none, and keeps it after the daemon starts again", async () => {
    const made = repository();
    const { c, runDir, workItem } = await withWorkItem(made);
    c.send({ type: "addGroup", requestId: 1, repoId: workItem.repoId, name: "Later" });
    await c.message("inbox", (m) => m.repositories[0]?.groups.length === 1);
    c.messages.length = 0;
    c.send({ type: "setWorkItem", requestId: 2, id: workItem.id, groupId: 1 });
    const inbox = await c.message("inbox");
    expect(c.messages.slice(0, 2).map((m) => m.type)).toEqual(["done", "inbox"]);
    expect(inbox.workItems).toEqual([{ ...workItem, groupId: 1 }]);
    // A pin leaves the group, and the group leaves the pin.
    c.send({ type: "setWorkItem", requestId: 3, id: workItem.id, pinned: true });
    expect((await c.message("inbox", (m) => m.workItems[0]?.pinned === true)).workItems).toEqual([{ ...workItem, groupId: 1, pinned: true }]);
    c.send({ type: "setWorkItem", requestId: 4, id: workItem.id, groupId: null });
    expect((await c.message("inbox", (m) => m.workItems[0]?.groupId === null)).workItems).toEqual([{ ...workItem, pinned: true }]);
    c.send({ type: "setWorkItem", requestId: 5, id: workItem.id, groupId: 1 });
    await c.message("done", (m) => m.requestId === 5);

    const later = await daemon({ runDir, worktreesRoot: made.root });
    expect((await (await client(later.url)).message("ready")).workItems).toMatchObject([{ id: workItem.id, pinned: true, groupId: 1 }]);
  });

  it("answers a `setWorkItem` whose group is a group of another repository, one no repository holds, or no id, with an error, and sets nothing of that message, its pin neither", async () => {
    const made = repository();
    const elsewhere = repository();
    const { c, url, workItem } = await withWorkItem(made);
    c.send({ type: "addRepository", requestId: 1, folder: elsewhere.repo });
    await c.message("done", (m) => m.requestId === 1);
    c.send({ type: "addGroup", requestId: 2, repoId: 2, name: "Theirs" });
    await c.message("done", (m) => m.requestId === 2);
    await c.message("inbox", (m) => m.repositories[1]?.groups.length === 1);
    c.messages.length = 0;
    for (const [requestId, groupId] of [[3, 1], [4, 9]] as const) {
      c.send({ type: "setWorkItem", requestId, id: workItem.id, groupId, pinned: true });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: `Group ${groupId} is no group of the work item's repository.` });
    }
    for (const [requestId, groupId] of [[5, "1"], [6, true]] as const) {
      c.send({ type: "setWorkItem", requestId, id: workItem.id, groupId, pinned: true });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "a work item's group is a group's id, or null for none" });
    }
    expect(c.messages.map((m) => m.type)).toEqual(["error", "error", "error", "error"]);
    expect((await (await client(url)).message("ready")).workItems).toMatchObject([{ id: workItem.id, pinned: false, groupId: null }]);
  });

  it("renames a work item without its branch: the title is the name without the white space at its ends, and the branch and the folder are the ones they were", async () => {
    const made = repository();
    const { c, runDir, workItem } = await withWorkItem(made);
    c.send({ type: "renameWorkItem", requestId: 1, id: workItem.id, title: "  Second name ", branch: false });
    const inbox = await c.message("inbox");
    expect(c.messages.slice(0, 2).map((m) => m.type)).toEqual(["done", "inbox"]);
    expect(c.messages[0]).toEqual({ type: "done", requestId: 1 });
    expect(inbox.workItems).toEqual([{ ...workItem, title: "Second name" }]);
    expect(git(made.repo, "branch", "--list", "owlery/*").trim()).toBe("+ owlery/first-name");
    // The name outlives the daemon.
    const later = await daemon({ runDir, worktreesRoot: made.root });
    expect((await (await client(later.url)).message("ready")).workItems).toMatchObject([{ id: workItem.id, title: "Second name", branch: "owlery/first-name" }]);
  });

  it("refuses an empty name, a name of white space, a name that is no string, a branch choice that is neither true nor false and a work item it does not hold, and renames nothing", async () => {
    const made = repository();
    const { c, url, workItem } = await withWorkItem(made);
    for (const [requestId, title] of [[1, ""], [2, "  \t "]] as const) {
      c.send({ type: "renameWorkItem", requestId, id: workItem.id, title, branch: true });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "Give the work item a name." });
    }
    c.send({ type: "renameWorkItem", requestId: 3, id: workItem.id, title: 7, branch: false });
    expect((await c.message("error", (m) => m.requestId === 3)).message).toBe("a rename needs the work item's new name, and whether its branch is renamed too");
    c.send({ type: "renameWorkItem", requestId: 4, id: workItem.id, title: "Second name" });
    expect((await c.message("error", (m) => m.requestId === 4)).message).toBe("a rename needs the work item's new name, and whether its branch is renamed too");
    c.send({ type: "renameWorkItem", requestId: 5, id: 9, title: "Second name", branch: false });
    expect((await c.message("error", (m) => m.requestId === 5)).message).toBe("no work item 9");
    expect(c.messages.map((m) => m.type)).toEqual(["error", "error", "error", "error", "error"]);
    expect((await (await client(url)).message("ready")).workItems).toMatchObject([{ id: workItem.id, title: "First name", branch: "owlery/first-name" }]);
    expect(git(made.repo, "branch", "--list", "owlery/*").trim()).toBe("+ owlery/first-name");
  });

  it("renames the branch too where the rename says so, on a branch with no upstream that no remote holds: the worktree's HEAD names owlery/<slug>, the folder is the one it was, and the branch's commits are still listed", async () => {
    const made = clone();
    const { c, runDir, workItem } = await withWorkItem(made, { commitPollMs: 50 });
    const commit = commitFile(workItem.worktree, "work.txt");
    await c.message("inbox", (m) => m.workItems[0]?.newCommits === 1);
    c.messages.length = 0;
    c.send({ type: "renameWorkItem", requestId: 1, id: workItem.id, title: "Second name", branch: true });
    const inbox = await c.message("inbox");
    expect(c.messages.slice(0, 2).map((m) => m.type)).toEqual(["done", "inbox"]);
    expect(inbox.workItems).toMatchObject([{ id: workItem.id, title: "Second name", branch: "owlery/second-name", worktree: workItem.worktree, newCommits: 1, commits: [{ subject: "add work.txt" }] }]);
    expect(git(workItem.worktree, "symbolic-ref", "HEAD").trim()).toBe("refs/heads/owlery/second-name");
    expect(git(made.repo, "rev-parse", "refs/heads/owlery/second-name").trim()).toBe(commit);
    expect(git(made.repo, "branch", "--list", "owlery/*").trim()).toBe("+ owlery/second-name");
    expect(existsSync(join(workItem.worktree, "work.txt"))).toBe(true);
    // A later read counts the commits of the branch under its new name.
    commitFile(workItem.worktree, "more.txt");
    expect((await c.message("inbox", (m) => m.workItems[0]?.newCommits === 2)).workItems[0]?.branch).toBe("owlery/second-name");
    const later = await daemon({ runDir, worktreesRoot: made.root });
    expect((await (await client(later.url)).message("ready")).workItems).toMatchObject([{ title: "Second name", branch: "owlery/second-name", newCommits: 2 }]);
  });

  it("answers a rename of the branch with the reason, on a branch with an upstream and on one a remote holds under its name with no upstream, and the title and the branch are the ones they were", async () => {
    const made = clone();
    const { c, url, workItem } = await withWorkItem(made);
    git(made.repo, "push", "--quiet", "origin", branchOf(workItem));
    c.send({ type: "renameWorkItem", requestId: 1, id: workItem.id, title: "Second name", branch: true });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: "The remote origin holds a branch owlery/first-name, so the branch keeps its name." });
    git(made.repo, "branch", "--quiet", `--set-upstream-to=origin/${workItem.branch}`, branchOf(workItem));
    c.send({ type: "renameWorkItem", requestId: 2, id: workItem.id, title: "Second name", branch: true });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "The branch owlery/first-name has an upstream, origin/owlery/first-name, so it keeps its name." });
    expect(c.messages.map((m) => m.type)).toEqual(["error", "error"]);
    expect((await (await client(url)).message("ready")).workItems).toMatchObject([{ id: workItem.id, title: "First name", branch: "owlery/first-name" }]);
    expect(git(made.repo, "branch", "--list", "owlery/*").trim()).toBe("+ owlery/first-name");
  });

  it("answers a `planRename` with the branch a rename would give, -2 where another branch bears the name, and the reason where the branch keeps its name, and renames nothing", async () => {
    const made = clone();
    const { c, url, workItem } = await withWorkItem(made);
    c.send({ type: "planRename", requestId: 1, id: workItem.id, title: "Second name" });
    expect(await c.message("renamePlan", (m) => m.requestId === 1)).toEqual({ type: "renamePlan", requestId: 1, branch: "owlery/second-name", blocked: null });
    git(made.repo, "branch", "--quiet", "owlery/second-name");
    c.send({ type: "planRename", requestId: 2, id: workItem.id, title: "Second name" });
    expect(await c.message("renamePlan", (m) => m.requestId === 2)).toEqual({ type: "renamePlan", requestId: 2, branch: "owlery/second-name-2", blocked: null });
    c.send({ type: "planRename", requestId: 3, id: workItem.id, title: "First name" });
    expect(await c.message("renamePlan", (m) => m.requestId === 3)).toEqual({ type: "renamePlan", requestId: 3, branch: "owlery/first-name", blocked: "The branch is already owlery/first-name." });
    git(made.repo, "push", "--quiet", "origin", branchOf(workItem));
    c.send({ type: "planRename", requestId: 4, id: workItem.id, title: "Second name" });
    expect(await c.message("renamePlan", (m) => m.requestId === 4)).toEqual({ type: "renamePlan", requestId: 4, branch: "owlery/second-name-2", blocked: "The remote origin holds a branch owlery/first-name, so the branch keeps its name." });
    c.send({ type: "planRename", requestId: 5, id: 9, title: "Second name" });
    expect(await c.message("error", (m) => m.requestId === 5)).toEqual({ type: "error", requestId: 5, message: "no work item 9" });
    c.send({ type: "planRename", requestId: 6, id: workItem.id, title: 7 });
    expect((await c.message("error", (m) => m.requestId === 6)).message).toBe("a rename's plan needs the work item's new name");
    expect(c.messages.map((m) => m.type)).toEqual(["renamePlan", "renamePlan", "renamePlan", "renamePlan", "error", "error"]);
    expect((await (await client(url)).message("ready")).workItems).toMatchObject([{ title: "First name", branch: "owlery/first-name" }]);
  });

  it("answers a `planRename` of a work item with no branch yet with the branch a rename makes, and the reason where its worktree's HEAD names a branch; a rename of its name alone makes none, and a rename of its branch makes it at the worktree's HEAD, puts the worktree on it, and keeps that Owlery made it", async () => {
    // A read a minute away, so the branch the worktree's HEAD names meanwhile is not taken up before the rename.
    const { c, made, runDir, worktree, lone, branches } = await daemonWithoutBranch(noBranch, { commitPollMs: 60_000 });
    const before = branches();
    c.send({ type: "renameWorkItem", requestId: 1, id: 1, title: "Fix the login bug", branch: false });
    await c.message("done", (m) => m.requestId === 1);
    expect((await c.message("inbox", (m) => m.workItems[0]?.title === "Fix the login bug")).workItems[0]).toMatchObject({ title: "Fix the login bug", branch: null });
    expect(branches()).toBe(before);
    c.send({ type: "planRename", requestId: 2, id: 1, title: "Fix the login bug" });
    expect(await c.message("renamePlan", (m) => m.requestId === 2)).toEqual({ type: "renamePlan", requestId: 2, branch: "owlery/fix-the-login-bug", blocked: null });
    git(worktree, "switch", "--quiet", "-c", "fix/x");
    const taken = "The worktree is on the branch fix/x, which becomes the work item's at Owlery's next read.";
    c.send({ type: "planRename", requestId: 3, id: 1, title: "Fix the login bug" });
    expect(await c.message("renamePlan", (m) => m.requestId === 3)).toEqual({ type: "renamePlan", requestId: 3, branch: "owlery/fix-the-login-bug", blocked: taken });
    c.send({ type: "renameWorkItem", requestId: 4, id: 1, title: "Fix the login bug", branch: true });
    expect((await c.message("error", (m) => m.requestId === 4)).message).toBe(taken);
    git(worktree, "switch", "--quiet", "--detach");
    git(made.repo, "branch", "--quiet", "-D", "fix/x");
    expect(branches()).toBe(before);
    c.send({ type: "renameWorkItem", requestId: 5, id: 1, title: "Fix the login bug", branch: true });
    await c.message("done", (m) => m.requestId === 5);
    expect((await c.message("inbox", (m) => m.workItems[0]?.branch !== null)).workItems[0]).toMatchObject({ title: "Fix the login bug", branch: "owlery/fix-the-login-bug", ownsBranch: true });
    expect(git(worktree, "symbolic-ref", "HEAD").trim()).toBe("refs/heads/owlery/fix-the-login-bug");
    expect(git(made.repo, "rev-parse", "refs/heads/owlery/fix-the-login-bug").trim()).toBe(lone);
    const later = await daemon({ runDir, worktreesRoot: made.root });
    expect((await (await client(later.url)).message("ready")).workItems).toMatchObject([{ branch: "owlery/fix-the-login-bug", ownsBranch: true }]);
  });

  it("gives a work item with no branch yet one branch where a rename makes it while a read finds a commit in its worktree: the read's turn waits behind the rename's and then finds the branch made, as Owlery's", async () => {
    const { c, made, worktree, branches } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    const held = heldGit(made.base, '[ "$1" = switch ]');
    c.send({ type: "renameWorkItem", requestId: 1, id: 1, title: "Fix the login bug", branch: true });
    await c.until(() => (held.waiting() ? true : undefined));
    // The rename waits in git's switch. A commit made now is one the reads find, and their turn to give the work item a branch waits behind the rename's.
    commitFile(worktree, "first.txt");
    // A wait that measures time on purpose: the reads of several intervals find the commit within it, while the rename still waits.
    await new Promise((resolve) => setTimeout(resolve, 300));
    held.release();
    await c.message("done", (m) => m.requestId === 1);
    // A wait that measures time on purpose: the reads' turns that waited behind the rename end within it.
    await new Promise((resolve) => setTimeout(resolve, 300));
    const listed = c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.filter((w) => w.branch !== null).map((w) => [w.branch, w.ownsBranch]) : []));
    expect(listed.length).toBeGreaterThan(0);
    expect(new Set(listed.map((pair) => JSON.stringify(pair)))).toEqual(new Set([JSON.stringify(["owlery/fix-the-login-bug", true])]));
    expect(branches()).toBe("main\nowlery/fix-the-login-bug\n");
  });

  it("makes no branch for a work item archived while a read's turn to give it one waited behind a creation", async () => {
    const { c, made, worktree, branches } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    const held = heldGit(made.base);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Beside it", kind: "shell", cols: 80, rows: 24 });
    await c.until(() => (held.waiting() ? true : undefined));
    // The creation waits in `git worktree add`, and the reads' turns to give work item 1 a branch at this commit wait behind it.
    commitFile(worktree, "first.txt");
    // A wait that measures time on purpose: the reads of several intervals find the commit within it, while the creation still waits.
    await new Promise((resolve) => setTimeout(resolve, 300));
    c.send({ type: "archiveWorkItem", requestId: 2, id: 1, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 2);
    held.release();
    await c.message("workItemCreated", (m) => m.requestId === 1);
    // A wait that measures time on purpose: a branch made by a read's turn that waited behind the creation would stand within it.
    await new Promise((resolve) => setTimeout(resolve, 300));
    // The creation picked no branch, so it made none either.
    expect(branches()).toBe("main\n");
    expect(git(worktree, "rev-parse", "--abbrev-ref", "HEAD").trim()).toBe("HEAD");
    expect((await c.message("inbox", (m) => m.archived.length > 0)).archived).toMatchObject([{ id: 1, branch: null }]);
  });

  it("answers a `planRename` and a rename of the branch of a work item on a branch Owlery did not make with the reason, renames nothing, and renames its name alone", async () => {
    const made = repository();
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    git(made.repo, "branch", "--quiet", "picked");
    const { repo: _repo, ...picked } = await createWorktree({ folder: made.repo, title: "Picked", root: made.root, branch: "picked" });
    writeStore(runDir, made.repo, [{ id: 1, title: "Picked", createdAt: 1, ...picked }]);
    const { url } = await daemon({ runDir, worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    const kept = "The branch picked is not one Owlery made, so it keeps its name.";
    c.send({ type: "planRename", requestId: 1, id: 1, title: "Second name" });
    expect(await c.message("renamePlan", (m) => m.requestId === 1)).toEqual({ type: "renamePlan", requestId: 1, branch: "owlery/second-name", blocked: kept });
    c.send({ type: "renameWorkItem", requestId: 2, id: 1, title: "Second name", branch: true });
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe(kept);
    c.send({ type: "renameWorkItem", requestId: 3, id: 1, title: "Second name", branch: false });
    await c.message("done", (m) => m.requestId === 3);
    expect((await c.message("inbox", (m) => m.workItems[0]?.title === "Second name")).workItems[0]).toMatchObject({ branch: "picked", ownsBranch: false });
    expect(git(made.repo, "for-each-ref", "--format=%(refname:short)", "refs/heads").trim().split("\n")).toEqual(["main", "picked"]);
  });

  it("sends no list read from a branch's old name while the branch is being renamed", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, { commitPollMs: 20 });
    commitFile(workItem.worktree, "work.txt");
    await c.message("inbox", (m) => m.workItems[0]?.newCommits === 1);
    c.messages.length = 0;
    const held = heldGit(made.base, '[ "$1" = branch ] && [ "$2" = -m ]');
    c.send({ type: "renameWorkItem", requestId: 1, id: workItem.id, title: "Second name", branch: true });
    await c.until(() => (held.waiting() ? true : undefined));
    // A rename of the name alone, of the same work item, is answered meanwhile. It changes nothing here, and it does not end the other rename's hold on the reads.
    c.send({ type: "renameWorkItem", requestId: 2, id: workItem.id, title: "First name", branch: false });
    await c.message("done", (m) => m.requestId === 2);
    // Git's own rename takes the old name away a moment before the daemon hears that it ended. The case stretches that moment: the branch leaves its old name here, and the reads of several intervals pass.
    git(made.repo, "branch", "-M", branchOf(workItem), "owlery/elsewhere");
    // A wait that measures time on purpose: the reads of several intervals pass within it while the branch has left its old name.
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(c.messages).toEqual([{ type: "done", requestId: 2 }]);
    c.messages.length = 0;
    git(made.repo, "branch", "-M", "owlery/elsewhere", branchOf(workItem));
    held.release();
    expect((await c.message("inbox")).workItems).toMatchObject([{ title: "Second name", branch: "owlery/second-name", newCommits: 1, commits: [{ subject: "add work.txt" }] }]);
    expect(c.messages.slice(0, 2).map((m) => m.type)).toEqual(["done", "inbox"]);
  });

  it("drops a read of a branch's old name that began before the rename and ends after it", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made, { commitPollMs: 20 });
    commitFile(workItem.worktree, "work.txt");
    await c.message("inbox", (m) => m.workItems[0]?.newCommits === 1);
    c.messages.length = 0;
    // A read of the commits asks git for the branch's head and its counts with this one process, which no rename runs.
    const held = heldGit(made.base, READ_OF_THE_BRANCHES);
    await c.until(() => (held.waiting() ? true : undefined));
    c.send({ type: "renameWorkItem", requestId: 1, id: workItem.id, title: "Second name", branch: true });
    expect((await c.message("inbox")).workItems).toMatchObject([{ branch: "owlery/second-name", newCommits: 1 }]);
    // The read that waited now asks git for the old name, which is gone.
    held.release();
    // A wait that measures time on purpose: a list read from the old name would have been sent within it.
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.map((w) => [w.branch, w.newCommits, w.commits?.length]) : []))).toEqual([["owlery/second-name", 1, 1]]);
  });

  it("runs a rename of a branch after a creation that is under way, so the two never take one branch", async () => {
    const made = temporaryClone();
    cleanups.push(made.remove);
    git(made.origin, "branch", "--quiet", "owlery/taken-name");
    git(made.repo, "fetch", "--quiet", "origin");
    const { c, workItem } = await withWorkItem(made);
    const held = heldGit(made.base);
    // The creation checks out the remote's branch as a local branch of its name, the one the rename's name gives.
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Picked", branch: "origin/owlery/taken-name", kind: "shell", cols: 80, rows: 24 });
    c.send({ type: "renameWorkItem", requestId: 2, id: workItem.id, title: "Taken name", branch: true });
    // The creation made its branch and waits in `git worktree add`. A plan is a read, and does not wait behind it.
    c.send({ type: "planRename", requestId: 3, id: workItem.id, title: "Meanwhile" });
    await c.message("renamePlan", (m) => m.requestId === 3);
    expect(c.messages.map((m) => m.type)).toEqual(["renamePlan"]);
    held.release();
    expect((await c.message("workItemCreated", (m) => m.requestId === 1)).workItem.branch).toBe("owlery/taken-name");
    await c.message("done", (m) => m.requestId === 2);
    expect((await c.message("inbox", (m) => m.workItems.some((w) => w.id === workItem.id && w.title === "Taken name"))).workItems.map((w) => w.branch).sort()).toEqual(["owlery/taken-name", "owlery/taken-name-2"]);
    expect(git(made.repo, "branch", "--list", "owlery/*").trim().split("\n").map((line) => line.trim())).toEqual(["+ owlery/taken-name", "+ owlery/taken-name-2"]);
    expect(git(made.repo, "for-each-ref", "--format=%(upstream:short)", "refs/heads/owlery/taken-name").trim()).toBe("origin/owlery/taken-name");
  });

  const ARCHIVED = "work item 1 is archived, restore it first";
  /** Waits until the daemon lists no pane whose process runs. */
  async function allExited(url: string): Promise<void> {
    for (;;) {
      const ready = await (await client(url)).message("ready");
      if (ready.sessions.every((s) => !s.alive)) return;
      await new Promise((r) => setTimeout(r, 20));
    }
  }
  /** The first of a client's messages that is an inbox listing an archived work item, and where it stands among the messages. */
  const archivedInbox = (c: Awaited<ReturnType<typeof client>>) => c.until(() => { const at = c.messages.findIndex((m) => m.type === "inbox" && m.archived.length > 0); return at === -1 ? undefined : { at, inbox: c.messages[at] as Extract<ServerMessage, { type: "inbox" }> }; });

  it("archives a work item whose pane runs only where the archive names the pane: it ends the pane, lists the work item in `archived` and not in `workItems`, and leaves the folder's files, the branch and its commit as they were; it refuses a pane and an ask in it; and after a restore lists it in `workItems`, with its pane exited and the output the pane printed before the archive", async () => {
    const made = repository();
    const { daemon: d, c, url, runDir, workItem, session } = await withWorkItem(made, { now: () => 77, commandFor: () => ({ command: "/bin/sh", args: ["-c", "echo printed before the archive; sleep 30"], env: {} }) });
    commitFile(workItem.worktree, "work.txt");
    writeFileSync(join(workItem.worktree, "README.md"), "changed and not committed\n");
    writeFileSync(join(workItem.worktree, "untracked.txt"), "kept\n");
    const before = onDisk(made.repo, workItem.worktree);
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: NONE_RUNNING });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: "A session started since you looked. Read it again." });
    // The refusal ended nothing and archived nothing.
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.archived, still.sessions.map((s) => [s.id, s.alive])]).toEqual([[workItem.id], [], [[session.id, true]]]);

    c.send({ type: "archiveWorkItem", requestId: 2, id: workItem.id, running: { panes: [session.id], headless: [] } });
    const { at, inbox } = await archivedInbox(c);
    // The answer first, then the inbox that carries the archive.
    expect(c.messages.findIndex((m) => m.type === "done" && m.requestId === 2)).toBeLessThan(at);
    expect(c.messages.findIndex((m) => m.type === "done" && m.requestId === 2)).not.toBe(-1);
    expect(inbox.workItems).toEqual([]);
    expect(inbox.archived).toMatchObject([{ id: workItem.id, title: workItem.title, branch: workItem.branch, worktree: workItem.worktree, archivedAt: 77 }]);
    expect(inbox.sessions.map((s) => [s.id, s.alive])).toEqual([[session.id, false]]);
    expect(onDisk(made.repo, workItem.worktree)).toEqual(before);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")).repositories[0].workItems[0].archivedAt).toBe(77);

    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 3, workItemId: workItem.id });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: ARCHIVED });
    await expect(d.startRoleSession(workItem.id, "Which file?", PROOFER)).rejects.toThrow(ARCHIVED);
    const archived = await (await client(url)).message("ready");
    expect([archived.workItems, archived.archived.map((w) => w.id), archived.sessions.map((s) => s.id), archived.headless]).toEqual([[], [workItem.id], [session.id], []]);

    c.messages.length = 0;
    c.send({ type: "restoreWorkItem", requestId: 5, id: workItem.id });
    const restored = await c.message("inbox", (m) => m.workItems.length === 1);
    expect(c.messages[0]).toEqual({ type: "done", requestId: 5 });
    expect(restored.archived).toEqual([]);
    expect(restored.workItems).toMatchObject([{ id: workItem.id, title: workItem.title, branch: workItem.branch, archivedAt: null }]);
    expect(restored.sessions.map((s) => [s.id, s.workItemId, s.alive])).toEqual([[session.id, workItem.id, false]]);
    c.send({ type: "attach", id: session.id });
    expect((await c.message("replay", (m) => m.id === session.id)).data).toContain("printed before the archive");
    expect(onDisk(made.repo, workItem.worktree)).toEqual(before);
    // A pane starts in it again.
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 6, workItemId: workItem.id });
    expect((await c.message("started", (m) => m.requestId === 6)).session.workItemId).toBe(workItem.id);
  });

  it("stops a working headless session of a work item it archives, where the archive names it: the session failed, says that it ended when the work item was archived, and stays listed with the answers of the others after a restore", async () => {
    const made = repository();
    let stopped = 0;
    const slow = fakeAdapter({ delayMs: 60_000 });
    const quick = fakeAdapter();
    // The prompt "Quick?" is answered at once, and any other after a minute.
    const roleAdapter: RoleAdapter = { name: slow.name, features: slow.features, notice: slow.notice, start: async (options, listener) => { const run = await (startedWith(options) === "Quick?" ? quick : slow).start(options, listener); return { ...run, stop: () => { stopped++; return run.stop(); } }; } };
    const { daemon: d, c, url, workItem } = await withWorkItem(made, { roleAdapter, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    await allExited(url);
    await d.startRoleSession(workItem.id, "Quick?", PROOFER);
    const finished = (await c.message("headless", (m) => m.headless.state === "finished")).headless;
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    c.send({ type: "archiveWorkItem", requestId: 3, id: workItem.id, running: NONE_RUNNING });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: "A session started since you looked. Read it again." });
    expect(stopped).toBe(0);
    c.send({ type: "archiveWorkItem", requestId: 4, id: workItem.id, running: { panes: [], headless: [headless.id] } });
    await c.message("done", (m) => m.requestId === 4);
    // The stop can arrive while git still names the repository's folder the proofer's commands are refused, before the run has started; the run is stopped once it starts.
    await c.until(() => (stopped === 1 ? true : undefined));
    const failed = { ...headless, state: "failed", error: "ended when the work item was archived", stopped: "request" };
    expect((await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "failed")).headless).toEqual(failed);
    c.send({ type: "restoreWorkItem", requestId: 5, id: workItem.id });
    await c.message("done", (m) => m.requestId === 5);
    const after = await (await client(url)).message("ready");
    expect([after.workItems.map((w) => w.id), after.archived, after.headless]).toEqual([[workItem.id], [], [finished, failed]]);
  });

  it("archives a work item with no running session at once, answers a second archive and a restore of a work item that is not archived with no inbox, and keeps the archive after the daemon starts again", async () => {
    const made = repository();
    const { c, url, runDir, workItem } = await withWorkItem(made, { now: () => 77, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    await allExited(url);
    await settled(c);
    c.messages.length = 0;
    c.send({ type: "restoreWorkItem", requestId: 1, id: workItem.id });
    expect(await c.message("done")).toEqual({ type: "done", requestId: 1 });
    c.send({ type: "archiveWorkItem", requestId: 2, id: workItem.id, running: NONE_RUNNING });
    await c.message("inbox", (m) => m.archived.length === 1);
    c.send({ type: "archiveWorkItem", requestId: 3, id: workItem.id, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 3);
    // An inbox for either request that changed nothing would have arrived before the refusal of a start sent after its answer.
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(["done", "done", "inbox", "done", "error"]);
    const later = await daemon({ runDir, worktreesRoot: made.root });
    const ready = await (await client(later.url)).message("ready");
    expect([ready.workItems, ready.archived.map((w) => [w.id, w.archivedAt])]).toEqual([[], [[workItem.id, 77]]]);
  });

  it("waits at its close for the read of the branch a restore asks for", async () => {
    const made = repository();
    // The reads of the counts come once, at the hello, so the read of the branches the case holds is the restore's.
    const { daemon: d, c, url, workItem } = await withWorkItem(made, { commitPollMs: 600_000, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    await allExited(url);
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 1);
    const held = heldGit(made.base, READ_OF_THE_BRANCHES);
    c.send({ type: "restoreWorkItem", requestId: 2, id: workItem.id });
    await c.message("done", (m) => m.requestId === 2);
    await c.until(() => (held.waiting() ? true : undefined));
    let closed = false;
    const closing = d.close().then(() => {
      closed = true;
    });
    // A wait that measures time on purpose: a close that did not wait for the read would resolve within it.
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(closed).toBe(false);
    held.release();
    await closing;
  });

  it("answers an archive and a restore that name no work item it holds, and an archive that names no running sessions, with an error, and archives nothing", async () => {
    const { c, url, workItem } = await withWorkItem(repository());
    c.send({ type: "archiveWorkItem", requestId: 1, id: 9, running: NONE_RUNNING });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: "no work item 9" });
    c.send({ type: "restoreWorkItem", requestId: 2, id: 9 });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "no work item 9" });
    for (const [requestId, running] of [[3, undefined], [4, null], [5, { panes: [1] }], [6, { panes: "all", headless: [] }]] as const) {
      c.send({ type: "archiveWorkItem", requestId, id: workItem.id, running });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "an archive names the work item's running sessions" });
    }
    const ready = await (await client(url)).message("ready");
    expect([ready.workItems.map((w) => w.id), ready.archived, ready.sessions.map((s) => s.alive)]).toEqual([[workItem.id], [], [true]]);
  });

  it("reads git for no archived work item, at a hello among them, and reads a restored work item's branch at once", async () => {
    const made = repository();
    // The reads follow one another a minute apart, so a count that moves here moved at a hello or at the restore.
    const { c, url, workItem, session } = await withWorkItem(made, { commitPollMs: 60_000 });
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: { panes: [session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 1);
    commitFile(workItem.worktree, "work.txt");
    const ready = await (await client(url)).message("ready");
    expect(ready.archived.map((w) => [w.id, w.newCommits])).toEqual([[workItem.id, 0]]);
    c.send({ type: "restoreWorkItem", requestId: 2, id: workItem.id });
    const read = await c.message("inbox", (m) => m.workItems[0]?.newCommits === 1);
    expect(read.workItems[0]?.commits?.map((commit) => commit.subject)).toEqual(["add work.txt"]);
  });

  it("archives a work item though a pane of it outlives the wait for its end, and starts no pane in it meanwhile", async () => {
    const made = repository();
    // The pane's process ignores the signal that ends it, says so, and exits by itself after a moment.
    const { c, workItem, session } = await withWorkItem(made, { endWaitMs: 400, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; sleep 1.5"], env: {} }) });
    c.send({ type: "attach", id: session.id });
    await c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === session.id && m.data.includes("deaf")) ? true : undefined));
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: { panes: [session.id], headless: [] } });
    // A wait that measures time on purpose: within it the archive comes to wait, so the start arrives during that wait: two messages sent together are read in one turn, the start before the archive.
    await new Promise((r) => setTimeout(r, 100));
    expect(c.messages.some((m) => (m.type === "done" || m.type === "error") && m.requestId === 1)).toBe(false);
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    // Whichever way each request is answered, so a pane that started and an archive that was refused are each read as what they are.
    const answer = (requestId: number) => c.until(() => c.messages.find((m) => (m.type === "started" || m.type === "done" || m.type === "error") && m.requestId === requestId));
    expect(await answer(2)).toEqual({ type: "error", requestId: 2, message: ARCHIVED });
    expect(await answer(1)).toEqual({ type: "done", requestId: 1 });
    const { inbox } = await archivedInbox(c);
    expect([inbox.workItems, inbox.archived.map((w) => w.id), inbox.sessions.map((s) => [s.id, s.alive])]).toEqual([[], [workItem.id], [[session.id, true]]]);
    // The pane is listed as exited once its process ends.
    expect((await c.message("inbox", (m) => m.sessions.every((s) => !s.alive))).archived.map((w) => w.id)).toEqual([workItem.id]);
  });

  const CHANGED = "What the delete would remove has changed. Read it again.";
  const UNFORCED = "The work item holds work a delete would lose. Check Force delete to delete it anyway.";
  /** Asks the daemon what a delete of the work item would lose. */
  async function lossOf(c: Awaited<ReturnType<typeof client>>, id: number): Promise<WorkItemLoss> {
    const requestId = refused++;
    c.send({ type: "readLoss", requestId, id });
    return (await c.message("workItemLoss", (m) => m.requestId === requestId)).loss;
  }
  /** Every file under a folder, by its path from the folder, without the worktree's own `.git`. */
  const pathsIn = (folder: string): string[] =>
    (readdirSync(folder, { recursive: true, withFileTypes: true }) as { name: string; parentPath: string; isFile(): boolean }[])
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name).slice(folder.length + 1))
      .filter((path) => path !== ".git")
      .sort();

  it("answers a `readLoss` with what a delete of the work item would lose, as git reads it then, and one that names no work item it holds with an error", async () => {
    const made = repository();
    const { c, workItem } = await withWorkItem(made);
    writeFileSync(join(workItem.worktree, "untracked.txt"), "kept\n");
    c.send({ type: "readLoss", requestId: 1, id: workItem.id });
    const answer = await c.message("workItemLoss", (m) => m.requestId === 1);
    expect(answer).toEqual({ type: "workItemLoss", requestId: 1, id: workItem.id, loss: await readLoss(made.repo, workItem.branch, workItem.worktree) });
    expect(answer.loss).toMatchObject({ branch: workItem.branch, worktree: workItem.worktree, untracked: ["untracked.txt"] });
    c.send({ type: "readLoss", requestId: 2, id: 9 });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "no work item 9" });
    // The read changed nothing, and told no other client anything.
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(["workItemLoss", "error", "error"]);
  });

  it("deletes a work item that would lose nothing but an ignored file, with the loss's stamp and no force: it ends the pane the delete names, removes the folder and the branch, takes the work item, its pane and its headless sessions off the lists, answers before the inbox, and gives its id to no work item made after", async () => {
    const made = repository();
    const { daemon: d, c, url, runDir, workItem, session } = await withWorkItem(made, { roleAdapter: fakeAdapter() });
    writeFileSync(join(workItem.worktree, ".gitignore"), ".env\n");
    git(workItem.worktree, "add", ".gitignore");
    git(workItem.worktree, "commit", "--quiet", "-m", "ignore the environment");
    git(made.repo, "branch", "keeps", branchOf(workItem));
    writeFileSync(join(workItem.worktree, ".env"), "SECRET=1\n");
    await d.startRoleSession(workItem.id, "Quick?", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    const loss = await lossOf(c, workItem.id);
    expect(loss).toMatchObject({ commitCount: 0, uncommittedCount: 0, untrackedCount: 0, ignored: [".env"] });
    const own = [readFileSync(join(made.repo, "README.md"), "base64"), git(made.repo, "status", "--porcelain")];
    c.messages.length = 0;
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [session.id], headless: [] } });
    const gone = await c.message("inbox", (m) => m.workItems.length === 0);
    // The answer first, then the inbox that carries the delete.
    expect(c.messages.findIndex((m) => m.type === "done" && m.requestId === 2)).toBe(c.messages.indexOf(gone) - 1);
    expect([gone.repositories.map((r) => r.id), gone.archived, gone.sessions]).toEqual([[1], [], []]);
    expect([existsSync(workItem.worktree), git(made.repo, "branch", "--format=%(refname:short)").trim().split("\n").sort()]).toEqual([false, ["keeps", "main"]]);
    expect([readFileSync(join(made.repo, "README.md"), "base64"), git(made.repo, "status", "--porcelain")]).toEqual(own);
    const after = await (await client(url)).message("ready");
    expect([after.workItems, after.sessions, after.headless]).toEqual([[], [], []]);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8"))).toMatchObject({ nextWorkItemId: 2, repositories: [{ id: 1, workItems: [] }] });
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Made after", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 3)).workItem).toMatchObject({ id: 2, repoId: 1, ...NOTHING_NEW });
  });

  it("deletes a work item with no branch yet and one on a branch Owlery did not make, and removes no branch: the first's loss names the commit only its worktree holds, which a forced delete loses, and the second's names none, since the branch that stays holds its commit", async () => {
    const made = repository();
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const { repo: _none, ...none } = await createWorktree({ folder: made.repo, title: "No branch yet", root: made.root });
    git(made.repo, "branch", "--quiet", "picked");
    const { repo: _picked, ...picked } = await createWorktree({ folder: made.repo, title: "Picked", root: made.root, branch: "picked" });
    commitFile(picked.worktree, "picked.txt");
    writeStore(runDir, made.repo, [
      { id: 1, title: "No branch yet", createdAt: 1, ...none },
      { id: 2, title: "Picked", createdAt: 1, ...picked },
    ]);
    // The `ready` waits for the first read, and the next is a minute away.
    const { url } = await daemon({ runDir, worktreesRoot: made.root, commitPollMs: 60_000, readyWaitMs: 60_000 });
    const c = await client(url);
    await c.message("ready");
    // The commit is made after that read, so no read makes the work item's branch at it before the delete: the state a commit made in the worktree is in until the next read.
    const lone = commitFile(none.worktree, "lone.txt");
    const loss = await lossOf(c, 1);
    expect(loss).toMatchObject({ branch: null, worktree: none.worktree, commits: [{ hash: git(made.repo, "rev-parse", "--short", lone).trim(), subject: "add lone.txt" }], commitCount: 1 });
    c.send({ type: "deleteWorkItem", requestId: 1, id: 1, stamp: loss.stamp, force: true, running: { panes: [], headless: [] } });
    await c.message("done", (m) => m.requestId === 1);
    const kept = await lossOf(c, 2);
    expect(kept).toMatchObject({ branch: null, worktree: picked.worktree, commits: [], commitCount: 0 });
    c.send({ type: "deleteWorkItem", requestId: 2, id: 2, stamp: kept.stamp, force: false, running: { panes: [], headless: [] } });
    await c.message("done", (m) => m.requestId === 2);
    expect([existsSync(none.worktree), existsSync(picked.worktree), git(made.repo, "branch", "--format=%(refname:short)").trim().split("\n").sort()]).toEqual([false, false, ["main", picked.branch]]);
  });

  it("refuses a delete of a work item that holds work without the force and leaves everything as it was, the pane running; and with the force removes the folder and the branch and nothing else: no ref of the remote, no remote's branch or tag of the clone, no other branch, no file of another work item or of the repository's own checkout, no path the loss did not name and no commit the loss did not name", async () => {
    const seed = temporaryRepository("seed");
    cleanups.push(seed.remove);
    // A clone of a bare remote, in the seed's temporary folder.
    const remote = join(seed.base, "remote.git");
    const repo = join(seed.base, "project");
    git(seed.base, "clone", "--quiet", "--bare", seed.repo, remote);
    git(seed.base, "clone", "--quiet", remote, repo);
    git(repo, "config", "user.name", "Owlery Test");
    git(repo, "config", "user.email", "test@owlery.invalid");
    git(repo, "config", "commit.gpgsign", "false");
    const { c, url, workItem, session } = await withWorkItem({ repo, root: seed.root, base: seed.base });
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Beside it", kind: "shell", cols: 80, rows: 24 });
    const beside = (await c.message("workItemCreated", (m) => m.requestId === 1)).workItem;
    writeFileSync(join(beside.worktree, "beside.txt"), "another work item's\n");
    const { worktree, branch } = workItem;
    writeFileSync(join(worktree, ".gitignore"), ".env\nnode_modules/\n");
    git(worktree, "add", ".gitignore");
    git(worktree, "commit", "--quiet", "-m", "ignore the environment");
    const shared = commitFile(worktree, "shared.txt");
    git(repo, "branch", "keeps", shared);
    git(repo, "tag", "marked", "main");
    git(repo, "push", "--quiet", "origin", "keeps", "marked");
    const lost = commitFile(worktree, "lost.txt");
    writeFileSync(join(worktree, "README.md"), "changed and not committed\n");
    mkdirSync(join(worktree, "newdir", "deep"), { recursive: true });
    writeFileSync(join(worktree, "newdir", "deep", "u.txt"), "untracked\n");
    writeFileSync(join(worktree, ".env"), "SECRET=1\n");
    mkdirSync(join(worktree, "node_modules", "left-pad"), { recursive: true });
    writeFileSync(join(worktree, "node_modules", "left-pad", "index.js"), "\n");
    const loss = await lossOf(c, workItem.id);
    expect(loss).toMatchObject({ branch, worktree, commits: [{ hash: git(repo, "rev-parse", "--short", lost).trim(), subject: "add lost.txt" }], uncommitted: ["README.md"], untracked: ["newdir/deep/u.txt"], ignored: [".env", "node_modules/"], blocked: null, unreachable: false });
    const everything = onDisk(repo, worktree, beside.worktree);
    const told = { panes: [session.id], headless: [] };
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: told });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: UNFORCED });
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.sessions.map((s) => [s.id, s.alive])]).toEqual([[workItem.id, beside.id], [[session.id, true], [session.id + 1, true]]]);
    expect(onDisk(repo, worktree, beside.worktree)).toEqual(everything);

    // What stands before the delete that it may not touch, and what it may only touch as the loss named it.
    const refs = (...patterns: string[]): string => git(repo, "for-each-ref", "--format=%(refname) %(objectname)", ...patterns);
    const others = (): string => refs("refs/heads").split("\n").filter((line) => !line.startsWith(`refs/heads/${branch} `)).join("\n");
    const bytesIn = (folder: string) => pathsIn(folder).filter((path) => !path.startsWith(".git/")).map((path) => [path, readFileSync(join(folder, path), "base64")]);
    const kept = () => [git(repo, "ls-remote", "origin"), refs("refs/remotes", "refs/tags"), others(), bytesIn(beside.worktree), bytesIn(repo), git(repo, "status", "--porcelain")];
    const before = kept();
    const stood = pathsIn(worktree);
    const committed = new Set(git(repo, "ls-tree", "-r", "--name-only", `refs/heads/${branch}`).split("\n"));
    const reachable = (): Set<string> => new Set(git(repo, "rev-list", "--all").split("\n").filter((commit) => commit !== ""));
    const commitsBefore = reachable();
    c.send({ type: "deleteWorkItem", requestId: 3, id: workItem.id, stamp: loss.stamp, force: true, running: told });
    await c.message("done", (m) => m.requestId === 3);
    expect([existsSync(worktree), refs(`refs/heads/${branch}`)]).toEqual([false, ""]);
    expect(kept()).toEqual(before);
    expect((await c.message("inbox", (m) => m.workItems.length === 1)).workItems.map((w) => w.id)).toEqual([beside.id]);
    // Every path that stood in the folder is one a commit of the branch holds, or one the loss named, by itself or by the folder it is under.
    const named = [...loss.uncommitted, ...loss.untracked, ...loss.ignored];
    expect(stood.filter((path) => !committed.has(path) && !named.some((name) => (name.endsWith("/") ? path.startsWith(name) : path === name)))).toEqual([]);
    expect(stood).toEqual(expect.arrayContaining(["newdir/deep/u.txt", ".env", "node_modules/left-pad/index.js", "lost.txt"]));
    // Every commit no ref holds any more is one the loss named.
    const after = reachable();
    expect([...commitsBefore].filter((commit) => !after.has(commit)).map((commit) => git(repo, "rev-parse", "--short", commit).trim())).toEqual(loss.commits.map(({ hash }) => hash));
  });

  it("refuses a delete whose stamp is of an earlier loss, one that does not name a running pane, one of a work item whose loss says it is blocked, and one whose fields are not the protocol's or that names no work item, and ends and removes nothing", async () => {
    const made = repository();
    const { c, url, workItem, session } = await withWorkItem(made);
    const told = { panes: [session.id], headless: [] };
    const earlier = await lossOf(c, workItem.id);
    git(workItem.worktree, "commit", "--quiet", "--allow-empty", "-m", "made since the dialog was drawn");
    const everything = onDisk(made.repo, workItem.worktree);
    // The force does not stand in for the reading: the person read another loss.
    c.send({ type: "deleteWorkItem", requestId: 1, id: workItem.id, stamp: earlier.stamp, force: true, running: told });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: CHANGED });
    const loss = await lossOf(c, workItem.id);
    expect(loss.commitCount).toBe(1);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: true, running: NONE_RUNNING });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "A session started since you looked. Read it again." });
    git(made.repo, "worktree", "lock", workItem.worktree);
    const locked = await lossOf(c, workItem.id);
    c.send({ type: "deleteWorkItem", requestId: 3, id: workItem.id, stamp: locked.stamp, force: true, running: told });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: `The worktree ${workItem.worktree} is locked, so git does not remove it.` });
    git(made.repo, "worktree", "unlock", workItem.worktree);
    for (const [requestId, fields] of [[4, { stamp: 7, force: true, running: told }], [5, { stamp: loss.stamp, force: "yes", running: told }], [6, { stamp: loss.stamp, running: told }], [7, { stamp: loss.stamp, force: true }]] as const) {
      c.send({ type: "deleteWorkItem", requestId, id: workItem.id, ...fields });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "a delete names the stamp of the loss the person read, whether it is forced, and the work item's running sessions" });
    }
    c.send({ type: "deleteWorkItem", requestId: 8, id: 9, stamp: loss.stamp, force: true, running: told });
    expect(await c.message("error", (m) => m.requestId === 8)).toEqual({ type: "error", requestId: 8, message: "no work item 9" });
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.sessions.map((s) => [s.id, s.alive])]).toEqual([[workItem.id], [[session.id, true]]]);
    expect(onDisk(made.repo, workItem.worktree)).toEqual(everything);
  });

  it("reads the loss once more after the sessions ended, and refuses a delete where a pane's end left a file the person was not told of: the folder, the branch and the work item stay, and a headless session the delete stopped says that a delete of its work item began", async () => {
    const made = repository();
    const slow = fakeAdapter({ delayMs: 60_000 });
    // The pane's process writes a file into its folder as it ends.
    const { daemon: d, c, url, workItem, session } = await withWorkItem(made, { roleAdapter: slow, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap 'echo late > late.txt; exit 0' HUP; echo ready; sleep 30 & wait"], env: {} }) });
    c.send({ type: "attach", id: session.id });
    await c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === session.id && m.data.includes("ready")) ? true : undefined));
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    const loss = await lossOf(c, workItem.id);
    expect([loss.untrackedCount, loss.commitCount]).toEqual([0, 0]);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [session.id], headless: [headless.id] } });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: CHANGED });
    expect([readFileSync(join(workItem.worktree, "late.txt"), "utf8"), git(made.repo, "branch", "--list", branchOf(workItem)).trim()]).toEqual(["late\n", `+ ${workItem.branch}`]);
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.sessions.map((s) => [s.id, s.alive]), still.headless]).toEqual([[workItem.id], [[session.id, false]], [{ ...headless, state: "failed", error: "ended when a delete of its work item began", stopped: "request" }]]);
    // The loss the person reads next names the file, and a delete with its stamp needs the force.
    const next = await lossOf(c, workItem.id);
    expect(next.untracked).toEqual(["late.txt"]);
    c.send({ type: "deleteWorkItem", requestId: 3, id: workItem.id, stamp: next.stamp, force: false, running: NONE_RUNNING });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: UNFORCED });
    c.send({ type: "deleteWorkItem", requestId: 4, id: workItem.id, stamp: next.stamp, force: true, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 4);
    expect([existsSync(workItem.worktree), (await (await client(url)).message("ready")).headless]).toEqual([false, []]);
  });

  it("reads the loss once more only after the headless runs the delete stopped have ended, so a file a run wrote as it ended refuses the delete", async () => {
    const made = repository();
    const inner = fakeAdapter({ delayMs: 60_000 });
    // The run writes a file into the work item's folder as it ends, a moment after its stop.
    const roleAdapter: RoleAdapter = {
      name: inner.name,
      features: inner.features, notice: inner.notice,
      start: async (options, listener) => {
        const run = await inner.start(options, listener);
        return {
          ...run,
          stop: async () => {
            await run.stop();
            await new Promise((r) => setTimeout(r, 300));
            if (existsSync(options.cwd)) writeFileSync(join(options.cwd, "late.txt"), "late\n");
          },
        };
      },
    };
    const { daemon: d, c, url, workItem } = await withWorkItem(made, { roleAdapter, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    await allExited(url);
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    // The run starts once git has named the repository's folder the proofer's commands are refused, and a delete waits only for the end of a run that has started.
    await c.until(() => (inner.starts.length === 1 ? true : undefined));
    const loss = await lossOf(c, workItem.id);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [], headless: [headless.id] } });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: CHANGED });
    expect(readFileSync(join(workItem.worktree, "late.txt"), "utf8")).toBe("late\n");
  });

  it("goes on with a delete past a headless run whose end it waited for in vain: only a pane that outlives the wait refuses it", async () => {
    const made = repository();
    const inner = fakeAdapter({ delayMs: 60_000 });
    // The run never says it has ended.
    const roleAdapter: RoleAdapter = { name: inner.name, features: inner.features, notice: inner.notice, start: async (options, listener) => { await inner.start(options, listener); return { stop: () => new Promise<void>(() => {}), answer: () => {} }; } };
    const { daemon: d, c, url, workItem } = await withWorkItem(made, { roleAdapter, endWaitMs: 300, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    await allExited(url);
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    // The run starts once git has named the repository's folder the proofer's commands are refused, and a delete waits only for the end of a run that has started.
    await c.until(() => (inner.starts.length === 1 ? true : undefined));
    const loss = await lossOf(c, workItem.id);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [], headless: [headless.id] } });
    await c.message("done", (m) => m.requestId === 2);
    expect(existsSync(workItem.worktree)).toBe(false);
  });

  it("refuses a delete where a pane's process has not exited within the wait, and removes nothing; starts no pane and no headless session in the work item, and archives it at no request, while the delete is under way; and starts one again after", async () => {
    const made = repository();
    // The pane's process ignores the signal that ends it, says so, and exits by itself after a moment.
    const { daemon: d, c, url, workItem, session } = await withWorkItem(made, { endWaitMs: 400, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; sleep 1.5"], env: {} }) });
    c.send({ type: "attach", id: session.id });
    await c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === session.id && m.data.includes("deaf")) ? true : undefined));
    const loss = await lossOf(c, workItem.id);
    const told = { panes: [session.id], headless: [] };
    c.send({ type: "deleteWorkItem", requestId: 1, id: workItem.id, stamp: loss.stamp, force: false, running: told });
    // A wait that measures time on purpose: within it the delete comes to wait, so the requests arrive during that wait: messages sent together are read in one turn, before the delete's first read.
    await new Promise((r) => setTimeout(r, 150));
    expect(c.messages.some((m) => (m.type === "done" || m.type === "error") && m.requestId === 1)).toBe(false);
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    c.send({ type: "archiveWorkItem", requestId: 4, id: workItem.id, running: told });
    const answer = (requestId: number) => c.until(() => c.messages.find((m) => (m.type === "started" || m.type === "done" || m.type === "error") && m.requestId === requestId));
    const DELETING = `work item ${workItem.id} is being deleted`;
    expect([await answer(2), await answer(4)]).toEqual([2, 4].map((requestId) => ({ type: "error", requestId, message: DELETING })));
    await expect(d.startRoleSession(workItem.id, "Which file?", PROOFER)).rejects.toThrow(DELETING);
    expect(await answer(1)).toEqual({ type: "error", requestId: 1, message: "A session did not end in time, so nothing was deleted. Try again." });
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.archived, existsSync(join(workItem.worktree, "README.md")), git(made.repo, "branch", "--list", branchOf(workItem)).trim()]).toEqual([[workItem.id], [], true, `+ ${workItem.branch}`]);
    // The refused delete holds the work item no longer.
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 5, workItemId: workItem.id });
    expect((await answer(5))?.type).toBe("started");
  });

  it("refuses a delete of a work item while an archive of it is ending its sessions, so the two never end one work item's sessions at once, and the archive goes on", async () => {
    const made = repository();
    const { c, workItem, session } = await withWorkItem(made, { endWaitMs: 400, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; sleep 1.5"], env: {} }) });
    c.send({ type: "attach", id: session.id });
    await c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === session.id && m.data.includes("deaf")) ? true : undefined));
    const loss = await lossOf(c, workItem.id);
    const told = { panes: [session.id], headless: [] };
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: told });
    // A wait that measures time on purpose: within it the archive comes to wait for the pane, so the delete and the removal arrive during that wait.
    await new Promise((r) => setTimeout(r, 100));
    expect(c.messages.some((m) => (m.type === "done" || m.type === "error") && m.requestId === 1)).toBe(false);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: true, running: told });
    c.send({ type: "removeRepository", requestId: 3, id: 1, workItems: [workItem.id], running: told, delete: { stamps: { [workItem.id]: loss.stamp }, force: true } });
    const answer = (requestId: number) => c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === requestId));
    const ARCHIVING = `An archive of work item ${workItem.id} is ending its sessions. Try again.`;
    expect([await answer(2), await answer(3)]).toEqual([{ type: "error", requestId: 2, message: ARCHIVING }, { type: "error", requestId: 3, message: ARCHIVING }]);
    expect(await answer(1)).toEqual({ type: "done", requestId: 1 });
    const { inbox } = await archivedInbox(c);
    expect([inbox.archived.map((w) => w.id), existsSync(join(workItem.worktree, "README.md")), git(made.repo, "branch", "--list", branchOf(workItem)).trim()]).toEqual([[workItem.id], true, `+ ${workItem.branch}`]);
  });

  it("leaves the removal of a changed worktree to git where the delete is not forced: git refuses to remove a file that arrived after the daemon's last read, its sentence is the answer, and the work item stays listed with its folder and its branch", async () => {
    const made = repository();
    const { c, url, workItem, session } = await withWorkItem(made);
    const loss = await lossOf(c, workItem.id);
    const held = heldGit(made.base, '[ "$1" = worktree ] && [ "$2" = remove ]');
    c.send({ type: "deleteWorkItem", requestId: 1, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [session.id], headless: [] } });
    await c.until(() => (held.waiting() ? true : undefined));
    writeFileSync(join(workItem.worktree, "arrived.txt"), "after the last read\n");
    held.release();
    expect((await c.message("error", (m) => m.requestId === 1)).message).toContain("contains modified or untracked files, use --force to delete it");
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), readFileSync(join(workItem.worktree, "arrived.txt"), "utf8"), git(made.repo, "branch", "--list", branchOf(workItem)).trim()]).toEqual([[workItem.id], "after the last read\n", `+ ${workItem.branch}`]);
  });

  it("deletes an archived work item, and takes a work item whose repository's folder is gone off the lists with nothing removed on disk", async () => {
    const made = repository();
    const { c, url, workItem, session } = await withWorkItem(made);
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: { panes: [session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 1);
    const loss = await lossOf(c, workItem.id);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 2);
    const after = await (await client(url)).message("ready");
    expect([after.workItems, after.archived, after.sessions, existsSync(workItem.worktree), git(made.repo, "branch", "--list", "owlery/*")]).toEqual([[], [], [], false, ""]);

    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Its repository goes", kind: "shell", cols: 80, rows: 24 });
    const left = await c.message("workItemCreated", (m) => m.requestId === 3);
    writeFileSync(join(left.workItem.worktree, "untracked.txt"), "kept\n");
    rmSync(made.repo, { recursive: true });
    const unreachable = await lossOf(c, left.workItem.id);
    expect(unreachable).toMatchObject({ branch: null, worktree: null, untracked: [], unreachable: true });
    // Nothing is named as lost, so the delete needs no force, and removes no file.
    c.send({ type: "deleteWorkItem", requestId: 4, id: left.workItem.id, stamp: unreachable.stamp, force: false, running: { panes: [left.session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 4);
    expect((await (await client(url)).message("ready")).workItems).toEqual([]);
    expect(pathsIn(left.workItem.worktree)).toEqual(["README.md", "untracked.txt"]);
  });

  it("runs a delete after a creation that is under way", async () => {
    const made = repository();
    const { c, workItem, session } = await withWorkItem(made);
    const loss = await lossOf(c, workItem.id);
    const held = heldGit(made.base);
    c.messages.length = 0;
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Under way", kind: "shell", cols: 80, rows: 24 });
    await c.until(() => (held.waiting() ? true : undefined));
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [session.id], headless: [] } });
    // A wait that measures time on purpose: a delete that did not wait would have ended the pane and removed the folder well within it: it reads git, ends a `sleep` and runs two git commands.
    await new Promise((r) => setTimeout(r, 1000));
    expect([c.messages.flatMap((m) => (m.type === "done" || m.type === "error" ? [m.requestId] : [])), existsSync(join(workItem.worktree, "README.md"))]).toEqual([[], true]);
    held.release();
    await c.message("workItemCreated", (m) => m.requestId === 1);
    await c.message("done", (m) => m.requestId === 2);
    // The delete removed the branch a rename gave the first, and the creation, which picked none, made none.
    expect(git(made.repo, "branch", "--list", "owlery/*").trim()).toBe("");
  });
});
