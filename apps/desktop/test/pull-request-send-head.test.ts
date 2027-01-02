// layer: process
// The sending of a cleared head (`src/daemon/pull-request-send.ts#sendHead`),
// called with no daemon on a copy of a world whose branch an inspection
// cleared, with a bare remote and a stand-in for the person's `gh`: what it
// refuses before the push, at the push and at each call of gh, each with the
// second half of the sentence the pull request stage fails with, and that a
// refusal before the push sends nothing and calls no gh; which branch it
// pushes to, read as the look reads it (`pull-request-find.ts#branchRefs`);
// and which of the pull requests gh lists there it keeps as the work item's,
// leaving a stranger's fork pull request of the name alone (#1510).
// The stage the daemon runs from `Daemon#startChain`, which writes that
// sentence and keeps the pull request as it was, stands in
// `chain-pull-request.test.ts`, and the calls of gh one by one in
// `pull-request.test.ts`.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ignoredSentSays } from "../src/daemon/chain/says";
import { ENV_KEY } from "../src/daemon/env-files";
import { type GitHubCli, ghEnvironment } from "../src/daemon/github";
import { backRecords } from "../src/daemon/inspection-sheet-records";
import { PullRequestFind, branchRefs, pushedAs, pushedTo } from "../src/daemon/pull-request-find";
import type { Held } from "../src/daemon/repositories";
import type { SentBranch } from "../src/daemon/merged-meanwhile";
import { clearedBody, followCleared, sendHead } from "../src/daemon/pull-request-send";
import { quietText } from "../src/daemon/quiet-text";
import { directoryFromTop } from "../src/daemon/record-source";
import { commitInspection } from "./chain-roles";
import { BRANCH, commandWorld } from "./chain-command-run";
import { PULL_REQUEST_URL, bareRemote, ghStandIn } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, head, write } from "./chain-work-item";
import { HIDDEN, PUT_OFF_LINES, commitMended, commitPutOff, putOffGrounds } from "./put-off-findings";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A repository on `BRANCH` whose build an inspection cleared, with the records a chain commits, built once for the file. */
const clearedWork = world(() => {
  const made = commandWorld();
  commitInspection(made.repo, { workItem: NAME, branch: BRANCH, base: made.main });
  return made;
});

/** A work item made before every line of git's logs, in a repository with no other. */
const OWN = { createdAt: 0, beside: [] };

/** A call of the stand-in for gh by its first four arguments, as `pr list --head <branch>`. */
const heads = (call: readonly string[]): string => call.slice(0, 4).join(" ");

/** The branches a bare remote holds, each as `<name> <commit>`. */
const branchesOf = (remote: string): string[] => git(remote, "for-each-ref", "--format=%(refname:short) %(objectname)", "refs/heads").split("\n").filter((line) => line !== "");

/**
 * A copy of the cleared world with a bare remote `origin` that holds `main`,
 * and a stand-in for gh: the remote, the stand-in, and `send`, which sends
 * the worktree's head as the pull request stage does, for a work item that
 * stores the pull request of the address `follows` or none, and gives the
 * sentence it throws, or `sent` where it threw none, under the title given. `asked` holds what was
 * asked before each create (`Sending.beforeCreate`), which throws `refuses`
 * where the case gives it.
 */
async function cleared() {
  const { base, repo, main } = await clearedWork.copy(cleanups);
  const remote = bareRemote(base, repo);
  git(repo, "push", "--quiet", "origin", "main");
  const gh = ghStandIn(cleanups, base);
  // The work item stands in the repository itself, so its pull request has the head there, whichever number a case lists it under. The first number is left to the stand-in's own `pr create`, and a case that lists it says so.
  for (let number = 2; number < 10; number++) gh.pullRequestOf(number, repo);
  const cli: GitHubCli = { gh: gh.gh as GitHubCli["gh"], env: ghEnvironment({ PATH: process.env.PATH ?? "/usr/bin:/bin" }), cwd: repo, limitMs: 20_000 };
  /** The person's push of the branch under another name, as `git push --set-upstream origin <commit>:<name>` leaves the remote and the clone: the remote and the clone's remote-tracking branch hold `name` at the commit given, by default the branch's commit before its inspection, which holds the work item's records, and the branch's upstream names it. It gives that commit. */
  const pushedUnder = (name: string, at = `${BRANCH}~1`): string => {
    const commit = git(repo, "rev-parse", at).trim();
    git(repo, "push", "--quiet", "origin", `${commit}:refs/heads/${name}`);
    git(repo, "config", `branch.${BRANCH}.remote`, "origin");
    git(repo, "config", `branch.${BRANCH}.merge`, `refs/heads/${name}`);
    return commit;
  };
  const upstream = (): string => git(repo, "config", `branch.${BRANCH}.merge`).trim();
  const asked: SentBranch[] = [];
  const send = async (baseBranch = "main", follows: string | null = null, refuses: string | null = null, title = "Cleared work", begins: (write: { is: string }) => string | null = () => null): Promise<string> => {
    const at = head(repo);
    try {
      await sendHead({ cli, worktree: repo, branch: BRANCH, head: at, from: main, follows, beforeCreate: (sent) => (asked.push(sent), refuses === null ? Promise.resolve() : Promise.reject(new Error(refuses))), begins, pushed: () => undefined, baseBranch, baseCommit: main, earlier: OWN, title, testRunner: { is: "local" }, bodyFile: join(base, "body.md"), body: (runner) => clearedBody(repo, join(repo, DIRECTORY), at, { entries: [], unread: 0 }, runner, null, { baseBranch: "main", baseCommit: main }) });
    } catch (error) {
      return error instanceof Error ? error.message : String(error);
    }
    return "sent";
  };
  /** `send`, with gh listing the open pull requests given for `listedOn` alone, as GitHub lists by head branch: the stand-in holds the first list until the case reads the branch it names, and lists none there or after it where that branch is another. */
  const sendListing = async (listedOn: string, pulls: readonly object[], baseBranch = "main"): Promise<string> => {
    gh.answer("list", { held: true, out: JSON.stringify(pulls) });
    const sending = send(baseBranch);
    const first = await until(() => gh.calls()[0], "the sending's first call of gh");
    if (heads(first) !== `pr list --head ${listedOn}`) gh.answer("list", {});
    gh.release("list");
    return sending;
  };
  return { base, repo, main, remote, gh, cli, asked, send, sendListing, pushedUnder, upstream };
}

describe("the sending of a cleared head", () => {
  it.each([{ is: "push" }, { is: "open" }])("starts no $is where its caller keeps that write back, throws why, and names the branch it had pushed by then (S20)", async ({ is }) => {
    const on = await cleared();
    const asked: string[] = [];
    const says = await on.send("main", null, null, "Cleared work", (write) => (asked.push(write.is), write.is === is ? "a person takes it away" : null));
    const at = head(on.repo);
    const pushed = is === "open";
    expect(says).toBe(pushed ? `a person takes it away. Its commit ${at.slice(0, 7)} was pushed to the branch ${BRANCH} on origin before that, and stays there` : "a person takes it away");
    expect(asked).toEqual(pushed ? ["push", "open"] : ["push"]);
    expect(branchesOf(on.remote)).toEqual([...(pushed ? [`${BRANCH} ${at}`] : []), `main ${on.main}`]);
    expect(on.gh.calls().filter((call) => call[1] === "create")).toEqual([]);
  });

  it("sends nothing and calls no gh where a commit of the branch carries a path the repository's ignore rules ignore, as a `.env` added with --force, though a later commit removes it, and names the path (#55, Scope item 12, scenario 11)", async () => {
    const on = await cleared();
    write(on.repo, ".gitignore", ".env\n");
    write(on.repo, ".env", "TOKEN=secret\n");
    git(on.repo, "add", "--force", ".gitignore", ".env");
    git(on.repo, "commit", "--quiet", "-m", "chore: keep the token");
    // The branch's net change holds no `.env`, and a push still sends the commit that does.
    git(on.repo, "rm", "--quiet", "--cached", ".env");
    git(on.repo, "commit", "--quiet", "-m", "chore: untrack the token");
    expect(await on.send()).toBe(ignoredSentSays(".env").replace(/^The/u, "the"));
    expect([on.gh.calls(), branchesOf(on.remote)]).toEqual([[], ["main " + on.main]]);
  });

  it("sends nothing and calls no gh where a commit of the branch carries a .env file the repository's ignore rules do not name, though a later commit removes it, and names it and not the .env.example the base's `Committed env files` names; and sends the change of .env.example alone (#547, S6 and S8)", async () => {
    const on = await cleared();
    // The base, `main`, tracks `.env.example` and names it under the key, and holds no ignore rule.
    git(on.repo, "checkout", "--quiet", "main");
    const config = JSON.parse(readFileSync(join(on.repo, "agentory/config.json"), "utf8")) as Record<string, unknown>;
    write(on.repo, "agentory/config.json", `${JSON.stringify({ ...config, [ENV_KEY]: [".env.example"] }, null, 2)}\n`);
    write(on.repo, ".env.example", "TOKEN=\n");
    git(on.repo, "add", "agentory/config.json", ".env.example");
    git(on.repo, "commit", "--quiet", "-m", "chore: name the example");
    git(on.repo, "checkout", "--quiet", BRANCH);
    write(on.repo, ".env.example", "TOKEN=example\n");
    git(on.repo, "add", ".env.example");
    git(on.repo, "commit", "--quiet", "-m", "chore: change the example");
    const exampleOnly = head(on.repo);
    write(on.repo, ".env", "TOKEN=secret\n");
    git(on.repo, "add", ".env");
    git(on.repo, "commit", "--quiet", "-m", "chore: keep the token");
    git(on.repo, "rm", "--quiet", "--cached", ".env");
    git(on.repo, "commit", "--quiet", "-m", "chore: untrack the token");
    expect(await on.send()).toBe("the branch commits `.env`, and Owlery sends no `.env` file that `Committed env files` of `agentory/config.json` at the base branch does not name as one the repository commits on purpose.");
    expect([on.gh.calls(), branchesOf(on.remote)]).toEqual([[], ["main " + on.main]]);
    // The person rebuilds the branch without the token's commits.
    git(on.repo, "reset", "--quiet", "--hard", exampleOnly);
    expect(await on.send()).toBe("sent");
    expect(branchesOf(on.remote)).toEqual([`${BRANCH} ${exampleOnly}`, `main ${on.main}`]);
  });

  it("opens the pull request with a title that closes no issue and names nobody, and names the commit of the branch whose message closes one in the body it opens, in the one it ties and in the one the watch rewrites (#2063, S9 and S13)", async () => {
    const on = await cleared();
    git(on.repo, "commit", "--quiet", "--allow-empty", "-m", "fix: greet the person\n\nFixes #12");
    const names = `\n\n- \`${head(on.repo).slice(0, 7)}\` says \`Fixes #12\`.\n\n`;
    expect(await on.send("main", null, null, "Crash after closes #12 for @name")).toBe("sent");
    const created = on.gh.calls().findIndex((call) => call[1] === "create");
    const call = on.gh.calls()[created] ?? [];
    expect(call[call.indexOf("--title") + 1]).toBe("Crash after closes `#12` for `@name`");
    const body = on.gh.bodies()[created] ?? "";
    expect(body).toContain(names);
    // The body of a pull request opened before Owlery named such a commit gains it when it is tied, and when the watch follows a head.
    const listed = { number: 1, url: PULL_REQUEST_URL, headRefOid: on.main, body: body.replace(names, "\n\n"), isCrossRepository: false };
    on.gh.answer("list", { out: JSON.stringify([listed]) });
    expect(await on.send()).toBe("sent");
    const at = head(on.repo);
    await followCleared({ cli: on.cli, worktree: on.repo, branches: [BRANCH], url: PULL_REQUEST_URL, from: on.main, head: at, bodyFile: join(on.base, "body.md"), body: () => clearedBody(on.repo, join(on.repo, DIRECTORY), at, { entries: [], unread: 0 }, null, null, { baseBranch: "main", baseCommit: on.main }) });
    const edits = on.gh.calls().flatMap((each, index) => (each[1] === "edit" ? [on.gh.bodies()[index]] : []));
    expect(edits).toEqual([body, body]);
  });

  it("gives gh a body that names a finding put off as `exposes` and tells no word of it, where it opens the pull request and where the watch rewrites one, and its own words once a later round fixed it, while the records the head holds keep them throughout (#2088 S30, S31, S33)", async () => {
    const on = await cleared();
    const record = commitPutOff(on.repo, DIRECTORY, 2, `${on.main} against main`);
    const rewritten = async (body: string): Promise<string> => {
      on.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: on.main, body, isCrossRepository: false }]) });
      const at = head(on.repo);
      await followCleared({ cli: on.cli, worktree: on.repo, branches: [BRANCH], url: PULL_REQUEST_URL, from: on.main, head: at, bodyFile: join(on.base, "body.md"), body: () => clearedBody(on.repo, join(on.repo, DIRECTORY), at, { entries: [], unread: 0 }, null, null, { baseBranch: "main", baseCommit: on.main }) });
      return on.gh.bodies()[on.gh.calls().findLastIndex((call) => call[1] === "edit")] ?? "";
    };
    expect(await on.send()).toBe("sent");
    const opened = on.gh.bodies()[on.gh.calls().findIndex((call) => call[1] === "create")] ?? "";
    expect(opened).toContain(`\n${PUT_OFF_LINES.join("\n")}\n`);
    expect(opened).toContain(`  Grounds: ${quietText(putOffGrounds(2))}\n`);
    // A body an earlier build wrote held the finding's line whole.
    const before = opened.replace("This finding is put off to the person, who reads it in Owlery.", "The token stands in the address bar. `secrets.txt:1`.");
    const edited = await rewritten(before);
    expect(edited).toBe(opened);
    for (const hidden of HIDDEN) expect([opened.includes(hidden), edited.includes(hidden)], hidden).toEqual([false, false]);
    const held = git(on.repo, "show", `HEAD:${record}`) + git(on.repo, "show", `HEAD:${DIRECTORY}/decisions.md`);
    for (const hidden of HIDDEN) expect(held).toContain(hidden);
    const read = await backRecords(on.repo, join(on.repo, DIRECTORY), head(on.repo), null);
    expect(read.rounds.at(-1)?.findings[0]).toMatchObject({ says: "The token stands in the address bar", places: [{ path: "secrets.txt", lines: "1" }] });
    commitMended(on.repo, DIRECTORY, 3, 2, `${on.main} against main`, on.main);
    expect(await rewritten(opened)).toContain("- 1. The token stands in the address bar. `secrets.txt:1`. should. Deferred to `decision 1`.\n");
  });

  it("pushes the head to the branch the remote holds the work item's branch under and ties the pull request listed there, where the person pushed it under another name, and makes no branch of the local name or second pull request (#1473)", async () => {
    const on = await cleared();
    on.pushedUnder("person-named");
    const listed = JSON.stringify([{ number: 4, url: "https://github.com/owner/project/pull/4", headRefOid: on.main, body: "The person's words\n", isCrossRepository: false }]);
    on.gh.answer("list", { out: listed });
    expect(await on.send()).toBe("sent");
    expect(branchesOf(on.remote)).toEqual([`main ${on.main}`, `person-named ${head(on.repo)}`]);
    expect(on.gh.calls().map((call) => call.slice(0, 4).join(" "))).toEqual(["pr list --head person-named", "pr edit https://github.com/owner/project/pull/4 --body-file", "pr view https://github.com/owner/project/pull/4 --json"]);
    expect(on.upstream()).toBe("refs/heads/person-named");
  });

  it("asks before a create, and before no tie, with the head and the branch pushed to, and with the branch the upstream names after it where that is another; and leaves that upstream as it stood where the create is refused, so the next sending asks for both names again (#1899, S5 and S6)", async () => {
    const on = await cleared();
    expect(await on.send()).toBe("sent");
    expect(on.asked).toEqual([{ head: head(on.repo), names: [BRANCH], pruned: null, base: "main" }]);
    on.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: on.main, body: "", isCrossRepository: false }]) });
    expect(await on.send()).toBe("sent");
    expect(on.asked).toHaveLength(1);

    const other = await cleared();
    other.pushedUnder("person-named");
    const both = { head: head(other.repo), names: [BRANCH, "person-named"], pruned: null, base: "main" };
    expect(await other.send("main", null, "none may open")).toBe("none may open");
    expect([other.upstream(), other.gh.calls().some((call) => call[1] === "create")]).toEqual(["refs/heads/person-named", false]);
    // The look then finds a pull request the person opens from either branch, the pushed one among them (round 1 finding 3).
    expect(pushedAs(BRANCH, await branchRefs(other.repo, [{ branch: BRANCH, baseBranch: "main", directory: directoryFromTop({ worktree: other.repo, branch: BRANCH }), earlier: OWN }]), "main")).toEqual(["person-named", BRANCH]);
    expect(await other.send()).toBe("sent");
    expect([other.asked, other.upstream()]).toEqual([[both, both], `refs/heads/${BRANCH}`]);

    // Where an open pull request stands on the branch pushed to alone, that branch is written as the upstream before the pull request is tied.
    const tied = await cleared();
    tied.pushedUnder("person-named");
    const gh = join(tied.base, "gh-tied");
    standIn(gh, `case "$1 $2 $4" in "pr list ${BRANCH}") echo '${JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: tied.main, body: "", isCrossRepository: false }])}' ;; *) exec '${tied.gh.gh[0]}' "$@" ;; esac`);
    tied.cli.gh = [gh];
    tied.gh.pullRequestOf(1, tied.repo);
    expect(await tied.send()).toBe("sent");
    expect([tied.asked, tied.upstream(), tied.gh.calls().map((call) => call[1])]).toEqual([[], `refs/heads/${BRANCH}`, ["list", "edit", "view"]]);
  });

  it("asks before a create with the name a pruned upstream still gives and the work item's directory, lists no open pull request under it, and leaves that upstream as it stood where the push or the create is refused, so the next sending asks for it again, and with the base as GitHub names it (#1953, S6)", async () => {
    const on = await cleared();
    on.pushedUnder("person-named");
    git(on.remote, "update-ref", "-d", "refs/heads/person-named");
    git(on.repo, "fetch", "--quiet", "--prune", "origin");
    const hook = join(on.remote, "hooks", "pre-receive");
    standIn(hook, "echo 'the branch is refused here'\nexit 1");
    expect(await on.send()).toContain("the branch is refused here");
    expect([on.asked, on.upstream()]).toEqual([[], "refs/heads/person-named"]);
    rmSync(hook);
    const asks = { head: head(on.repo), names: [BRANCH], pruned: { name: "person-named", directory: DIRECTORY }, base: "main" };
    expect(await on.send("origin/main", null, "none may open")).toBe("none may open");
    expect([on.upstream(), on.asked, on.gh.calls().map(heads)]).toEqual(["refs/heads/person-named", [asks], [`pr list --head ${BRANCH}`]]);
    expect(await on.send()).toBe("sent");
    expect([on.asked, on.upstream()]).toEqual([[asks, asks], `refs/heads/${BRANCH}`]);
    expect(await on.send("main", null, "none may open")).toBe("none may open");
    expect(on.asked.at(-1)).toEqual({ ...asks, pruned: null });
  });

  it("reads an upstream of another name as pruned only on the remote pushed to, where it is not the base, where the clone holds no remote-tracking branch of it, and where the work item's directory is known (#1953, S6, S7)", async () => {
    const on = await cleared();
    bareRemote(on.base, on.repo, "fork");
    const prunedAs = async (remote: string, name: string, { baseBranch = "main", directory = DIRECTORY as string | null } = {}): Promise<string | undefined> => {
      git(on.repo, "config", `branch.${BRANCH}.remote`, remote);
      git(on.repo, "config", `branch.${BRANCH}.merge`, `refs/heads/${name}`);
      const refs = await branchRefs(on.repo, [{ branch: BRANCH, baseBranch, directory, earlier: OWN }]);
      expect([pushedAs(BRANCH, refs, baseBranch), pushedTo(BRANCH, refs, baseBranch)]).toEqual([name === BRANCH ? [BRANCH] : [], BRANCH]);
      return refs.pruned.get(BRANCH);
    };
    expect(await prunedAs("origin", "gone")).toBe("gone");
    expect(await prunedAs("fork", "gone")).toBeUndefined();
    expect(await prunedAs("origin", "gone", { directory: null })).toBeUndefined();
    for (const baseBranch of ["gone", "origin/gone"]) expect(await prunedAs("origin", "gone", { baseBranch }), baseBranch).toBeUndefined();
    expect(await prunedAs("origin", BRANCH)).toBeUndefined();
    // A shared branch that stands holds no record of the work item, and is no pruned one.
    git(on.repo, "push", "--quiet", "origin", "main:refs/heads/release");
    expect(await prunedAs("origin", "release")).toBeUndefined();
  });

  it("reads the branch under the upstream's name alone where another person's branch of the local name stands on the remote, so the look adopts no pull request of theirs, and under both once that branch holds the work item's records (#1899, round 2 finding 1)", async () => {
    const on = await cleared();
    on.pushedUnder("person-named");
    const refs = () => branchRefs(on.repo, [{ branch: BRANCH, baseBranch: "main", directory: directoryFromTop({ worktree: on.repo, branch: BRANCH }), earlier: OWN }]);
    const adopted = async (): Promise<string[]> => {
      const urls: string[] = [];
      const item = { id: 1, archivedAt: null, branch: BRANCH, baseBranch: "main", worktree: on.repo, pullRequest: null };
      const listed = JSON.stringify([{ number: 3, url: "https://github.com/owner/project/pull/3", headRefName: BRANCH, isCrossRepository: false }]);
      await new PullRequestFind({ workItems: () => [{ item, repository: { folder: on.repo } } as unknown as Held], chainRuns: () => false, waitedFor: () => new Set(), restMs: () => 0, placeOf: () => null, refs, list: () => Promise.resolve(listed), adopt: (_held, url) => (urls.push(url), Promise.resolve(true)), merged: () => Promise.resolve(() => Promise.resolve(null)), adoptMerged: () => Promise.resolve(false), isClosed: () => false }).look();
      return urls;
    };
    const theirs = git(on.repo, "commit-tree", "main^{tree}", "-p", "main", "-m", "feat: another person's").trim();
    git(on.repo, "push", "--quiet", "origin", `${theirs}:refs/heads/${BRANCH}`);
    expect([pushedAs(BRANCH, await refs(), "main"), await adopted()]).toEqual([["person-named"], []]);
    git(on.repo, "push", "--quiet", "--force", "origin", `${BRANCH}:refs/heads/${BRANCH}`);
    expect([pushedAs(BRANCH, await refs(), "main"), await adopted()]).toEqual([["person-named", BRANCH], ["https://github.com/owner/project/pull/3"]]);
  });

  it("pushes to the local name and opens the pull request from it where no open pull request of this repository, or more than one, stands on the branch the upstream names, and leaves that branch where it stood, as where the upstream is another remote's (#1473)", async () => {
    const on = await cleared();
    const recordsAt = on.pushedUnder("person-named");
    expect(await on.send()).toBe("sent");
    expect(on.gh.calls().map(heads)).toEqual(["pr list --head person-named", `pr list --head ${BRANCH}`, `pr create --head ${BRANCH}`, `pr view ${PULL_REQUEST_URL} --json`]);
    expect(branchesOf(on.remote)).toEqual([`${BRANCH} ${head(on.repo)}`, `main ${on.main}`, `person-named ${recordsAt}`]);
    expect(on.upstream()).toBe(`refs/heads/${BRANCH}`);

    // A fork's pull request of that name is no pull request of this repository, and two of this repository's are not the person's one.
    const pull = (number: number, fork: boolean) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, headRefOid: on.main, body: "", isCrossRepository: fork });
    for (const listed of [[pull(6, true)], [pull(3, false), pull(5, false)]]) {
      const other = await cleared();
      const otherAt = other.pushedUnder("person-named");
      other.gh.answer("list", { out: JSON.stringify(listed) });
      await other.send();
      expect(other.gh.calls().slice(0, 2).map(heads), JSON.stringify(listed)).toEqual(["pr list --head person-named", `pr list --head ${BRANCH}`]);
      expect(branchesOf(other.remote), JSON.stringify(listed)).toEqual([`${BRANCH} ${head(other.repo)}`, `main ${other.main}`, `person-named ${otherAt}`]);
    }

    // An upstream on a remote other than the one pushed to is no name on this one, though its branch there holds the work item's records and one pull request of this repository is listed on that name.
    const fork = await cleared();
    const forkRemote = bareRemote(fork.base, fork.repo, "fork");
    const forkAt = git(fork.repo, "rev-parse", `${BRANCH}~1`).trim();
    git(fork.repo, "push", "--quiet", "fork", `${forkAt}:refs/heads/person-named`);
    git(fork.repo, "config", `branch.${BRANCH}.remote`, "fork");
    git(fork.repo, "config", `branch.${BRANCH}.merge`, "refs/heads/person-named");
    expect(await fork.sendListing("person-named", [{ number: 4, url: "https://github.com/owner/project/pull/4", headRefOid: forkAt, body: "The person's words\n", isCrossRepository: false }])).toBe("sent");
    expect([branchesOf(fork.remote), branchesOf(forkRemote)]).toEqual([[`${BRANCH} ${head(fork.repo)}`, `main ${fork.main}`], [`person-named ${forkAt}`]]);
    expect(fork.gh.calls().map(heads)).toEqual([`pr list --head ${BRANCH}`, `pr create --head ${BRANCH}`, `pr view ${PULL_REQUEST_URL} --json`]);
    expect(fork.upstream()).toBe(`refs/heads/${BRANCH}`);
  });

  it("takes the upstream of another name on the remote the base names, where the clone has several remotes and none named origin, and reads it as no name of the branch where no remote to push to can be told, as the look reads it with a base of no remote (#1473, round 3)", async () => {
    const on = await cleared();
    git(on.repo, "remote", "rename", "origin", "upstream");
    bareRemote(on.base, on.repo, "fork");
    const recordsAt = git(on.repo, "rev-parse", `${BRANCH}~1`).trim();
    git(on.repo, "push", "--quiet", "upstream", `${recordsAt}:refs/heads/person-named`);
    git(on.repo, "config", `branch.${BRANCH}.remote`, "upstream");
    git(on.repo, "config", `branch.${BRANCH}.merge`, "refs/heads/person-named");
    const read = async (baseBranch: string): Promise<string[]> => pushedAs(BRANCH, await branchRefs(on.repo, [{ branch: BRANCH, baseBranch, directory: directoryFromTop({ worktree: on.repo, branch: BRANCH }), earlier: OWN }]), baseBranch);
    expect([await read("main"), await read("upstream/main")]).toEqual([[], ["person-named"]]);
    expect(await on.sendListing("person-named", [{ number: 4, url: "https://github.com/owner/project/pull/4", headRefOid: recordsAt, body: "The person's words\n", isCrossRepository: false }], "upstream/main")).toBe("sent");
    expect(branchesOf(on.remote)).toEqual([`main ${on.main}`, `person-named ${head(on.repo)}`]);
    expect(on.gh.calls().map(heads)).toEqual(["pr list --head person-named", "pr edit https://github.com/owner/project/pull/4 --body-file", "pr view https://github.com/owner/project/pull/4 --json"]);
  });

  it("lists no pull request of a shared branch the work item's branch was cut from and pushes to the local name, where `git switch -c <branch> origin/release` cut it under a work item based on `main` and the release's one pull request stands open on `release`, and leaves that branch and that pull request as they stood (#1473, round 2)", async () => {
    const on = await cleared();
    const at = head(on.repo);
    git(on.repo, "push", "--quiet", "origin", "main:refs/heads/release");
    // The branch is cut again from the remote's `release`, which git's defaults have it track, and then holds the cleared head.
    git(on.repo, "branch", "--quiet", "-m", BRANCH, "built");
    git(on.repo, "switch", "--quiet", "-c", BRANCH, "origin/release");
    git(on.repo, "reset", "--quiet", "--hard", at);
    git(on.repo, "branch", "--quiet", "-D", "built");
    expect(on.upstream()).toBe("refs/heads/release");
    expect(await on.sendListing("release", [{ number: 9, url: "https://github.com/owner/project/pull/9", headRefOid: on.main, body: "The release\n", isCrossRepository: false }])).toBe("sent");
    expect(branchesOf(on.remote)).toEqual([`${BRANCH} ${at}`, `main ${on.main}`, `release ${on.main}`]);
    expect(on.gh.calls().map(heads)).toEqual([`pr list --head ${BRANCH}`, `pr create --head ${BRANCH}`, `pr view ${PULL_REQUEST_URL} --json`]);
    expect(on.upstream()).toBe(`refs/heads/${BRANCH}`);
  });

  it("lists no pull request of a shared branch and pushes to the local name where the work item's branch was cut under git's `inherit` tracking from a local branch that tracks it, so its upstream is that branch and its reflog names `HEAD`, and that branch's one pull request stands open, and leaves that branch and that pull request as they stood (#1473, round 3)", async () => {
    const on = await cleared();
    const at = head(on.repo);
    // `release` stands one commit past `main`, at a commit of the cleared branch from before its records, so a push of the cleared head onto it is a fast-forward.
    const greeted = git(on.repo, "rev-parse", `${at}~4`).trim();
    git(on.repo, "push", "--quiet", "origin", `${greeted}:refs/heads/release`);
    git(on.repo, "branch", "--quiet", "--track", "release", "origin/release");
    git(on.repo, "branch", "--quiet", "-m", BRANCH, "built");
    git(on.repo, "switch", "--quiet", "release");
    git(on.repo, "switch", "--quiet", "--track=inherit", "-c", BRANCH);
    git(on.repo, "reset", "--quiet", "--hard", at);
    git(on.repo, "branch", "--quiet", "-D", "built");
    expect([on.upstream(), git(on.repo, "reflog", "show", "--format=%gs", `refs/heads/${BRANCH}`, "--").trim().split("\n").at(-1)]).toEqual(["refs/heads/release", "branch: Created from HEAD"]);
    // The look reads the same name, so it takes the branch as never pushed and adopts no pull request of `release` for the work item.
    expect(pushedAs(BRANCH, await branchRefs(on.repo, [{ branch: BRANCH, baseBranch: "main", directory: directoryFromTop({ worktree: on.repo, branch: BRANCH }), earlier: OWN }]), "main")).toEqual([]);
    expect(await on.sendListing("release", [{ number: 9, url: "https://github.com/owner/project/pull/9", headRefOid: greeted, body: "The release\n", isCrossRepository: false }])).toBe("sent");
    expect(branchesOf(on.remote)).toEqual([`${BRANCH} ${at}`, `main ${on.main}`, `release ${greeted}`]);
    expect(on.gh.calls().map(heads)).toEqual([`pr list --head ${BRANCH}`, `pr create --head ${BRANCH}`, `pr view ${PULL_REQUEST_URL} --json`]);
    expect(on.upstream()).toBe(`refs/heads/${BRANCH}`);
  });

  it("lists no pull request of the branch the upstream names and pushes to the local name where the person pushed the branch under another name before the work item's records were committed on it, where the clone holds no remote-tracking branch of that name, and where the worktree holds two directories of records that name the branch, though the person's one pull request stands open on that name (#1473, round 3)", async () => {
    const pull = (at: string) => [{ number: 4, url: "https://github.com/owner/project/pull/4", headRefOid: at, body: "The person's words\n", isCrossRepository: false }];
    const early = await cleared();
    const earlyAt = early.pushedUnder("person-named", `${BRANCH}~4`);
    const pruned = await cleared();
    const prunedAt = pruned.pushedUnder("person-named");
    git(pruned.repo, "update-ref", "-d", "refs/remotes/origin/person-named");
    const twice = await cleared();
    const twiceAt = twice.pushedUnder("person-named");
    write(twice.repo, "agentory/threads/1795388701-cleared-work-again/routing.md", readFileSync(join(twice.repo, DIRECTORY, "routing.md"), "utf8"));
    for (const [on, at] of [[early, earlyAt], [pruned, prunedAt], [twice, twiceAt]] as const) {
      expect(await on.sendListing("person-named", pull(at)), at).toBe("sent");
      expect(branchesOf(on.remote), at).toEqual([`${BRANCH} ${head(on.repo)}`, `main ${on.main}`, `person-named ${at}`]);
      expect(on.gh.calls().map(heads), at).toEqual([`pr list --head ${BRANCH}`, `pr create --head ${BRANCH}`, `pr view ${PULL_REQUEST_URL} --json`]);
    }
  });

  it("lists no pull request of the base and pushes to the local name where the branch's upstream is the work item's base, as a branch cut from the base's remote-tracking branch has, calling gh as a branch with no upstream does (#1473)", async () => {
    const on = await cleared();
    git(on.repo, "config", `branch.${BRANCH}.remote`, "origin");
    git(on.repo, "config", `branch.${BRANCH}.merge`, "refs/heads/main");
    expect(await on.send()).toBe("sent");
    expect(branchesOf(on.remote)).toEqual([`${BRANCH} ${head(on.repo)}`, `main ${on.main}`]);
    expect(on.gh.calls().map(heads)).toEqual([`pr list --head ${BRANCH}`, `pr create --head ${BRANCH}`, `pr view ${PULL_REQUEST_URL} --json`]);
  });

  it("sends to the local name where an earlier send wrote it as the upstream, pushes nothing and calls no gh where git cannot list the branch's refs, saying so, and pushes to the local name where git cannot read the work item's record on the branch the upstream names (#1473)", async () => {
    const earlier = await cleared();
    earlier.pushedUnder(BRANCH);
    expect(await earlier.send()).toBe("sent");
    expect(branchesOf(earlier.remote)).toEqual([`${BRANCH} ${head(earlier.repo)}`, `main ${earlier.main}`]);

    const broken = await cleared();
    // A git that cannot list the branch's refs, which the head's own reads of git do not need.
    const bin = join(broken.base, "bin");
    mkdirSync(bin);
    standIn(join(bin, "git"), `case "$1" in for-each-ref) echo 'fatal: the refs cannot be listed' >&2; exit 128 ;; esac\nexec /usr/bin/git "$@"`);
    const path = process.env.PATH;
    process.env.PATH = `${bin}:${path ?? "/usr/bin:/bin"}`;
    let said: string;
    try {
      said = await broken.send();
    } finally {
      process.env.PATH = path;
    }
    expect(said).toBe("Owlery could not read the branch's upstream, so it pushes nothing: fatal: the refs cannot be listed");
    expect([broken.gh.calls(), branchesOf(broken.remote)]).toEqual([[], ["main " + broken.main]]);

    // git exits 128 both where the record does not stand and where it cannot read it, so a read that fails is a record that does not stand, and the branch goes under the local name.
    const named = await cleared();
    const namedAt = named.pushedUnder("person-named");
    const recordBin = join(named.base, "bin");
    mkdirSync(recordBin);
    standIn(join(recordBin, "git"), `case "$1 $2" in "cat-file -e") echo 'fatal: the object cannot be read' >&2; exit 128 ;; esac\nexec /usr/bin/git "$@"`);
    process.env.PATH = `${recordBin}:${path ?? "/usr/bin:/bin"}`;
    let sent: string;
    try {
      sent = await named.sendListing("person-named", [{ number: 4, url: "https://github.com/owner/project/pull/4", headRefOid: namedAt, body: "The person's words\n", isCrossRepository: false }]);
    } finally {
      process.env.PATH = path;
    }
    expect(sent).toBe("sent");
    expect([named.gh.calls().map(heads), branchesOf(named.remote)]).toEqual([[`pr list --head ${BRANCH}`, `pr create --head ${BRANCH}`, `pr view ${PULL_REQUEST_URL} --json`], [`${BRANCH} ${head(named.repo)}`, `main ${named.main}`, `person-named ${namedAt}`]]);
  });

  it("pushes nothing where the person amended the head off the branch while GitHub answered, and says so (#2037)", async () => {
    const w = await cleared();
    w.pushedUnder("theirs");
    const [at, before] = [head(w.repo), git(w.remote, "for-each-ref")];
    // The list of the branch the upstream names is asked before the push.
    w.gh.answer("list", { held: true, out: "[]" });
    const sending = w.send();
    await until(() => (w.gh.waits(1) ? true : undefined), "the list before the push");
    git(w.repo, "commit", "--quiet", "--amend", "--message", "chore: another word for it");
    w.gh.release("list");
    expect(await sending).toBe(`the branch ${BRANCH} moved off ${at.slice(0, 7)} while Owlery read what to send, and Owlery pushes no commit the branch holds no more`);
    expect([git(w.remote, "for-each-ref"), w.gh.calls().length]).toEqual([before, 1]);
  });

  it("calls no gh where the push fails, and says why: a push the remote refuses, a branch of the remote another clone moved, and a clone whose remotes name none to push to", async () => {
    const refused = await cleared();
    standIn(join(refused.remote, "hooks", "pre-receive"), "echo 'the branch is refused here'\nexit 1");
    expect(await refused.send()).toBe("git push to origin failed: remote: the branch is refused here");
    expect([refused.gh.calls(), branchesOf(refused.remote)]).toEqual([[], ["main " + refused.main]]);

    // A second clone moved the remote's branch: git prints its `To <address>` line first, and the sentence holds the line that says why.
    const behind = await cleared();
    const moved = git(behind.repo, "commit-tree", "main^{tree}", "-p", "main", "-m", "feat: pushed from another clone").trim();
    git(behind.repo, "push", "--quiet", "origin", `${moved}:refs/heads/${BRANCH}`);
    expect(await behind.send()).toMatch(/^git push to origin failed: ! \[rejected\] .*\((?:fetch first|non-fast-forward)\)$/u);
    expect([behind.gh.calls(), branchesOf(behind.remote)]).toEqual([[], [`${BRANCH} ${moved}`, `main ${behind.main}`]]);

    const remotes = await cleared();
    git(remotes.repo, "remote", "rename", "origin", "upstream");
    bareRemote(remotes.base, remotes.repo, "fork");
    expect(await remotes.send()).toBe("the clone has the remotes fork and upstream, none of them named origin, and the work item's base branch main is on none of them, so Owlery cannot tell which to push to");
    expect(remotes.gh.calls()).toEqual([]);
  });

  it("gives what gh said where it fails at the list and at the create, and sends the pull request once gh answers, and pushes nothing where the list of the upstream's branch before the push fails", async () => {
    const on = await cleared();
    on.gh.answer("list", { err: "To get started with GitHub CLI, please run:  gh auth login\nmore\n", exit: 4 });
    expect(await on.send()).toBe("gh pr list exited with code 4: To get started with GitHub CLI, please run:  gh auth login");
    on.gh.answer("list", {});
    on.gh.answer("create", { err: "\npull request create failed: GraphQL: Head sha can't be blank\n", exit: 1 });
    expect(await on.send()).toBe("gh pr create exited with code 1: pull request create failed: GraphQL: Head sha can't be blank");
    on.gh.answer("create", {});
    expect(await on.send()).toBe("sent");
    expect(on.gh.calls().map((call) => call[1])).toEqual(["list", "list", "create", "list", "create", "view"]);
    expect(branchesOf(on.remote)).toEqual([`${BRANCH} ${head(on.repo)}`, `main ${on.main}`]);

    const named = await cleared();
    const namedAt = named.pushedUnder("person-named");
    named.gh.answer("list", { err: "HTTP 502\n", exit: 1 });
    expect(await named.send()).toBe("gh pr list exited with code 1: HTTP 502");
    expect([named.gh.calls().map(heads), branchesOf(named.remote)]).toEqual([["pr list --head person-named"], [`main ${named.main}`, `person-named ${namedAt}`]]);
  });

  it("calls gh no more after a list it does not take, and says why: two open pull requests of the branch, and a listed body with two inspection sections and one with two sections of the back", async () => {
    const listed = (body: string, numbers = [4]): string => JSON.stringify(numbers.map((number) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, headRefOid: "a".repeat(40), body })));
    for (const [out, says] of [
      [listed("", [3, 5]), "the branch has the open pull requests #3, #5, and Owlery opens or updates one"],
      [listed("<!-- owlery:inspection -->\nx\n<!-- owlery:inspection -->\n<!-- /owlery:inspection -->\n"), "the body of pull request #4 holds 2 `<!-- owlery:inspection -->` lines, and Owlery replaces one inspection section"],
      [listed("<!-- owlery:inspection -->\nx\n<!-- /owlery:inspection -->\n<!-- owlery:back -->\n<!-- owlery:back -->\n<!-- /owlery:back -->\n"), "the body of pull request #4 holds 2 `<!-- owlery:back -->` lines, and Owlery replaces one section of the inspection sheet"],
    ] as const) {
      const on = await cleared();
      on.gh.answer("list", { out });
      expect(await on.send(), says).toBe(says);
      expect(on.gh.calls().map((call) => call[1]), says).toEqual(["list"]);
    }
  });

  it("keeps of the branch's list the pull requests of this repository and the fork's one the work item stores, and leaves every other fork's pull request of the name alone: it opens beside a stranger's, ties this repository's one beside it, ties the stored fork's one beside another fork's, and refuses two of this repository's naming them alone (#1510, scenarios S1, S2, S4 and S5)", async () => {
    const pull = (number: number, fork: boolean) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, headRefOid: "a".repeat(40), body: "", isCrossRepository: fork });
    const at = (number: number): string => `https://github.com/owner/project/pull/${String(number)}`;
    for (const [listed, follows, says, called] of [
      [[pull(6, true)], null, "sent", [`pr create --head ${BRANCH}`, `pr view ${PULL_REQUEST_URL} --json`]],
      // A closed pull request the work item stores is not listed, and keeps no fork's pull request of another address.
      [[pull(6, true)], at(9), "sent", [`pr create --head ${BRANCH}`, `pr view ${PULL_REQUEST_URL} --json`]],
      [[pull(4, false), pull(6, true)], null, "sent", [`pr edit ${at(4)} --body-file`, `pr view ${at(4)} --json`]],
      [[pull(8, true), pull(6, true)], at(6), "sent", [`pr edit ${at(6)} --body-file`, `pr view ${at(6)} --json`]],
      [[pull(3, false), pull(6, true), pull(5, false)], null, "the branch has the open pull requests #3, #5, and Owlery opens or updates one", []],
    ] as const) {
      const on = await cleared();
      on.gh.answer("list", { out: JSON.stringify(listed) });
      const named = `${JSON.stringify(listed)} ${String(follows)}`;
      expect(await on.send("main", follows), named).toBe(says);
      expect(on.gh.calls().map(heads), named).toEqual([`pr list --head ${BRANCH}`, ...called]);
    }
  });

  it("ties this repository's one pull request on the branch the upstream names beside a fork's pull request of that name, and edits no fork's (#1510, scenario S3)", async () => {
    const on = await cleared();
    on.pushedUnder("person-named");
    on.gh.answer("list", { out: JSON.stringify([{ number: 6, url: "https://github.com/owner/project/pull/6", headRefOid: on.main, body: "A stranger's words\n", isCrossRepository: true }, { number: 4, url: "https://github.com/owner/project/pull/4", headRefOid: on.main, body: "The person's words\n", isCrossRepository: false }]) });
    expect(await on.send()).toBe("sent");
    expect(branchesOf(on.remote)).toEqual([`main ${on.main}`, `person-named ${head(on.repo)}`]);
    expect(on.gh.calls().map(heads)).toEqual(["pr list --head person-named", "pr edit https://github.com/owner/project/pull/4 --body-file", "pr view https://github.com/owner/project/pull/4 --json"]);
  });

  it("names the call whose answer does not read: at the list, at the create and at the view", async () => {
    const on = await cleared();
    on.gh.answer("list", { out: "Showing 0 of 0 pull requests\n" });
    expect(await on.send()).toBe("gh pr list printed no list Owlery reads");
    on.gh.answer("list", {});
    on.gh.answer("create", { out: "Creating pull request\n" });
    expect(await on.send()).toBe("gh pr create printed no address of a pull request");
    on.gh.answer("create", {});
    on.gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "QUEUED", headRefOid: "a".repeat(40) }) });
    expect(await on.send()).toBe("gh pr view printed no pull request Owlery reads");
  });
});

describe("the rewrite of a followed pull request's body", () => {
  it("goes by the list of the first of the branch's names that holds the pull request followed, asks for no name after it, and goes by the first name's list where none holds it (#1899, round 1 finding 3)", async () => {
    const on = await cleared();
    const pull = (number: number) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, headRefOid: on.main, body: "", isCrossRepository: false });
    const gh = join(on.base, "gh-by-head");
    const calls = join(on.base, "listed-heads");
    // Each list holds two of the repository's, so no body is written.
    for (const [first, second, gives, asked] of [
      [[2, 3], [1, 4], BRANCH, `person-named\n${BRANCH}\n`],
      [[1, 3], [2, 4], "person-named", "person-named\n"],
      [[2, 3], [], "person-named", `person-named\n${BRANCH}\n`],
    ] as const) {
      writeFileSync(calls, "");
      standIn(gh, `echo "$4" >> '${calls}'; case "$4" in person-named) echo '${JSON.stringify(first.map(pull))}' ;; *) echo '${JSON.stringify(second.map(pull))}' ;; esac`);
      expect(await followCleared({ cli: { ...on.cli, gh: [gh] }, worktree: on.repo, branches: ["person-named", BRANCH], url: pull(1).url, from: on.main, head: head(on.repo), bodyFile: join(on.base, "body.md"), body: () => Promise.reject(new Error("no body is owed")) })).toEqual({ listed: 2, branch: gives });
      expect(readFileSync(calls, "utf8")).toBe(asked);
    }
  });
});
