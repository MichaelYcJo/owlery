// layer: process
// The plan and the setup of the place for work records
// (`src/daemon/records-place.ts`), as connecting a repository creates them:
// what a plan names, what a setup writes and commits, what it keeps of a
// root that stands, and what a setup leaves where its commit fails or is
// ended. Each case runs in a temporary repository, never in Owlery's own.
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SUBJECT, planRecords, readRecordsPlace, setUpRecords, workflowText } from "../src/daemon/records-place";
import { MARKER } from "../src/shared/protocol-repository";
import { REPOSITORY_FILE_BYTES } from "../src/daemon/repository-file";
import { commitFile, git, runs, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { cleanups, commitAll, head, PLUGIN_CHECK, repository, status, tree, VERSION, WORKFLOW, write } from "./records-place-cases";

describe("the records place", () => {
  afterEach(() => {
    for (const cleanup of cleanups.splice(0).reverse()) cleanup();
  });

  it("plans the root's README.md, its config.json and the workflow, each with its whole text, the branch, the subject and a stamp, and writes nothing", async () => {
    const repo = repository();
    const before = tree(repo);
    const plan = await planRecords(repo, "  pnpm test  ", VERSION);
    expect(plan.branch).toBe("main");
    expect(plan.subject).toBe(SUBJECT);
    expect(plan.subject).toBe("chore: add the place for work records and the pull request check");
    expect(plan.blocked).toBeNull();
    expect(plan.stamp).toMatch(/^[0-9a-f]{64}$/);
    expect(plan.files.map((file) => file.path)).toEqual(["agentory/README.md", "agentory/config.json", WORKFLOW]);
    const [readme, config, workflow] = plan.files.map((file) => file.text ?? "");
    expect(readme?.split("\n")[0]).toBe(MARKER);
    expect(readme).toContain("`threads/<work-item-id>/` holds one work item's records");
    // The command is written without the white space at its ends, beside the two languages the check asks for.
    expect(config).toBe('{\n  "Commit and pull request language": "English",\n  "Record language": "English",\n  "Broad gate": "pnpm test"\n}\n');
    expect(workflow).toBe(workflowText(VERSION));
    expect(status(repo)).toBe("");
    expect(tree(repo)).toEqual(before);
    // The stamp is the same for the same plan, and another for another command or another commit.
    expect((await planRecords(repo, "pnpm test", VERSION)).stamp).toBe(plan.stamp);
    expect((await planRecords(repo, "make check", VERSION)).stamp).not.toBe(plan.stamp);
    commitFile(repo, "later.txt");
    expect((await planRecords(repo, "pnpm test", VERSION)).stamp).not.toBe(plan.stamp);
  });

  it("sets up in one commit of the plan's files alone, on the checked-out branch and under the person's identity, and leaves another staged file staged", async () => {
    const repo = repository();
    write(repo, "other.txt", "staged by the person\n");
    git(repo, "add", "other.txt");
    const before = head(repo);
    const plan = await planRecords(repo, "pnpm test", VERSION);
    await setUpRecords(repo, "pnpm test", VERSION, plan.stamp);
    expect(git(repo, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(git(repo, "symbolic-ref", "--short", "HEAD").trim()).toBe("main");
    expect(git(repo, "show", "--name-only", "--format=%s|%an", "HEAD").trim().split("\n").filter((line) => line !== "")).toEqual([`${SUBJECT}|Owlery Test`, WORKFLOW, "agentory/README.md", "agentory/config.json"]);
    for (const { path, text } of plan.files) expect(readFileSync(join(repo, path), "utf8"), path).toBe(text);
    expect(status(repo)).toBe("A  other.txt\n");
    expect(readRecordsPlace(repo)).toEqual({ root: "agentory", check: WORKFLOW, broadGate: "pnpm test", olderCheck: null, inspectors: { is: "unset" }, hotfix: { is: "unset", prefix: "hotfix/" } });
    // What stands now is kept: a second plan writes no file.
    expect((await planRecords(repo, "another", VERSION)).files).toEqual([
      { path: "agentory/README.md", text: null },
      { path: "agentory/config.json", text: null },
      { path: WORKFLOW, text: null },
    ]);
  });

  it("refuses a setup whose stamp is not the plan's as the repository stands, and one whose command is empty, and writes nothing", async () => {
    const repo = repository();
    const plan = await planRecords(repo, "pnpm test", VERSION);
    commitFile(repo, "later.txt");
    const before = [head(repo), tree(repo)];
    await expect(setUpRecords(repo, "pnpm test", VERSION, plan.stamp)).rejects.toThrow("The repository changed since the plan was read");
    const empty = await planRecords(repo, "   ", VERSION);
    await expect(setUpRecords(repo, "   ", VERSION, empty.stamp)).rejects.toThrow("The broad gate command is empty");
    expect([head(repo), tree(repo)]).toEqual(before);
    expect(status(repo)).toBe("");
  });

  it("keeps a root and its config.json, and takes no hygiene.yml for the check, AgenticSeal's among them: the setup writes Owlery's workflow beside it and leaves it as it stands", async () => {
    const repo = repository();
    // The marker's line may end as a file of Windows ends its lines.
    write(repo, "agentory/README.md", `${MARKER}\r\n\r\nThe records.\r\n`);
    write(repo, "agentory/config.json", '{ "Mode": "shared", "Broad gate": "make check" }\n');
    write(repo, ".github/workflows/hygiene.yml", `name: hygiene\n${PLUGIN_CHECK}`);
    commitAll(repo, "chore: a root beside AgenticSeal's workflow");
    expect(readRecordsPlace(repo)).toEqual({ root: "agentory", check: null, broadGate: "make check", olderCheck: null, inspectors: { is: "unset" }, hotfix: { is: "unset", prefix: "hotfix/" } });
    const plan = await planRecords(repo, "pnpm test", VERSION);
    expect(plan.blocked).toBeNull();
    expect(plan.files).toEqual([
      { path: "agentory/README.md", text: null },
      { path: "agentory/config.json", text: null },
      { path: WORKFLOW, text: workflowText(VERSION) },
    ]);
    await setUpRecords(repo, "pnpm test", VERSION, plan.stamp);
    expect(git(repo, "show", "--name-only", "--format=", "HEAD").trim()).toBe(WORKFLOW);
    expect(readRecordsPlace(repo).check).toBe(WORKFLOW);
    expect(status(repo)).toBe("");
    expect(readFileSync(join(repo, ".github/workflows/hygiene.yml"), "utf8")).toBe(`name: hygiene\n${PLUGIN_CHECK}`);
    expect(readFileSync(join(repo, "agentory/config.json"), "utf8")).toBe('{ "Mode": "shared", "Broad gate": "make check" }\n');
  });

  it("writes only what a root lacks: the config.json of a root that holds none, and no Broad gate into a config.json that stands without the key", async () => {
    const repo = repository();
    write(repo, "agentory/README.md", `${MARKER}\n`);
    write(repo, WORKFLOW, "name: inspection\n");
    commitAll(repo, "chore: a root with no config");
    expect(readRecordsPlace(repo)).toEqual({ root: "agentory", check: WORKFLOW, broadGate: null, olderCheck: null, inspectors: { is: "unset" }, hotfix: { is: "unset", prefix: "hotfix/" } });
    const plan = await planRecords(repo, "pnpm test", VERSION);
    expect(plan.files.map((file) => [file.path, file.text === null])).toEqual([
      ["agentory/README.md", true],
      ["agentory/config.json", false],
      [WORKFLOW, true],
    ]);
    await setUpRecords(repo, "pnpm test", VERSION, plan.stamp);
    expect(git(repo, "show", "--name-only", "--format=", "HEAD").trim()).toBe("agentory/config.json");
    expect(readRecordsPlace(repo).broadGate).toBe("pnpm test");

    const keyless = repository();
    write(keyless, "agentory/README.md", `${MARKER}\n`);
    write(keyless, "agentory/config.json", '{ "Record language": "Korean" }\n');
    commitAll(keyless, "chore: a root with no command");
    expect((await planRecords(keyless, "pnpm test", VERSION)).files.slice(0, 2)).toEqual([
      { path: "agentory/README.md", text: null },
      { path: "agentory/config.json", text: null },
    ]);
    expect(readRecordsPlace(keyless)).toEqual({ root: "agentory", check: null, broadGate: null, olderCheck: null, inspectors: { is: "unset" }, hotfix: { is: "unset", prefix: "hotfix/" } });
    // A config.json that is no JSON, and a key that holds no text, give no command.
    write(keyless, "agentory/config.json", "{ not json");
    expect(readRecordsPlace(keyless).broadGate).toBeNull();
    write(keyless, "agentory/config.json", '{ "Broad gate": 3 }');
    expect(readRecordsPlace(keyless).broadGate).toBeNull();
  });

  it("reads a root from a `README.md` that opens with the IADD line or the AICD line, as the daemon's one list of lines gives them, and from no other first line", () => {
    for (const first of ["# What IADD keeps in agentory/", "# What AICD keeps in agentory/", "# What AICD keeps in agentory/\r"]) {
      const repo = repository();
      write(repo, "agentory/README.md", `${first}\n\nThe records.\n`);
      expect(readRecordsPlace(repo).root, first).toBe("agentory");
    }
    for (const first of ["# What aicd keeps in agentory/", "# What AICD keeps in agentory/ ", " # What AICD keeps in agentory/", "\uFEFF# What AICD keeps in agentory/", "# What AICD keeps in seal/", "# What IADD maintains in agentory/", "# What AICD keeps in agentory", ""]) {
      const repo = repository();
      write(repo, "agentory/README.md", `${first}\n\nThe records.\n`);
      expect(readRecordsPlace(repo).root, JSON.stringify(first)).toBeNull();
    }
    const absent = repository();
    expect(readRecordsPlace(absent).root).toBeNull();
  });

  it("keeps a committed root that opens with the IADD line as it stands: the plan writes no README.md and refuses nothing for it, where the AICD line is what a setup writes (S1 of #1480)", async () => {
    const repo = repository();
    write(repo, "agentory/README.md", "# What IADD keeps in agentory/\n\nThe records.\n");
    commitAll(repo, "chore: a root under the IADD line");
    const plan = await planRecords(repo, "pnpm test", VERSION);
    expect(plan.blocked).toBeNull();
    expect(plan.files.map((file) => [file.path, file.text === null])).toEqual([
      ["agentory/README.md", true],
      ["agentory/config.json", false],
      [WORKFLOW, false],
    ]);
    await setUpRecords(repo, "pnpm test", VERSION, plan.stamp);
    expect(readFileSync(join(repo, "agentory/README.md"), "utf8")).toBe("# What IADD keeps in agentory/\n\nThe records.\n");
    const fresh = await planRecords(repository(), "pnpm test", VERSION);
    expect(fresh.files[0]?.text?.split("\n")[0]).toBe("# What AICD keeps in agentory/");
  });

  it("reads no root from a `README.md` that holds more than the daemon reads of a file, or that links to what is no plain file, though each opens with the marker or leads to a folder", () => {
    const large = repository();
    write(large, "agentory/README.md", `${MARKER}\n${"a".repeat(REPOSITORY_FILE_BYTES)}`);
    expect(readRecordsPlace(large).root).toBeNull();
    write(large, "agentory/README.md", `${MARKER}\n`);
    expect(readRecordsPlace(large).root).toBe("agentory");
    const folder = repository();
    mkdirSync(join(folder, "agentory"));
    symlinkSync("..", join(folder, "agentory/README.md"));
    expect(readRecordsPlace(folder).root).toBeNull();
  });

  it("reads no root at AgenticSeal's second name, agentic-seal/, though its README.md opens with the marker, and plans the root at agentory/ beside it", async () => {
    const repo = repository();
    write(repo, "agentic-seal/README.md", `${MARKER}\n`);
    write(repo, "agentic-seal/config.json", '{ "Broad gate": "make check" }\n');
    commitAll(repo, "chore: a root at the second name");
    expect(readRecordsPlace(repo)).toEqual({ root: null, check: null, broadGate: null, olderCheck: null, inspectors: null, hotfix: null });
    const plan = await planRecords(repo, "pnpm test", VERSION);
    expect([plan.files.map((file) => file.path), plan.blocked]).toEqual([["agentory/README.md", "agentory/config.json", WORKFLOW], null]);
  });

  it("blocks a plan where no branch is checked out, and a setup of it writes nothing", async () => {
    const repo = repository();
    git(repo, "checkout", "--quiet", "--detach");
    const before = [head(repo), tree(repo)];
    const plan = await planRecords(repo, "pnpm test", VERSION);
    expect(plan.branch).toBeNull();
    expect(plan.blocked).toBe("No branch is checked out in this repository, so the commit has no branch to land on. Check a branch out and open this again.");
    await expect(setUpRecords(repo, "pnpm test", VERSION, plan.stamp)).rejects.toThrow("No branch is checked out");
    expect([head(repo), tree(repo)]).toEqual(before);
  });

  it("leaves nothing where the commit fails: the hook's output is the refusal, no file or folder of the setup stands, nothing of it is staged, and what stood before stays", async () => {
    const repo = repository();
    write(repo, ".github/CODEOWNERS", "* @someone\n");
    commitAll(repo, "chore: owners");
    standIn(join(repo, ".git/hooks/pre-commit"), "echo 'the hook says no'\nexit 1");
    write(repo, "other.txt", "staged by the person\n");
    git(repo, "add", "other.txt");
    const before = [head(repo), tree(repo)];
    const plan = await planRecords(repo, "pnpm test", VERSION);
    await expect(setUpRecords(repo, "pnpm test", VERSION, plan.stamp)).rejects.toThrow("the hook says no");
    expect([head(repo), tree(repo)]).toEqual(before);
    expect(existsSync(join(repo, "agentory"))).toBe(false);
    expect(existsSync(join(repo, ".github", "workflows"))).toBe(false);
    expect(status(repo)).toBe("A  other.txt\n");
  });

  /**
   * A temporary repository with one commit on `main` and a program at
   * `.git/hooks/<name>` that notes its process id and then waits for a file
   * that never comes, and the ids noted so far. The case's cleanup ends by its id each one that still
   * runs.
   */
  const hanging = (name: string): { repo: string; started: () => number[] } => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const noted = join(made.base, "hook-pids.txt");
    standIn(join(made.repo, `.git/hooks/${name}`), `echo $$ >> '${noted}'\nwhile [ ! -e '${join(made.base, "never")}' ] && [ -e "$0" ]; do sleep 0.2; done`);
    const started = (): number[] => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line !== "").map(Number) : []);
    cleanups.push(() => {
      for (const pid of started()) if (runs(pid)) process.kill(pid, "SIGKILL");
    });
    return { repo: made.repo, started };
  };

  it("ends a setup whose pre-commit hook never ends at the limit, and one whose clean filter holds git add: each throws the command and the limit, no file or folder of the setup stands, and nothing of it is staged", async () => {
    for (const [name, command] of [
      ["pre-commit", "git commit"],
      ["never-filter", "git add"],
    ] as const) {
      const { repo, started } = hanging(name);
      if (name === "never-filter") {
        git(repo, "config", "filter.never.clean", join(repo, ".git", "hooks", name));
        write(repo, ".git/info/attributes", "agentory/README.md filter=never\n");
      }
      const before = [head(repo), tree(repo)];
      const plan = await planRecords(repo, "pnpm test", VERSION);
      await expect(setUpRecords(repo, "pnpm test", VERSION, plan.stamp, 2000)).rejects.toThrow(`${command} did not end in 2 seconds and was ended`);
      expect(started()).toHaveLength(1);
      expect([head(repo), tree(repo)]).toEqual(before);
      expect(status(repo)).toBe("");
      expect(existsSync(join(repo, ".git", "index.lock"))).toBe(false);
    }
  });

  it("keeps a setup's commit that was made before it was ended: a post-commit hook that never ends leaves the commit of the plan's files on the branch, each file standing and nothing staged", async () => {
    const { repo, started } = hanging("post-commit");
    const before = head(repo);
    const plan = await planRecords(repo, "pnpm test", VERSION);
    await setUpRecords(repo, "pnpm test", VERSION, plan.stamp, 2000);
    expect(started()).toHaveLength(1);
    expect(git(repo, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(git(repo, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n").filter((line) => line !== "")).toEqual([SUBJECT, WORKFLOW, "agentory/README.md", "agentory/config.json"]);
    expect(status(repo)).toBe("");
  });

  it("writes over nothing that appeared after the plan was made: a file that stands at a path of the setup by the time it is written refuses the setup, and stays as it is", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const plan = await planRecords(made.repo, "pnpm test", VERSION);
    // A `git` before the real one on the path: at the plan's last question, whether git ignores its paths, the person's own file appears, after the plan read that nothing stands there.
    const bin = join(made.base, "bin");
    const path = process.env.PATH ?? "";
    mkdirSync(bin);
    standIn(join(bin, "git"), `if [ "$1" = check-ignore ]; then mkdir -p agentory && printf 'theirs\\n' > agentory/config.json; fi\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => {
      process.env.PATH = path;
    });
    await expect(setUpRecords(made.repo, "pnpm test", VERSION, plan.stamp)).rejects.toThrow("EEXIST");
    process.env.PATH = path;
    expect(readFileSync(join(made.repo, "agentory/config.json"), "utf8")).toBe("theirs\n");
    // The file the setup had written before the refusal is gone, the folder the person's file stands in stays, and nothing is staged.
    expect(tree(made.repo)).toEqual(["README.md", "agentory", "agentory/config.json"]);
    expect(status(made.repo)).toBe("?? agentory/config.json\n");
  });

  it("sets up in a repository with no commit yet, as its first commit, and a commit that fails there leaves nothing staged and no file", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const fresh = join(made.base, "fresh");
    mkdirSync(fresh);
    git(fresh, "init", "--quiet", "--initial-branch=main");
    git(fresh, "config", "user.name", "Owlery Test");
    git(fresh, "config", "user.email", "test@owlery.invalid");
    git(fresh, "config", "commit.gpgsign", "false");
    standIn(join(fresh, ".git/hooks/pre-commit"), "echo 'the hook says no'\nexit 1");
    const plan = await planRecords(fresh, "pnpm test", VERSION);
    expect([plan.branch, plan.blocked]).toEqual(["main", null]);
    await expect(setUpRecords(fresh, "pnpm test", VERSION, plan.stamp)).rejects.toThrow("the hook says no");
    expect([tree(fresh), status(fresh)]).toEqual([[], ""]);
    rmSync(join(fresh, ".git/hooks/pre-commit"));
    await setUpRecords(fresh, "pnpm test", VERSION, plan.stamp);
    expect(git(fresh, "rev-list", "--count", "HEAD").trim()).toBe("1");
    expect(git(fresh, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n").filter((line) => line !== "")).toEqual([SUBJECT, WORKFLOW, "agentory/README.md", "agentory/config.json"]);
    expect(status(fresh)).toBe("");
  });
});
