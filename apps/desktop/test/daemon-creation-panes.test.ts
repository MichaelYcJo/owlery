// layer: pty
// The panes a creation and a start open in a work item
// (`src/daemon/daemon-creation.ts`): the pane a creation that names a kind
// opens in its worktree and the fields it carries, the pane a start opens,
// one that continues the latest conversation, the command each is asked
// for, the panes a restart does not keep, and the issue's record each pane
// of a work item made from an issue is started with. Each case reads a
// pane's output, its start or its listing, so it needs this layer; the
// creation with no pane and the refusals of a start end to end stand in
// `daemon-creation.test.ts` and `daemon-creation-issues.test.ts`, and each
// refusal of a start is a call of `src/daemon/work-item-start.ts` in
// `work-item-start.test.ts`. Every
// daemon runs on the fake adapter, on a temporary repository, and no case
// starts an agent.
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon } from "../src/daemon/daemon";
import type { PaneStart } from "../src/daemon/daemon-panes";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { SYSTEM_DEFAULT_ID } from "../src/shared/protocol-accounts";
import { MARKER } from "../src/shared/protocol-repository";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { git, temporaryRepository } from "./repositories";
import { ASLEEP, TOKEN, NO_STATE, NO_MARKS, NOTHING_NEW, SESSION_FIELDS, WORK_ITEM_FIELDS, UNSET, NO_RECORD, NOTHING_RECORDED, FIRST_BLOCK, cleanups, daemon, client, branchedByRename, daemonWithWorkItem, withDirectory, paneWorkWorld, parkedByHand, listsRead, refusedCommand, REFUSED_START } from "./daemon-run";
import { NOW, create, picking } from "./creation-issues-cases";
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
    expect(created.workItem).toEqual({ id: 1, title: "Fix the login bug", repoId: 1, repo, repoName: "project", ...UNSET, folderRemoved: null, accountId: null, machineWait: null, wordOwed: null, routeOwed: null, branchOwed: null, branchUnfinished: null, branchGone: null, paneStage: null, handHeld: null, lineComments: 0, unsavedEdit: null, ...NO_RECORD, recorded: NOTHING_RECORDED, inspection: null, branchHead: baseCommit, cameBack: null, took: null, roles: null, skeleton: null, workflow: { name: "owl-chain", inspector: "owl-chain" }, buildCommits: 0, buildTaken: false, built: false, buildOwed: false, noRecords: true, hotfix: null, pushHooks: null, branch: null, ownsBranch: false, worktree, createdAt: 1234, baseCommit, baseBranch: "main", ports: FIRST_BLOCK, ...NOTHING_NEW });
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

  it("creates the work item whole where the system refuses its first pane's process, lists the pane ended, and says why in it", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ commandFor: refusedCommand, worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Refused", kind: "claude", cols: 80, rows: 24 });
    const created = await c.message("workItemCreated", (m) => m.requestId === 1);
    expect(created.session).toEqual({ id: created.session.id, kind: "claude", alive: false, workItemId: created.workItem.id, accountId: null, signsIn: null, ...NO_MARKS, ...NO_STATE });
    // The lists that follow the answer carry both, so no second press of Create is asked for.
    const listed = await c.message("inbox", (m) => m.workItems.some((item) => item.id === created.workItem.id));
    expect(listed.sessions).toEqual([created.session]);
    c.send({ type: "attach", id: created.session.id });
    expect((await c.message("replay")).data).toBe(`\r\n[the pane could not start: ${REFUSED_START}]\r\n`);
    c.send({ type: "close", id: created.session.id });
    await c.message("inbox", (m) => m.sessions.length === 0 && m.workItems.length === 1);
  });

  it("carries, from its creation, the workflow and the inspector module the commit it starts from chooses, by the key of the repository's `config.json` (H6 of #350)", async () => {
    const { repo, root } = repository();
    mkdirSync(join(repo, "agentory", "workflows"), { recursive: true });
    writeFileSync(join(repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(repo, "agentory", "config.json"), '{ "Workflow": "team" }\n');
    writeFileSync(join(repo, "agentory", "workflows", "team.json"), '{ "inspector": "checks" }\n');
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "chore: choose the workflow team");
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Chosen", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated")).workItem.workflow).toEqual({ name: "team", inspector: "checks" });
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
    // A verdict, which the case's own commit below holds, so that what the records say of the chain carries one.
    writeFileSync(join(directory, "inspection.md"), `\`\`\`iadd\ntarget: ${"a".repeat(40)} against main\nVerdict: withheld reason: The suite failed.\n\`\`\`\n`);
    expect(Object.keys(created).sort()).toEqual(["requestId", "session", "type", "workItem"]);
    // The work item of `workItemCreated` carries no line state: the lists that follow it carry the work item with one.
    expect(Object.keys(created.workItem).sort()).toEqual(WORK_ITEM_FIELDS.filter((key) => key !== "state"));
    expect(Object.keys(created.session).sort()).toEqual(SESSION_FIELDS);
    expect(Object.keys(created.workItem.changes!).sort()).toEqual(["added", "files", "list", "removed"]);
    // The daemon commits the reversal, so the lists carry a commit and a changed file. The case's own commit waits for it, since two commits of one worktree do not run at once.
    await c.message("inbox", (m) => m.workItems[0]?.commits?.length === 1);
    writeFileSync(join(created.workItem.worktree, "one.txt"), "one\n");
    git(created.workItem.worktree, "add", "one.txt", join(directory, "inspection.md"));
    git(created.workItem.worktree, "commit", "--quiet", "-m", "add one");
    const inbox = await c.message("inbox", (m) => m.workItems[0]?.commits?.length === 2 && m.workItems[0].recorded?.verdict != null);
    // A look, so that `ready` carries one; the `attach` after it is answered once the daemon has handled both.
    c.send({ type: "looked" });
    c.send({ type: "attach", id: created.session.id });
    await c.message("replay");
    const ready = await (await client(url)).message("ready");
    expect(Object.keys(ready).sort()).toEqual(["accounts", "agentNotice", "answersUnknown", "archived", "budgets", "defaultAccountId", "handsLimits", "headless", "lastLook", "paneKinds", "refreshesUsage", "releases", "repositories", "sessions", "stageModels", "type", "workItems"]);
    expect(Object.keys(ready.repositories[0]!).sort()).toEqual(["accountId", "chain", "customName", "defaultBase", "folder", "groups", "hidden", "icon", "id", "name", "personMerges", "readyWorktree", "records", "settlesReleases", "setupApproved", "setupOwn"]);
    expect(Object.keys(ready.repositories[0]!.records).sort()).toEqual(["broadGate", "check", "earlier", "hotfix", "inspectors", "olderCheck", "root"]);
    expect(Object.keys(ready.repositories[0]!.chain).sort()).toEqual(["owl"]);
    expect(Object.keys(ready.lastLook!).sort()).toEqual(["at", "sessions", "workItems"]);
    expect(Object.keys(ready.paneKinds[0]!).sort()).toEqual(["accounts", "continues", "kind", "label", "reportsState"]);
    expect(Object.keys(inbox).sort()).toEqual(["archived", "releases", "repositories", "sessions", "type", "workItems"]);
    for (const lists of [inbox, ready, ready.lastLook!]) {
      // The look keeps no account a pane was launched under, as it keeps none set on a work item, nor the name and the colour of a pane's tab.
      expect(Object.keys(lists.sessions[0]!).sort()).toEqual(lists === ready.lastLook ? SESSION_FIELDS.filter((key) => key !== "accountId" && key !== "signsIn" && key !== "name" && key !== "colour") : SESSION_FIELDS);
      const workItem = lists.workItems[0]!;
      // The look keeps nothing of what the records say of the chain, of the issue the work item was picked from or of the steps left for the person, nor the account set on the work item, nor what a heavy command or a word of the person's waits for, nor whether Owlery made its branch or why it did not, nor the stage a pane's session runs, nor the work its branch took from another work item's branch, nor the head the inspection was read at, nor what came back on a way back, nor who plans and who builds it, nor how many commits of its own change a path outside its records or whether the base took one, nor whether it holds a build, nor that its branch holds no records root, nor when an archive removed its folder, nor the ports it holds, nor where the repository's push hook ran, nor the path of its unsaved edit, and keeps the inspection reading the lists carried.
      expect(Object.keys(workItem).sort()).toEqual(lists === ready.lastLook ? WORK_ITEM_FIELDS.filter((key) => key !== "recorded" && key !== "issue" && key !== "steps" && key !== "accountId" && key !== "machineWait" && key !== "wordOwed" && key !== "routeOwed" && key !== "branchOwed" && key !== "branchUnfinished" && key !== "branchGone" && key !== "ownsBranch" && key !== "paneStage" && key !== "handHeld" && key !== "lineComments" && key !== "unsavedEdit" && key !== "hotfix" && key !== "took" && key !== "branchHead" && key !== "cameBack" && key !== "roles" && key !== "skeleton" && key !== "workflow" && key !== "buildCommits" && key !== "buildTaken" && key !== "built" && key !== "buildOwed" && key !== "noRecords" && key !== "folderRemoved" && key !== "ports" && key !== "pushHooks") : WORK_ITEM_FIELDS);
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
    await second.message("ready");
    const lists = await listsRead(second);
    const read = { aheadOfBase: 2, newCommits: 2, commits: [expect.objectContaining({ subject: "two" }), expect.objectContaining({ subject: "one" })] };
    // A read of the two commits, the first daemon's or this one's, finds them in a worktree with no branch and queues the making of its branch (`daemon-reads.ts#ReadsSubject.branchUp`), which can end before these lists or after them, so the branch is not read here.
    expect(lists.workItems.map(({ aheadOfBase, newCommits, commits }) => ({ aheadOfBase, newCommits, commits }))).toEqual([read]);
    expect(lists.workItems[0]).toMatchObject({ id: workItem.id, repoName: "project", baseBranch: "main" });
    // Sessions do not outlive the daemon.
    expect(lists.sessions).toEqual([]);
    // Either order comes to the work item on the branch made at the two commits, which these lists or a later message list once it is made. Neither commit changes a path, so neither is a commit of a build's.
    const listed = (): unknown => second.messages.slice(second.messages.indexOf(lists)).flatMap((m) => (m.type === "inbox" ? m.workItems : [])).find((item) => item.branch === "owlery/outlives-the-daemon");
    expect(await second.until(listed)).toEqual({ ...workItem, branch: "owlery/outlives-the-daemon", ownsBranch: true, ...read, branchHead: git(workItem.worktree, "rev-parse", "HEAD").trim(), buildCommits: 0, state: ASLEEP });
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
      ["shell", first.id, { continueLatest: false, folder: workItem.worktree, base: "main", route: null, accountId: SYSTEM_DEFAULT_ID, mainCheckout: workItem.repo, accountDir: null, ports: FIRST_BLOCK }],
      ["claude", session.id, { continueLatest: true, folder: workItem.worktree, base: "main", route: null, accountId: SYSTEM_DEFAULT_ID, mainCheckout: workItem.repo, accountDir: null, ports: FIRST_BLOCK }],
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
    expect(asked).toEqual([["claude", session.id, { continueLatest: false, folder: workItem.worktree, base: workItem.baseBranch, route: null, accountId: SYSTEM_DEFAULT_ID, mainCheckout: workItem.repo, accountDir: null, ports: FIRST_BLOCK }]]);
  });
});

describe("a work item made from an issue", () => {
  it("starts each pane of a work item made from an issue with the issue's number and the path of the issue.md its creation committed, its first pane among them, and names none for a work item made with no issue or once the reader refuses the record (scenario 12, #399)", async () => {
    const starts: PaneStart[] = [];
    const { repo, root, c } = await picking(true, { commitPollMs: 100, commandFor: (_kind, _id, start) => (starts.push(start), { command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    // Each creation names the kind `shell`, so its first pane starts with it.
    c.send(create(repo, 1, { kind: "shell" }));
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const issueRecord = { number: 7, path: `agentory/threads/${String(Math.floor(NOW / 1000))}-start-from-an-issue/issue.md` };
    expect(starts.map((start) => start.issueRecord)).toEqual([issueRecord]);
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    await c.message("started", (m) => m.requestId === 2);
    expect(starts.at(-1)?.issueRecord).toEqual(issueRecord);
    // A work item made with no issue names no record, so its starts compare as they did before.
    c.send(create(repo, 3, { title: "Made with no issue", issues: undefined, kind: "shell" }));
    await c.message("workItemCreated", (m) => m.requestId === 3);
    expect("issueRecord" in (starts.at(-1) ?? {})).toBe(false);
    // A record the reader refuses names no issue, so a later pane is told of none.
    writeFileSync(join(root, "project", "start-from-an-issue", issueRecord.path), "# Issue\n");
    await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.issue === null));
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id });
    await c.message("started", (m) => m.requestId === 4);
    expect("issueRecord" in (starts.at(-1) ?? {})).toBe(false);
  });
});
