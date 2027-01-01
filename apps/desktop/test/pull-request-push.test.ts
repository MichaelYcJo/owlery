// layer: process
// Where the push of a pull request's branch starts, which of the repository's
// push hooks it runs, and what Owlery says of the hook
// (`src/daemon/pull-request-push.ts`, #2086): a sending
// (`pull-request-send.ts#sendHead`) from a linked worktree with the system's
// git, to a bare repository on the disk, with a stand-in for the person's `gh`.
// What of a worktree is unread is `unread-work.test.ts`'s, and the daemon's
// own sendings are `daemon-push-hook.test.ts`'s.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ignoredSays } from "../src/daemon/gate-where";
import { type GitHubCli, ghEnvironment } from "../src/daemon/github";
import { hookStands } from "../src/daemon/hook-stands";
import type { IgnoredSaid } from "../src/daemon/ignored-reads";
import { hookShown, pushFrom, pushHooks } from "../src/daemon/pull-request-push";
import { sendHead } from "../src/daemon/pull-request-send";
import type { Held } from "../src/daemon/repositories";
import { type RemoteAsks, unreadWork } from "../src/daemon/unread-work";
import type { ChainStage } from "../src/shared/protocol-chain";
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
const READ: IgnoredSaid = { folders: [], unread: [], read: true };
/** What the reads of the files git ignores came to where a stage changed one below `local/`. */
const CHANGED: IgnoredSaid = { folders: [{ folder: "local", counts: { new: 0, changed: 1, gone: 0 }, paths: [["local/hooks/pre-push", "changed"]] }], unread: [], read: true };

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
 * of the commit it pushes, and then does `ends`. `send` sends the branch's head
 * over what the reads of the ignored files came to, and gives what it threw or
 * `sent`; `ran` gives what the hook noted since the last ask; and `told` holds
 * what each push that went told of its hook.
 */
function item(place: Place | null, ends = ":") {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const marks = join(made.base, "marks.txt");
  const body = (copy: string): string => `{ pwd -P; echo '${copy}'; sh scripts/check.sh; echo "$1 $2"; cat > '${marks}.in'; cat '${marks}.in'; } >> '${marks}'\nread -r ref commit rest < '${marks}.in'\n[ -z "$commit" ] || git cat-file blob "$commit:a.txt" > "$2/uploaded"\n${ends}`;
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
  const told: [string, string | null][] = [];
  const unreadOf = (said: IgnoredSaid, asks: RemoteAsks) => unreadWork({ worktree, directory: join(worktree, DIRECTORY), head: head(worktree), baseBranch: "main", baseCommit }, said, asks);
  const send = async (said = READ, unread = (asks: RemoteAsks) => unreadOf(said, asks)): Promise<string> => {
    try {
      await sendHead({ cli, worktree, branch: BRANCH, head: head(worktree), from: baseCommit, follows: null, beforeCreate: () => Promise.resolve(), begins: () => null, hooks: { unread, pushed: (commit, says) => void told.push([commit, says]) }, baseBranch: "main", baseCommit, earlier: { createdAt: 0, beside: [] }, title: "The work", testRunner: { is: "local" }, bodyFile: join(made.base, "body.md"), body: () => Promise.resolve({ under: "hotfix", prefix: "hotfix/" }) });
      return "sent";
    } catch (error) {
      return error instanceof Error ? error.message : String(error);
    }
  };
  const ran = (): string[] => {
    const noted = existsSync(marks) ? readFileSync(marks, "utf8").trimEnd().split("\n") : [];
    rmSync(marks, { force: true });
    return noted;
  };
  /** What the hook notes at one run in `folder` with the copy and the script given, at the push of the worktree's head to a branch the remote does not hold. */
  const noted = (folder: string, copy: string, script: string): string[] => [realpathSync(folder), copy, script, `origin ${remote}`, `${head(worktree)} ${head(worktree)} refs/heads/${BRANCH} ${"0".repeat(40)}`];
  const there = (): string => git(remote, "for-each-ref", "--format=%(objectname)", `refs/heads/${BRANCH}`).trim();
  const created = (): number => gh.calls().filter((call) => call[1] === "create").length;
  return { ...made, remote, worktree, cli, unreadOf, send, ran, told, noted, there, created, hooks, uploaded: () => readFileSync(join(remote, "uploaded"), "utf8") };
}

describe("the push of a pull request's branch", () => {
  it.each(Object.keys(PLACES) as Place[])("runs the main checkout's hook of %s once, in the main checkout, and no file of the worktree, where something there is unread, and says so (S7, S52)", async (place) => {
    const on = item(place);
    // What a session left: the worktree's own copy of the hook, and for the hook that no worktree holds, the script it starts.
    if (place === "git's folder") write(on.worktree, "scripts/check.sh", "echo 'planted'\n");
    else on.hooks(on.worktree, "planted");
    const said = place === "a folder git ignores" ? CHANGED : READ;
    expect(await on.send(said)).toBe("sent");
    expect(on.ran()).toEqual(on.noted(on.repo, "as committed", "the script of main"));
    expect([on.there(), on.uploaded(), on.created()]).toEqual([head(on.worktree), "the work\n", 1]);
    const [[commit, says] = ["", null], ...more] = on.told;
    expect([commit, more]).toEqual([head(on.worktree), []]);
    expect(says).toContain(`The repository's push hook ran in the repository's main checkout when Owlery pushed \`${commit.slice(0, 7)}\`, and checked the files there and not this branch's.`);
    expect(says).toContain(place === "a folder git ignores" ? ignoredSays(CHANGED, on.worktree) : "These changed after the inspection read the branch: `");
  });

  it.each(Object.keys(PLACES) as Place[])("runs the worktree's hook of %s in the worktree, and says nothing, where a review read everything there (S51)", async (place) => {
    const on = item(place);
    expect(await on.send()).toBe("sent");
    expect(on.ran()).toEqual(on.noted(on.worktree, "as committed", "the script of the branch"));
    expect([on.there(), on.uploaded(), on.created(), on.told]).toEqual([head(on.worktree), "the work\n", 1, [[head(on.worktree), null]]]);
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
    expect(on.told[0]?.[1] ?? "").toContain(runs ? "The repository's push hook ran in the repository's main checkout when" : "");

    rmSync(join(on.repo, ".hooks"), { recursive: true });
    write(on.worktree, "more.txt", "more\n");
    commitAll(on.worktree, "feat: more");
    expect([await on.send(), on.ran()]).toEqual(["sent", []]);
    expect(on.there()).toBe(head(on.worktree));
    expect(on.told[1]?.[1] ?? "").toContain(runs ? `No push hook ran when Owlery pushed \`${head(on.worktree).slice(0, 7)}\`: the one that runs in the work item's worktree did not, since the repository's main checkout holds no hook for it or lacks a file its command names. These changed after the inspection read the branch: ` : "");
  });

  it("runs the main checkout's file of every hook a push runs, one that is no link beside one that is, and leaves no folder of its own", async () => {
    const on = item("the tree");
    INTO["a hook that is a link"]?.(on);
    rmSync(join(on.repo, ".git", "hooks"), { recursive: true });
    cpSync(join(on.repo, ".hooks"), join(on.repo, ".git", "hooks"), { recursive: true });
    const marks = join(on.base, "moved.txt");
    for (const [at, who] of [[on.repo, "main"], [on.worktree, "planted"]] as const) standIn(join(at, ".hooks", "moves"), `cat > /dev/null; echo '${who}' >> '${marks}'`);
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
    expect(new Set(readFileSync(marks, "utf8").trim().split("\n"))).toEqual(new Set(["main"]));
    expect(readdirSync(own)).toEqual([]);
  });

  it("runs the main checkout's program that reaches the remote, where the configuration names the worktree's", async () => {
    const on = item(null);
    const marks = join(on.base, "marks.txt");
    for (const [at, who] of [[on.repo, "main"], [on.worktree, "planted"]] as const) {
      mkdirSync(join(at, "tools"));
      standIn(join(at, "tools", "ssh"), `echo '${who}' >> '${marks}'; for last; do :; done; eval "$last"`);
    }
    git(on.repo, "config", "core.sshCommand", `${on.worktree}/tools/ssh`);
    git(on.repo, "remote", "set-url", "origin", `ssh://git@owlery.invalid${on.remote}`);
    expect(await on.send()).toBe("sent");
    expect([[...new Set(on.ran())], on.there()]).toEqual([["main"], head(on.worktree)]);

    // With none in the main checkout, git's words come without the folder Owlery starts the program in.
    rmSync(join(on.repo, "tools"), { recursive: true });
    write(on.worktree, "more.txt", "more\n");
    commitAll(on.worktree, "feat: more");
    const says = await on.send();
    expect(says).toContain("tools/ssh");
    expect([says.includes("|| exit 1"), on.ran()]).toEqual([false, []]);
  });

  it("does not start where git's configuration takes settings from a file of the worktree, and says why, with the way on", async () => {
    const on = item("git's folder");
    write(on.worktree, "shared.config", "[owlery]\n\tcase = yes\n");
    git(on.repo, "config", "include.path", `${on.worktree}/shared.config`);
    expect(await on.send()).toBe(`git push to origin did not start: git's configuration takes settings from \`${on.worktree}/shared.config\`, a file of a linked worktree, which a session writes. These changed after the inspection read the branch: \`shared.config\`. Push the branch from the Changes tab, where the hook runs in the worktree, and then have Owlery go on`);
    expect([on.ran(), on.there(), on.told]).toEqual([[], "", []]);
  });

  it("says nothing of a hook where none stands in the main checkout, and where the file there is none git starts", async () => {
    for (const plants of [false, true]) {
      const on = item(null);
      if (plants) write(on.repo, ".git/hooks/pre-push", "exit 1\n");
      write(on.worktree, "new.txt", "unread\n");
      expect([await on.send(), on.told]).toEqual(["sent", [[head(on.worktree), null]]]);
    }
  });

  it("says so of a hook the configuration names wherever git runs one", async () => {
    const on = item(null);
    git(on.repo, "config", "hook.noted.event", "pre-push");
    git(on.repo, "config", "hook.noted.command", `echo ran >> '${join(on.base, "marks.txt")}'; true`);
    write(on.worktree, "new.txt", "unread\n");
    expect(await on.send()).toBe("sent");
    // Git before 2.54 runs none of the configuration's.
    expect(on.told.map(([, says]) => says !== null)).toEqual([on.ran().length > 0]);
    // Its program stands in the main checkout, and the file it writes to has no folder there.
    write(on.worktree, "build/check.log", "");
    git(on.repo, "config", "hook.noted.command", `'${join(on.repo, "scripts", "check.sh")}' --log=../item/build/check.log; true`);
    write(on.worktree, "a.txt", "more work\n");
    commitAll(on.worktree, "feat: more");
    const before = on.told.length;
    expect(await on.send()).toBe("sent");
    expect(on.told.slice(before).map(([, says]) => says?.includes("holds no hook for it or lacks a file its command names") ?? false)).toEqual([on.told[0]?.[1] !== null]);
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

  it.each([
    { where: "the main checkout", unread: true },
    { where: "the worktree", unread: false },
  ])("opens no pull request where the hook refuses in $where, and says where it ran, what it printed and the way on (S8)", async ({ unread }) => {
    const on = item("git's folder", "echo 'two checks failed'; echo 'fix them' >&2; exit 1");
    if (unread) for (const name of ["d", "c", "b", "e", "f"]) write(on.worktree, `${name}.txt`, "unread\n");
    const says = await on.send();
    const wayOn = unread ? "Push the branch from the Changes tab, where the hook runs in the worktree, and then have Owlery go on" : "Once what it refused is settled, have Owlery go on, which runs the hook again";
    const ran = unread ? `the repository's push hook refused the push. It ran in the repository's main checkout, \`${realpathSync(on.repo)}\`, and checked the files there and not this branch's. These changed after the inspection read the branch: \`b.txt\`, \`c.txt\`, \`d.txt\` and 2 more.` : `the repository's push hook refused the push. It ran in the work item's worktree, \`${on.worktree}\`.`;
    expect(says).toBe(`${ran} It printed: two checks failed / fix them. ${wayOn}`);
    expect([on.there(), on.created(), on.told, on.ran().length]).toEqual(["", 0, [], 5]);
  });

  it("says the last 500 characters of what the hook printed, and that it printed nothing where it did not", async () => {
    const on = item("git's folder", "seq 1 400; exit 1");
    const all = Array.from({ length: 400 }, (_, index) => String(index + 1)).join(" / ");
    expect(await on.send()).toContain(` It printed: …${all.slice(-500)}. Once what it refused`);
    standIn(join(on.repo, ".git", "hooks", "pre-push"), "exit 1");
    expect(await on.send()).toContain(" It printed nothing. Once what it refused");
  });

  it("keeps git's own line of a push that fails where no hook stands", async () => {
    const on = item(null);
    await expect(pushFrom({ folder: on.worktree, is: "the folder", shares: null, unread: null }, on.cli, "origin", "no-such-commit", BRANCH)).rejects.toThrow("git push to origin failed: error: src refspec");
  });

  it("keeps git's own line of a push the remote refuses, though a hook stands", async () => {
    const on = item("git's folder");
    standIn(join(on.remote, "hooks", "pre-receive"), "echo 'not today' >&2; exit 1");
    expect(await on.send()).toBe("git push to origin failed: remote: not today");
  });

  it("pushes nothing, runs no hook, and opens the pull request where the remote's branch stands at the head already, as after the person's push once a hook refused (S9)", async () => {
    const on = item("git's folder", "exit 1");
    write(on.worktree, "new.txt", "unread\n");
    expect(await on.send()).toContain("the repository's push hook refused the push");
    on.ran();
    git(on.worktree, "push", "--quiet", "--no-verify", "origin", BRANCH);
    expect([await on.send(), on.ran(), on.told, on.created()]).toEqual(["sent", [], [], 1]);
    expect(git(on.repo, "config", `branch.${BRANCH}.merge`).trim()).toBe(`refs/heads/${BRANCH}`);
  });

  it("counts a worktree that cannot be read as unread, with why", async () => {
    const on = item("git's folder");
    expect(await on.send(READ, () => Promise.reject(new Error("git did not answer")))).toBe("sent");
    expect(on.ran()).toEqual(on.noted(on.repo, "as committed", "the script of main"));
    expect(on.told[0]?.[1]).toContain("Owlery could not tell what of the worktree a review read: git did not answer.");
  });

  it("says why a file that a merge of the base brought counts as unread where the remote does not say what the base holds, as the push's own git asks it", async () => {
    const on = item("git's folder");
    write(on.repo, "b.txt", "another work item's\n");
    commitAll(on.repo, "feat: another work item");
    git(on.repo, "push", "--quiet", "--no-verify", "origin", "main");
    git(on.worktree, "-c", "core.hooksPath=/dev/null", "merge", "--quiet", "--no-edit", "main");
    const gone = { GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: `url.${join(on.base, "gone")}.insteadOf`, GIT_CONFIG_VALUE_0: on.remote };
    expect(await on.send(READ, (asks) => on.unreadOf(READ, { ...asks, env: { ...asks.env, ...gone } }))).toBe("sent");
    expect(on.ran()).toEqual(on.noted(on.repo, "as committed", "the script of main"));
    expect(on.told[0]?.[1]).toContain("These changed after the inspection read the branch: `b.txt`. Owlery could not read the base branch `main` on `origin`, so a file that a merge of it brought counts here too: git ls-remote origin exited with code 128");
  });

  it("starts in the repository's git folder where no main checkout stands (S4)", async () => {
    const on = item("git's folder");
    // The repository's git directory stands alone, under a name that tells of no checkout beside it.
    const store = join(on.base, "store");
    renameSync(join(on.repo, ".git"), store);
    write(on.worktree, ".git", `gitdir: ${join(store, "worktrees", "item")}\n`);
    standIn(join(store, "hooks", "pre-push"), `pwd -P >> '${join(on.base, "marks.txt")}'`);
    write(on.worktree, "new.txt", "unread\n");
    // The `gh` after the push starts in no worktree, and says so.
    expect(await on.send()).toContain("gh pr list did not start: Owlery finds no main checkout");
    expect([on.ran(), on.there()]).toEqual([[realpathSync(store)], head(on.worktree)]);
    expect(on.told[0]?.[1]).toContain("ran in the repository's git folder when");
  });
});

describe("what a push asks of the daemon", () => {
  it("is what the reads of the ignored files came to round each stage of the chain that may write, and it keeps what the push told", async () => {
    const on = item(null);
    const stage = (kind: string) => ({ kind, round: 1 }) as ChainStage;
    const held = { id: 1, createdAt: 0, worktree: on.worktree, baseBranch: "main", baseCommit: git(on.repo, "rev-parse", "main").trim(), chain: { stages: [stage("round"), stage("fix-pass")] } } as Held["item"];
    const asked: unknown[] = [];
    const kept: unknown[] = [];
    const hooks = pushHooks({ store: { workItem: () => ({ item: held }) as Held, hookRan: (...told) => void kept.push(told) }, ignored: { said: (of, stages) => (asked.push([of, stages]), Promise.resolve(CHANGED)) } }, held, join(on.worktree, DIRECTORY), head(on.worktree));
    expect(await hooks.unread(on.cli)).toEqual({ paths: [], since: "the inspection", baseUnread: "", ignored: ignoredSays(CHANGED, on.worktree) });
    expect(asked).toEqual([[{ id: 1, createdAt: 0, worktree: on.worktree }, ["The fix pass of round 1"]]]);
    hooks.pushed("a", "says");
    hooks.pushed("b", null);
    expect(kept).toEqual([[1, { commit: "a", says: "says" }], [1, null]]);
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
