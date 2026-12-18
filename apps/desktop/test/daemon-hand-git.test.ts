// layer: daemon
// The person's own git acts in a work item's Changes tab, as a `Daemon`
// answers them over its socket (`src/daemon/daemon-hand-git.ts`): a file or a
// hunk staged or unstaged, the index committed and the branch pushed, each in
// the worktree's turn, and each refusal in the daemon's words, for what holds
// the work item and for a work item or a worktree that cannot take the act.
// Every daemon runs on the fake adapter, on a temporary repository, and no
// case starts an agent or a pane; the refusals while a pane works stand in
// `daemon-hand-git-pane.test.ts`. What git does with each act is
// `index-acts.test.ts`'s, `hand-commit.test.ts`'s and `hand-push.test.ts`'s,
// and whether each act is taken, from what the daemon reads, is
// `hand-git-act.test.ts`'s (`src/daemon/hand-git-act.ts`): a refusal here is
// one case of each read the daemon hands that decision, end to end.
import { appendFileSync, chmodSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { PULL_REQUEST_URL, bareRemote, stageWorld, standing } from "./chain-run";
import { client, daemonWithoutBranch, heldGit, noBranchWorld, withStoredWorkItems } from "./daemon-run";
import { asked, changed, committed, hunksOf, inIndex, nextRequestId, pushed, stored, withTwoHunks } from "./hand-git-cases";
import { git } from "./repositories";
import { pause } from "./waits";
import { world } from "./worlds";

/** The cleanups of the cases that build a world through `chain-run.ts`, run after each case. */
const cleanupsAfter: (() => Promise<void> | void)[][] = [];
afterEach(async () => {
  for (const each of cleanupsAfter.splice(0)) for (const cleanup of each.splice(0).reverse()) await cleanup();
});

/** The world of a work item with no branch yet. */
const noBranch = world(() => noBranchWorld());

/** The world of a work item whose chain cleared it, with a bare remote `origin`. */
const clearedWork = world(() => stageWorld("cleared"));
/** The work item `Held chain` as `standing` builds it, built once for this file. */
const heldWork = world(() => stageWorld("built", ["Held chain"]));

describe("the index acts over the daemon's socket", () => {
  it("stages one hunk of two and answers `indexChanged`, so the source `unstaged` read again holds the other alone, and unstages it from the source `staged` (scenarios 1 and 3)", async () => {
    const { c, a, first, second } = await withTwoHunks();
    expect(await changed(c, a.id, "stage", "two.txt", first)).toEqual({ type: "indexChanged", requestId: expect.any(Number), workItemId: a.id, act: "stage", path: "two.txt" });
    expect(inIndex(a.worktree)).toContain("+line 2, changed\n");
    expect(inIndex(a.worktree)).not.toContain("line 11");
    expect(await hunksOf(c, a.id, "unstaged", "two.txt")).toEqual([second]);
    const [staged] = await hunksOf(c, a.id, "staged", "two.txt");
    expect(await changed(c, a.id, "unstage", "two.txt", staged)).toMatchObject({ type: "indexChanged", act: "unstage", path: "two.txt" });
    expect(inIndex(a.worktree)).toBe("");
    // A whole file, staged and unstaged by the same message with no hunk.
    expect(await changed(c, a.id, "stage", "two.txt", null)).toMatchObject({ type: "indexChanged", act: "stage" });
    expect(inIndex(a.worktree)).toContain("+line 11, changed\n");
    expect(await changed(c, a.id, "unstage", "two.txt", null)).toMatchObject({ type: "indexChanged", act: "unstage" });
    expect(inIndex(a.worktree)).toBe("");
  });

  it("refuses a path the ignore rules name, an act, a path and a hunk of another shape and a work item it lists none under, each in its own words, and stages nothing (scenario 6)", async () => {
    const { c, a } = await withTwoHunks();
    expect(await changed(c, a.id, "stage", ".env", null)).toBe("Nothing was staged: the repository's ignore rules name `.env`, and Owlery stages no path they name.");
    const envHunk = { header: "@@ -0,0 +1 @@", oldStart: 0, oldLines: 0, newStart: 1, newLines: 1, lines: [{ kind: "added", text: "SECRET=1", old: null, new: 1 }] };
    expect(await changed(c, a.id, "stage", ".env", envHunk)).toBe("Nothing was staged: the repository's ignore rules name `.env`, and Owlery stages no path they name.");
    // One request of each part of another shape reads that the subject hands the part to the request's check; every other shape is `hand-git-act.test.ts`'s.
    expect(await changed(c, a.id, "add", "two.txt", null)).toBe('Owlery knows no index act "add": it stages and unstages.');
    expect(await changed(c, a.id, "stage", "../outside.txt", null)).toBe("Owlery stages a file only by its path inside the work item's worktree, and `../outside.txt` is no such path.");
    expect(await changed(c, a.id, "stage", "two.txt", 7)).toBe("The request names no hunk as the Changes tab reads one, nor null for the whole file.");
    expect(await changed(c, 42, "stage", "two.txt", null)).toBe("no work item 42");
    expect(inIndex(a.worktree)).toBe("");
  });

  it("refuses staging while the work item's chain runs, naming the chain, and stages nothing (scenario 7)", async () => {
    const chainCleanups: (() => Promise<void> | void)[] = [];
    cleanupsAfter.push(chainCleanups);
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const { c, workItems } = await standing(chainCleanups, ["Held chain"], { world: heldWork, roleAdapter: fakeAdapter({ work: () => held }) });
    const { id, worktree } = workItems[0]!;
    expect(await c.startChain(id)).toBe("done");
    writeFileSync(join(worktree, "feature.txt"), "A greeting, changed\n");
    expect(await changed(c, id, "stage", "feature.txt", null)).toBe("Nothing was staged: a stage of the work item's chain is running. Stage it once that has ended.");
    release();
    // The chain's start commits the work item's `routing.md` in the worktree's turn (`stages-before-build.ts#declaredDirectory`), and where that turn comes after the refused act's, this read, which takes no turn, can fall between the commit's own `git add` and `git commit`. So the case reads the index at the one path the act names.
    expect(inIndex(worktree, "feature.txt")).toBe("");
  });

  it("refuses staging in a work item that is archived or has no branch, staging where the worktree is not on the branch, and unstaging where a merge is under way, with the sentence why (scenario 8)", async () => {
    const { c, a, first } = await withTwoHunks();
    git(a.worktree, "checkout", "--quiet", "-b", "elsewhere");
    expect(await changed(c, a.id, "stage", "two.txt", first)).toBe(`Nothing was staged: the worktree is not on the branch ${a.branch ?? ""}.`);
    git(a.worktree, "checkout", "--quiet", "-");
    const marker = git(a.worktree, "rev-parse", "--git-path", "MERGE_HEAD").trim();
    writeFileSync(resolve(a.worktree, marker), `${git(a.worktree, "rev-parse", "HEAD").trim()}\n`);
    expect(await changed(c, a.id, "unstage", "two.txt", null)).toBe("Nothing was unstaged: a merge is under way in the worktree.");
    rmSync(resolve(a.worktree, marker));
    expect(await asked(c, "done", { type: "archiveWorkItem", id: a.id, running: { panes: [], headless: [] } })).toMatchObject({ type: "done" });
    expect(await changed(c, a.id, "stage", "two.txt", first)).toBe(`Nothing was staged: work item ${String(a.id)} is archived, restore it first.`);
    expect(inIndex(a.worktree)).toBe("");

    const branchless = await daemonWithoutBranch(noBranch);
    expect(await changed(branchless.c, 1, "stage", "lone.txt", null)).toBe("Nothing was staged: the work item has no branch yet.");
  });

  it("runs two acts of one worktree one at a time, so the second reads the file again after the first and is refused as stale; fails with git's words where another git holds the index's lock, and leaves the lock (scenario 15)", async () => {
    const { c, a, first, url, made } = await withTwoHunks();
    const phone = await client(url);
    await phone.message("ready");
    const gitHeld = heldGit(made.base, '[ "$2" = apply ]');
    const one = changed(c, a.id, "stage", "two.txt", first);
    await c.until(() => (gitHeld.waiting() ? true : undefined));
    const two = changed(phone, a.id, "stage", "two.txt", first);
    // A wait that measures time on purpose: a second act that did not wait for the first's turn would read the file and reach its own held `git apply` within it, and then fail with git's words rather than as stale.
    await pause(500, "a second act that did not wait for the first's turn");
    gitHeld.release();
    expect(await one).toMatchObject({ type: "indexChanged" });
    expect(await two).toBe("Nothing was staged: `two.txt` changed since the view read it, and no longer holds that hunk.");
    expect(inIndex(a.worktree).match(/line 2, changed/gu)?.length).toBe(1);

    const lock = resolve(a.worktree, git(a.worktree, "rev-parse", "--git-path", "index.lock").trim());
    writeFileSync(lock, "");
    expect(await changed(c, a.id, "stage", "two.txt", null)).toContain("index.lock");
    expect(existsSync(lock)).toBe(true);
    rmSync(lock);
  });
});


/** Writes a hook of the repository the worktree belongs to, as a `/bin/sh` script. */
function hook(worktree: string, name: string, body: string): void {
  const hooks = resolve(worktree, git(worktree, "rev-parse", "--git-path", "hooks").trim());
  mkdirSync(hooks, { recursive: true });
  writeFileSync(join(hooks, name), `#!/bin/sh\n${body}\n`);
  chmodSync(join(hooks, name), 0o755);
}

/** The environment of a world's login shell: the suite's, with a folder first on its `PATH`. */
const loginEnvironment = (bin: string): Record<string, string> => ({ ...(process.env as Record<string, string>), PATH: `${bin}:${process.env.PATH ?? "/usr/bin:/bin"}` });

describe("the commit and the push over the daemon's socket", () => {
  it("commits the first of two hunks staged through the socket, under the HOME's .gitconfig and with a pre-commit hook that finds a program on the login shell's PATH alone, leaves the second unstaged, and pushes with a pre-push hook that finds it too (rows 9, 11 and 13)", async () => {
    const base = realpathSync(mkdtempSync(join(tmpdir(), "owlery-login-")));
    cleanupsAfter.push([() => rmSync(base, { recursive: true, force: true })]);
    const home = join(base, "home");
    const bin = join(base, "login-bin");
    mkdirSync(home);
    mkdirSync(bin);
    writeFileSync(join(home, ".gitconfig"), "[user]\n\tname = A Person\n\temail = person@example.invalid\n");
    writeFileSync(join(bin, "owlery-hook-probe"), `#!/bin/sh\necho ran > "${join(base, "probed")}"\n`);
    chmodSync(join(bin, "owlery-hook-probe"), 0o755);
    const env = loginEnvironment(bin);
    delete env.GIT_CONFIG_GLOBAL;
    const { c, a, first, made } = await withTwoHunks({ gateEnv: { ...env, HOME: home } });
    git(a.worktree, "config", "--unset", "user.name");
    git(a.worktree, "config", "--unset", "user.email");
    hook(a.worktree, "pre-commit", "owlery-hook-probe");
    expect(await changed(c, a.id, "stage", "two.txt", first)).toMatchObject({ type: "indexChanged" });
    const answer = await committed(c, a.id, "Commit the second line\n\n\n");
    const head = git(a.worktree, "rev-parse", "HEAD").trim();
    expect(answer).toEqual({ type: "committed", requestId: expect.any(Number), workItemId: a.id, commit: head });
    expect(git(a.worktree, "log", "-1", "--format=%an <%ae>|%cn <%ce>|%B").trim()).toBe("A Person <person@example.invalid>|A Person <person@example.invalid>|Commit the second line");
    const shown = git(a.worktree, "show", "--format=", "--unified=0", "HEAD");
    expect(shown).toContain("+line 2, changed\n");
    expect(shown).not.toContain("line 11");
    expect(git(a.worktree, "diff", "--unified=0")).toContain("+line 11, changed\n");
    expect(existsSync(join(base, "probed"))).toBe(true);
    rmSync(join(base, "probed"));
    bareRemote(made.base, made.repo);
    hook(a.worktree, "pre-push", "owlery-hook-probe");
    expect(await pushed(c, a.id)).toMatchObject({ type: "pushed", commit: head, upToDate: false });
    expect(existsSync(join(base, "probed"))).toBe(true);
  });

  it("pushes the branch to the clone's remote and says it is up to date the second time, then gives git's whole output, its hint lines among it, where another clone pushed first (rows 11 and 12)", async () => {
    const { c, a, made } = await withTwoHunks();
    const bare = bareRemote(made.base, made.repo);
    const tip = git(a.worktree, "rev-parse", "HEAD").trim();
    expect(await pushed(c, a.id)).toEqual({ type: "pushed", requestId: expect.any(Number), workItemId: a.id, remote: "origin", branch: a.branch, commit: tip, upToDate: false });
    expect(git(bare, "rev-parse", `refs/heads/${a.branch ?? ""}`).trim()).toBe(tip);
    expect(await pushed(c, a.id)).toMatchObject({ type: "pushed", commit: tip, upToDate: true });
    const other = join(made.base, "other");
    git(made.base, "clone", "--quiet", "--branch", a.branch ?? "", bare, other);
    git(other, "-c", "user.name=Another", "-c", "user.email=another@owlery.invalid", "commit", "--quiet", "--allow-empty", "-m", "first there");
    git(other, "push", "--quiet", "origin", "HEAD");
    const theirs = git(bare, "rev-parse", `refs/heads/${a.branch ?? ""}`).trim();
    git(a.worktree, "commit", "--quiet", "--allow-empty", "-m", "here");
    const refusal = String(await pushed(c, a.id));
    expect(refusal).toContain("[rejected]");
    expect(refusal).toMatch(/^hint: /mu);
    expect(git(bare, "rev-parse", `refs/heads/${a.branch ?? ""}`).trim()).toBe(theirs);
  });

  it("refuses a commit of an index that holds a path the ignore rules name and a push of a branch that commits one, naming it (row 6)", async () => {
    const { c, a, made } = await withTwoHunks();
    const bare = bareRemote(made.base, made.repo);
    git(a.worktree, "add", "--force", ".env");
    expect(await committed(c, a.id, "With a secret")).toBe("Nothing was committed: the index holds `.env`, which the repository's ignore rules name, and Owlery commits no path they name. Unstage it first.");
    git(a.worktree, "commit", "--quiet", "-m", "a secret, from a shell");
    expect(await pushed(c, a.id)).toBe("Nothing was pushed: the branch commits `.env`, which the repository's ignore rules name, and Owlery sends no such file.");
    expect(git(bare, "for-each-ref", "refs/heads").trim()).toBe("");
  });

  it("refuses a push of a branch that commits a .env file the repository's ignore rules do not name, naming it and not the .env.example the base names under `Committed env files`, also once a later commit takes it out of the index, and pushes the change of .env.example alone (#547, Done when items 1 and 2, S7 and S8)", async () => {
    const given = await withStoredWorkItems(stored(["Staged by hand"]));
    const { c, made } = given;
    const a = given.workItems[0]!;
    const bare = bareRemote(made.base, made.repo);
    // The base tracks `.env.example`, names it under the key and holds no ignore rule, and the branch takes it.
    mkdirSync(join(made.repo, "agentory"), { recursive: true });
    writeFileSync(join(made.repo, "agentory/config.json"), `${JSON.stringify({ "Committed env files": [".env.example"] })}\n`);
    writeFileSync(join(made.repo, ".env.example"), "TOKEN=\n");
    git(made.repo, "add", "agentory/config.json", ".env.example");
    git(made.repo, "commit", "--quiet", "-m", "track and name the example");
    git(a.worktree, "merge", "--quiet", "--no-edit", "main");
    writeFileSync(join(a.worktree, ".env.example"), "TOKEN=example\n");
    git(a.worktree, "commit", "--quiet", "-am", "change the example");
    const exampleOnly = git(a.worktree, "rev-parse", "HEAD").trim();
    writeFileSync(join(a.worktree, ".env"), "TOKEN=secret\n");
    git(a.worktree, "add", ".env");
    git(a.worktree, "commit", "--quiet", "-m", "a secret, from a stage");
    const refusal = "Nothing was pushed: the branch commits `.env`, and Owlery sends no `.env` file that `Committed env files` of `agentory/config.json` at the base branch does not name as one the repository commits on purpose.";
    expect(await pushed(c, a.id)).toBe(refusal);
    git(a.worktree, "rm", "--quiet", "--cached", ".env");
    git(a.worktree, "commit", "--quiet", "-m", "the secret taken out of the index");
    expect(await pushed(c, a.id)).toBe(refusal);
    expect(git(bare, "for-each-ref", "refs/heads").trim()).toBe("");
    // The person rebuilds the branch without the secret's commits.
    git(a.worktree, "reset", "--quiet", "--hard", exampleOnly);
    expect(await pushed(c, a.id)).toMatchObject({ type: "pushed", commit: exampleOnly, upToDate: false });
    expect(git(bare, "rev-parse", `refs/heads/${a.branch ?? ""}`).trim()).toBe(exampleOnly);
  });

  it("refuses a commit of an empty message and of nothing staged, a commit where the worktree is not on the branch, both acts in a work item that is archived, a push in one that has no branch, and a commit of no message at all, with the sentence why (rows 8 and 9)", async () => {
    const { c, a } = await withTwoHunks();
    expect(await committed(c, a.id, " \n")).toBe("Nothing was committed: the message is empty.");
    expect(await committed(c, a.id, "Nothing staged")).toBe("Nothing was committed: nothing is staged.");
    expect(await committed(c, a.id, 7)).toBe("Nothing was committed: the request carries no message.");
    git(a.worktree, "checkout", "--quiet", "-b", "elsewhere");
    expect(await committed(c, a.id, "Elsewhere")).toBe(`Nothing was committed: the worktree is not on the branch ${a.branch ?? ""}.`);
    git(a.worktree, "checkout", "--quiet", "-");
    expect(await asked(c, "done", { type: "archiveWorkItem", id: a.id, running: { panes: [], headless: [] } })).toMatchObject({ type: "done" });
    expect(await committed(c, a.id, "Archived")).toBe(`Nothing was committed: work item ${String(a.id)} is archived, restore it first.`);
    expect(await pushed(c, a.id)).toBe(`Nothing was pushed: work item ${String(a.id)} is archived, restore it first.`);
    expect(await pushed(c, 42)).toBe("no work item 42");
    const branchless = await daemonWithoutBranch(noBranch);
    expect(await pushed(branchless.c, 1)).toBe("Nothing was pushed: the work item has no branch yet.");
  });

  it("ends git where the daemon closes during a held hook, so nothing is committed, the index keeps what was staged and no answer is sent (row 16)", async () => {
    // The close waits 200 ms for the commit under way before it ends it, and not the 3 s of `COMMIT_CLOSE_WAIT_MS`: the case asserts that the commit is ended, and no length of the wait.
    const { d, c, a, made, first } = await withTwoHunks({ commitCloseWaitMs: 200 });
    const holding = join(made.base, "holding");
    hook(a.worktree, "pre-commit", `touch "${holding}"; sleep 30`);
    expect(await changed(c, a.id, "stage", "two.txt", first)).toMatchObject({ type: "indexChanged" });
    const [head, index] = [git(a.worktree, "rev-parse", "HEAD").trim(), inIndex(a.worktree)];
    const requestId = nextRequestId();
    c.send({ type: "commitStaged", requestId, workItemId: a.id, message: "Ended by the close" });
    await c.until(() => (existsSync(holding) ? true : undefined));
    await d.close();
    expect([git(a.worktree, "rev-parse", "HEAD").trim(), inIndex(a.worktree)]).toEqual([head, index]);
    expect(c.messages.filter((m) => "requestId" in m && m.requestId === requestId)).toEqual([]);
  });

  it("pushes a later commit to the branch the person pushed the work item's branch under with --set-upstream, whose pull request the look adopted, so that pull request's branch moves, the remote gains no branch of the local name, the upstream still names that branch and the answer names it (#1509)", async () => {
    const chainCleanups: (() => Promise<void> | void)[] = [];
    cleanupsAfter.push(chainCleanups);
    // The look reads again 200 ms after the start's, which found the branch not pushed.
    const stood = await standing(chainCleanups, ["Cleared work"], { world: clearedWork, prPollMs: 100, prRestPollMs: 200 });
    const { id, worktree, branch } = stood.workItems[0]!;
    // One answer of the stand-in serves the look's list of the repository and the push's list of the branch's open pull requests.
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: "cleared-elsewhere", isCrossRepository: false, headRefOid: git(worktree, "rev-parse", "HEAD").trim(), body: "" }]) });
    git(worktree, "push", "--quiet", "--set-upstream", "origin", "HEAD:refs/heads/cleared-elsewhere");
    await stood.c.until(() => (stood.c.workItem(id)?.pullRequest?.url === PULL_REQUEST_URL ? true : undefined));
    writeFileSync(join(worktree, "feature.txt"), "A greeting, pushed by hand\n");
    git(worktree, "commit", "--quiet", "--all", "-m", "Change the greeting by hand");
    const tip = git(worktree, "rev-parse", "HEAD").trim();
    expect(await pushed(stood.c, id)).toEqual({ type: "pushed", requestId: expect.any(Number), workItemId: id, remote: "origin", branch: "cleared-elsewhere", commit: tip, upToDate: false });
    expect(git(stood.remote, "for-each-ref", "--format=%(refname) %(objectname)", "refs/heads").trim()).toBe(`refs/heads/cleared-elsewhere ${tip}`);
    expect(git(worktree, "config", `branch.${branch}.merge`).trim()).toBe("refs/heads/cleared-elsewhere");
  });

  it("keeps a cleared work item cleared where an ignored .env changes, and lapses it on the lists once a commit by hand stands (row 6 and row 13)", async () => {
    const chainCleanups: (() => Promise<void> | void)[] = [];
    cleanupsAfter.push(chainCleanups);
    const { c, workItems } = await standing(chainCleanups, ["Cleared work"], { world: clearedWork });
    const { id, worktree } = workItems[0]!;
    const cleared = await c.until(() => (c.workItem(id)?.inspection?.state === "cleared" ? c.workItem(id)?.inspection : undefined));
    appendFileSync(resolve(worktree, git(worktree, "rev-parse", "--git-path", "info/exclude").trim()), ".env\n");
    writeFileSync(join(worktree, ".env"), "SECRET=2\n");
    expect(await asked(c, "done", { type: "readLists" })).toMatchObject({ type: "done" });
    expect(c.workItem(id)?.inspection).toEqual(cleared);
    writeFileSync(join(worktree, "feature.txt"), "A greeting, by hand\n");
    git(worktree, "add", "feature.txt");
    const answer = await committed(c, id, "Change the greeting by hand");
    expect(answer).toMatchObject({ type: "committed", commit: git(worktree, "rev-parse", "HEAD").trim() });
    expect(await c.until(() => (c.workItem(id)?.inspection?.state === "lapsed" ? c.workItem(id)?.inspection : undefined))).toMatchObject({ state: "lapsed", commit: cleared?.commit });
  });
});
