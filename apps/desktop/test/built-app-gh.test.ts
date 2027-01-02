// layer: app
// The `gh` a built-app case's daemon calls (issue #855). The daemon calls the
// first `gh` on the PATH the person's login shell answers, and on its own PATH
// where the shell answers none (`src/daemon/daemon-pull-request.ts#PullRequestSubject.githubCli`,
// `src/daemon/login-shell.ts#loginPath`). `BuiltApp.start` puts a stand-in's folder
// first on both: the folder of the case's own stand-in where the case names
// one, and otherwise the suite's, whose `gh` answers no call, says that it is
// the suite's stand-in, exits non-zero and notes each call in the daemon's run
// folder (`built-app.ts#GH_CALLS`). Each case starts the app on a temporary
// repository, and a second client of its daemon asks for the repository's
// open issues, which the daemon reads through `gh issue list`.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { BuiltApp, GH_CALLS, START_STOP_MS, STOP_MS } from "./built-app";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { asSecondClient } from "./terminal-pane";
import { CASE_MS, until } from "./waits";

// Each case starts an app of its own.
describe("the gh a built-app case's daemon calls (A22)", { timeout: CASE_MS + START_STOP_MS }, () => {
  let app: BuiltApp | undefined;
  let made: ReturnType<typeof temporaryRepository> | undefined;

  afterEach(async () => {
    await app?.stop();
    app = undefined;
    made?.remove();
    made = undefined;
  }, STOP_MS);

  /** The lines of a file, none where it does not stand. */
  const lines = (file: string): string[] => (existsSync(file) ? readFileSync(file, "utf8").split("\n").filter((line) => line !== "") : []);

  /** Starts the app on the case's temporary repository, with `env` and `gh` as `BuiltApp.start` takes them, and gives the started app. */
  async function started(env: Record<string, string> = {}, gh?: string): Promise<BuiltApp> {
    app = await BuiltApp.start({ OWLERY_WORKTREES: temporaryRepositoryOfCase().root, ...env }, gh === undefined ? {} : { gh });
    return app;
  }

  /** Has a second client of the app's daemon ask for the open issues of the case's repository, and gives the daemon's answer. */
  async function issuesAsked(of: BuiltApp): Promise<Record<string, unknown>> {
    await until(() => of.daemonPid(), "the daemon's run file", { poll: 100 });
    return asSecondClient({ type: "listIssues", requestId: 1, repo: made?.repo }, "issues", of);
  }

  it("reaches the suite's stand-in, which refuses the call, says so and notes it, where the case names no gh and the app runs the person's own login shell", async () => {
    const of = await started();
    const answer = await issuesAsked(of);
    expect(answer.type, JSON.stringify(answer)).toBe("error");
    expect(String(answer.message)).toContain("the suite's stand-in for gh");
    const calls = lines(join(of.userData, "run", GH_CALLS));
    expect(calls.length, calls.join("\n")).toBeGreaterThan(0);
    for (const call of calls) expect(call).toMatch(/^issue list --state open /u);
  });

  it("reaches the suite's stand-in through the app's own PATH where the login shell answers no PATH", async () => {
    const shell = join(temporaryFolder(), "shell");
    // The login shell answers the daemon's lookups with nothing, and a pane it would start ends at once.
    standIn(shell, "exit 0");
    const of = await started({ SHELL: shell });
    const answer = await issuesAsked(of);
    expect(answer.type, JSON.stringify(answer)).toBe("error");
    expect(String(answer.message)).toContain("the suite's stand-in for gh");
    expect(lines(join(of.userData, "run", GH_CALLS)).length).toBeGreaterThan(0);
  });

  it("reaches the case's own stand-in where the case names one, and the suite's notes no call", async () => {
    const folder = join(temporaryFolder(), "own-gh");
    mkdirSync(folder);
    const gh = standIn(join(folder, "gh"), [`printf '%s\\n' "$*" >> '${join(folder, "calls")}'`, "echo '[]'"].join("\n"));
    const of = await started({}, gh);
    const answer = await issuesAsked(of);
    expect(answer, JSON.stringify(answer)).toMatchObject({ type: "issues", requestId: 1, issues: [], assigned: [] });
    const calls = lines(join(folder, "calls"));
    expect(calls.length, calls.join("\n")).toBeGreaterThan(0);
    for (const call of calls) expect(call).toMatch(/^issue list --state open /u);
    expect(lines(join(of.userData, "run", GH_CALLS))).toEqual([]);
  });

  it("starts no app on a stand-in of the tree, which the daemon would take from the main checkout where the tree is a linked worktree", async () => {
    await expect(started({}, join(__dirname, "fixtures", "sample-gh", "gh"))).rejects.toThrow("stands in the tree");
  });

  /** The case's temporary repository, made at the first call of the case. Its remote `origin` is a folder beside it and names no GitHub host, so the daemon reads the failure `gh` printed and not that the repository has no remote (`src/daemon/issues.ts#issueFailure`), and a person's own `gh` that a case reached would fail without reaching GitHub. */
  function temporaryRepositoryOfCase(): ReturnType<typeof temporaryRepository> {
    if (made === undefined) {
      made = temporaryRepository("gh-calls");
      git(made.repo, "remote", "add", "origin", join(made.base, "origin.git"));
    }
    return made;
  }

  /** The folder that holds the case's temporary repository, which the repository's removal removes. */
  function temporaryFolder(): string {
    return temporaryRepositoryOfCase().base;
  }
});
