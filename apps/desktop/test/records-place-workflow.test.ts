// layer: process
// Owlery's workflow of the pull request check, which a setup of the place for
// work records writes (`src/daemon/records-place.ts`): the older version a
// checkout's workflow pins, a folder on the owl chain, and the move of the
// check to a newer version, each in a temporary repository. What the workflow
// fetches and runs, the version its text pins and this repository's own
// workflow stand in `records-place-workflow-text.test.ts`.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { FIRST_AICD_ROOT_VERSION, SUBJECT, moveSubject, onOwlChain, planRecords, readRecordsPlace, setUpRecords, workflowText } from "../src/daemon/records-place";
import { MARKER } from "../src/shared/protocol-repository";
import { FIRST_LIST_VERSION } from "../src/daemon/accepted-inspectors";
import { LIST_INPUTS } from "./accepted-inspectors-cases";
import { FIRST_PREFIX_VERSION } from "../src/daemon/hotfix-prefix";
import { FIRST_AICD_VERSION } from "../src/daemon/chain/record-names";
import { PREFIX_INPUTS } from "./hotfix-prefix-cases";
import { commitFile, git, temporaryClone } from "./repositories";
import { standIn } from "./stand-ins";
import { cleanups, commitAll, differs, earlierWorkflow, head, PLUGIN_CHECK, repository, status, tree, VERSION, WORKFLOW, write } from "./records-place-cases";

describe("the records place", () => {
  afterEach(() => {
    for (const cleanup of cleanups.splice(0).reverse()) cleanup();
  });

  it("reads an older check from Owlery's workflow in the working tree, committed or not: the version it pins where that is older than the one given, and none for the same version, a newer one, no version given and a workflow whose version line is not read", () => {
    const repo = repository();
    expect(readRecordsPlace(repo, VERSION).olderCheck).toBeNull();
    write(repo, WORKFLOW, workflowText("1.2.2"));
    expect(readRecordsPlace(repo, VERSION)).toEqual({ root: null, check: WORKFLOW, broadGate: null, olderCheck: "1.2.2", inspectors: null, hotfix: null });
    expect(readRecordsPlace(repo, "1.2.2").olderCheck).toBeNull();
    expect(readRecordsPlace(repo, "1.2.1").olderCheck).toBeNull();
    expect(readRecordsPlace(repo).olderCheck).toBeNull();
    write(repo, WORKFLOW, workflowText("1.2.2").replace("--branch v1.2.2 \\", "--branch main \\"));
    expect(readRecordsPlace(repo, VERSION).olderCheck).toBeNull();
  });

  it("reads a folder as on the owl chain where Owlery's workflow stands in it, committed or not, and as on none where AgenticSeal's check stands alone, where a project's own hygiene.yml does, and where no workflow does", () => {
    const repo = repository();
    expect(onOwlChain(repo)).toBe(false);
    write(repo, ".github/workflows/hygiene.yml", `name: hygiene\n${PLUGIN_CHECK}`);
    expect(onOwlChain(repo)).toBe(false);
    write(repo, ".github/workflows/hygiene.yml", "name: hygiene\njobs:\n  lint:\n    steps:\n      - run: npm run lint\n");
    expect(onOwlChain(repo)).toBe(false);
    // The folder is read as it stands, so a branch that installs the workflow carries the chain before its commit.
    write(repo, WORKFLOW, workflowText(VERSION));
    expect(onOwlChain(repo)).toBe(true);
    // A folder that does not stand holds no workflow.
    expect(onOwlChain(join(repo, "absent"))).toBe(false);
  });

  /** Commits in the repository a whole records place whose workflow is the one a setup of `version` writes, or the text given. */
  const placed = (repo: string, version: string, workflow: string = workflowText(version)): void => {
    write(repo, "agentory/README.md", `${MARKER}\n`);
    write(repo, "agentory/config.json", '{ "Broad gate": "make check" }\n');
    write(repo, WORKFLOW, workflow);
    commitAll(repo, `chore: the records place of ${version}`);
  };

  it("offers the move of the check where the commit holds every part of the place and its workflow pins an older version: the plan writes the workflow alone, whole, for the version given, carries the move under the move's subject, and writes nothing; the same version and a newer one move nothing", async () => {
    const repo = repository();
    placed(repo, "1.2.2");
    const before = [head(repo), tree(repo)];
    const plan = await planRecords(repo, "", VERSION);
    expect(plan.blocked).toBeNull();
    expect(plan.files).toEqual([
      { path: "agentory/README.md", text: null },
      { path: "agentory/config.json", text: null },
      { path: WORKFLOW, text: workflowText(VERSION) },
    ]);
    expect(plan.move).toEqual({ from: "1.2.2", to: VERSION, readsList: true, readsPrefix: true, readsAicd: true, readsRoot: true });
    expect(plan.subject).toBe(moveSubject(VERSION));
    expect(plan.subject).toBe("chore: move the pull request check to Owlery 1.2.3");
    expect(plan.proposedBroadGate).toBeNull();
    expect([head(repo), tree(repo)]).toEqual(before);
    expect(status(repo)).toBe("");
    // The stamp covers the move: a plan for another version is another.
    expect((await planRecords(repo, "", "1.2.4")).stamp).not.toBe(plan.stamp);
    for (const version of ["1.2.2", "1.2.1"]) {
      const kept = await planRecords(repo, "", version);
      expect([kept.files.map((file) => file.text), kept.move, kept.subject, kept.blocked]).toEqual([[null, null, null], null, SUBJECT, null]);
    }
  });

  it("offers the move of the check from a workflow a build before #1122 wrote, whose clone step falls back to the branch named for its pinned version: the window reads that version as the older check, and the plan writes the workflow for the version given, which falls back to release/next (A3 of #1122)", async () => {
    const repo = repository();
    placed(repo, "1.2.2", earlierWorkflow("1.2.2"));
    expect(git(repo, "show", `HEAD:${WORKFLOW}`)).toContain("--branch release/v1.2.2 \\\n");
    expect(readRecordsPlace(repo, VERSION).olderCheck).toBe("1.2.2");
    const plan = await planRecords(repo, "", VERSION);
    expect([plan.blocked, plan.move, plan.subject]).toEqual([null, { from: "1.2.2", to: VERSION, readsList: true, readsPrefix: true, readsAicd: true, readsRoot: true }, moveSubject(VERSION)]);
    expect(plan.files.map((file) => file.text)).toEqual([null, null, workflowText(VERSION)]);
    expect(plan.files[2]?.text).toContain("|| git clone --quiet --depth 1 --branch release/next \\\n");
  });

  it("reads the list of accepted inspectors of the root's `config.json` in the working tree as the window is sent it, for each input the pull request check's reader reads, none where no root stands; and says of a move whether the check of the version it moves from reads the list (acceptance rows 12 and 15 of #352, H6)", async () => {
    const repo = repository();
    expect(readRecordsPlace(repo, VERSION).inspectors).toBeNull();
    write(repo, "agentory/README.md", `${MARKER}\n`);
    const shown = LIST_INPUTS.map(({ text }) => {
      if (text === null) rmSync(join(repo, "agentory", "config.json"), { force: true });
      else write(repo, "agentory/config.json", text);
      return readRecordsPlace(repo, VERSION).inspectors;
    });
    expect(shown.map((inspectors) => (inspectors?.is === "listed" ? inspectors.names : inspectors?.is === "unread" ? inspectors.says !== "" : inspectors?.is))).toEqual(LIST_INPUTS.map(({ names, unread }) => names ?? (unread === null ? "unset" : true)));
    for (const [pinned, readsList] of [["0.3.9", false], [FIRST_LIST_VERSION, true]] as const) {
      const moved = repository();
      placed(moved, pinned);
      expect((await planRecords(moved, "", VERSION)).move).toEqual({ from: pinned, to: VERSION, readsList, readsPrefix: false, readsAicd: false, readsRoot: false });
    }
  });

  it("reads the hotfix prefix of the root's `config.json` in the working tree as the window is sent it, for each input the pull request check's reader reads, none where no root stands; and says of a move whether the check of the version it moves from reads the prefix (acceptance rows 5 and 12 of #64)", async () => {
    const repo = repository();
    expect(readRecordsPlace(repo, VERSION).hotfix).toBeNull();
    write(repo, "agentory/README.md", `${MARKER}\n`);
    const shown = PREFIX_INPUTS.map(({ text }) => {
      if (text === null) rmSync(join(repo, "agentory", "config.json"), { force: true });
      else write(repo, "agentory/config.json", text);
      return readRecordsPlace(repo, VERSION).hotfix;
    });
    expect(shown.map((hotfix) => (hotfix?.is === "unread" ? hotfix.says !== "" : hotfix?.is === "none" ? null : hotfix?.prefix))).toEqual(PREFIX_INPUTS.map(({ prefix, unread }) => (unread === null ? prefix : true)));
    // The window is sent the sentence of a value that does not read, and not which case it is.
    for (const hotfix of shown.filter((each) => each?.is === "unread")) expect(Object.keys(hotfix ?? {}).sort()).toEqual(["is", "says"]);
    for (const [pinned, readsPrefix] of [[FIRST_LIST_VERSION, false], [FIRST_PREFIX_VERSION, true]] as const) {
      const moved = repository();
      placed(moved, pinned);
      expect((await planRecords(moved, "", VERSION)).move).toMatchObject({ from: pinned, to: VERSION, readsPrefix });
    }
  });

  it("says of a move whether the check of the version it moves from reads the AICD spellings of a trailer and of a block: not before the first version that reads them, and so from it", async () => {
    for (const [pinned, readsAicd] of [["0.10.0", false], [FIRST_AICD_VERSION, true]] as const) {
      const moved = repository();
      placed(moved, pinned);
      expect((await planRecords(moved, "", "9.9.9")).move).toMatchObject({ from: pinned, to: "9.9.9", readsAicd });
    }
  });

  it("says of a move whether the check of the version it moves from takes the first line of the root's README.md as a root's: the IADD line at every version, and the AICD line from the first version that takes it (S6 of #1480)", async () => {
    const cases = [
      ["# What AICD keeps in agentory/", "0.10.1", false],
      ["# What AICD keeps in agentory/", FIRST_AICD_ROOT_VERSION, true],
      ["# What IADD keeps in agentory/", "0.10.1", true],
    ] as const;
    for (const [line, pinned, readsRoot] of cases) {
      const moved = repository();
      write(moved, "agentory/README.md", `${line}\n`);
      write(moved, "agentory/config.json", '{ "Broad gate": "make check" }\n');
      write(moved, WORKFLOW, workflowText(pinned));
      commitAll(moved, `chore: a root under ${line} and the check of ${pinned}`);
      const plan = await planRecords(moved, "", "9.9.9");
      expect([plan.move, plan.subject]).toEqual([{ from: pinned, to: "9.9.9", readsList: true, readsPrefix: true, readsAicd: true, readsRoot }, moveSubject("9.9.9")]);
    }
  });

  /** Commits in the repository Owlery's workflow pinned at `pinned` and nothing at `agentory/`. */
  const pinnedAlone = (repo: string, pinned: string): void => {
    write(repo, WORKFLOW, workflowText(pinned));
    commitAll(repo, `chore: the pull request check of ${pinned}`);
  };

  it("moves, in a setup that creates the root, Owlery's workflow pinned before the first version whose check takes the line the setup writes: the plan writes the root's README.md and config.json and the workflow for the version given over the committed one, carries the move under the setup's subject, and its one commit holds the three files (S3 of #1480)", async () => {
    const repo = repository();
    pinnedAlone(repo, "0.10.1");
    const before = head(repo);
    const plan = await planRecords(repo, "make check", VERSION);
    expect([plan.blocked, plan.subject, plan.move]).toEqual([null, SUBJECT, { from: "0.10.1", to: VERSION, readsList: true, readsPrefix: true, readsAicd: true, readsRoot: false }]);
    expect(plan.files.map((file) => [file.path, file.text?.split("\n")[0] ?? null])).toEqual([
      ["agentory/README.md", "# What AICD keeps in agentory/"],
      ["agentory/config.json", "{"],
      [WORKFLOW, workflowText(VERSION).split("\n")[0]],
    ]);
    expect(plan.files[2]?.text).toBe(workflowText(VERSION));
    await setUpRecords(repo, "make check", VERSION, plan.stamp);
    expect(git(repo, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(git(repo, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n").filter((line) => line !== "")).toEqual([SUBJECT, WORKFLOW, "agentory/README.md", "agentory/config.json"]);
    expect([git(repo, "show", `HEAD:${WORKFLOW}`), status(repo)]).toEqual([workflowText(VERSION), ""]);
    expect(readRecordsPlace(repo, VERSION).olderCheck).toBeNull();
  });

  it("keeps, in a setup that creates the root, Owlery's workflow pinned at the first version whose check takes the line the setup writes or later, and one whose clone step a person rewrote, and the row then names a pin older than the app (S4 and S5 of #1480)", async () => {
    const taking = repository();
    pinnedAlone(taking, FIRST_AICD_ROOT_VERSION);
    const kept = await planRecords(taking, "make check", VERSION);
    expect([kept.files.map((file) => file.text === null), kept.move, kept.subject, kept.blocked]).toEqual([[false, false, true], null, SUBJECT, null]);
    await setUpRecords(taking, "make check", VERSION, kept.stamp);
    expect([git(taking, "show", `HEAD:${WORKFLOW}`), readRecordsPlace(taking, VERSION).olderCheck]).toEqual([workflowText(FIRST_AICD_ROOT_VERSION), FIRST_AICD_ROOT_VERSION]);
    const rewritten = repository();
    write(rewritten, WORKFLOW, workflowText("0.10.1").replace("--branch v0.10.1 \\", "--branch main \\"));
    commitAll(rewritten, "chore: a clone step the person rewrote");
    const unread = await planRecords(rewritten, "make check", VERSION);
    expect([unread.files.map((file) => file.text === null), unread.move, unread.subject, unread.blocked]).toEqual([[false, false, true], null, SUBJECT, null]);
  });

  it("refuses a setup that would move the workflow where its commit fails or the person edited the workflow after the plan was read: the workflow stands as it stood, and the files and folders the setup created are gone (S11 of #1480)", async () => {
    const hooked = repository();
    pinnedAlone(hooked, "0.10.1");
    standIn(join(hooked, ".git/hooks/pre-commit"), "echo 'the hook says no'\nexit 1");
    const before = [head(hooked), tree(hooked)];
    const plan = await planRecords(hooked, "make check", VERSION);
    expect(plan.move).toMatchObject({ from: "0.10.1", readsRoot: false });
    await expect(setUpRecords(hooked, "make check", VERSION, plan.stamp)).rejects.toThrow("the hook says no");
    expect([head(hooked), tree(hooked), status(hooked)]).toEqual([...before, ""]);
    expect(readFileSync(join(hooked, WORKFLOW), "utf8")).toBe(workflowText("0.10.1"));
    const edited = repository();
    pinnedAlone(edited, "0.10.1");
    const read = await planRecords(edited, "make check", VERSION);
    // The edit stands in the checkout before the setup makes the plan again, so the plan names the workflow as one the checkout does not hold as the commit does.
    write(edited, WORKFLOW, `${workflowText("0.10.1")}# the person's line\n`);
    await expect(setUpRecords(edited, "make check", VERSION, read.stamp)).rejects.toThrow(differs(WORKFLOW));
    expect([readFileSync(join(edited, WORKFLOW), "utf8"), existsSync(join(edited, "agentory")), status(edited)]).toEqual([`${workflowText("0.10.1")}# the person's line\n`, false, ` M ${WORKFLOW}\n`]);
  });

  it("offers no move where the plan keeps the root and writes its config.json, and none where the commit's workflow pins no version the daemon reads: the workflow is kept as it is", async () => {
    const lacking = repository();
    write(lacking, "agentory/README.md", `${MARKER}\n`);
    write(lacking, WORKFLOW, workflowText("1.2.2"));
    commitAll(lacking, "chore: a root with no config.json");
    const setup = await planRecords(lacking, "make check", VERSION);
    expect([setup.files.map((file) => [file.path, file.text === null]), setup.move, setup.subject]).toEqual([
      [
        ["agentory/README.md", true],
        ["agentory/config.json", false],
        [WORKFLOW, true],
      ],
      null,
      SUBJECT,
    ]);
    const edited = repository();
    write(edited, "agentory/README.md", `${MARKER}\n`);
    write(edited, "agentory/config.json", '{ "Broad gate": "make check" }\n');
    write(edited, WORKFLOW, workflowText("1.2.2").replace("--branch v1.2.2 \\", "--branch main \\"));
    commitAll(edited, "chore: a workflow the person edited");
    const kept = await planRecords(edited, "", VERSION);
    expect([kept.files.map((file) => file.text), kept.move, kept.blocked]).toEqual([[null, null, null], null, null]);
  });

  it("blocks a move where the checkout does not hold the workflow as the commit does, edited and not staged, or staged, and names the workflow; a setup of it writes nothing", async () => {
    const repo = repository();
    placed(repo, "1.2.2");
    write(repo, WORKFLOW, `${workflowText("1.2.2")}# the person's line\n`);
    const edited = await planRecords(repo, "", VERSION);
    expect([edited.move, edited.blocked]).toEqual([{ from: "1.2.2", to: VERSION, readsList: true, readsPrefix: true, readsAicd: true, readsRoot: true }, differs(WORKFLOW)]);
    await expect(setUpRecords(repo, "", VERSION, edited.stamp)).rejects.toThrow(differs(WORKFLOW));
    expect(readFileSync(join(repo, WORKFLOW), "utf8")).toBe(`${workflowText("1.2.2")}# the person's line\n`);
    git(repo, "add", WORKFLOW);
    expect((await planRecords(repo, "", VERSION)).blocked).toBe(differs(WORKFLOW));
    expect(status(repo)).toBe(`M  ${WORKFLOW}\n`);
    // An edit git's status is told not to look at is read from the file's text.
    git(repo, "reset", "--quiet", "--", WORKFLOW);
    git(repo, "update-index", "--skip-worktree", WORKFLOW);
    expect(status(repo)).toBe("");
    expect((await planRecords(repo, "", VERSION)).blocked).toBe(differs(WORKFLOW));
  });

  it("moves the check in one commit of the workflow alone under the move's subject, on the checked-out branch, pushes nothing and leaves another staged file staged; a plan read before a commit landed moves nothing", async () => {
    const made = temporaryClone();
    cleanups.push(made.remove);
    const { repo } = made;
    placed(repo, "1.2.2");
    const pushed = git(made.origin, "rev-parse", "main").trim();
    const stale = await planRecords(repo, "", VERSION);
    commitFile(repo, "landed.txt");
    await expect(setUpRecords(repo, "", VERSION, stale.stamp)).rejects.toThrow("The repository changed since the plan was read");
    expect(readFileSync(join(repo, WORKFLOW), "utf8")).toBe(workflowText("1.2.2"));
    write(repo, "other.txt", "staged by the person\n");
    git(repo, "add", "other.txt");
    const before = head(repo);
    const plan = await planRecords(repo, "", VERSION);
    await setUpRecords(repo, "", VERSION, plan.stamp);
    expect(git(repo, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(git(repo, "symbolic-ref", "--short", "HEAD").trim()).toBe("main");
    expect(git(repo, "show", "--name-only", "--format=%s|%an", "HEAD").trim().split("\n").filter((line) => line !== "")).toEqual([`${moveSubject(VERSION)}|Owlery Test`, WORKFLOW]);
    expect(git(repo, "show", `HEAD:${WORKFLOW}`)).toBe(workflowText(VERSION));
    expect(readFileSync(join(repo, WORKFLOW), "utf8")).toBe(workflowText(VERSION));
    expect(status(repo)).toBe("A  other.txt\n");
    expect(git(made.origin, "rev-parse", "main").trim()).toBe(pushed);
    expect(readRecordsPlace(repo, VERSION).olderCheck).toBeNull();
    // Moved, the plan moves nothing more.
    expect((await planRecords(repo, "", VERSION)).move).toBeNull();
  });

  it("leaves the workflow as the commit holds it where the commit of a move fails: the hook's output is the refusal, and git's status prints nothing", async () => {
    const repo = repository();
    placed(repo, "1.2.2");
    standIn(join(repo, ".git/hooks/pre-commit"), "echo 'the hook says no'\nexit 1");
    const before = [head(repo), tree(repo)];
    const plan = await planRecords(repo, "", VERSION);
    expect(plan.move).toEqual({ from: "1.2.2", to: VERSION, readsList: true, readsPrefix: true, readsAicd: true, readsRoot: true });
    await expect(setUpRecords(repo, "", VERSION, plan.stamp)).rejects.toThrow("the hook says no");
    expect([head(repo), tree(repo)]).toEqual(before);
    expect(readFileSync(join(repo, WORKFLOW), "utf8")).toBe(workflowText("1.2.2"));
    expect(status(repo)).toBe("");
  });

  it("refuses a move where the workflow changed while the plan was made again, after the plan compared it with the commit: the person's edit stands, and nothing is committed or staged", async () => {
    const repo = repository();
    placed(repo, "1.2.2");
    const plan = await planRecords(repo, "", VERSION);
    const before = head(repo);
    // A `git` first on the PATH that saves the person's edit the first time the plan asks git what it ignores, which the plan does after it compared the workflow with the commit.
    const shim = mkdtempSync(join(tmpdir(), "owlery-git-shim-"));
    cleanups.push(() => rmSync(shim, { recursive: true, force: true }));
    const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    const edited = `${workflowText("1.2.2")}# saved while the plan ran\n`;
    standIn(join(shim, "git"), `if [ "$1" = "check-ignore" ] && [ ! -e '${join(shim, "saved")}' ]; then\n  : > '${join(shim, "saved")}'\n  printf '# saved while the plan ran\\n' >> '${join(repo, WORKFLOW)}'\nfi\nexec '${real}' "$@"`);
    const path = process.env.PATH;
    process.env.PATH = `${shim}:${path ?? ""}`;
    try {
      await expect(setUpRecords(repo, "", VERSION, plan.stamp)).rejects.toThrow("The repository changed since the plan was read");
    } finally {
      process.env.PATH = path;
    }
    expect(existsSync(join(shim, "saved"))).toBe(true);
    expect(readFileSync(join(repo, WORKFLOW), "utf8")).toBe(edited);
    expect([head(repo), status(repo)]).toEqual([before, ` M ${WORKFLOW}\n`]);
  });

  it("refuses, without waiting on it, a named pipe that stands at the workflow's path when the plan is made again: the setup reads it as the plan reads a person's file, and the plan's refusal is the answer", { timeout: 2000 }, async () => {
    const repo = repository();
    placed(repo, "1.2.2");
    const plan = await planRecords(repo, "", VERSION);
    rmSync(join(repo, WORKFLOW));
    execFileSync("mkfifo", [join(repo, WORKFLOW)]);
    // A writer opens the pipe after the case's limit, so a read that waits on a writer ends then, and the case has failed at its limit, not hung.
    const writer = spawn("/usr/bin/perl", ["-e", "sleep 3; open(my $f, '>', $ARGV[0]); close $f", join(repo, WORKFLOW)], { stdio: "ignore" });
    cleanups.push(() => {
      writer.kill();
    });
    await expect(setUpRecords(repo, "", VERSION, plan.stamp)).rejects.toThrow(differs(WORKFLOW));
  });
});
