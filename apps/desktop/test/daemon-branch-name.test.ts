// layer: daemon
// The commit of a renamed branch's new name in the work item's `routing.md`
// (`src/daemon/daemon-word.ts`): when it is owed, what the lists say of it
// while it waits, and what ends the wait. The commit takes the path of a
// person's word, whose cases stand in `daemon-word.test.ts`, and what it
// writes is a call in `word-commit.test.ts`. Every daemon runs on the fake
// adapter, on real git and a temporary repository, and no case starts a pane
// or an agent.
import { chmodSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import type { DaemonOptions } from "../src/daemon/daemon";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withDecision } from "../src/daemon/decision-record-text";
import { RENAMED_ROUTING_SUBJECT } from "../src/daemon/word-commit";
import { heldGit } from "./chain-run";
import { type Client, cleanups, client, commitsEnded, daemon, logged, PROOFER, silent, storedWorlds, watchedGit, withDirectory, withStoredWorkItems } from "./daemon-run";
import { DEFAULT, newest, QUICK, RECORD, rests, reversal, WHO, WORKING } from "./daemon-word-cases";
import { hangingHook } from "./hanging-hook";
import { heldWork } from "./held-work";
import { git } from "./repositories";
import { REFUSES, SIGNER_REFUSES, signsThrough } from "./signing-program";
import { pause, until } from "./waits";

/** The work item a case starts from, in a world this file builds once. */
const stored = storedWorlds(["First name"]);
const NEW = "owlery/second-name";
const ROUTING = "agentory/threads/1-item/routing.md";
/** What the lists carry after a commit of the name that the program of `refusing` refused. */
const REFUSED = { waits: "retry", why: SIGNER_REFUSES, of: "branch" } as const;
/** The options of a case that waits on what happens: a short pass, a short first wait and a read of the branches every 30 ms. */
const READS = { ...QUICK, commitPollMs: 30 } as const;
/** The same with the daemon's own first wait of a minute, so no try is due by the clock while a case runs. */
const WAITS = { wordPassMs: QUICK.wordPassMs, commitPollMs: 30 } as const;

describe("the commit of a renamed branch's new name", () => {
  /** A daemon over a work item whose directory is committed with a routing that names its branch. */
  async function standing(options: Partial<DaemonOptions>) {
    const given = await withStoredWorkItems(stored(["First name"]), options);
    const a = given.workItems[0]!;
    const directory = withDirectory(a);
    git(a.worktree, "add", "agentory");
    git(a.worktree, "commit", "--quiet", "-m", "chore: declare the routing");
    // A commit of the branch makes a refused try due again at once, so the daemon reads this one before a case renames.
    await given.c.message("inbox", (m) => m.workItems.some((item) => item.id === a.id && item.commits?.length === 1));
    return { ...given, a, directory };
  }
  /** Has the program that signs the repository's commits refuse every one, and gives what turns the signing off. */
  const refusing = (repo: string): (() => void) => signsThrough(repo, REFUSES);
  /** Renames the branch in a terminal to the name the window's rename gives it, and waits until Owlery followed it. A rename in the window waits for the commit of a word, and this one does not. */
  const renamedInTerminal = async (c: Client, { id, worktree }: { id: number; worktree: string }): Promise<void> => {
    git(worktree, "branch", "-m", NEW);
    await c.message("inbox", (m) => m.workItems.some((item) => item.id === id && item.branch === NEW));
  };
  const rename = async (c: Client, id: number, title = "Second name"): Promise<void> => {
    c.send({ type: "renameWorkItem", requestId: 1, id, title, branch: true });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
  };
  /** The subjects of the worktree's commits after the repository's first, the oldest first. */
  const subjects = (worktree: string): string[] => git(worktree, "log", "--reverse", "--format=%s").trim().split("\n").slice(2);
  /** Waits until the worktree's commits after the declaration are these. */
  const committed = (worktree: string, expected: readonly string[]) => until(() => (JSON.stringify(subjects(worktree)) === JSON.stringify(expected) ? true : undefined), `the commits ${expected.join(", ")}`, { read: () => subjects(worktree) });

  it("is tried again after the program that signs commits refused it: the lists say that the name waits and why, the log says it once, and once git signs no more the pass commits the routing alone, with a decision of the record left as it stood, and the lists say nothing more (#1873's B1, B2)", async () => {
    const { c, d, made, a, directory } = await standing(READS);
    d.decided(a.id, DEFAULT);
    const signsNoMore = refusing(made.repo);
    const said = logged();
    await rename(c, a.id);
    await rests(c, a.id, REFUSED);
    // A wait that measures time on purpose: it holds two waits of the retry, and each try in them fails as the first did.
    await pause(3 * QUICK.wordRetryMs, "two waits of the retry");
    expect([subjects(a.worktree), said.filter((line) => line.includes(SIGNER_REFUSES))]).toEqual([[], [expect.stringMatching(/^the renamed branch's routing was not committed: /)]]);
    signsNoMore();
    await committed(a.worktree, [RENAMED_ROUTING_SUBJECT]);
    expect(newest(a.worktree)).toEqual({ subject: RENAMED_ROUTING_SUBJECT, body: "AICD-Routing: 1-item", by: WHO, paths: [ROUTING] });
    expect(git(a.worktree, "show", `HEAD:${ROUTING}`)).toBe(readFileSync(join(directory, "routing.md"), "utf8"));
    expect(git(a.worktree, "show", `HEAD:${ROUTING}`)).toContain(`| Branch | ${NEW} |`);
    expect(git(a.worktree, "status", "--porcelain", "--untracked-files=all").trim()).toBe(`?? ${RECORD}`);
    await rests(c, a.id, null);
  });

  it("is tried at once, before the wait after a failure is over, where the routing's text changed, which a line of a person's makes wait for them, and commits once that line is gone (#1873's B1, #2037 S18)", async () => {
    const { c, made, a, directory } = await standing(WAITS);
    const signsNoMore = refusing(made.repo);
    await rename(c, a.id);
    await rests(c, a.id, REFUSED);
    signsNoMore();
    // A wait that measures time on purpose: a pass that did not wait would commit within it.
    await pause(10 * QUICK.wordPassMs, "ten turns of the pass in the wait after a failure");
    expect(subjects(a.worktree)).toEqual([]);
    const named = readFileSync(join(directory, "routing.md"), "utf8");
    writeFileSync(join(directory, "routing.md"), `${named}\nA line of a person's.\n`);
    await rests(c, a.id, { waits: "retry", why: `${ROUTING} holds a change Owlery did not write: commit the file, or take out that change alone, since the file can also hold what Owlery wrote there for you`, of: "branch" });
    expect(subjects(a.worktree)).toEqual([]);
    writeFileSync(join(directory, "routing.md"), named);
    await committed(a.worktree, [RENAMED_ROUTING_SUBJECT]);
    await rests(c, a.id, null);
  });

  it("waits for a session that works in the work item, with the lists saying so, and is made once the session has ended (#1873's B3)", async () => {
    // The session works until the case has read what waits for it.
    const session = heldWork();
    const { c, d, a } = await standing({ ...READS, roleAdapter: fakeAdapter({ work: session.work }) });
    await d.startRoleSession(a.id, "Quick?", PROOFER);
    await rename(c, a.id);
    await rests(c, a.id, { ...WORKING, of: "branch" });
    // The lists say so before the first try has ended, so the case reads the log once it has.
    await commitsEnded(d, a.worktree);
    expect(subjects(a.worktree)).toEqual([]);
    session.ends();
    await c.message("headless", (m) => m.headless.state === "finished");
    await committed(a.worktree, [RENAMED_ROUTING_SUBJECT]);
    await rests(c, a.id, null);
  });

  it("is found from the tree by a daemon that starts after the one that renamed, once a window connects (#1873's B4)", async () => {
    const { c, d, made, runDir, a } = await standing(WAITS);
    const signsNoMore = refusing(made.repo);
    await rename(c, a.id);
    await rests(c, a.id, REFUSED);
    await d.close();
    signsNoMore();
    const { url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent, ...WAITS });
    expect(subjects(a.worktree)).toEqual([]);
    await (await client(url)).message("ready");
    await committed(a.worktree, [RENAMED_ROUTING_SUBJECT]);
  });

  it("is owed no more once another commit put the name at the head: the lists say nothing, and the daemon commits nothing (#1873's B5)", async () => {
    const { c, made, a } = await standing(WAITS);
    const signsNoMore = refusing(made.repo);
    await rename(c, a.id);
    await rests(c, a.id, REFUSED);
    signsNoMore();
    // The wait after the failure is a minute, so the person's commit comes first.
    git(a.worktree, "commit", "--quiet", "-m", "the person's commit", "--", ROUTING);
    await rests(c, a.id, null);
    // A wait that measures time on purpose: each turn of the pass within it would try a name still owed.
    await pause(10 * QUICK.wordPassMs, "ten turns of the pass");
    expect(subjects(a.worktree)).toEqual(["the person's commit"]);
  });

  it("goes with a word of the person's that is owed beside it: the lists say the word's wait, and one commit holds both files (#1873's B6)", async () => {
    const { c, made, a, directory } = await standing(READS);
    writeFileSync(join(directory, RECORD_FILE), withDecision("", { kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds }));
    const signsNoMore = refusing(made.repo);
    await rename(c, a.id);
    await rests(c, a.id, REFUSED);
    await reversal(c, 2, a.id, 1);
    await rests(c, a.id, { waits: "retry", why: SIGNER_REFUSES });
    signsNoMore();
    await committed(a.worktree, ["chore: record the person's word"]);
    expect(newest(a.worktree).paths).toEqual([RECORD, ROUTING]);
    await rests(c, a.id, null);
  });

  it("is made by the try of a rename in a terminal that Owlery followed, where a commit of a word that read the routing before the rename is under way, with no turn of the pass between them", async () => {
    const { c, made, a, directory } = await standing({ wordPassMs: 600_000, commitPollMs: 30 });
    writeFileSync(join(directory, RECORD_FILE), withDecision("", { kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds }));
    const held = heldGit(cleanups, made.base, '[ "$1" = commit ]');
    await reversal(c, 2, a.id, 1);
    await c.until(() => (held.waiting() ? true : undefined));
    await renamedInTerminal(c, a);
    held.release();
    await committed(a.worktree, ["chore: record the person's reversal of decision 1", RENAMED_ROUTING_SUBJECT]);
    expect([newest(a.worktree).paths, git(a.worktree, "show", "--name-only", "--format=", "HEAD~1").trim()]).toEqual([[ROUTING], RECORD]);
  });

  it("is not owed where the row could not be written once the branch had its name: the rename stands, `done` says what git left and which file still names the old branch, why, and which row to write, and once the person wrote the row the pass commits it (#1936, N7)", async () => {
    const { c, made, a, directory } = await standing(READS);
    const routing = join(directory, "routing.md");
    const old = readFileSync(routing, "utf8");
    // The daemon writes a record through a new file beside it, which the folder's mode refuses once git has renamed the branch.
    hangingHook(cleanups, made.repo, "false", `[ "$1" != committed ] || chmod 555 '${directory}'`);
    cleanups.push(() => chmodSync(directory, 0o755));
    const lock = join(made.repo, ".git", "config.lock");
    writeFileSync(lock, "");
    c.send({ type: "renameWorkItem", requestId: 1, id: a.id, title: "Second name", branch: true });
    const { said = "" } = await c.message("done", (m) => m.requestId === 1);
    rmSync(lock);
    expect(said).toMatch(/^The branch is now owlery\/second-name, but git did not say that it moved the branch's settings .+ The branch is now owlery\/second-name, but agentory\/threads\/1-item\/routing\.md still names owlery\/first-name: EACCES: .+\. Owlery finds the work item's records again once you write the row `\| Branch \| owlery\/second-name \|` there\.$/su);
    expect(readFileSync(routing, "utf8")).toBe(old);
    await c.message("inbox", (m) => m.workItems.some((item) => item.id === a.id && item.branch === NEW));
    await rests(c, a.id, null);
    expect(subjects(a.worktree)).toEqual([]);
    rmSync(join(made.repo, ".git", "hooks", "reference-transaction"));
    chmodSync(directory, 0o755);
    writeFileSync(routing, old.replace(`| Branch | ${a.branch} |`, `| Branch | ${NEW} |`));
    await committed(a.worktree, [RENAMED_ROUTING_SUBJECT]);
  });

  it("asks git for the routing HEAD holds at no read that finds the worktree's routing and the branch's head as they were", async () => {
    const { d, made, a } = await standing(READS);
    // Two reads after the directory's commit: the first may have begun before it.
    const reads = async (): Promise<void> => {
      for (const read of ["a read of the lists", "the read after it"]) {
        const before = d["parts"].reads["commitsReadAt"];
        await until(() => (d["parts"].reads["commitsReadAt"] === before ? undefined : true), read);
      }
    };
    await reads();
    await reads();
    const watched = watchedGit(made.base);
    await reads();
    await reads();
    expect(watched.calls("for-each-ref")).toBeGreaterThan(0);
    expect(watched.noted().filter((line) => line.includes(`HEAD:${ROUTING}`))).toEqual([]);
    git(a.worktree, "commit", "--quiet", "--allow-empty", "-m", "a new head");
    await until(() => (watched.noted().some((line) => line.includes(`HEAD:${ROUTING}`)) ? true : undefined), "the routing read again at the new head");
  });
});
