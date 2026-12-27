// layer: process
// The person's own push from a work item's Changes tab
// (`src/daemon/hand-push.ts`): the branch's tip pushed to the remote and the
// branch the pull request stage chooses (`src/daemon/push-name.ts`), never by
// force, that branch written as the upstream, git's whole output on a
// refusal, and each refusal of Owlery's own with nothing pushed. Each case
// pushes from a worktree of a temporary clone to the clone's `origin`, whose
// checked-out branch is `main` and never the work item's, and reads the
// result there with git; the answers a `Daemon` sends of the push over its
// socket, and its push to the branch of a pull request the look adopted, are
// `daemon-hand-git.test.ts`'s.
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { ENV_KEY } from "../src/daemon/env-files";
import { type GitHubCli, ghEnvironment } from "../src/daemon/github";
import { PUSH_DOES, PUSH_OUTPUT_CHARS, pushWorkItem } from "../src/daemon/hand-push";
import { type RefsItem, branchRefs, pushedAs, pushedTo } from "../src/daemon/pull-request-find";
import { MARKER } from "../src/shared/protocol-repository";
import { ghStandIn } from "./chain-run";
import type { Cleanups } from "./chain-work-item";
import { branchedWorktree, git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { cleanups, clone, repository } from "./worktrees-cases";

/** The cleanups of the stand-ins for gh, whose own check that no call was unknown runs among them. */
const ghCleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of ghCleanups.splice(0).reverse()) await cleanup();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Writes each file under the folder, its folders made first. */
function written(folder: string, files: Record<string, string>): void {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(folder, path, ".."), { recursive: true });
    writeFileSync(join(folder, path), text);
  }
}

/** The bounds a case's push runs under: the suite's environment, a minute, and no gh on the login shell's PATH, in the words the daemon says it with, so a push that asks for gh where it lists nothing is refused. */
const BOUNDS = {
  env: { ...process.env } as Record<string, string>,
  limitMs: 60_000,
  github: (): GitHubCli => {
    throw new Error(`no gh stands on the PATH of the login shell, so Owlery cannot ${PUSH_DOES}; GitHub's CLI is at https://cli.github.com`);
  },
};

/** A work item made before every line of git's logs, in a repository with no other. */
const OWN = { createdAt: 0, beside: [] };

/** A work item's worktree in a clone `repo` of `origin`, on a branch of its own off `main` with one commit, which `.gitignore` holding `ignores`, by default naming `.env`, adds. */
async function workItem(ignores = ".env\n"): Promise<{ base: string; origin: string; repo: string; worktree: string; branch: string; baseCommit: string }> {
  const { base, origin, repo, root } = clone();
  const { worktree, branch } = await branchedWorktree({ folder: repo, title: "Pushed by hand", root });
  const baseCommit = git(worktree, "rev-parse", "HEAD").trim();
  written(worktree, { ".gitignore": ignores, "one.txt": "one\n" });
  git(worktree, "add", "--all");
  git(worktree, "commit", "--quiet", "-m", "files");
  return { base, origin, repo, worktree, branch, baseCommit };
}

/**
 * A work item whose branch holds its records, a records root and a
 * `routing.md` that names the branch, which the person pushed with
 * `git push --set-upstream origin <branch>:person-named` and then committed on
 * once more, with a stand-in for gh in its clone. It gives what `workItem`
 * gives, the commit the person pushed, the bounds of a push whose gh is the
 * stand-in, and the upstream the branch's configuration names.
 */
async function pushedUnderAnotherName() {
  const made = await workItem();
  const { base, worktree, branch } = made;
  written(worktree, { "agentory/README.md": `${MARKER}\n`, "agentory/threads/1-pushed-by-hand/routing.md": routingText("1-pushed-by-hand", branch, "2026-12-18") });
  git(worktree, "add", "agentory");
  git(worktree, "commit", "--quiet", "-m", "records");
  git(worktree, "push", "--quiet", "--set-upstream", "origin", `${branch}:person-named`);
  const named = git(worktree, "rev-parse", "HEAD").trim();
  git(worktree, "commit", "--quiet", "--allow-empty", "-m", "later");
  const gh = ghStandIn(ghCleanups, base);
  const cli: GitHubCli = { gh: gh.gh as GitHubCli["gh"], env: ghEnvironment({ PATH: process.env.PATH ?? "/usr/bin:/bin" }), cwd: worktree, limitMs: 20_000 };
  const bounds = { ...BOUNDS, github: () => cli };
  const upstream = (): string => `${git(worktree, "config", `branch.${branch}.remote`).trim()} ${git(worktree, "config", `branch.${branch}.merge`).trim()}`;
  return { ...made, named, gh, bounds, upstream, place: { worktree, branch, baseCommit: made.baseCommit, baseBranch: "main", earlier: OWN } };
}

/** A call of a stand-in for gh by its first four arguments, as `pr list --head <branch>`. */
const heads = (call: readonly string[]): string => call.slice(0, 4).join(" ");

/** The commit the remote's branch names, or the empty text where it names none. */
function remoteHead(origin: string, branch: string): string {
  try {
    return git(origin, "rev-parse", "--verify", "--quiet", `refs/heads/${branch}`).trim();
  } catch {
    return "";
  }
}

/** Writes a hook of the repository the worktree belongs to, as a `/bin/sh` script. */
function hook(worktree: string, name: string, body: string): void {
  const hooks = resolve(worktree, git(worktree, "rev-parse", "--git-path", "hooks").trim());
  mkdirSync(hooks, { recursive: true });
  writeFileSync(join(hooks, name), `#!/bin/sh\n${body}\n`);
  chmodSync(join(hooks, name), 0o755);
}

describe("the person's own push of a work item's branch", () => {
  it("pushes the branch's tip to origin, then says the remote is up to date where it holds that tip already (row 11)", async () => {
    const { origin, worktree, branch, baseCommit } = await workItem();
    const tip = git(worktree, "rev-parse", "HEAD").trim();
    const place = { worktree, branch, baseCommit, baseBranch: "main", earlier: OWN };
    expect(await pushWorkItem(place, BOUNDS)).toEqual({ remote: "origin", branch, commit: tip, upToDate: false });
    expect(remoteHead(origin, branch)).toBe(tip);
    // The pushed branch is the upstream from then on, as after the pull request stage's push (H1 of #1509).
    expect([git(worktree, "config", `branch.${branch}.remote`).trim(), git(worktree, "config", `branch.${branch}.merge`).trim()]).toEqual(["origin", `refs/heads/${branch}`]);
    expect(await pushWorkItem(place, BOUNDS)).toEqual({ remote: "origin", branch, commit: tip, upToDate: true });
  });

  it("runs with the environment it is given and GIT_TERMINAL_PROMPT=0, so a push hook finds a program on that PATH and a credential prompt fails (row 11)", async () => {
    const { base, worktree, branch, baseCommit } = await workItem();
    const bin = join(base, "login-bin");
    written(bin, { "owlery-push-probe": `#!/bin/sh\necho "prompt=$GIT_TERMINAL_PROMPT" > "${join(base, "probed")}"\n` });
    chmodSync(join(bin, "owlery-push-probe"), 0o755);
    hook(worktree, "pre-push", "owlery-push-probe");
    await pushWorkItem({ worktree, branch, baseCommit, baseBranch: "main", earlier: OWN }, { ...BOUNDS, env: { ...BOUNDS.env, PATH: `${bin}:/usr/bin:/bin` } });
    expect(readFileSync(join(base, "probed"), "utf8")).toBe("prompt=0\n");
  });

  it("gives git's whole output where the remote refuses a push that is no fast-forward, its hint lines among it, and moves nothing there (rows 11 and 12)", async () => {
    const { base, origin, worktree, branch, baseCommit } = await workItem();
    // A second clone pushes another commit to the branch first.
    const other = join(base, "other");
    git(base, "clone", "--quiet", origin, other);
    git(other, "-c", "user.name=Another", "-c", "user.email=another@owlery.invalid", "commit", "--quiet", "--allow-empty", "-m", "first there");
    git(other, "push", "--quiet", "origin", `HEAD:refs/heads/${branch}`);
    const theirs = remoteHead(origin, branch);
    const refusal = await pushWorkItem({ worktree, branch, baseCommit, baseBranch: "main", earlier: OWN }, BOUNDS).then(
      () => "",
      (error: Error) => error.message,
    );
    expect(refusal).toContain("[rejected]");
    expect(refusal).toMatch(/^hint: /mu);
    expect(refusal).toContain("error: failed to push some refs");
    expect(remoteHead(origin, branch)).toBe(theirs);
    // A push git refused writes no upstream.
    expect(git(worktree, "for-each-ref", "--format=%(upstream)", `refs/heads/${branch}`).trim()).toBe("");
  });

  it("refuses a branch whose commit since it left its base adds a path the ignore rules name, and names it, with nothing pushed (row 6)", async () => {
    const { origin, worktree, branch, baseCommit } = await workItem();
    written(worktree, { ".env": "SECRET=1\n" });
    git(worktree, "add", "--force", ".env");
    git(worktree, "commit", "--quiet", "-m", "a secret");
    git(worktree, "rm", "--quiet", "--cached", ".env");
    git(worktree, "commit", "--quiet", "-m", "the secret taken out again");
    await expect(pushWorkItem({ worktree, branch, baseCommit, baseBranch: "main", earlier: OWN }, BOUNDS)).rejects.toThrow("Nothing was pushed: the branch commits `.env`, which the repository's ignore rules name, and Owlery sends no such file.");
    expect(remoteHead(origin, branch)).toBe("");
  });

  it("refuses a path the ignore rules name with the same sentence where the base's `Committed env files` names it (#547, S11)", async () => {
    const { origin, repo, worktree, branch, baseCommit } = await workItem();
    written(repo, { "agentory/config.json": `${JSON.stringify({ [ENV_KEY]: [".env"] })}\n` });
    git(repo, "add", "agentory/config.json");
    git(repo, "commit", "--quiet", "-m", "name .env");
    written(worktree, { ".env": "SECRET=1\n" });
    git(worktree, "add", "--force", ".env");
    git(worktree, "commit", "--quiet", "-m", "a secret");
    await expect(pushWorkItem({ worktree, branch, baseCommit, baseBranch: "main", earlier: OWN }, BOUNDS)).rejects.toThrow("Nothing was pushed: the branch commits `.env`, which the repository's ignore rules name, and Owlery sends no such file.");
    expect(remoteHead(origin, branch)).toBe("");
  });

  it("refuses a branch that commits a .env file the ignore rules do not name and the base's `Committed env files` does not, naming it and not the .env.example the key names, with nothing pushed; and pushes the change of .env.example alone (#547, S7 and S8)", async () => {
    const { origin, repo, worktree, branch, baseCommit } = await workItem("");
    written(repo, { "agentory/config.json": `${JSON.stringify({ [ENV_KEY]: [".env.example"] })}\n` });
    git(repo, "add", "agentory/config.json");
    git(repo, "commit", "--quiet", "-m", "name the example");
    written(worktree, { ".env.example": "TOKEN=\n" });
    git(worktree, "add", ".env.example");
    git(worktree, "commit", "--quiet", "-m", "the example");
    const exampleOnly = git(worktree, "rev-parse", "HEAD").trim();
    written(worktree, { ".env": "SECRET=1\n" });
    git(worktree, "add", ".env");
    git(worktree, "commit", "--quiet", "-m", "a secret");
    const place = { worktree, branch, baseCommit, baseBranch: "main", earlier: OWN };
    await expect(pushWorkItem(place, BOUNDS)).rejects.toThrow("Nothing was pushed: the branch commits `.env`, and Owlery sends no `.env` file that `Committed env files` of `agentory/config.json` at the base branch does not name as one the repository commits on purpose.");
    expect(remoteHead(origin, branch)).toBe("");
    // The person rebuilds the branch without the secret's commit.
    git(worktree, "reset", "--quiet", "--hard", exampleOnly);
    expect((await pushWorkItem(place, BOUNDS)).commit).toBe(exampleOnly);
    expect(remoteHead(origin, branch)).toBe(exampleOnly);
  });

  it("pushes a branch whose commit only removes a .env file the base tracks and the ignore rules do not name (#547, S12)", async () => {
    const { origin, repo, worktree, branch, baseCommit } = await workItem("");
    written(repo, { ".env.local": "TOKEN=\n" });
    git(repo, "add", ".env.local");
    git(repo, "commit", "--quiet", "-m", "track a local env");
    git(worktree, "merge", "--quiet", "--no-edit", "main");
    git(worktree, "rm", "--quiet", ".env.local");
    git(worktree, "commit", "--quiet", "-m", "remove the local env");
    const tip = git(worktree, "rev-parse", "HEAD").trim();
    expect((await pushWorkItem({ worktree, branch, baseCommit, baseBranch: "main", earlier: OWN }, BOUNDS)).commit).toBe(tip);
    expect(remoteHead(origin, branch)).toBe(tip);
  });

  it("reads the branch's commits from the commit it last shares with its base branch, so a path the ignore rules name that the base committed and the branch merged in sends nothing of the branch's (row 6)", async () => {
    const { origin, repo, worktree, branch, baseCommit } = await workItem();
    // `main` takes a commit of `.env` after the work item's base commit, and the branch merges `main`: read from the base commit, that commit would be the branch's.
    written(repo, { ".env": "SECRET=1\n" });
    git(repo, "add", "--force", ".env");
    git(repo, "commit", "--quiet", "-m", "main holds a secret");
    git(worktree, "merge", "--quiet", "--no-edit", "main");
    const tip = git(worktree, "rev-parse", "HEAD").trim();
    expect((await pushWorkItem({ worktree, branch, baseCommit, baseBranch: "main", earlier: OWN }, BOUNDS)).commit).toBe(tip);
    expect(remoteHead(origin, branch)).toBe(tip);
  });

  it("ends a push past its bound and says so, keeps the start of a long refusal up to its bound, and says that a push ended before it started or by a signal did not push (rows 11 and 12)", async () => {
    const { base, origin, worktree, branch, baseCommit } = await workItem();
    const place = { worktree, branch, baseCommit, baseBranch: "main", earlier: OWN };
    const holding = join(base, "holding");
    hook(worktree, "pre-push", `touch "${holding}"; sleep 30`);
    await expect(pushWorkItem(place, { ...BOUNDS, limitMs: 500 })).rejects.toThrow("Nothing was pushed: git push did not end in 0.5 seconds and was ended.");
    // Under a loaded machine the bound can pass before git reaches the hook, so the hook may not have started.
    rmSync(holding, { force: true });
    const ending = new AbortController();
    const pushing = pushWorkItem(place, { ...BOUNDS, ended: ending.signal }).then(
      () => "",
      (error: Error) => error.message,
    );
    await until(() => (existsSync(holding) ? true : undefined), "the hook's mark that it holds git push");
    ending.abort();
    expect(await pushing).toBe("Nothing was pushed: the signal SIGTERM ended git push.");
    await expect(pushWorkItem(place, { ...BOUNDS, ended: ending.signal })).rejects.toThrow("Nothing was pushed: git push did not start: it was ended before it started.");
    hook(worktree, "pre-push", `head -c ${String(PUSH_OUTPUT_CHARS + 4096)} /dev/zero | tr '\\0' x >&2; exit 1`);
    const refusal = await pushWorkItem(place, BOUNDS).then(
      () => "",
      (error: Error) => error.message,
    );
    expect(refusal).toBe("x".repeat(PUSH_OUTPUT_CHARS));
    expect(remoteHead(origin, branch)).toBe("");
  });

  it("refuses a branch that is gone, a work item with no base commit recorded, and a clone with no remote, with nothing pushed", async () => {
    const { worktree, branch, baseCommit } = await workItem();
    await expect(pushWorkItem({ worktree, branch: "gone", baseCommit, baseBranch: "main", earlier: OWN }, BOUNDS)).rejects.toThrow("Nothing was pushed: the branch gone is gone.");
    await expect(pushWorkItem({ worktree, branch, baseCommit: null, baseBranch: "main", earlier: OWN }, BOUNDS)).rejects.toThrow("Nothing was pushed: the work item has no base commit recorded, so Owlery cannot tell which commits the push sends.");
    const { repo, root } = repository();
    const alone = await branchedWorktree({ folder: repo, title: "No remote", root });
    git(alone.worktree, "commit", "--quiet", "--allow-empty", "-m", "alone");
    await expect(pushWorkItem({ worktree: alone.worktree, branch: alone.branch, baseCommit: git(repo, "rev-parse", "main").trim(), baseBranch: "main", earlier: OWN }, BOUNDS)).rejects.toThrow("Nothing was pushed: the clone has no remote to push the branch to.");
  });
});

describe("the branch the person's push goes to, by the pull request stage's rule (#1509)", () => {
  it("pushes to the local name, writes it as the upstream and leaves the branch the upstream named where gh lists no open pull request of this repository there, only a fork's, or two (S2)", async () => {
    const pull = (number: number, fork: boolean) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, headRefOid: "", body: "", isCrossRepository: fork });
    for (const listed of [[], [pull(6, true)], [pull(3, false), pull(5, false)]]) {
      const { origin, worktree, branch, named, gh, bounds, upstream, place } = await pushedUnderAnotherName();
      gh.answer("list", { out: JSON.stringify(listed) });
      const tip = git(worktree, "rev-parse", "HEAD").trim();
      expect(await pushWorkItem(place, bounds), JSON.stringify(listed)).toEqual({ remote: "origin", branch, commit: tip, upToDate: false });
      expect([remoteHead(origin, branch), remoteHead(origin, "person-named"), upstream(), gh.calls().map(heads)], JSON.stringify(listed)).toEqual([tip, named, `origin refs/heads/${branch}`, ["pr list --head person-named"]]);
    }
  });

  it("asks for no gh and pushes to the local name where the upstream is the base, as a branch cut from the base's remote-tracking branch has, and where the branch the upstream names holds no records of the work item, then tracks the local name (S2, S3)", async () => {
    const cut = await workItem();
    git(cut.worktree, "branch", "--quiet", "--set-upstream-to=origin/main");
    const tip = git(cut.worktree, "rev-parse", "HEAD").trim();
    expect(await pushWorkItem({ worktree: cut.worktree, branch: cut.branch, baseCommit: cut.baseCommit, baseBranch: "main", earlier: OWN }, BOUNDS)).toEqual({ remote: "origin", branch: cut.branch, commit: tip, upToDate: false });
    expect(git(cut.worktree, "config", `branch.${cut.branch}.merge`).trim()).toBe(`refs/heads/${cut.branch}`);

    // The person pushed the branch under another name before the work item's records stood on it.
    const early = await workItem();
    git(early.worktree, "push", "--quiet", "--set-upstream", "origin", `${early.branch}:person-named`);
    git(early.worktree, "commit", "--quiet", "--allow-empty", "-m", "later");
    const earlyTip = git(early.worktree, "rev-parse", "HEAD").trim();
    expect((await pushWorkItem({ worktree: early.worktree, branch: early.branch, baseCommit: early.baseCommit, baseBranch: "main", earlier: OWN }, BOUNDS)).branch).toBe(early.branch);
    expect(remoteHead(early.origin, early.branch)).toBe(earlyTip);
  });

  it("pushes nothing and leaves the upstream where gh cannot list the pull requests of the branch the upstream names: no gh on the login shell's PATH, a list gh fails, one past the push's bound and one the push's signal ends (S3, S7)", async () => {
    const missing = await pushedUnderAnotherName();
    await expect(pushWorkItem(missing.place, BOUNDS)).rejects.toThrow(`Nothing was pushed: Owlery pushes to person-named on origin, the name the branch has there, only where GitHub lists one open pull request of this repository on it, and it could not list them: no gh stands on the PATH of the login shell, so Owlery cannot ${PUSH_DOES}; GitHub's CLI is at https://cli.github.com.`);
    expect([remoteHead(missing.origin, missing.branch), remoteHead(missing.origin, "person-named"), missing.upstream()]).toEqual(["", missing.named, "origin refs/heads/person-named"]);

    const failing = await pushedUnderAnotherName();
    failing.gh.answer("list", { err: "To get started with GitHub CLI, please run:  gh auth login\nmore\n", exit: 4 });
    await expect(pushWorkItem(failing.place, failing.bounds)).rejects.toThrow("Nothing was pushed: Owlery pushes to person-named on origin, the name the branch has there, only where GitHub lists one open pull request of this repository on it, and it could not list them: gh pr list exited with code 4: To get started with GitHub CLI, please run:  gh auth login.");
    expect([remoteHead(failing.origin, failing.branch), remoteHead(failing.origin, "person-named"), failing.upstream()]).toEqual(["", failing.named, "origin refs/heads/person-named"]);

    const held = await pushedUnderAnotherName();
    held.gh.answer("list", { held: true });
    await expect(pushWorkItem(held.place, { ...held.bounds, limitMs: 500 })).rejects.toThrow("Nothing was pushed: Owlery pushes to person-named on origin, the name the branch has there, only where GitHub lists one open pull request of this repository on it, and it could not list them: gh pr list did not end within 0.5 seconds and was stopped.");
    // One call takes a held answer, and the call the bound ended may have taken it, so the next call is given one of its own.
    held.gh.answer("list", { held: true });
    // The bound may have ended the first call before its count, which then names no call, so the push's list is the call after those counted now.
    const list = held.gh.calls().length + 1;
    const ending = new AbortController();
    const pushing = pushWorkItem(held.place, { ...held.bounds, ended: ending.signal }).then(
      () => "",
      (error: Error) => error.message,
    );
    // Until the list waits for its release, the stand-in turns the signal into exit 143, so the case ends it only once it waits.
    await until(() => (held.gh.calls().length === list && held.gh.waits(list) ? true : undefined), "the push's list of the branch the upstream names, held and waiting for its release");
    ending.abort();
    expect(await pushing).toBe("Nothing was pushed: Owlery pushes to person-named on origin, the name the branch has there, only where GitHub lists one open pull request of this repository on it, and it could not list them: the signal SIGTERM ended gh pr list.");
    expect([remoteHead(held.origin, held.branch), remoteHead(held.origin, "person-named"), held.upstream()]).toEqual(["", held.named, "origin refs/heads/person-named"]);
  });

  it("pushes nothing and calls no gh where git cannot list the branch's refs, and says so with git's first line (S4)", async () => {
    const broken = await pushedUnderAnotherName();
    const bin = join(broken.base, "bin");
    mkdirSync(bin);
    standIn(join(bin, "git"), `case "$1" in for-each-ref) echo 'fatal: the refs cannot be listed' >&2; exit 128 ;; esac\nexec /usr/bin/git "$@"`);
    const path = process.env.PATH;
    process.env.PATH = `${bin}:${path ?? "/usr/bin:/bin"}`;
    let said: string;
    try {
      said = await pushWorkItem(broken.place, broken.bounds).then(
        () => "",
        (error: Error) => error.message,
      );
    } finally {
      process.env.PATH = path;
    }
    expect(said).toBe("Nothing was pushed: Owlery could not read the branch's upstream: fatal: the refs cannot be listed.");
    expect([broken.gh.calls(), remoteHead(broken.origin, broken.branch), remoteHead(broken.origin, "person-named"), broken.upstream()]).toEqual([[], "", broken.named, "origin refs/heads/person-named"]);
  });

  it("says the commit was pushed and the upstream was not written, with git's first line, where git cannot write the clone's configuration after the push (S5)", async () => {
    const { origin, worktree, branch, baseCommit } = await workItem();
    const tip = git(worktree, "rev-parse", "HEAD").trim();
    const lock = resolve(worktree, git(worktree, "rev-parse", "--git-common-dir").trim(), "config.lock");
    writeFileSync(lock, "");
    const said = await pushWorkItem({ worktree, branch, baseCommit, baseBranch: "main", earlier: OWN }, BOUNDS).then(
      () => "",
      (error: Error) => error.message,
    );
    rmSync(lock);
    expect(said).toMatch(new RegExp(`^The commit ${tip.slice(0, 7)} was pushed to ${branch} on origin, and Owlery could not write that branch as the upstream of ${branch}: git config branch\\.${branch}\\.remote exited with code \\d+: error: could not lock config file .*config: File exists\\.$`, "u"));
    expect([remoteHead(origin, branch), git(worktree, "for-each-ref", "--format=%(upstream)", `refs/heads/${branch}`).trim()]).toEqual([tip, ""]);
  });

  describe("of a branch renamed in git after it was pushed (#1937)", () => {
    const NEW = "renamed/by-hand";
    const pull = (at: string) => ({ number: 4, url: "https://github.com/owner/project/pull/4", headRefOid: at, body: "", isCrossRepository: false });
    /** A work item, with its records or none, pushed under its branch's name with an upstream or none, then renamed in git and committed on once more, with a stand-in for gh that lists one open pull request on the old name. */
    async function renamed({ records = false, upstream = true } = {}) {
      const made = await workItem();
      const { base, worktree, branch: old } = made;
      if (records) {
        written(worktree, { "agentory/README.md": `${MARKER}\n`, "agentory/threads/1-pushed-by-hand/routing.md": routingText("1-pushed-by-hand", old, "2026-12-18") });
        git(worktree, "add", "agentory");
        git(worktree, "commit", "--quiet", "-m", "records");
      }
      git(worktree, "push", "--quiet", ...(upstream ? ["--set-upstream"] : []), "origin", old);
      git(worktree, "branch", "-m", NEW);
      if (records) written(worktree, { "agentory/threads/1-pushed-by-hand/routing.md": routingText("1-pushed-by-hand", NEW, "2026-12-18") });
      git(worktree, "commit", "--quiet", "--allow-empty", "-am", "after the rename");
      const gh = ghStandIn(ghCleanups, base);
      gh.answer("list", { out: JSON.stringify([pull(made.baseCommit)]) });
      const cli: GitHubCli = { gh: gh.gh as GitHubCli["gh"], env: ghEnvironment({ PATH: process.env.PATH ?? "/usr/bin:/bin" }), cwd: worktree, limitMs: 20_000 };
      const place = { worktree, branch: NEW, baseCommit: made.baseCommit, baseBranch: "main" as string, earlier: OWN };
      const directory = records ? "agentory/threads/1-pushed-by-hand" : null;
      const names = async (over: Partial<RefsItem> = {}): Promise<[string[], string]> => {
        const refs = await branchRefs(worktree, [{ branch: NEW, baseBranch: "main", directory, earlier: OWN, ...over }]);
        const base = over.baseBranch ?? "main";
        return [pushedAs(NEW, refs, base), pushedTo(NEW, refs, base)];
      };
      const onRemote = (): string[] => git(made.origin, "for-each-ref", "--format=%(refname:lstrip=2) %(objectname)", "refs/heads").trim().split("\n").filter((line) => !line.startsWith("main "));
      return { ...made, old, gh, place, names, onRemote, bounds: { ...BOUNDS, github: () => cli }, tip: () => git(worktree, "rev-parse", "HEAD").trim() };
    }

    it.each([[{ records: false, upstream: true }], [{ records: true, upstream: false }], [{ records: false, upstream: false }], [{ records: true, upstream: true }]])("goes on to the branch of the remote its pull request stands on, by the one name the look for a pull request reads too, with %o", async (how) => {
      const of = await renamed(how);
      expect(await of.names()).toEqual([[of.old], of.old]);
      const tip = of.tip();
      expect(await pushWorkItem(of.place, of.bounds)).toEqual({ remote: "origin", branch: of.old, commit: tip, upToDate: false });
      expect(of.onRemote()).toEqual([`${of.old} ${tip}`]);
      // The push wrote that branch as the upstream, and the next one reads it the same.
      git(of.worktree, "commit", "--quiet", "--allow-empty", "-m", "once more");
      expect([(await pushWorkItem(of.place, of.bounds)).branch, of.onRemote()]).toEqual([of.old, [`${of.old} ${of.tip()}`]]);
    });

    it("goes to the new name where no open pull request, or more than one, stands on the old one, and stays there", async () => {
      for (const listed of [[], [pull("a"), pull("b")]]) {
        const of = await renamed();
        of.gh.answer("list", { out: JSON.stringify(listed) });
        expect((await pushWorkItem(of.place, of.bounds)).branch).toBe(NEW);
        expect(await of.names()).toEqual([[NEW], NEW]);
      }
      // A push of the new name by the person comes after the rename, whatever the upstream says.
      const by = await renamed({ upstream: false });
      git(by.worktree, "push", "--quiet", "origin", NEW);
      expect(await by.names()).toEqual([[NEW], NEW]);
    });

    it("takes no earlier name that another local branch bears by now, that another work item stores, that is the base, or that the branch bore before the work item was made, and goes back past it to one it can take", async () => {
      const of = await renamed({ upstream: false });
      const none: [string[], string] = [[], NEW];
      expect(await of.names({ earlier: { createdAt: 0, beside: ["another", of.old] } })).toEqual(none);
      expect(await of.names({ earlier: { createdAt: Date.now() + 5000, beside: [] } })).toEqual(none);
      for (const baseBranch of [of.old, `origin/${of.old}`]) expect(await of.names({ baseBranch })).toEqual(none);
      git(of.repo, "branch", of.old, "main");
      expect(await of.names()).toEqual(none);
      git(of.repo, "branch", "-D", of.old);
      git(of.worktree, "push", "--quiet", "origin", `${NEW}:refs/heads/between`);
      git(of.worktree, "branch", "-m", "between");
      git(of.worktree, "branch", "-m", NEW);
      expect(await of.names()).toEqual([["between"], "between"]);
      expect(await of.names({ earlier: { createdAt: 0, beside: ["between"] } })).toEqual([[of.old], of.old]);
      git(of.repo, "fetch", "--quiet", "--prune", "origin");
      git(of.origin, "branch", "-D", "between", of.old);
      git(of.repo, "fetch", "--quiet", "--prune", "origin");
      expect(await of.names()).toEqual(none);
    });

    it("takes no branch of the remote that another person pushed under the name, and goes on with the work item's own where another person committed on it", async () => {
      const { base, origin, worktree, branch: old } = await workItem();
      const theirs = join(base, "theirs");
      git(base, "clone", "--quiet", origin, theirs);
      const commit = (message: string) => git(theirs, "-c", "user.name=Another", "-c", "user.email=another@owlery.invalid", "commit", "--quiet", "--allow-empty", "-m", message);
      commit("another person's work");
      git(theirs, "push", "--quiet", "origin", `HEAD:refs/heads/${old}`);
      git(worktree, "fetch", "--quiet", "origin");
      git(worktree, "branch", "-m", NEW);
      const read = async (): Promise<[string[], string]> => {
        const refs = await branchRefs(worktree, [{ branch: NEW, baseBranch: "main", directory: null, earlier: OWN }]);
        return [pushedAs(NEW, refs, "main"), pushedTo(NEW, refs, "main")];
      };
      expect(await read()).toEqual([[], NEW]);
      // Once the branch holds that work, as one checked out from the remote does, the remote's branch is its own, though no push of this clone sent it.
      git(worktree, "merge", "--quiet", "--no-edit", `origin/${old}`);
      expect(await read()).toEqual([[old], old]);

      const own = await renamed();
      const beside = join(own.base, "beside");
      git(own.base, "clone", "--quiet", "--branch", own.old, own.origin, beside);
      git(beside, "-c", "user.name=Another", "-c", "user.email=another@owlery.invalid", "commit", "--quiet", "--allow-empty", "-m", "beside");
      git(beside, "push", "--quiet", "origin", own.old);
      git(own.worktree, "fetch", "--quiet", "origin");
      expect(await own.names()).toEqual([[own.old], own.old]);
      // Git refuses the push there in its own words, and no second branch opens.
      await expect(pushWorkItem(own.place, own.bounds)).rejects.toThrow("[rejected]");
      expect(own.onRemote().map((line) => line.split(" ")[0])).toEqual([own.old]);
    });
  });
});
