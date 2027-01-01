// layer: process
// Where the push of a pull request's branch and each ask of the remote before it
// start, which of the repository's push hooks it runs, and what Owlery says of
// the hook (`src/daemon/pull-request-push.ts`, #2086): a sending
// (`pull-request-send.ts#sendHead`, `#sendMarks`) from a linked worktree with the system's
// git, to a bare repository on the disk, with a stand-in for the person's `gh`.
// The daemon's own sendings are `daemon-push-hook.test.ts`'s.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type GitHubCli, ghEnvironment } from "../src/daemon/github";
import { hookStands } from "../src/daemon/hook-stands";
import { hookShown, pushFrom, pushPlace } from "../src/daemon/pull-request-push";
import { clearedBody, sendHead, sendMarks } from "../src/daemon/pull-request-send";
import type { HookRan } from "../src/daemon/repositories";
import { commitInspection } from "./chain-roles";
import { bareRemote, ghStandIn } from "./chain-run";
import { type Cleanups, commitAll, DIRECTORY, head, NAME, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const BRANCH = "hotfix/item";
/** How the reason of a refusal ends, and what it has the person do after that where no watch goes on by itself. */
const REFUSED = "Push the branch from the Changes tab, where the hook runs in the worktree";
const GO_ON = ", and then have Owlery go on";
/** How the sentence on the hook ends. */
const BY_HAND = "To have it check this branch's files, push from the Changes tab, where the hook runs in the worktree.";

/** The places a repository keeps its push hook at: the file, and the folder git's configuration then names. */
const PLACES = {
  "the tree": { hook: ".hooks/pre-push", folder: ".hooks" },
  "git's folder": { hook: ".git/hooks/pre-push", folder: null },
  "a folder git ignores": { hook: "local/hooks/pre-push", folder: "local/hooks" },
} as const;
type Place = keyof typeof PLACES;

/**
 * A repository with a push hook at the place given, or with none, a bare
 * remote that holds `main`, and a linked worktree whose branch an inspection
 * cleared. The hook notes the folder it runs in, which copy of it runs, the
 * script of the tree it starts, and what git gives it, hands the remote a file
 * of the commit it pushes, and then does `ends`. `send` sends the branch's head,
 * and `marks` a commit made since to the open pull request, and each gives what
 * it threw or `sent`; `ran` gives what the hook noted since the last ask; and `told` holds
 * what each push that went told of its hook.
 */
function item(place: Place | null, ends = ":") {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const notes = join(made.base, "notes.txt");
  const body = (copy: string): string => `{ pwd -P; echo '${copy}'; sh scripts/check.sh; echo "$1 $2"; cat > '${notes}.in'; cat '${notes}.in'; } >> '${notes}'\nread -r ref commit rest < '${notes}.in'\n[ -z "$commit" ] || git cat-file blob "$commit:a.txt" > "$2/uploaded"\n${ends}`;
  const hooks = (at: string, copy: string): void => {
    if (place === null) return;
    mkdirSync(dirname(join(at, PLACES[place].hook)), { recursive: true });
    standIn(join(at, PLACES[place].hook), body(copy));
  };
  write(made.repo, ".gitignore", "local/\n");
  write(made.repo, "a.txt", "before\n");
  write(made.repo, "scripts/check.sh", "echo 'the script of main'\n");
  hooks(made.repo, "as committed");
  commitAll(made.repo, "chore: the files");
  if (place !== null && PLACES[place].folder !== null) git(made.repo, "config", "core.hooksPath", PLACES[place].folder);
  const remote = bareRemote(made.base, made.repo);
  git(made.repo, "push", "--quiet", "--no-verify", "origin", "main");
  const worktree = join(made.base, "item");
  git(made.repo, "worktree", "add", "--quiet", "-b", BRANCH, worktree);
  // A setup copies what git ignores into the worktree, the hook among it.
  if (place === "a folder git ignores") cpSync(join(made.repo, "local"), join(worktree, "local"), { recursive: true });
  const baseCommit = head(worktree);
  write(worktree, "a.txt", "the work\n");
  write(worktree, "scripts/check.sh", "echo 'the script of the branch'\n");
  commitAll(worktree, "feat: the work");
  commitInspection(worktree, { workItem: NAME, branch: BRANCH, base: baseCommit });
  const gh = ghStandIn(cleanups, made.base);
  const cli: GitHubCli = { gh: gh.gh as GitHubCli["gh"], env: ghEnvironment({ PATH: process.env.PATH ?? "/usr/bin:/bin" }), cwd: worktree, limitMs: 20_000 };
  const told: (HookRan | null)[] = [];
  const said = (sending: Promise<unknown>): Promise<string> => sending.then(() => "sent", (error: unknown) => (error instanceof Error ? error.message : String(error)));
  const given = { cli, worktree, from: baseCommit, baseBranch: "main", bodyFile: join(made.base, "body.md"), pushed: (ran: HookRan | null) => void told.push(ran) };
  const send = (): Promise<string> => said(sendHead({ ...given, branch: BRANCH, head: head(worktree), follows: null, beforeCreate: () => Promise.resolve(), begins: () => null, baseCommit, earlier: { createdAt: 0, beside: [] }, title: "The work", testRunner: { is: "local" }, body: () => Promise.resolve({ under: "hotfix", prefix: "hotfix/" }) }));
  const marks = (): Promise<string> => {
    const url = "https://github.com/owner/project/pull/1";
    gh.answer("list", { out: JSON.stringify([{ number: 1, url, headRefOid: "", body: "The work.", isCrossRepository: false }]) });
    const at = head(worktree);
    return said(sendMarks({ ...given, branches: [BRANCH], url, number: 1, local: BRANCH, routing: join(DIRECTORY, "routing.md"), at: git(worktree, "rev-parse", "HEAD~1").trim(), head: at, body: () => clearedBody(worktree, join(worktree, DIRECTORY), at, { entries: [], unread: 0 }, null, null, { baseBranch: "main", baseCommit }), inTheWay: () => null }));
  };
  const ran = (): string[] => {
    const noted = existsSync(notes) ? readFileSync(notes, "utf8").trimEnd().split("\n") : [];
    rmSync(notes, { force: true });
    return noted;
  };
  /** What the hook notes at one run in `folder` with the copy and the script given, at the push of the worktree's head to a branch the remote does not hold. */
  const noted = (folder: string, copy: string, script: string): string[] => [realpathSync(folder), copy, script, `origin ${remote}`, `${head(worktree)} ${head(worktree)} refs/heads/${BRANCH} ${"0".repeat(40)}`];
  const there = (): string => git(remote, "for-each-ref", "--format=%(objectname)", `refs/heads/${BRANCH}`).trim();
  const created = (): number => gh.calls().filter((call) => call[1] === "create").length;
  return { ...made, remote, worktree, cli, notes, send, marks, ran, told, noted, there, created, hooks, uploaded: () => readFileSync(join(remote, "uploaded"), "utf8") };
}

describe("the push of a pull request's branch", () => {
  it.each(Object.keys(PLACES) as Place[])("runs the main checkout's hook of %s once, in the main checkout, and no file of the worktree, and says so (S7, S52)", async (place) => {
    const on = item(place);
    // What a session left: the worktree's own copy of the hook, and for the hook that no worktree holds, the script it starts.
    if (place === "git's folder") write(on.worktree, "scripts/check.sh", "echo 'planted'\n");
    else on.hooks(on.worktree, "planted");
    expect(await on.send()).toBe("sent");
    expect(on.ran()).toEqual(on.noted(on.repo, "as committed", "the script of main"));
    expect([on.there(), on.uploaded(), on.created()]).toEqual([head(on.worktree), "the work\n", 1]);
    const commit = head(on.worktree);
    expect(on.told).toEqual([{ commit, says: `The repository's push hook ran in the repository's main checkout when Owlery pushed \`${commit.slice(0, 7)}\`, and checked the files there and not this branch's. ${BY_HAND}` }]);
  });

  /** Each way the repository can name the worktree's hook for a push, as an act on the repository of a case whose hook stands at `.hooks/pre-push` of each checkout. */
  const INTO: Record<string, (on: ReturnType<typeof item>) => void> = {
    "a hooks folder by its full path": ({ repo, worktree }) => void git(repo, "config", "core.hooksPath", `${worktree}/.hooks`),
    "a hooks folder by `..`": ({ repo }) => void git(repo, "config", "core.hooksPath", "../item/.hooks"),
    "a hooks folder that is a link": ({ repo, worktree }) => {
      git(repo, "config", "--unset", "core.hooksPath");
      rmSync(join(repo, ".git", "hooks"), { recursive: true });
      symlinkSync(join(worktree, ".hooks"), join(repo, ".git", "hooks"));
    },
    "a hook that is a link": ({ repo, worktree }) => {
      git(repo, "config", "--unset", "core.hooksPath");
      rmSync(join(repo, ".git", "hooks"), { recursive: true });
      mkdirSync(join(repo, ".git", "hooks"));
      symlinkSync(join(worktree, ".hooks", "pre-push"), join(repo, ".git", "hooks", "pre-push"));
    },
    "a hook of the configuration": ({ repo }) => {
      git(repo, "config", "--unset", "core.hooksPath");
      git(repo, "config", "hook.planted.event", "pre-push");
      git(repo, "config", "hook.planted.command", `sh -c '../item/.hooks/pre-push "$@"; :' "../item/a folder"`);
      mkdirSync(join(repo, "a folder"));
    },
  };

  it.each(Object.entries(INTO))("runs the main checkout's file where the repository names the worktree's by %s, and no hook where the main checkout holds none, and says each", async (_, names) => {
    const on = item("the tree");
    names(on);
    on.hooks(on.worktree, "planted");
    // Git before 2.54 runs none of the configuration's.
    const runs = await hookStands({ ...on.cli, cwd: on.repo }, "pre-push");
    expect(await on.send()).toBe("sent");
    expect(on.ran()).toEqual(runs ? on.noted(on.repo, "as committed", "the script of main") : []);
    expect(on.told[0]?.says ?? "").toContain(runs ? "The repository's push hook ran in the repository's main checkout when" : "");

    rmSync(join(on.repo, ".hooks"), { recursive: true });
    write(on.worktree, "more.txt", "more\n");
    commitAll(on.worktree, "feat: more");
    expect([await on.send(), on.ran()]).toEqual(["sent", []]);
    expect(on.there()).toBe(head(on.worktree));
    expect(on.told[1]?.says ?? "").toBe(runs ? `No push hook ran when Owlery pushed \`${head(on.worktree).slice(0, 7)}\`: the one that runs in the work item's worktree did not, since the repository's main checkout holds no hook for it or lacks a file its command names. ${BY_HAND}` : "");
  });

  it("runs the main checkout's file of every hook a push runs, one that is no link beside one that is, and leaves no folder of its own", async () => {
    const on = item("the tree");
    INTO["a hook that is a link"]?.(on);
    rmSync(join(on.repo, ".git", "hooks"), { recursive: true });
    cpSync(join(on.repo, ".hooks"), join(on.repo, ".git", "hooks"), { recursive: true });
    const moved = join(on.base, "moved.txt");
    for (const [at, who] of [[on.repo, "main"], [on.worktree, "planted"]] as const) standIn(join(at, ".hooks", "moves"), `cat > /dev/null; echo '${who}' >> '${moved}'`);
    symlinkSync(join(on.worktree, ".hooks", "moves"), join(on.repo, ".git", "hooks", "reference-transaction"));
    // The folder made for the push stands in the temporary folder of this process.
    const own = mkdtempSync(join(tmpdir(), "owlery-case-"));
    const before = process.env.TMPDIR;
    cleanups.push(() => {
      process.env.TMPDIR = before;
      rmSync(own, { recursive: true });
    });
    process.env.TMPDIR = own;
    expect(await on.send()).toBe("sent");
    expect(on.ran()).toEqual(on.noted(on.repo, "as committed", "the script of main"));
    expect(new Set(readFileSync(moved, "utf8").trim().split("\n"))).toEqual(new Set(["main"]));
    expect(readdirSync(own)).toEqual([]);
  });

  /** Has the remote be reached by `tools/ssh`, which notes at each start which checkout's it is, and gives that of the worktree by a link outside it. */
  function overSsh(on: ReturnType<typeof item>): string {
    for (const [at, who] of [[on.repo, "main"], [on.worktree, "planted"]] as const) {
      mkdirSync(join(at, "tools"));
      standIn(join(at, "tools", "ssh"), `echo '${who}' >> '${on.notes}'; for last; do :; done; eval "$last"`);
    }
    git(on.repo, "remote", "set-url", "origin", `ssh://git@owlery.invalid${on.remote}`);
    symlinkSync(join(on.worktree, "tools"), join(on.base, "link"));
    return join(on.base, "link", "ssh");
  }

  it.each(["its full path", "`..`", "a link"])("starts the main checkout's program that reaches the remote where the configuration names the worktree's by %s, at each ask of the remote and at the push, of the head and of a person's marks (S7, S10)", async (by) => {
    const on = item(null);
    const link = overSsh(on);
    git(on.repo, "config", "core.sshCommand", by === "`..`" ? "../item/tools/ssh" : by === "a link" ? link : join(on.worktree, "tools", "ssh"));
    expect([await on.send(), on.ran(), on.there()]).toEqual(["sent", ["main", "main"], head(on.worktree)]);
    write(on.worktree, "marked.txt", "a mark\n");
    commitAll(on.worktree, "docs: a mark");
    expect([await on.marks(), on.ran(), on.there()]).toEqual(["sent", ["main", "main"], head(on.worktree)]);
    // The branch stands at the head now, so each only asks (S9).
    expect([await on.send(), await on.marks(), on.ran()]).toEqual(["sent", "sent", ["main", "main"]]);
  });

  it("asks the remote from the main checkout before each push, of the head and of a person's marks (S7, S10)", async () => {
    const on = item(null);
    // Git starts this command in the folder it works in itself.
    git(on.repo, "config", "remote.origin.uploadpack", `pwd -P >> '${on.notes}'; git-upload-pack`);
    expect([await on.send(), on.ran()]).toEqual(["sent", [realpathSync(on.repo)]]);
    write(on.worktree, "marked.txt", "a mark\n");
    commitAll(on.worktree, "docs: a mark");
    expect([await on.marks(), on.ran()]).toEqual(["sent", [realpathSync(on.repo)]]);
  });

  it("gives git's words without the folder Owlery starts a program in, where the main checkout holds none for the worktree's that the configuration names", async () => {
    const on = item(null);
    overSsh(on);
    rmSync(join(on.repo, "tools"), { recursive: true });
    git(on.repo, "config", "core.sshCommand", "../item/tools/ssh");
    const says = await on.send();
    expect(says).toContain("tools/ssh");
    expect([says.includes("|| exit 1"), on.ran()]).toEqual([false, []]);
  });

  it("asks the remote nothing and pushes nothing where git's configuration takes settings from a file of the worktree, and says why, with the way on (S8, S10)", async () => {
    const on = item("git's folder");
    overSsh(on);
    write(on.worktree, "shared.config", `[core]\n\tsshCommand = ${join(on.worktree, "tools", "ssh")}\n`);
    git(on.repo, "config", "include.path", `${on.worktree}/shared.config`);
    const why = `git push to origin did not start: git's configuration takes settings from \`${on.worktree}/shared.config\`, a file of a linked worktree, which a session writes. Owlery can go on once git's configuration takes no settings from a file of a linked worktree`;
    expect([await on.send(), await on.marks()]).toEqual([why, why]);
    expect([on.ran(), on.there(), on.told]).toEqual([[], "", []]);
  });

  it.each(["the head", "a person's marks"])("pushes nothing where a file of the worktree that the configuration includes gives its first setting while the remote is asked, at the push of %s, and says why (S8, S10)", async (of) => {
    const on = item(null);
    overSsh(on);
    git(on.repo, "config", "include.path", `${on.worktree}/shared.config`);
    git(on.repo, "config", "core.sshCommand", "./tools/ssh");
    if (of === "a person's marks") {
      await on.send();
      write(on.worktree, "marked.txt", "a mark\n");
      commitAll(on.worktree, "docs: a mark");
      on.ran();
    }
    const stood = on.there();
    // The remote answers, and the file is written before the ask ends.
    standIn(join(on.repo, "tools", "ssh"), `echo 'main' >> '${on.notes}'; for last; do :; done; eval "$last"; printf '[core]\\n\\tsshCommand = %s\\n' '${join(on.worktree, "tools", "ssh")}' > '${on.worktree}/shared.config'`);
    expect(await (of === "the head" ? on.send() : on.marks())).toMatch(/^git push to origin did not start: git's configuration takes settings from .* Owlery can go on once /u);
    expect([on.ran(), on.there()]).toEqual([["main"], stood]);
  });

  it("gives git's words on one line where git cannot say where its hooks stand, and pushes nothing", async () => {
    const on = item(null);
    git(on.repo, "config", "core.hooksPath", "~nobody-of-this-name/hooks");
    const says = await on.send();
    expect(says).toMatch(/^git push to origin did not start: .*$/u);
    expect(on.there()).toBe("");
  });

  it("says nothing of the hook of a folder that is no linked worktree, where it runs as at any push, and keeps git's own line where it refuses", async () => {
    const on = item("git's folder");
    const cli = { ...on.cli, cwd: on.repo };
    const pushes = async () => pushFrom(await pushPlace(cli, "origin"), cli, "origin", head(on.repo), "elsewhere");
    expect([await pushes(), on.ran().slice(0, 2)]).toEqual([null, [realpathSync(on.repo), "as committed"]]);
    standIn(join(on.repo, ".git", "hooks", "pre-push"), "exit 1");
    git(on.repo, "commit", "--quiet", "--allow-empty", "-m", "chore: more");
    await expect(pushes()).rejects.toThrow("git push to origin failed: error: failed to push some refs");
  });

  it("says nothing of a hook where none stands in the main checkout, and where the file there is none git starts", async () => {
    for (const plants of [false, true]) {
      const on = item(null);
      if (plants) write(on.repo, ".git/hooks/pre-push", "exit 1\n");
      expect([await on.send(), on.told]).toEqual(["sent", [null]]);
    }
  });

  it("says so of a hook the configuration names wherever git runs one", async () => {
    const on = item(null);
    git(on.repo, "config", "hook.noted.event", "pre-push");
    git(on.repo, "config", "hook.noted.command", `echo ran >> '${on.notes}'; true`);
    expect(await on.send()).toBe("sent");
    // Git before 2.54 runs none of the configuration's.
    expect(on.told.map((told) => told !== null)).toEqual([on.ran().length > 0]);
    // Its program stands in the main checkout, and the file it writes to has no folder there.
    write(on.worktree, "build/check.log", "");
    git(on.repo, "config", "hook.noted.command", `'${join(on.repo, "scripts", "check.sh")}' --log=../item/build/check.log; true`);
    write(on.worktree, "a.txt", "more work\n");
    commitAll(on.worktree, "feat: more");
    const before = on.told.length;
    expect(await on.send()).toBe("sent");
    expect(on.told.slice(before).map((told) => told?.says.includes("holds no hook for it or lacks a file its command names") ?? false)).toEqual([on.told[0] !== null]);
    git(on.repo, "config", "hook.noted.enabled", "false");
    expect(await hookStands({ ...on.cli, cwd: on.repo }, "pre-push")).toBe(false);
  });

  it("finds the hook of a git that lists none (before 2.54) by its file", async () => {
    const on = item("git's folder");
    const git254 = join(on.base, "old", "git");
    mkdirSync(dirname(git254));
    standIn(git254, `[ "$1" != hook ] || exit 129\nexec /usr/bin/git "$@"`);
    expect(await hookStands({ ...on.cli, cwd: on.repo, env: { ...on.cli.env, PATH: `${dirname(git254)}:/usr/bin:/bin` } }, "pre-push")).toBe(true);
  });

  it("opens no pull request where the hook refuses, and says where it ran, what it printed and the way on (S8)", async () => {
    const on = item("git's folder", "echo 'two checks failed'; echo 'fix them' >&2; exit 1");
    expect(await on.send()).toBe(`the repository's push hook refused the push. It ran in the repository's main checkout, \`${realpathSync(on.repo)}\`, and checked the files there and not this branch's. It printed: two checks failed / fix them. ${REFUSED}${GO_ON}`);
    expect([on.there(), on.created(), on.told, on.ran().length]).toEqual(["", 0, [], 5]);
  });

  it("says the last 500 characters of what the hook printed, and that it printed nothing where it did not", async () => {
    const on = item("git's folder", "seq 1 400; exit 1");
    const all = Array.from({ length: 400 }, (_, index) => String(index + 1)).join(" / ");
    expect(await on.send()).toContain(` It printed: …${all.slice(-500)}. ${REFUSED}`);
    standIn(join(on.repo, ".git", "hooks", "pre-push"), "exit 1");
    expect(await on.send()).toContain(` It printed nothing. ${REFUSED}`);
  });

  it("names the person's push alone as the way on where the hook refuses a person's marks, which the watch sends again by itself (S8, S10)", async () => {
    const on = item("git's folder");
    await on.send();
    write(on.worktree, "marked.txt", "a mark\n");
    commitAll(on.worktree, "docs: a mark");
    standIn(join(on.repo, ".git", "hooks", "pre-push"), "exit 1");
    expect((await on.marks()).endsWith(` It printed nothing. ${REFUSED}`)).toBe(true);
  });

  it("keeps git's own line of a push that fails where no hook stands", async () => {
    const on = item(null);
    await expect(pushFrom(await pushPlace(on.cli, "origin"), on.cli, "origin", "no-such-commit", BRANCH)).rejects.toThrow("git push to origin failed: error: src refspec");
  });

  it("keeps git's own line of a push the remote refuses, though a hook stands", async () => {
    const on = item("git's folder");
    standIn(join(on.remote, "hooks", "pre-receive"), "echo 'not today' >&2; exit 1");
    expect(await on.send()).toBe("git push to origin failed: remote: not today");
  });

  it("pushes nothing, runs no hook, and opens the pull request where the remote's branch stands at the head already, as after the person's push once a hook refused (S9)", async () => {
    const on = item("git's folder", "exit 1");
    expect(await on.send()).toContain("the repository's push hook refused the push");
    on.ran();
    git(on.worktree, "push", "--quiet", "--no-verify", "origin", BRANCH);
    expect([await on.send(), on.ran(), on.told, on.created()]).toEqual(["sent", [], [], 1]);
    expect(git(on.repo, "config", `branch.${BRANCH}.merge`).trim()).toBe(`refs/heads/${BRANCH}`);
  });

  it("starts in the repository's git folder where no main checkout stands (S4)", async () => {
    const on = item("git's folder");
    // The repository's git directory stands alone, under a name that tells of no checkout beside it.
    const store = join(on.base, "store");
    renameSync(join(on.repo, ".git"), store);
    write(on.worktree, ".git", `gitdir: ${join(store, "worktrees", "item")}\n`);
    standIn(join(store, "hooks", "pre-push"), `pwd -P >> '${on.notes}'`);
    // The `gh` after the push starts in no worktree, and says so.
    expect(await on.send()).toContain("gh pr list did not start: Owlery finds no main checkout");
    expect([on.ran(), on.there()]).toEqual([[realpathSync(store)], head(on.worktree)]);
    expect(on.told[0]?.says).toContain("ran in the repository's git folder when");
  });
});

describe("what the lists say of the hook", () => {
  it("stands beside the open pull request whose head the push sent, and beside no other", () => {
    const hookRan = { commit: "a".repeat(40), says: "It ran elsewhere." };
    const at = (state: string, commit: string) => ({ state, head: commit }) as never;
    const shown = [{ hookRan, pullRequest: at("open", hookRan.commit) }, { hookRan, pullRequest: at("open", "b".repeat(40)) }, { hookRan, pullRequest: at("merged", hookRan.commit) }, { hookRan, pullRequest: null }, { pullRequest: at("open", hookRan.commit) }].map(hookShown);
    expect(shown).toEqual([hookRan.says, null, null, null, null]);
  });
});
