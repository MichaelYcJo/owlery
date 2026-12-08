// layer: process
// Owlery's workflow of the pull request check, which a setup of the place for
// work records writes (`src/daemon/records-place.ts`): the version it pins, a
// folder on the owl chain, the move of the check to a newer version, and what
// the workflow fetches and runs. One case holds this repository's own
// workflow to the one a setup writes.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SUBJECT, moveSubject, olderVersion, onOwlChain, pinnedVersion, planRecords, readRecordsPlace, setUpRecords, workflowText } from "../src/daemon/records-place";
import { MARKER, ROOT } from "../src/shared/protocol-repository";
import { FIRST_LIST_VERSION } from "../src/daemon/accepted-inspectors";
import { LIST_INPUTS } from "./accepted-inspectors-cases";
import { FIRST_PREFIX_VERSION } from "../src/daemon/hotfix-prefix";
import { PREFIX_INPUTS } from "./hotfix-prefix-cases";
import { ownFile, ownPath } from "./own-repository";
import { commitFile, git, temporaryClone } from "./repositories";
import { standIn } from "./stand-ins";
import { cleanups, commitAll, differs, head, PLUGIN_CHECK, repository, status, tree, VERSION, WORKFLOW, write } from "./records-place-cases";

const PR_CHECK = ownPath("pr-check", __filename);
/**
 * The first line of the AgenticSeal plugin's records root in the earlier
 * form, `seal/`, written out here rather than read from `MARKER`, which
 * follows Owlery's own root. This repository's root moved to `agentory/` with
 * #354, so its own case reads `MARKER`, and this line is the one a checkout
 * whose root still stands in `seal/` opens with.
 */
const PLUGIN_ROOT_MARKER = "# What AgenticSeal maintains in seal/";
/**
 * The version the workflow of a checkout whose records still stand in the
 * plugin's root stays pinned at, since the check of a later release reads
 * IADD's forms alone. This repository moved its root and its workflow with
 * #354, so its own workflow follows the app's version.
 */
const PIN_HELD_FOR_THE_PLUGIN = "0.1.0";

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

  /** Commits in the repository a whole records place whose workflow is the one a setup of `version` writes. */
  const placed = (repo: string, version: string): void => {
    write(repo, "agentory/README.md", `${MARKER}\n`);
    write(repo, "agentory/config.json", '{ "Broad gate": "make check" }\n');
    write(repo, WORKFLOW, workflowText(version));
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
    expect(plan.move).toEqual({ from: "1.2.2", to: VERSION, readsList: true, readsPrefix: true });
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
      expect((await planRecords(moved, "", VERSION)).move).toEqual({ from: pinned, to: VERSION, readsList, readsPrefix: false });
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

  it("offers no move where the plan writes a file of the setup, and none where the commit's workflow pins no version the daemon reads: the workflow is kept as it is", async () => {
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
    expect([edited.move, edited.blocked]).toEqual([{ from: "1.2.2", to: VERSION, readsList: true, readsPrefix: true }, differs(WORKFLOW)]);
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
    expect(plan.move).toEqual({ from: "1.2.2", to: VERSION, readsList: true, readsPrefix: true });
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

  it("writes a workflow that fetches the check from Owlery's repository at the version's tag, falls back to the release's branch, runs a script that stands under pr-check/, and lets it post `inspection` with the run's token from a job of another name, `records`", () => {
    const text = workflowText(VERSION);
    expect(text).toContain("\nname: inspection\n");
    expect(text).toContain("\njobs:\n  records:\n");
    expect(text).not.toContain("\n  inspection:\n");
    expect(text).toContain("\n# The check posts its verdict as the check `inspection` on the pull request's\n");
    expect(text).toContain('git clone --quiet --depth 1 --branch v1.2.3 \\\n            https://github.com/MichaelYcJo/owlery.git "$RUNNER_TEMP/owlery" \\\n          || git clone --quiet --depth 1 --branch release/v1.2.3 \\\n            https://github.com/MichaelYcJo/owlery.git "$RUNNER_TEMP/owlery"\n');
    expect(text).toContain("- name: the check, at Owlery 1.2.3\n");
    expect(text).not.toContain("<version>");
    const script = /python3 "\$RUNNER_TEMP\/owlery\/(pr-check\/[^"]+)"/.exec(text)?.[1];
    expect(script).toBe("pr-check/skills/code-review/scripts/chain_check.py");
    expect(existsSync(join(PR_CHECK, "..", script ?? "missing"))).toBe(true);
    expect(text).toContain('--baseline "origin/${{ github.base_ref }}" \\\n            --post\n');
    expect(text).toContain("fetch-depth: 0");
    // The job may read the code and write a check, and nothing else; its step is handed the run's token.
    expect(text).toContain("\npermissions:\n  contents: read\n  checks: write\n\n");
    expect(text).toContain("        env:\n          GITHUB_TOKEN: ${{ github.token }}\n");
    // The marker the root's README opens with is the one the taken check tells a root by.
    expect(readFileSync(join(PR_CHECK, "lib", "optin.py"), "utf8")).toContain(`\nMARKER = ${JSON.stringify(MARKER)}\n`);
  });

  it("names the root the taken check reads under the name the app writes it at", () => {
    expect(readFileSync(join(PR_CHECK, "lib", "optin.py"), "utf8")).toContain(`\nHOME = ${JSON.stringify(ROOT)}\n`);
  });

  it("reads the version the clone step of Owlery's workflow names, in the one spelling workflowText writes, and none where a line of the step is missing, the two lines name different versions, or the text is no such workflow", () => {
    expect(pinnedVersion(workflowText("0.0.4"))).toBe("0.0.4");
    expect(pinnedVersion(workflowText("0.1.0-rc.1"))).toBe("0.1.0-rc.1");
    const apart = workflowText("0.0.4").replace("--branch release/v0.0.4 \\", "--branch release/v0.0.3 \\");
    expect(apart).toContain("--branch release/v0.0.3 \\");
    expect(pinnedVersion(apart)).toBeNull();
    const fallbackless = workflowText("0.0.4").replace(/ {10}\|\| git clone [^\n]*\n[^\n]*\n/u, "");
    expect(fallbackless).not.toContain("release/v0.0.4");
    expect(pinnedVersion(fallbackless)).toBeNull();
    const stepless = workflowText("0.0.4").replace(/ {10}git clone [^\n]*\n[^\n]*\n {10}\|\| git clone [^\n]*\n[^\n]*\n/u, "");
    expect(stepless).not.toContain("--branch");
    expect(pinnedVersion(stepless)).toBeNull();
    expect(pinnedVersion("name: inspection\n")).toBeNull();
    expect(pinnedVersion(null)).toBeNull();
  });

  it("tells an older version by its numbers, compared as numbers from the first, a version with a suffix older than the same numbers without one, and no version older or newer than text that does not parse as one", () => {
    expect(olderVersion("0.0.4", "0.1.0")).toBe(true);
    expect(olderVersion("0.1.0", "0.0.4")).toBe(false);
    expect(olderVersion("0.0.9", "0.0.10")).toBe(true);
    expect(olderVersion("0.0.10", "0.0.9")).toBe(false);
    expect(olderVersion("1.0.0", "0.9.9")).toBe(false);
    expect(olderVersion("0.1.0-rc.1", "0.1.0")).toBe(true);
    expect(olderVersion("0.1.0", "0.1.0-rc.1")).toBe(false);
    expect(olderVersion("0.1.0", "0.1.0")).toBe(false);
    expect(olderVersion("0.1.0-rc.1", "0.1.0-rc.2")).toBe(false);
    expect(olderVersion("0.1.0-rc.2", "0.1.0-rc.1")).toBe(false);
    expect(olderVersion("main", "0.1.0")).toBe(false);
    expect(olderVersion("0.1.0", "main")).toBe(false);
    expect(olderVersion("0.1", "0.1.0")).toBe(false);
    expect(olderVersion("0.0.4", "0.1")).toBe(false);
  });

  it("holds Owlery's own workflow to the one a setup writes for the app's version, so the pull request that moves the version rewrites it, and its pin to 0.1.0 while this repository's records stand in the AgenticSeal plugin's root", () => {
    const { version } = JSON.parse(readFileSync(ownPath("apps/desktop/package.json", __filename), "utf8")) as { version: string };
    const top = join(PR_CHECK, "..");
    const pluginRoot = join(top, "seal", "README.md");
    const onThePlugin = existsSync(pluginRoot) && readFileSync(pluginRoot, "utf8").startsWith(`${PLUGIN_ROOT_MARKER}\n`);
    if (onThePlugin) {
      // The plugin's root and its pinned workflow, which keeps the name the plugin's process reads.
      expect(pinnedVersion(readFileSync(join(top, ".github/workflows/owlery-seal.yml"), "utf8"))).toBe(PIN_HELD_FOR_THE_PLUGIN);
    } else {
      // Once the root has moved, Owlery's own root and the workflow a setup writes, for the app's version.
      expect(readFileSync(ownFile("agentory/README.md", __filename), "utf8").split("\n")[0]).toBe(MARKER);
      expect(readFileSync(ownPath(WORKFLOW, __filename), "utf8")).toBe(workflowText(version));
    }
  });
});
