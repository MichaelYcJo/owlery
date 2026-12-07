// layer: pty
// The creation of a work item (`src/daemon/daemon-creation.ts`): its
// worktree, its base, its branch and its name, the plan a creation would
// follow, the start of a pane in it, and the fetch of a base. Every daemon
// runs on the fake adapter, on a temporary repository, and no case starts
// an agent. A work item made from an issue stands in
// `daemon-creation-issues.test.ts`.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon } from "../src/daemon/daemon";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { generateName } from "../src/shared/names";
import { commitFile, git, runs, temporaryRepository, unansweringOrigin } from "./repositories";
import { standIn } from "./stand-ins";
import { ASLEEP, TOKEN, NO_STATE, NO_MARKS, NOTHING_NEW, SESSION_FIELDS, WORK_ITEM_FIELDS, UNSET, NO_RECORD, NOTHING_RECORDED, FIRST_BLOCK, cleanups, daemon, client, heldGit, standingIn, clone, branchedByRename, daemonWithWorkItem, withDirectory, paneWorkWorld, parkedByHand } from "./daemon-run";
import { STATE_MS, until } from "./waits";
import { world } from "./worlds";

/** The world of `daemonWithWorkItem`, built once for this file. */
const paneWork = world(paneWorkWorld);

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
    expect(created.workItem).toEqual({ id: 1, title: "Fix the login bug", repoId: 1, repo, repoName: "project", ...UNSET, folderRemoved: null, accountId: null, machineWait: null, wordOwed: null, routeOwed: null, paneStage: null, lineComments: 0, ...NO_RECORD, recorded: NOTHING_RECORDED, inspection: null, took: null, roles: null, skeleton: null, buildCommits: 0, hotfix: null, branch: null, ownsBranch: false, worktree, createdAt: 1234, baseCommit, baseBranch: "main", ports: FIRST_BLOCK, ...NOTHING_NEW });
    expect(created.session).toEqual({ id: created.session.id, kind: "claude", alive: true, workItemId: 1, accountId: 0, signsIn: null, ...NO_MARKS, ...NO_STATE });
    expect(git(repo, "worktree", "list", "--porcelain")).toContain(`worktree ${worktree}\nHEAD ${baseCommit}\ndetached\n`);
    expect([branches(), git(worktree, "branch", "--show-current").trim()]).toEqual([before, ""]);
    // The creating client receives the pane's output, as with a pane it started.
    await c.until(() => (c.messages.some((m) => m.type === "output" && m.id === created.session.id && m.data.includes(`cwd=${worktree}\r`)) ? true : undefined));
    const later = await client(url);
    const ready = await later.message("ready");
    expect(ready.workItems).toEqual([{ ...created.workItem, state: ASLEEP }]);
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
    // The work item of `workItemCreated` carries no line state: the lists that follow it carry the work item with one.
    expect(Object.keys(created.workItem).sort()).toEqual(WORK_ITEM_FIELDS.filter((key) => key !== "state"));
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
    expect(Object.keys(ready.repositories[0]!.records).sort()).toEqual(["broadGate", "check", "earlier", "hotfix", "inspectors", "olderCheck", "root"]);
    expect(Object.keys(ready.repositories[0]!.chain).sort()).toEqual(["owl"]);
    expect(Object.keys(ready.lastLook!).sort()).toEqual(["at", "sessions", "workItems"]);
    expect(Object.keys(ready.paneKinds[0]!).sort()).toEqual(["accounts", "continues", "kind", "label", "reportsState"]);
    expect(Object.keys(inbox).sort()).toEqual(["archived", "repositories", "sessions", "type", "workItems"]);
    for (const lists of [inbox, ready, ready.lastLook!]) {
      // The look keeps no account a pane was launched under, as it keeps none set on a work item, nor the name and the colour of a pane's tab.
      expect(Object.keys(lists.sessions[0]!).sort()).toEqual(lists === ready.lastLook ? SESSION_FIELDS.filter((key) => key !== "accountId" && key !== "signsIn" && key !== "name" && key !== "colour") : SESSION_FIELDS);
      const workItem = lists.workItems[0]!;
      // The look keeps nothing of what the records say of the chain, of the issue the work item was picked from or of the steps left for the person, nor the account set on the work item, nor what a heavy command or a word of the person's waits for, nor whether Owlery made its branch, nor the stage a pane's session runs, nor the work its branch took from another work item's branch, nor who plans and who builds it, nor how many of its commits are not the records' alone, nor when an archive removed its folder, nor the ports it holds, and keeps the inspection reading the lists carried.
      expect(Object.keys(workItem).sort()).toEqual(lists === ready.lastLook ? WORK_ITEM_FIELDS.filter((key) => key !== "recorded" && key !== "issue" && key !== "steps" && key !== "accountId" && key !== "machineWait" && key !== "wordOwed" && key !== "routeOwed" && key !== "ownsBranch" && key !== "paneStage" && key !== "lineComments" && key !== "hotfix" && key !== "took" && key !== "roles" && key !== "skeleton" && key !== "buildCommits" && key !== "folderRemoved" && key !== "ports") : WORK_ITEM_FIELDS);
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
    expect(await second.until(listed)).toEqual({ ...workItem, branch: "owlery/outlives-the-daemon", ownsBranch: true, ...read, buildCommits: 2, state: ASLEEP });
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
      ["shell", first.id, { continueLatest: false, folder: workItem.worktree, base: "main", route: null, accountDir: null, ports: FIRST_BLOCK }],
      ["claude", session.id, { continueLatest: true, folder: workItem.worktree, base: "main", route: null, accountDir: null, ports: FIRST_BLOCK }],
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
    expect(asked).toEqual([["claude", session.id, { continueLatest: false, folder: workItem.worktree, base: workItem.baseBranch, route: null, accountDir: null, ports: FIRST_BLOCK }]]);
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

describe("the fetch of a base", () => {
  /** Waits until no process of these ids runs. */
  const ended = (pids: number[]): Promise<true> => until(() => (pids.some(runs) ? undefined : true), "the end of the stand-in's processes", { read: () => pids.filter(runs) });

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
    // As in the fetch's own case (`worktree-bases.test.ts`, issue #202): under load git may not have started its
    // transport when the wait passes, and the stand-in then records no start. Each attempt has a clone and a daemon of
    // its own, whose wait is three times the last one's, so the stand-in's end is asserted in the attempt where git
    // started it.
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
      // The answer comes after the wait, so the bound is twice the wait where that is longer than the one bound, as in the last attempt.
      await c.until(() => (c.messages.some((m) => m.type === "baseFetched") ? true : undefined), Math.max(STATE_MS, 2 * waitMs));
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
    await ended(started);
    // The layer's case limit, `CASE_MS` of `scripts/state-bound.mjs`, is past the three waits and the bound of the last attempt's wait for the answer, since a wait that runs out fails the case where it stands.
  });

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
    await ended(remote.started());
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
