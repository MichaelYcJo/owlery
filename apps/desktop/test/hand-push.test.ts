// layer: process
// The person's own push from a work item's Changes tab
// (`src/daemon/hand-push.ts`): the branch's tip pushed to the remote the pull
// request stage chooses, never by force, with git's whole output on a
// refusal, and each refusal of Owlery's own with nothing pushed. Each case
// pushes from a worktree of a temporary clone to the clone's `origin`, whose
// checked-out branch is `main` and never the work item's, and reads the
// result there with git; the answers a `Daemon` sends of the push over its
// socket are `daemon-hand-git.test.ts`'s.
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ENV_KEY } from "../src/daemon/env-files";
import { PUSH_OUTPUT_CHARS, pushWorkItem } from "../src/daemon/hand-push";
import { branchedWorktree, git } from "./repositories";
import { until } from "./waits";
import { cleanups, clone, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Writes each file under the folder, its folders made first. */
function written(folder: string, files: Record<string, string>): void {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(folder, path, ".."), { recursive: true });
    writeFileSync(join(folder, path), text);
  }
}

/** The bounds a case's push runs under: the suite's environment and a minute. */
const BOUNDS = { env: { ...process.env } as Record<string, string>, limitMs: 60_000 };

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
    const place = { worktree, branch, baseCommit, baseBranch: "main" };
    expect(await pushWorkItem(place, BOUNDS)).toEqual({ remote: "origin", branch, commit: tip, upToDate: false });
    expect(remoteHead(origin, branch)).toBe(tip);
    expect(await pushWorkItem(place, BOUNDS)).toEqual({ remote: "origin", branch, commit: tip, upToDate: true });
  });

  it("runs with the environment it is given and GIT_TERMINAL_PROMPT=0, so a push hook finds a program on that PATH and a credential prompt fails (row 11)", async () => {
    const { base, worktree, branch, baseCommit } = await workItem();
    const bin = join(base, "login-bin");
    written(bin, { "owlery-push-probe": `#!/bin/sh\necho "prompt=$GIT_TERMINAL_PROMPT" > "${join(base, "probed")}"\n` });
    chmodSync(join(bin, "owlery-push-probe"), 0o755);
    hook(worktree, "pre-push", "owlery-push-probe");
    await pushWorkItem({ worktree, branch, baseCommit, baseBranch: "main" }, { ...BOUNDS, env: { ...BOUNDS.env, PATH: `${bin}:/usr/bin:/bin` } });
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
    const refusal = await pushWorkItem({ worktree, branch, baseCommit, baseBranch: "main" }, BOUNDS).then(
      () => "",
      (error: Error) => error.message,
    );
    expect(refusal).toContain("[rejected]");
    expect(refusal).toMatch(/^hint: /mu);
    expect(refusal).toContain("error: failed to push some refs");
    expect(remoteHead(origin, branch)).toBe(theirs);
  });

  it("refuses a branch whose commit since it left its base adds a path the ignore rules name, and names it, with nothing pushed (row 6)", async () => {
    const { origin, worktree, branch, baseCommit } = await workItem();
    written(worktree, { ".env": "SECRET=1\n" });
    git(worktree, "add", "--force", ".env");
    git(worktree, "commit", "--quiet", "-m", "a secret");
    git(worktree, "rm", "--quiet", "--cached", ".env");
    git(worktree, "commit", "--quiet", "-m", "the secret taken out again");
    await expect(pushWorkItem({ worktree, branch, baseCommit, baseBranch: "main" }, BOUNDS)).rejects.toThrow("Nothing was pushed: the branch commits `.env`, which the repository's ignore rules name, and Owlery sends no such file.");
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
    await expect(pushWorkItem({ worktree, branch, baseCommit, baseBranch: "main" }, BOUNDS)).rejects.toThrow("Nothing was pushed: the branch commits `.env`, which the repository's ignore rules name, and Owlery sends no such file.");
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
    const place = { worktree, branch, baseCommit, baseBranch: "main" };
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
    expect((await pushWorkItem({ worktree, branch, baseCommit, baseBranch: "main" }, BOUNDS)).commit).toBe(tip);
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
    expect((await pushWorkItem({ worktree, branch, baseCommit, baseBranch: "main" }, BOUNDS)).commit).toBe(tip);
    expect(remoteHead(origin, branch)).toBe(tip);
  });

  it("ends a push past its bound and says so, keeps the start of a long refusal up to its bound, and says that a push ended before it started or by a signal did not push (rows 11 and 12)", async () => {
    const { base, origin, worktree, branch, baseCommit } = await workItem();
    const place = { worktree, branch, baseCommit, baseBranch: "main" };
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
    await expect(pushWorkItem({ worktree, branch: "gone", baseCommit, baseBranch: "main" }, BOUNDS)).rejects.toThrow("Nothing was pushed: the branch gone is gone.");
    await expect(pushWorkItem({ worktree, branch, baseCommit: null, baseBranch: "main" }, BOUNDS)).rejects.toThrow("Nothing was pushed: the work item has no base commit recorded, so Owlery cannot tell which commits the push sends.");
    const { repo, root } = repository();
    const alone = await branchedWorktree({ folder: repo, title: "No remote", root });
    git(alone.worktree, "commit", "--quiet", "--allow-empty", "-m", "alone");
    await expect(pushWorkItem({ worktree: alone.worktree, branch: alone.branch, baseCommit: git(repo, "rev-parse", "main").trim(), baseBranch: "main" }, BOUNDS)).rejects.toThrow("Nothing was pushed: the clone has no remote to push the branch to.");
  });
});
