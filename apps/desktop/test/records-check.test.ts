// layer: process
// The command `scripts/records-check.mjs`, which runs on this machine the
// check the job `records` would run on a branch's pull request (#1148). Each
// case runs the command as a process in a clone whose base holds the workflow
// Owlery writes (`records-place.ts#workflowText`). Git's `insteadOf` hands the
// address that workflow names to a repository of the case's, `owlery`, whose
// branch `release/next` holds this repository's own `pr-check/`, so nothing
// reaches the network. A case whose fact is not what the check refuses puts a
// check of its own at the version's tag, which says what it was handed.
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { clones } from "../../../scripts/records-check.mjs";
import { workflowText } from "../src/daemon/records-place";
import { cleanups, commitAll, commitRoot, routing, write } from "./pr-check-cases";
import { ownPath } from "./own-repository";
import { git, runs, temporaryClone, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { world } from "./worlds";

const COMMAND = ownPath("scripts/records-check.mjs", __filename);
const PR_CHECK = ownPath("pr-check", __filename);

const WORKFLOW = ".github/workflows/owlery-inspection.yml";
const SCRIPT = "pr-check/skills/code-review/scripts/chain_check.py";
/** The path of the refusal the branch `feature` meets: its work item goes through the review chain, and holds no round. */
const REFUSED = "agentory/threads/1-x/routing.md:0  declares `through the review chain`";

type Made = { base: string; origin: string; repo: string; owlery: string };

/** A check that prints `name`, its arguments, the payload and each name of a workflow's run it was handed. */
const telling = (name: string): string =>
  [
    "import json, os, sys",
    `print(${JSON.stringify(name)})`,
    "print('args', json.dumps(sys.argv[1:]))",
    "print('payload', open(os.environ['GITHUB_EVENT_PATH'], encoding='utf-8').read())",
    "print('names', json.dumps(sorted(n for n in os.environ if n.startswith('GITHUB_'))))",
    "",
  ].join("\n");

/** Commits `text` as the check of `owlery` at the tag `v<version>`, which no branch holds. */
function tagged(made: Made, version: string, text: string): string {
  git(made.owlery, "checkout", "--quiet", "--detach", "release/next");
  write(made.owlery, SCRIPT, text);
  commitAll(made.owlery, `the check at ${version}`);
  git(made.owlery, "tag", `v${version}`);
  const commit = git(made.owlery, "rev-parse", "HEAD").trim();
  git(made.owlery, "checkout", "--quiet", "release/next");
  return commit;
}

/** Commits `text` as the workflow on the origin's `main`, and has the clone fetch it. */
function onBase(made: Made, text: string, fetch = true): void {
  write(made.origin, WORKFLOW, text);
  commitAll(made.origin, "chore: the workflow moves");
  if (fetch) git(made.repo, "fetch", "--quiet", "origin");
}

const built = world((): Made => {
  const { base, origin, repo } = temporaryClone();
  commitRoot(origin);
  write(origin, WORKFLOW, workflowText("9.9.9"));
  commitAll(origin, "chore: the workflow of the check");
  git(repo, "pull", "--quiet", "origin", "main");
  git(repo, "checkout", "--quiet", "-b", "feature");
  write(repo, "agentory/threads/1-x/routing.md", routing("1-x", "feature"));
  write(repo, "x", "x\n");
  commitAll(repo, "feat: x", "1-x");
  const { repo: owlery } = temporaryRepository("owlery.git", join(base, "github"));
  cpSync(PR_CHECK, join(owlery, "pr-check"), { recursive: true, filter: (path) => !path.endsWith("__pycache__") });
  commitAll(owlery, "the check");
  git(owlery, "branch", "--quiet", "-m", "main", "release/next");
  mkdirSync(join(base, "tmp"));
  return { base, origin, repo, owlery };
});

/** The environment of a run: the temporary folder of the case's own, and the address of the workflow handed to `at`. */
const environment = (made: Made, values: NodeJS.ProcessEnv = {}, at = `file://${join(made.base, "github")}/`): NodeJS.ProcessEnv => ({
  ...process.env,
  ELECTRON_RUN_AS_NODE: "1",
  TMPDIR: join(made.base, "tmp"),
  GIT_CONFIG_COUNT: "1",
  GIT_CONFIG_KEY_0: `url.${at}.insteadOf`,
  GIT_CONFIG_VALUE_0: "https://github.com/MichaelYcJo/",
  ...values,
});

type Ran = { status: number | null; stdout: string; stderr: string };

/** Runs the command at the clone's top. One still running after 60 s is killed, and the case fails. */
function check(made: Made, args: string[] = ["origin/main"], env = environment(made)): Ran {
  const ran = spawnSync(process.execPath, [COMMAND, ...args], { cwd: made.repo, encoding: "utf8", env, timeout: 60_000, killSignal: "SIGKILL" });
  if (ran.error) throw ran.error;
  return { status: ran.status, stdout: ran.stdout, stderr: ran.stderr };
}

/** What a run may not change in the clone, and the folders it left in its temporary folder. */
const standing = (made: Made): Record<string, string> => ({
  status: git(made.repo, "status", "--porcelain", "--ignored"),
  refs: git(made.repo, "for-each-ref"),
  stash: git(made.repo, "stash", "list"),
  worktrees: git(made.repo, "worktree", "list"),
  left: readdirSync(join(made.base, "tmp")).join(" "),
});

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

describe("the records check", () => {
  it("prints each refusal the job would print for a branch no pull request names yet, judged as a ready one, exits 1, names the ref and the commit of the copy, and leaves the clone as it was, two runs at once among them (S1, S2, S3, S9)", async () => {
    const made = await built.copy(cleanups);
    const before = standing(made);
    const ran = check(made);
    expect(ran.stdout).toContain(REFUSED);
    expect(ran.stdout).toContain("chain-check: judged as a ready pull request");
    // No tag v9.9.9 stands, so the job would take the branch.
    expect(ran.stdout).toContain(`The check is the one at release/next of https://github.com/MichaelYcJo/owlery.git, commit ${git(made.owlery, "rev-parse", "release/next").trim()}.\n`);
    expect(ran.stderr).toBe("");
    expect(ran.status).toBe(1);
    expect(standing(made)).toEqual(before);

    const both = await Promise.all(
      [0, 1].map(
        () =>
          new Promise<number | null>((resolve, reject) => {
            const child = spawn(process.execPath, [COMMAND, "origin/main"], { cwd: made.repo, env: environment(made), stdio: "ignore" });
            child.on("error", reject);
            child.on("close", resolve);
          }),
      ),
    );
    expect(both).toEqual([1, 1]);
    expect(standing(made)).toEqual(before);
  });

  it("lets through with --inspecting what only the gate and the inspection write after the run, and refuses it without (H1)", async () => {
    const made = await built.copy(cleanups);
    expect(check(made, ["--inspecting", "origin/main"]).status).toBe(1);
    const target = git(made.repo, "rev-parse", "HEAD").trim();
    write(made.repo, "agentory/threads/1-x/trail/rounds/round-1.md", ["# Review round 1: 1-x", "", "```aicd", `target: ${target} against main`, "```", "", "## Findings", "", "## Confirmations", ""].join("\n"));
    commitAll(made.repo, "chore: record review round 1", "1-x");
    const whole = check(made);
    expect(whole.stdout).toContain("agentory/threads/1-x/inspection.md:0  git carries no inspection file");
    expect(whole.status).toBe(1);
    const ran = check(made, ["--inspecting", "origin/main"]);
    expect(ran.stdout).toContain("The check refuses nothing that stands before the inspection.\n");
    expect(ran.status).toBe(0);
  });

  it("hands the check the file its release stands in, so a refusal of a line the check does not know names the release the job would name (H1 of #735)", async () => {
    const made = await built.copy(cleanups);
    write(made.owlery, "apps/desktop/package.json", '{ "version": "7.7.7" }\n');
    write(made.owlery, "apps/desktop/other", "beside it\n");
    commitAll(made.owlery, "the app");
    write(made.repo, "agentory/threads/1-x/trail/gate.md", ["```aicd", `run: ${git(made.repo, "rev-parse", "HEAD").trim()} against ${git(made.repo, "rev-parse", "origin/main").trim()}`, "weather: fair", "```", ""].join("\n"));
    commitAll(made.repo, "chore: record the broad gate's run", "1-x");
    const ran = check(made);
    expect(ran.stdout).toMatch(/trail\/gate\.md:3 {2}`weather: fair` is no field of a run block.*\. This check is Owlery 7\.7\.7's, and no record of the work item names the release that wrote it\.\n/u);
    expect(ran.status).toBe(1);
  });

  it("exits 0 on a branch no work item names, as the check does (S13)", async () => {
    const made = await built.copy(cleanups);
    git(made.repo, "checkout", "--quiet", "-b", "docs/settle", "origin/main");
    const ran = check(made);
    expect(ran.stdout).toContain("The check refuses nothing.\n");
    expect(ran.status).toBe(0);
  });

  it("takes the check at the version's tag where the tag stands, and neither the branch's own pr-check/ nor release/next judges (S3, S5)", async () => {
    const made = await built.copy(cleanups);
    const commit = tagged(made, "9.9.9", telling("the check of the tag"));
    write(made.repo, SCRIPT, "print('the check of the branch')\n");
    commitAll(made.repo, "feat: a check of the branch's own", "1-x");
    const ran = check(made);
    expect(ran.stdout).toContain(`The check is the one at v9.9.9 of https://github.com/MichaelYcJo/owlery.git, commit ${commit}.\nthe check of the tag\n`);
    expect(ran.stdout).not.toContain("the check of the branch");
    expect(ran.status).toBe(0);
  });

  it("hands the check the base's commit, a ready pull request with the body of --body, and no other name of a workflow's run, and says where no body was given (S6, H1)", async () => {
    const made = await built.copy(cleanups);
    tagged(made, "9.9.9", telling("the check of the tag"));
    writeFileSync(join(made.base, "body.md"), "## 요약\n\nA body.\n");
    const env = environment(made, { GITHUB_TOKEN: "t0ken", GITHUB_REPOSITORY: "owner/project", GITHUB_HEAD_REF: "another", GITHUB_STEP_SUMMARY: join(made.base, "summary") });
    const commit = git(made.repo, "rev-parse", "origin/main").trim();
    const given = check(made, ["origin/main", "--body", "../body.md"], env);
    expect(given.stdout).toContain(`args ["--baseline", "${commit}"]\npayload ${JSON.stringify({ pull_request: { draft: false, body: "## 요약\n\nA body.\n" } })}\nnames ["GITHUB_EVENT_PATH"]\n`);
    expect(given.stdout).not.toContain("differs from the job's");
    const none = check(made, ["origin/main", "--inspecting"], env);
    expect(none.stdout).toContain(`args ["--baseline", "${commit}", "--inspecting"]\npayload ${JSON.stringify({ pull_request: { draft: false } })}\n`);
    expect(none.stdout).toContain("The run differs from the job's: it was given no body with --body <file>, so the pull request's body is not read.\n");
  });

  it("reads the workflow in the merge of the branch and its base, and at HEAD with one line where the two conflict (S4)", async () => {
    const made = await built.copy(cleanups);
    tagged(made, "9.9.9", telling("the check of 9.9.9"));
    tagged(made, "9.9.10", telling("the check of 9.9.10"));
    onBase(made, workflowText("9.9.10"));
    const merged = check(made);
    expect(merged.stdout).toContain("\nthe check of 9.9.10\n");
    expect(merged.stdout).not.toContain("conflict");
    write(made.origin, "x", "the base's x\n");
    commitAll(made.origin, "feat: x on the base");
    git(made.repo, "fetch", "--quiet", "origin");
    const conflicting = check(made);
    expect(conflicting.stdout).toContain("The run differs from the job's: HEAD and origin/main conflict, so GitHub starts no run of the job until the conflict is resolved, and the workflow is read at HEAD.\n");
    expect(conflicting.stdout).toContain("\nthe check of 9.9.9\n");
    expect(conflicting.status).toBe(0);
  });

  it("says in one line each that the base is behind its remote, that records are not committed and that other files are not, and keeps the check's exit code (S7)", async () => {
    const made = await built.copy(cleanups);
    tagged(made, "9.9.9", telling("the check of the tag"));
    const here = git(made.repo, "rev-parse", "origin/main").trim().slice(0, 12);
    expect(check(made).stdout.match(/differs from the job's/gu)).toHaveLength(1);
    onBase(made, workflowText("9.9.10"), false);
    const there = git(made.origin, "rev-parse", "main").trim().slice(0, 12);
    write(made.repo, "agentory/threads/1-x/routing.md", "changed\n");
    for (const name of ["a", "b", "c", "d", "e", "f"]) write(made.repo, name, "new\n");
    const ran = check(made);
    expect(ran.stdout).toContain(`The run differs from the job's: origin/main is at ${here} here and at ${there} on origin, so fetch it.\n`);
    expect(ran.stdout).toContain("The run differs from the job's: the job reads commits alone, and these records are not committed: agentory/threads/1-x/routing.md\n");
    expect(ran.stdout).toContain("The run differs from the job's: the check reads the files a rule names in this worktree, and these changes are not committed: a, b, c, d, e and 1 more\n");
    expect(ran.status).toBe(0);
    // A base that is a commit's id has no remote to be behind.
    expect(check(made, [git(made.repo, "rev-parse", "origin/main").trim()]).stdout).not.toContain("on origin");
    git(made.origin, "branch", "--quiet", "-m", "main", "gone");
    expect(check(made).stdout).toContain("origin holds no branch main, which origin/main stands for here.\n");
    git(made.repo, "remote", "set-url", "origin", join(made.base, "nowhere"));
    const unasked = check(made);
    expect(unasked.stdout).toContain("The run may differ from the job's: origin did not answer whether origin/main is behind it.\n");
    expect(unasked.status).toBe(0);
  });

  it("turns no call on the repository a git hook's names point at (S9)", async () => {
    const made = await built.copy(cleanups);
    tagged(made, "9.9.9", telling("the check of the tag"));
    const before = standing(made);
    const ran = check(made, ["origin/main"], environment(made, { GIT_DIR: join(made.repo, ".git"), GIT_WORK_TREE: made.repo, GIT_INDEX_FILE: join(made.repo, ".git", "index") }));
    expect(ran.stdout).toContain("\nthe check of the tag\n");
    expect(ran.status).toBe(0);
    expect(standing(made)).toEqual(before);
    expect(existsSync(join(made.repo, "agentory", "README.md"))).toBe(true);
  });

  it("ends by the signal that cuts it short, a request to end or a closed terminal, with the check's process ended and its folder gone (S9)", async () => {
    const made = await built.copy(cleanups);
    const noted = join(made.base, "pid");
    tagged(made, "9.9.9", `import os, time\nopen(${JSON.stringify(`${noted}.part`)}, "w").write(str(os.getpid()))\nos.rename(${JSON.stringify(`${noted}.part`)}, ${JSON.stringify(noted)})\ntime.sleep(60)\n`);
    const before = standing(made);
    // No case sends SIGQUIT, though the command takes it as these: macOS writes a crash report of a program it ends, and shows the person that Electron quit unexpectedly.
    for (const signal of ["SIGTERM", "SIGHUP"] as const) {
      const child = spawn(process.execPath, [COMMAND, "origin/main"], { cwd: made.repo, env: environment(made), stdio: "ignore" });
      const ended = new Promise<NodeJS.Signals | null>((resolve) => child.on("close", (_code, by) => resolve(by)));
      await until(() => existsSync(noted) || undefined, "the check to start");
      const pid = Number(readFileSync(noted, "utf8"));
      expect(standing(made).left).not.toBe("");
      child.kill(signal);
      expect(await ended).toBe(signal);
      await until(() => !runs(pid) || undefined, "the check's process to end");
      expect(standing(made), signal).toEqual(before);
      rmSync(noted);
    }
  });
});

describe("a records check that could not run (S8)", () => {
  /** Expects a run to exit 2 with `sentence` alone on the error output, and to leave the clone as it was. */
  const refused = (made: Made, sentence: string | RegExp, args?: string[], env?: NodeJS.ProcessEnv): void => {
    const before = standing(made);
    const ran = check(made, args, env);
    if (typeof sentence === "string") expect(ran.stderr).toBe(`${sentence}\n`);
    else expect(ran.stderr).toMatch(sentence);
    expect(ran.stderr.trimEnd().split("\n")).toHaveLength(1);
    expect(ran.status).toBe(2);
    expect(standing(made)).toEqual(before);
  };

  it("names a wrong argument, a body it cannot read, a base that names no commit, a folder that is not the top and a HEAD on no branch", async () => {
    const made = await built.copy(cleanups);
    const usage = "node scripts/records-check.mjs <base> [--inspecting] [--body <file>]";
    refused(made, `It takes one base: ${usage}`, []);
    refused(made, `It takes one base: ${usage}`, ["origin/main", "main"]);
    refused(made, `--worktree is no option of this command: ${usage}`, ["origin/main", "--worktree"]);
    refused(made, `--body needs a file: ${usage}`, ["origin/main", "--body"]);
    refused(made, /^The body's file could not be read: ENOENT.*no-body\.md/u, ["origin/main", "--body", "no-body.md"]);
    refused(made, "The base origin/none names no commit of this repository.", ["origin/none"]);
    refused({ ...made, repo: join(made.repo, "agentory") }, "The records check runs at the top of a repository's worktree.");
    git(made.repo, "checkout", "--quiet", "--detach");
    refused(made, "HEAD stands on no branch, and the check reads the work item from the branch's name.");
  });

  it("names a workflow that does not stand, a clone step that does not read, refs none of which stands and a ref that holds no check", async () => {
    const made = await built.copy(cleanups);
    git(made.owlery, "branch", "--quiet", "-m", "release/next", "other");
    refused(made, "None of the refs the workflow's clone step names stands at its address: v9.9.9, release/next.");
    git(made.owlery, "rm", "--quiet", "-r", "pr-check");
    commitAll(made.owlery, "no check");
    git(made.owlery, "branch", "--quiet", "release/next");
    refused(made, `release/next of https://github.com/MichaelYcJo/owlery.git holds no ${SCRIPT}.`);
    onBase(made, "name: inspection\n");
    refused(made, `The clone step of ${WORKFLOW} in the merge of HEAD and origin/main does not read as the one Owlery writes, so no copy of the check is named.`);
    git(made.origin, "rm", "--quiet", WORKFLOW);
    commitAll(made.origin, "chore: no workflow");
    git(made.repo, "fetch", "--quiet", "origin");
    refused(made, `No workflow stands at ${WORKFLOW} in the merge of HEAD and origin/main, so no copy of the check is named.`);
  });

  it("names the address that does not answer, and one that takes the call and never answers it, at the bound of the call, and goes on past an origin that never answers", async () => {
    const made = await built.copy(cleanups);
    refused(made, /^The check's copy could not be taken from https:\/\/github\.com\/MichaelYcJo\/owlery\.git: fatal: /u, undefined, environment(made, {}, `file://${join(made.base, "nowhere")}/`));
    // The system takes the connection for the listening socket, and nothing here ever answers it.
    const silent = createServer();
    await new Promise<void>((resolve) => silent.listen(0, "127.0.0.1", resolve));
    cleanups.push(() => new Promise<void>((resolve) => void silent.close(() => resolve())));
    const at = `http://127.0.0.1:${String((silent.address() as AddressInfo).port)}/`;
    refused(made, "The check's copy could not be taken from https://github.com/MichaelYcJo/owlery.git: it did not answer in 2 s.", undefined, environment(made, { RECORDS_CHECK_BOUND_MS: "2000" }, at));
    // The question put to the base's remote is a call of its own, with a bound of its own.
    tagged(made, "9.9.9", telling("the check of the tag"));
    git(made.repo, "remote", "set-url", "origin", `${at}origin.git`);
    const unasked = check(made, undefined, environment(made, { RECORDS_CHECK_BOUND_MS: "2000" }));
    expect(unasked.stdout).toContain("The run may differ from the job's: origin did not answer whether origin/main is behind it.\n");
    expect(unasked.stdout).toContain("\nthe check of the tag\n");
    expect(unasked.status).toBe(0);
  });

  it("names a PATH with no python3, and one whose python3 is too old", async () => {
    const made = await built.copy(cleanups);
    const bin = join(made.base, "bin");
    mkdirSync(bin);
    const found = spawnSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).stdout.trim();
    symlinkSync(found, join(bin, "git"));
    refused(made, /^The check needs a python3 of 3\.12 or newer, and none runs here: .*ENOENT\.$/mu, undefined, environment(made, { PATH: bin }));
    standIn(join(bin, "python3"), "exit 3");
    refused(made, "The python3 on the PATH is older than 3.12, which the check needs.", undefined, environment(made, { PATH: `${bin}:${process.env.PATH ?? ""}` }));
  });

  it("names what the check said where it could not judge, and reads an error Python stopped it with as no refusal", async () => {
    const made = await built.copy(cleanups);
    tagged(made, "9.9.9", "import sys\nprint('chain-check: cannot diff', file=sys.stderr)\nsys.exit(2)\n");
    refused(made, "The check stopped before it had judged the records: chain-check: cannot diff");
    git(made.owlery, "tag", "-d", "v9.9.9");
    tagged(made, "9.9.9", "raise ValueError('a fault')\n");
    refused(made, /^The check stopped before it had judged the records: Traceback .* ValueError: a fault$/mu);
  });
});

describe("the clone step the records check reads", () => {
  const address = "https://github.com/MichaelYcJo/owlery.git";

  it("reads each ref and address in the step's order, and reads no step that is written another way", () => {
    const text = workflowText("1.2.3");
    expect(clones(text)).toEqual([
      { ref: "v1.2.3", address },
      { ref: "release/next", address },
    ]);
    expect(clones(`# git clone the check\n${text}`)).toHaveLength(2);
    // One of the two clones written another way would leave a ref unread.
    expect(clones(text.replace("--depth 1 --branch release/next", "--branch release/next"))).toBeNull();
    expect(clones(text.replace("--branch v1.2.3", '--branch "$REF"'))).toBeNull();
    expect(clones("name: inspection\n")).toBeNull();
  });
});
