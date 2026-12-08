// layer: process
// The person's own commit from a work item's Changes tab
// (`src/daemon/hand-commit.ts`): the index as it stands committed with the
// person's message, identity and hooks, and each refusal with nothing
// committed and the index as it stood. Each case runs git in a temporary
// repository's worktree and reads the result with git; the answers a `Daemon`
// sends of the commit over its socket are `daemon-hand-git.test.ts`'s.
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { commitStaged } from "../src/daemon/hand-commit";
import { branchedWorktree, git } from "./repositories";
import { until } from "./waits";
import { cleanups, repository } from "./worktrees-cases";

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

/** A work item's worktree on a branch of its own off `main`, whose commit holds `one.txt`, `two.txt` and `.gitignore` naming `.env`, with the repository's folder. */
async function workItem(): Promise<{ repo: string; base: string; worktree: string }> {
  const { repo, base, root } = repository();
  const { worktree } = await branchedWorktree({ folder: repo, title: "Committed by hand", root });
  written(worktree, { "one.txt": "one\n", "two.txt": "two\n", ".gitignore": ".env\n" });
  git(worktree, "add", "--all");
  git(worktree, "commit", "--quiet", "-m", "files");
  return { repo, base, worktree };
}

/** Writes a hook of the repository the worktree belongs to, as a `/bin/sh` script. */
function hook(worktree: string, name: string, body: string): void {
  const hooks = resolve(worktree, git(worktree, "rev-parse", "--git-path", "hooks").trim());
  mkdirSync(hooks, { recursive: true });
  writeFileSync(join(hooks, name), `#!/bin/sh\n${body}\n`);
  chmodSync(join(hooks, name), 0o755);
}

const head = (worktree: string): string => git(worktree, "rev-parse", "HEAD").trim();
const staged = (worktree: string): string => git(worktree, "diff", "--cached");
const environment = (): Record<string, string> => ({ ...process.env }) as Record<string, string>;

describe("the person's own commit of the index", () => {
  it("commits what is staged alone, with the message as git cleans one given with -m and no trailer, and leaves the change not staged where it stood (row 9)", async () => {
    const { worktree } = await workItem();
    written(worktree, { "one.txt": "one, staged\n", "two.txt": "two, not staged\n" });
    git(worktree, "add", "one.txt");
    const before = head(worktree);
    const commit = await commitStaged(worktree, "\nStaged by hand   \n\n\n\n# kept as written\n\n", { env: environment() });
    expect(commit).toBe(head(worktree));
    expect(git(worktree, "rev-parse", `${commit}^`).trim()).toBe(before);
    expect(git(worktree, "log", "-1", "--format=%B", commit).replace(/\n+$/u, "")).toBe("Staged by hand\n\n# kept as written");
    expect(git(worktree, "show", "--name-only", "--format=", commit).trim()).toBe("one.txt");
    expect(git(worktree, "diff", "--name-only").trim()).toBe("two.txt");
    expect(staged(worktree)).toBe("");
  });

  it("takes its author and committer from the .gitconfig of the HOME it runs under, and runs a pre-commit hook that finds a program on the PATH it is given alone (row 9)", async () => {
    const { worktree, base } = await workItem();
    git(worktree, "config", "--unset", "user.name");
    git(worktree, "config", "--unset", "user.email");
    const home = join(base, "home");
    const bin = join(base, "login-bin");
    written(home, { ".gitconfig": "[user]\n\tname = A Person\n\temail = person@example.invalid\n" });
    written(bin, { "owlery-hook-probe": `#!/bin/sh\necho ran > "${join(base, "probed")}"\n` });
    chmodSync(join(bin, "owlery-hook-probe"), 0o755);
    hook(worktree, "pre-commit", "owlery-hook-probe");
    written(worktree, { "one.txt": "one, staged\n" });
    git(worktree, "add", "one.txt");
    const env = environment();
    delete env.GIT_CONFIG_GLOBAL;
    const commit = await commitStaged(worktree, "By a person", { env: { ...env, HOME: home, PATH: `${bin}:/usr/bin:/bin` } });
    expect(git(worktree, "log", "-1", "--format=%an <%ae>|%cn <%ce>", commit).trim()).toBe("A Person <person@example.invalid>|A Person <person@example.invalid>");
    expect(readFileSync(join(base, "probed"), "utf8")).toBe("ran\n");
  });

  it.each([
    ["an empty message", ""],
    ["a message of white space", "  \n\t\n"],
  ])("refuses %s, with nothing committed and the index as it stood (row 9)", async (_, message) => {
    const { worktree } = await workItem();
    written(worktree, { "one.txt": "one, staged\n" });
    git(worktree, "add", "one.txt");
    const [before, index] = [head(worktree), staged(worktree)];
    await expect(commitStaged(worktree, message, { env: environment() })).rejects.toThrow("Nothing was committed: the message is empty.");
    expect([head(worktree), staged(worktree)]).toEqual([before, index]);
  });

  it("refuses an index that holds nothing to commit, with a change not staged left where it stood (row 9)", async () => {
    const { worktree } = await workItem();
    written(worktree, { "two.txt": "two, not staged\n" });
    const before = head(worktree);
    await expect(commitStaged(worktree, "Nothing staged", { env: environment() })).rejects.toThrow("Nothing was committed: nothing is staged.");
    expect(head(worktree)).toBe(before);
    expect(git(worktree, "diff", "--name-only").trim()).toBe("two.txt");
  });

  it("refuses an index that holds a path the ignore rules name, staged with --force, and names it, with the index as it stood (row 6)", async () => {
    const { worktree } = await workItem();
    written(worktree, { ".env": "SECRET=1\n", "one.txt": "one, staged\n" });
    git(worktree, "add", "one.txt");
    git(worktree, "add", "--force", ".env");
    const [before, index] = [head(worktree), staged(worktree)];
    await expect(commitStaged(worktree, "With a secret", { env: environment() })).rejects.toThrow("Nothing was committed: the index holds `.env`, which the repository's ignore rules name, and Owlery commits no path they name. Unstage it first.");
    expect([head(worktree), staged(worktree)]).toEqual([before, index]);
  });

  it("commits the removal of a path the ignore rules name from the index, since a removal sends nothing (row 6)", async () => {
    const { worktree } = await workItem();
    written(worktree, { ".env": "SECRET=1\n" });
    git(worktree, "add", "--force", ".env");
    git(worktree, "commit", "--quiet", "-m", "a secret, from a shell");
    git(worktree, "rm", "--quiet", "--cached", ".env");
    const commit = await commitStaged(worktree, "Stop tracking .env", { env: environment() });
    expect(git(worktree, "show", "--name-status", "--format=", commit).trim()).toBe("D\t.env");
  });

  it.each([
    ["pre-commit", 'echo "pre-commit says no: lint failed" >&2; exit 1', "pre-commit says no: lint failed"],
    ["commit-msg", 'echo "commit-msg says no: the subject is too long"; exit 1', "commit-msg says no: the subject is too long"],
  ])("gives git's output where a failing %s hook refuses, the hook's line among it, with nothing committed and the index as it stood (row 10)", async (name, body, line) => {
    const { worktree } = await workItem();
    hook(worktree, name, body);
    written(worktree, { "one.txt": "one, staged\n" });
    git(worktree, "add", "one.txt");
    const [before, index] = [head(worktree), staged(worktree)];
    await expect(commitStaged(worktree, "Refused by a hook", { env: environment() })).rejects.toThrow(line);
    expect([head(worktree), staged(worktree)]).toEqual([before, index]);
  });

  it("ends a hook that runs past the bound, says so, and commits nothing (row 10)", async () => {
    const { worktree } = await workItem();
    hook(worktree, "pre-commit", "sleep 30");
    written(worktree, { "one.txt": "one, staged\n" });
    git(worktree, "add", "one.txt");
    const before = head(worktree);
    await expect(commitStaged(worktree, "Held by a hook", { env: environment(), limitMs: 500 })).rejects.toThrow("Nothing was committed: git commit did not end in 0.5 seconds and was ended.");
    expect(head(worktree)).toBe(before);
  });

  it("ends git where its signal fires while a hook holds it, says so, and commits nothing (row 16)", async () => {
    const { worktree, base } = await workItem();
    const holding = join(base, "holding");
    hook(worktree, "pre-commit", `touch "${holding}"; sleep 30`);
    written(worktree, { "one.txt": "one, staged\n" });
    git(worktree, "add", "one.txt");
    const before = head(worktree);
    const ending = new AbortController();
    const committing = commitStaged(worktree, "Ended by the daemon", { env: environment(), ended: ending.signal });
    const refused = expect(committing).rejects.toThrow("Nothing was committed: the commit was ended.");
    await until(() => (existsSync(holding) ? true : undefined), "the hook's mark that it holds git");
    ending.abort();
    await refused;
    expect(head(worktree)).toBe(before);
  });
});
