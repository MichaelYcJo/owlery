// layer: daemon
// The records place of a repository (`src/daemon/daemon-repositories.ts`):
// its plan and its setup, what the daemon reads of it at a repository's
// addition and at each pass over the branches, and the work items a plan
// that moves the check names. No case starts a pane. Every daemon runs on
// the fake adapter, on a temporary repository, and no case starts an agent.
// One case runs this tree's pull request check with `python3` on the
// repository its setup committed.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SUBJECT, workflowText } from "../src/daemon/records-place";
import { branchOf, commitFile, git, temporaryRepository } from "./repositories";
import { commitInspection, roundRecord } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { NO_RECORDS, cleanups, daemon, client } from "./daemon-run";
import { check, commitAll, routing, runsTheCheck } from "./pr-check-cases";
import { world } from "./worlds";

runsTheCheck(__filename);

/** The work item `Unread work` as `standing` builds it, built once for the file. */
const unreadWork = world(() => stageWorld("built", ["Unread work"]));
/** The work items `Refused work` and `Plain work`, built once for the file. */
const pairWork = world(() => stageWorld("built", ["Refused work", "Plain work"]));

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

  it("names a main checkout whose records stand in the earlier form, reads no record of it, answers planRecords with the move of its records and setUpRecords with that move's one commit, after which the repository carries AICD's root and no earlier one", async () => {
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
    expect((await c.message("inbox")).repositories[0]?.records).toEqual({ root: null, check: null, broadGate: null, olderCheck: null, earlier: "seal", inspectors: null, hotfix: null });
    c.send({ type: "planRecords", requestId: 2, id: 1, broadGate: "" });
    const { plan } = await c.message("recordsPlan");
    expect(plan).toMatchObject({ branch: "main", subject: "chore: move the work records and the pull request check to AICD's forms", blocked: null, move: null, proposedBroadGate: null, unread: [] });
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
    expect(inbox.repositories[0]?.records).toEqual({ root: "agentory", check: WORKFLOW, broadGate: "pnpm test", olderCheck: null, earlier: null, inspectors: { is: "unset" }, hotfix: { is: "unset", prefix: "hotfix/" } });
    expect(git(repo, "log", "-1", "--format=%s").trim()).toBe("chore: move the work records and the pull request check to AICD's forms");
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
    expect(inbox.repositories[0]?.records).toEqual({ root: "agentory", check: WORKFLOW, broadGate: "pnpm test", olderCheck: null, earlier: null, inspectors: { is: "unset" }, hotfix: { is: "unset", prefix: "hotfix/" } });
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "done", "inbox", "recordsPlan", "done", "inbox"]);
    expect(c.messages[4]).toEqual({ type: "done", requestId: 3 });
    expect(git(repo, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(git(repo, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n").filter((line) => line !== "")).toEqual([SUBJECT, WORKFLOW, "agentory/README.md", "agentory/config.json"]);
    expect(status(repo)).toBe("A  other.txt\n");
  });

  it("sets up a repository whose commit holds nothing at agentory/ and Owlery's workflow pinned at 0.10.1: the plan moves the workflow under the setup's subject, the one commit holds the root, whose README.md opens with the AICD line, and the workflow of the daemon's version, and this tree's check judges a work item declared there (S1 and S3 of #1480)", async () => {
    const made = repository();
    const { repo } = made;
    mkdirSync(join(repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(repo, WORKFLOW), workflowText("0.10.1"));
    git(repo, "add", WORKFLOW);
    git(repo, "commit", "--quiet", "-m", "ci: the check of 0.10.1");
    const before = git(repo, "rev-parse", "HEAD").trim();
    const { url } = await daemon({ worktreesRoot: made.root, version: "1.2.3", commitPollMs: 60_000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: repo });
    expect((await c.message("inbox")).repositories[0]?.records.olderCheck).toBe("0.10.1");
    c.send({ type: "planRecords", requestId: 2, id: 1, broadGate: "true" });
    const { plan } = await c.message("recordsPlan");
    expect(plan).toMatchObject({ subject: SUBJECT, blocked: null, move: { from: "0.10.1", to: "1.2.3", readsList: true, readsPrefix: true, readsAicd: true, readsRoot: false }, unread: [] });
    expect(plan.files.map((file) => [file.path, file.text === null])).toEqual([
      ["agentory/README.md", false],
      ["agentory/config.json", false],
      [WORKFLOW, false],
    ]);
    c.send({ type: "setUpRecords", requestId: 3, id: 1, broadGate: "true", stamp: plan.stamp });
    expect(await c.message("done", (m) => m.requestId === 3)).toEqual({ type: "done", requestId: 3 });
    expect(git(repo, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(git(repo, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n").filter((line) => line !== "")).toEqual([SUBJECT, WORKFLOW, "agentory/README.md", "agentory/config.json"]);
    expect([git(repo, "show", "HEAD:agentory/README.md").split("\n")[0], git(repo, "show", `HEAD:${WORKFLOW}`), status(repo)]).toEqual(["# What AICD keeps in agentory/", workflowText("1.2.3"), ""]);
    expect((await c.message("inbox", (m) => m.repositories[0]?.records.root !== null)).repositories[0]?.records).toMatchObject({ root: "agentory", check: WORKFLOW, olderCheck: null });
    // This tree's check, on a branch that declares a work item through the review chain and holds no round record, as a ready pull request and as a draft.
    git(repo, "checkout", "--quiet", "-b", "feature");
    mkdirSync(join(repo, "agentory", "threads", "1-x"), { recursive: true });
    writeFileSync(join(repo, "agentory", "threads", "1-x", "routing.md"), routing("1-x", "feature"));
    commitAll(repo, "feat: declare the work item", "1-x");
    const ready = check(made, "ready");
    expect([ready.exit, ready.output]).toEqual([1, expect.stringContaining("agentory/threads/1-x/routing.md:0  declares `through the review chain` and agentory/threads/1-x/trail/rounds/ holds no `round-N.md`")]);
    expect(check(made, "draft").exit).toBe(0);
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

  it("reads what a repository holds of the records place at its addition and in the pass that reads the branches, from the working tree, the list of accepted inspectors among it, and a daemon given no version refuses the plan", async () => {
    const made = repository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), "# What IADD keeps in agentory/\n");
    const { url } = await daemon({ worktreesRoot: made.root, commitPollMs: 30 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: made.repo });
    // Not committed: the place is read from the working tree.
    expect((await c.message("inbox")).repositories[0]?.records).toEqual({ root: "agentory", check: null, broadGate: null, olderCheck: null, earlier: null, inspectors: { is: "unset" }, hotfix: { is: "unset", prefix: "hotfix/" } });
    writeFileSync(join(made.repo, "agentory", "config.json"), JSON.stringify({ "Broad gate": "make check" }));
    expect((await c.message("inbox", (m) => m.repositories[0]?.records.broadGate !== null)).repositories[0]?.records).toEqual({ root: "agentory", check: null, broadGate: "make check", olderCheck: null, earlier: null, inspectors: { is: "unset" }, hotfix: { is: "unset", prefix: "hotfix/" } });
    // A client that connects later is told the same in its `ready`.
    expect((await (await client(url)).message("ready")).repositories[0]?.records).toEqual({ root: "agentory", check: null, broadGate: "make check", olderCheck: null, earlier: null, inspectors: { is: "unset" }, hotfix: { is: "unset", prefix: "hotfix/" } });
    // A list of accepted inspectors written into the working tree is sent once read (acceptance row 12 of #352, H6).
    writeFileSync(join(made.repo, "agentory", "config.json"), JSON.stringify({ "Broad gate": "make check", "Accepted inspectors": ["owl-chain", "strict-1"] }));
    expect((await c.message("inbox", (m) => m.repositories[0]?.records.inspectors?.is === "listed")).repositories[0]?.records.inspectors).toEqual({ is: "listed", names: ["owl-chain", "strict-1"] });
    c.send({ type: "planRecords", requestId: 2, id: 1, broadGate: "" });
    expect(await c.message("error", (m) => m.requestId === 2)).toMatchObject({ message: "This build of Owlery names no version, so it cannot write the workflow of the pull request check." });
  });

  it("reads the records place of a repository whose working tree holds a root that opens with the AICD line, as the daemon does one that opens with the IADD line (S2 of #1448)", async () => {
    const made = repository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), "# What AICD keeps in agentory/\n");
    const { url } = await daemon({ worktreesRoot: made.root, commitPollMs: 60_000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: made.repo });
    expect((await c.message("inbox")).repositories[0]?.records).toEqual({ root: "agentory", check: null, broadGate: null, olderCheck: null, earlier: null, inspectors: { is: "unset" }, hotfix: { is: "unset", prefix: "hotfix/" } });
  });

  it("reads the records place of a repository a creation adds, so the inbox that lists the repository says what it holds", async () => {
    const made = repository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), "# What IADD keeps in agentory/\n");
    const { url } = await daemon({ worktreesRoot: made.root, commitPollMs: 60_000 });
    const c = await client(url);
    await c.message("ready");
    // The creation names no kind of pane, so it opens none.
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "First", cols: 80, rows: 24 });
    expect((await c.message("inbox")).repositories[0]?.records).toEqual({ root: "agentory", check: null, broadGate: null, olderCheck: null, earlier: null, inspectors: { is: "unset" }, hotfix: { is: "unset", prefix: "hotfix/" } });
  });

  it("tells the window that a repository's check is older than the daemon: the version Owlery's workflow in the main checkout pins, read again in the pass that reads the branches, and none once it pins the daemon's version or once it is gone, though AgenticSeal's hygiene.yml stands in its place", async () => {
    const made = repository();
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, WORKFLOW), workflowText("1.2.2"));
    const { url } = await daemon({ worktreesRoot: made.root, version: "1.2.3", commitPollMs: 30 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: made.repo });
    expect((await c.message("inbox")).repositories[0]?.records).toEqual({ root: null, check: WORKFLOW, broadGate: null, olderCheck: "1.2.2", earlier: null, inspectors: null, hotfix: null });
    writeFileSync(join(made.repo, WORKFLOW), workflowText("1.2.3"));
    expect((await c.message("inbox", (m) => m.repositories[0]?.records.olderCheck === null)).repositories[0]?.records).toEqual({ root: null, check: WORKFLOW, broadGate: null, olderCheck: null, earlier: null, inspectors: null, hotfix: null });
    rmSync(join(made.repo, WORKFLOW));
    const hygiene = join(made.repo, ".github", "workflows", "hygiene.yml");
    writeFileSync(hygiene, 'jobs:\n  hygiene:\n    steps:\n      - run: |\n          git clone --branch v1.2.2 \\\n          || git clone --branch release/v1.2.2 \\\n          python3 "$RUNNER_TEMP/agentic/skills/code-review/scripts/chain_check.py"\n');
    const read = await c.message("inbox", (m) => m.repositories[0]?.records.check === null);
    expect(read.repositories[0]?.records).toEqual({ root: null, check: null, broadGate: null, olderCheck: null, earlier: null, inspectors: null, hotfix: null });
  });

  it("names, in a plan that moves the check, each work item of the repository whose records at its branch's head the daemon's readers refuse, by its id and title with the reader's sentence, and not one whose head holds no records; a plan that moves nothing names none", async () => {
    const NAME = "1795696248-refused-records";
    const { made, c, workItems } = await standing(cleanups, ["Refused work", "Plain work"], { world: pairWork, version: "1.2.3", commitPollMs: 50 });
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
    expect([moving.plan.move, moving.plan.blocked]).toEqual([{ from: "1.2.2", to: "1.2.3", readsList: true, readsPrefix: true, readsAicd: true, readsRoot: true }, null]);
    expect(moving.plan.unread).toEqual([{ id: a.id, title: "Refused work", why: expect.stringMatching(new RegExp(`^the reader refuses line 4 of ${record.replace(/\./gu, "\\.")}: `, "u")) }]);
  });

  it("names, in a plan that moves the check, a work item whose records git could not read at its branch's head, with git's words, so the dialog does not say that the readers refuse none", async () => {
    const NAME = "1795696248-unreadable-records";
    const { made, c, workItems } = await standing(cleanups, ["Unread work"], { world: unreadWork, version: "1.2.3", commitPollMs: 50 });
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
    expect([moving.plan.move, moving.plan.blocked]).toEqual([{ from: "1.2.2", to: "1.2.3", readsList: true, readsPrefix: true, readsAicd: true, readsRoot: true }, null]);
    // Git's words for the broken link differ between git's versions, so the case reads them from the same git, by the command the daemon's reading of the records runs first (`filesAt`).
    const said = spawnSync("git", ["ls-tree", "-z", "--name-only", head, "--", `agentory/threads/${NAME}/trail/rounds/`], { cwd: a.worktree, encoding: "utf8" }).stderr.trim();
    expect(said).toMatch(/^fatal: /u);
    expect(moving.plan.unread).toEqual([{ id: a.id, title: "Unread work", why: `Owlery could not read these records, so whether the moved check refuses them is not known: ${said}` }]);
  });

  it("names, in a plan that moves the check, a work item whose worktree's folder is gone after the daemon read its branch's head, with the sentence that the folder is gone, though the branch still holds its records", async () => {
    const NAME = "1795696248-records-of-a-gone-folder";
    const { made, c, workItems } = await standing(cleanups, ["Unread work"], { world: unreadWork, version: "1.2.3", commitPollMs: 50 });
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
    expect(moving.plan.move).toEqual({ from: "1.2.2", to: "1.2.3", readsList: true, readsPrefix: true, readsAicd: true, readsRoot: true });
    expect(moving.plan.unread).toEqual([{ id: a.id, title: "Unread work", why: `Owlery could not read these records, so whether the moved check refuses them is not known: the folder of work item ${String(a.id)} is gone: ${a.worktree}` }]);
  });

  it("names, in a plan that moves the check, a work item with a branch whose head the daemon holds no reading of, with the sentence that its records were not read, so the dialog does not say that the readers refuse none", async () => {
    const { made, c, workItems } = await standing(cleanups, ["Unread work"], { world: unreadWork, version: "1.2.3", commitPollMs: 50 });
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
    expect(moving.plan.move).toEqual({ from: "1.2.2", to: "1.2.3", readsList: true, readsPrefix: true, readsAicd: true, readsRoot: true });
    expect(moving.plan.unread).toEqual([{ id: a.id, title: "Unread work", why: "Owlery has not read this work item's branch yet, so its records were not read, and whether the moved check refuses them is not known." }]);
  });
});
