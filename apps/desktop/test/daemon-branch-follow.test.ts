// layer: daemon
// A branch that a person renames outside Owlery while its work item stands
// (`src/daemon/daemon-branch-follow.ts`), on a running daemon: the name the
// lists carry after `git branch -m`, the one commit of the row, what is never
// touched of the person's own changes, what the follow waits for, which
// reads start git for it, and the sentence the lists carry of a branch that
// is gone meanwhile. Every daemon runs on the fake adapter, on real git
// and a temporary repository, and no case starts a pane or an agent. What
// git's log tells of a rename stands in `renamed-branch.test.ts`, which
// records take the name in `renamed-routing.test.ts`, and each reason a look
// keeps in `branch-follow.test.ts`.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import type { DaemonOptions } from "../src/daemon/daemon";
import { branchGoneSays } from "../src/daemon/renamed-branch";
import type { StoredWorkItem } from "../src/daemon/repositories";
import { RENAMED_ROUTING_SUBJECT } from "../src/daemon/word-commit";
import { clean, roles } from "./chain-roles";
import { client as chainClient, stageWorld, standing as chainStanding } from "./chain-run";
import { answerTo } from "./daemon-archive-cases";
import { cleanups, client, daemon, logged, NONE_RUNNING, PROOFER, silent, storedWorlds, watchedGit, withDirectory, withStoredWorkItems } from "./daemon-run";
import { newest, QUICK, WHO } from "./daemon-word-cases";
import { lossOf } from "./daemon-work-items-cases";
import { at } from "./hanging-hook";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { delegated } from "./watch-merge-cases";
import { world } from "./worlds";

/** The worlds the cases start from, each built once. */
const stored = storedWorlds(["First name"], ["First name", "Other work"]);
const settled = world(() => stageWorld("settled"));
const OLD = "owlery/first-name";
const NEW = "owlery/second-name";
const ROUTING = "agentory/threads/1-item/routing.md";
/** The options of each case: a short pass over the owed commits, and a read of the branches every 30 ms. */
const READS = { ...QUICK, commitPollMs: 30 } as const;

/** The work item as the store on the disk holds it. */
const inStore = (runDir: string, id: number): StoredWorkItem => (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: StoredWorkItem[] }[] }).repositories[0]!.workItems.find((item) => item.id === id)!;
const storedName = (runDir: string, id: number, name: string) => until(() => (inStore(runDir, id).branch === name ? true : undefined), `the store's branch ${name}`, { read: () => inStore(runDir, id).branch });

/** A daemon over a work item whose directory is committed with a routing that names its branch. */
async function standing(options: Partial<DaemonOptions> = {}, titles: readonly string[] = ["First name"]) {
  const given = await withStoredWorkItems(stored(titles), { ...READS, ...options });
  const a = given.workItems[0]!;
  const directory = withDirectory(a);
  git(a.worktree, "add", "agentory");
  git(a.worktree, "commit", "--quiet", "-m", "chore: declare the routing");
  const routing = (): string => readFileSync(join(directory, "routing.md"), "utf8");
  /** The subjects of the commits after the declaration, the oldest first. */
  const subjects = (branch = "HEAD"): string[] => git(a.worktree, "log", "--reverse", "--format=%s", branch, "--").trim().split("\n").slice(2);
  /** Waits until the lists carry the name and the branch holds the commit of the row. */
  const followed = async (name = NEW): Promise<void> => {
    await given.c.message("inbox", (m) => m.workItems.some((item) => item.id === a.id && item.branch === name));
    await until(() => (subjects(name).includes(RENAMED_ROUTING_SUBJECT) ? true : undefined), "the commit of the row", { read: () => subjects(name) });
  };
  /** Waits until the newest lists carry the sentence for the work item, or null. */
  const says = (sentence: string | null) => {
    const newestOf = () => given.c.messages.findLast((m) => m.type === "inbox")?.workItems.find((item) => item.id === a.id)?.branchGone;
    return until(() => (newestOf() === sentence ? true : undefined), `the lists with ${String(sentence)}`, { read: newestOf });
  };
  return { ...given, a, routing, subjects, followed, says };
}

/** The work of a session that ends once the case releases it, and at the case's end where the case failed before. */
function held(): { until: Promise<void>; release: () => void } {
  let release = (): void => undefined;
  const until = new Promise<void>((resolve) => {
    release = resolve;
  });
  cleanups.push(() => release());
  return { until, release: () => release() };
}

/** The looks at the repository's logs among the git the daemon started, and its reads of the branches. */
function watchedLooks(base: string) {
  const watched = watchedGit(base);
  // A look asks for the lines of the branches' logs once, and for those of the worktree's `HEAD` beside them.
  const looks = (): number => watched.noted().filter((line) => line.includes("--walk-reflogs") && line.endsWith("--branches")).length;
  const reads = (): number => watched.noted().filter((line) => line.includes("ahead-behind")).length;
  /** Waits until as many more of them came. A look or a read that comes after one more began finds what stood before it. */
  const more = async (of: () => number, times: number): Promise<void> => {
    const from = of();
    await until(() => (of() >= from + times ? true : undefined), `${String(times)} more`, { read: of });
  };
  return { looks, reads, more };
}

describe("a branch a person renames outside Owlery", () => {
  it("has its work item go on under the name `git branch -m` gave it in the worktree: the lists and the store carry it, one commit of the routing alone names it, what the person staged, changed and added stays as it was, and the branch stays Owlery's own (#1937, S1)", async () => {
    const { a, runDir, routing, subjects, followed } = await standing();
    const stood = routing();
    writeFileSync(join(a.worktree, "staged.txt"), "staged\n");
    git(a.worktree, "add", "staged.txt");
    writeFileSync(join(a.worktree, "README.md"), "changed\n");
    writeFileSync(join(a.worktree, "added.txt"), "added\n");
    const status = git(a.worktree, "status", "--porcelain");
    git(a.worktree, "branch", "-m", NEW);
    await followed();
    expect([subjects(NEW), newest(a.worktree), routing()]).toEqual([[RENAMED_ROUTING_SUBJECT], { subject: RENAMED_ROUTING_SUBJECT, body: "AICD-Routing: 1-item", by: WHO, paths: [ROUTING] }, stood.replace(OLD, NEW)]);
    // Git moves the branch to the commit before it writes the index the status is read from.
    await until(() => (git(a.worktree, "status", "--porcelain") === status ? true : undefined), `the status ${status}`, { read: () => git(a.worktree, "status", "--porcelain") });
    expect(inStore(runDir, a.id)).toMatchObject({ branch: NEW, ownsBranch: true });
  });

  it("is followed once a daemon starts and a window connects where the rename was made while none ran, to the last of two names (S3, S4)", async () => {
    const { a, d, made, runDir, subjects } = await standing();
    await d.close();
    git(a.worktree, "branch", "-m", "owlery/between");
    git(a.worktree, "branch", "-m", "feat/a+b#12");
    const { url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent, ...READS });
    const c = await client(url);
    await c.message("inbox", (m) => m.workItems.some((item) => item.id === a.id && item.branch === "feat/a+b#12"));
    await until(() => (subjects().length > 0 ? true : undefined), "the commit of the row");
    expect([subjects(), git(a.worktree, "show", `HEAD:${ROUTING}`)]).toEqual([[RENAMED_ROUTING_SUBJECT], expect.stringContaining("| Branch | feat/a+b#12 |")]);
  });

  it("is followed where the routing names the new branch already, as where a daemon ended before it stored the name, with the file not written again and the row committed (S7)", async () => {
    const { a, d, made, runDir, routing, subjects } = await standing();
    await d.close();
    git(a.worktree, "branch", "-m", NEW);
    const written = routing().replace(OLD, NEW);
    writeFileSync(join(a.worktree, ROUTING), written);
    const { url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent, ...READS });
    await (await client(url)).message("inbox", (m) => m.workItems.some((item) => item.id === a.id && item.branch === NEW));
    await until(() => (subjects().length > 0 ? true : undefined), "the commit of the row");
    expect([subjects(), newest(a.worktree).paths, routing(), inStore(runDir, a.id).branch]).toEqual([[RENAMED_ROUTING_SUBJECT], [ROUTING], written, NEW]);
  });

  it("waits, with nothing written and nothing stored, while a merge is half way in the worktree, while the worktree stands on no branch, and while the person's own change of the routing is in no commit, and is followed at the read after each has gone (S8)", async () => {
    const { a, made, runDir, routing, subjects, followed } = await standing();
    const { looks, more } = watchedLooks(made.base);
    const stood = routing();
    /** Waits for looks that began after the state the case made, and reads that each left everything as it was. */
    const waits = async (text = stood): Promise<void> => {
      await more(looks, 3);
      expect([inStore(runDir, a.id).branch, routing(), subjects(NEW).includes(RENAMED_ROUTING_SUBJECT)]).toEqual([OLD, text, false]);
    };
    git(a.worktree, "checkout", "--quiet", "-b", "side", "HEAD~1");
    writeFileSync(join(a.worktree, "README.md"), "theirs\n");
    git(a.worktree, "commit", "--quiet", "-am", "theirs");
    git(a.worktree, "checkout", "--quiet", OLD);
    writeFileSync(join(a.worktree, "README.md"), "ours\n");
    git(a.worktree, "commit", "--quiet", "-am", "ours");
    expect(() => git(a.worktree, "merge", "side")).toThrow();
    git(a.worktree, "branch", "-m", NEW);
    await waits();
    // The head stands on no branch at the commit the merge began at, and the branch bears the new name.
    git(a.worktree, "checkout", "--quiet", "--force", "--detach");
    await waits();
    const changed = `${stood}\nA line of a person's.\n`;
    writeFileSync(join(a.worktree, ROUTING), changed);
    git(a.worktree, "checkout", "--quiet", NEW);
    await waits(changed);
    git(a.worktree, "commit", "--quiet", "-am", "the person's line");
    await followed();
    expect([subjects(NEW), routing()]).toEqual([["ours", "the person's line", RENAMED_ROUTING_SUBJECT], changed.replace(OLD, NEW)]);
  });

  it("waits for a session that works in the work item, and is followed once the session has ended, and the lists name the rename and the session meanwhile and nothing after (S11)", async () => {
    const work = held();
    const { a, d, made, routing, runDir, followed, says } = await standing({ roleAdapter: fakeAdapter({ work: () => work.until }) });
    const { looks, reads, more } = watchedLooks(made.base);
    const stood = routing();
    await d.startRoleSession(a.id, "Quick?", PROOFER);
    git(a.worktree, "branch", "-m", NEW);
    await until(() => (looks() > 0 ? true : undefined), "a look", { read: looks });
    await more(reads, 3);
    // Git gave the name by now, and is asked for it no more while the session works.
    const asked = looks();
    await more(reads, 3);
    expect([inStore(runDir, a.id).branch, routing(), looks()]).toEqual([OLD, stood, asked]);
    await says(branchGoneSays(OLD, { names: [NEW], why: "a session of the work item, or an agent it started, is working", once: "that has ended" }));
    work.release();
    await followed();
    await says(null);
  });

  it("waits for a chain that runs, which ends as it does today, and is followed after it rests (S5)", async () => {
    const work = held();
    const stood = await chainStanding(cleanups, ["Cleared work"], { world: settled, ...READS, roleAdapter: roles({ proofer: clean }, { work: (_cwd, _prompt, role) => (role?.role === "inspector" ? work.until : undefined) }) });
    const { c, runDir } = stood;
    const a = stood.workItems[0]!;
    const old = a.branch!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (c.messages.some((m) => m.type === "headless" && m.headless.state === "working" && m.headless.role?.role === "inspector") ? true : undefined));
    const { reads, more } = watchedLooks(stood.made.base);
    git(a.worktree, "branch", "-m", NEW);
    await more(reads, 3);
    expect(inStore(runDir, a.id).branch).toBe(old);
    work.release();
    const { says } = await c.chain(a.id, "stopped");
    expect(says).toContain(old);
    await storedName(runDir, a.id, NEW);
  });

  it("does not take a name another work item of the repository holds, though that one's branch is gone (S6)", async () => {
    const { a, made, runDir, workItems, routing } = await standing({}, ["First name", "Other work"]);
    const { looks, more } = watchedLooks(made.base);
    const b = workItems[1]!;
    const stood = routing();
    git(b.worktree, "checkout", "--quiet", "--detach");
    git(made.repo, "branch", "--quiet", "-D", b.branch!);
    git(a.worktree, "branch", "-m", b.branch!);
    await more(looks, 4);
    expect([inStore(runDir, a.id).branch, inStore(runDir, b.id).branch, routing()]).toEqual([OLD, b.branch, stood]);
  });

  it("asks git for no rename while the branch stands, twice where it is gone and no line tells of one, and again once it stood again, as after the command the lists carry, typed in the worktree, which ends their sentence (S10, S12)", async () => {
    const { a, made, runDir, says } = await standing();
    const { looks, reads, more } = watchedLooks(made.base);
    await more(reads, 3);
    expect(looks()).toBe(0);
    git(a.worktree, "switch", "--quiet", "-c", "beside");
    git(made.repo, "branch", "--quiet", "-D", OLD);
    await until(() => (looks() >= 2 ? true : undefined), "two looks", { read: looks });
    await more(reads, 3);
    expect([looks(), inStore(runDir, a.id).branch]).toEqual([2, OLD]);
    const sentence = branchGoneSays(OLD, null);
    await says(sentence);
    execFileSync("/bin/sh", ["-c", /run `(.+)` where/u.exec(sentence)?.[1] ?? ""], { cwd: a.worktree, stdio: "pipe" });
    await says(null);
    await more(reads, 3);
    expect(looks()).toBe(2);
    git(a.worktree, "branch", "-m", NEW);
    await storedName(runDir, a.id, NEW);
    expect(looks()).toBeGreaterThan(2);
  });

  it("is not looked for while another change of the repository is under way, as the delete of another work item is, and followed once that one ended (Scope item 2)", async () => {
    const { a, c, made, runDir, workItems, followed } = await standing({}, ["First name", "Other work"]);
    const b = workItems[1]!;
    const { looks, reads, more } = watchedLooks(made.base);
    // The delete holds the queue of the repository's changes: git took its branch away and waits for this hook until the case lets it end.
    const [holds, reached] = [join(made.base, "holds"), join(made.base, "reached")];
    writeFileSync(holds, "");
    cleanups.push(() => rmSync(holds, { force: true }));
    standIn(join(made.repo, ".git", "hooks", "reference-transaction"), `refs=$(cat)\nif ${at("committed", `refs/heads/${b.branch!}`)}; then : > '${reached}'; while [ -e '${holds}' ]; do sleep 0.02; done; fi\nexit 0`);
    const { stamp } = await lossOf(c, b.id);
    const deleted = answerTo(c, { type: "deleteWorkItem", id: b.id, stamp, force: false, running: NONE_RUNNING });
    await until(() => (existsSync(reached) ? true : undefined), "git without the other work item's branch");
    git(a.worktree, "branch", "-m", NEW);
    await more(reads, 4);
    expect([looks(), inStore(runDir, a.id).branch]).toEqual([0, OLD]);
    rmSync(holds);
    expect(await deleted).toMatchObject({ type: "done" });
    await followed();
    expect(inStore(runDir, a.id).branch).toBe(NEW);
  });

  it("is looked for again once the work item was archived and restored, though two looks before found no rename (S12)", async () => {
    const { a, c, made, runDir } = await standing();
    const { looks, reads, more } = watchedLooks(made.base);
    git(a.worktree, "switch", "--quiet", "-c", "beside");
    git(made.repo, "branch", "--quiet", "-D", OLD);
    await until(() => (looks() >= 2 ? true : undefined), "two looks", { read: looks });
    await more(reads, 3);
    const before = looks();
    expect(await answerTo(c, { type: "archiveWorkItem", id: a.id, running: NONE_RUNNING })).toMatchObject({ type: "done" });
    expect(await answerTo(c, { type: "restoreWorkItem", id: a.id })).toMatchObject({ type: "done" });
    await until(() => (looks() > before ? true : undefined), "a look after the restore", { read: looks });
    expect(inStore(runDir, a.id).branch).toBe(OLD);
  });

  it("is looked for again at the next read where git could not read the logs, which the log says once with git's words (S12)", async () => {
    const { a, made, runDir, followed } = await standing();
    const said = logged();
    const path = process.env.PATH ?? "";
    const bin = join(made.base, "failing");
    mkdirSync(bin);
    const calls = join(bin, "calls");
    standIn(join(bin, "git"), `PATH='${path}'\ncase "$*" in *" --walk-reflogs "*) echo x >> '${calls}'; echo 'fatal: the logs do not read' >&2; exit 128 ;; esac\nexec git "$@"`);
    writeFileSync(calls, "");
    cleanups.push(() => {
      process.env.PATH = path;
    });
    process.env.PATH = `${bin}:${path}`;
    git(a.worktree, "branch", "-m", NEW);
    await until(() => (readFileSync(calls, "utf8").length >= 6 ? true : undefined), "three looks that failed", { read: () => readFileSync(calls, "utf8") });
    expect([inStore(runDir, a.id).branch, said.filter((line) => line.includes("the logs do not read"))]).toEqual([OLD, [expect.stringMatching(/^what became of the branch owlery\/first-name of work item 1 was not read: /u)]]);
    process.env.PATH = path;
    await followed();
  });

  it("is followed by the watch of a merge given to Owlery with no window connected, which judges the merge by the new name (S9)", async () => {
    const stood = await delegated((gh) => gh.set("running-2"));
    const a = stood.workItems[0]!;
    git(a.worktree, "branch", "-m", NEW);
    await stood.start({ gh: stood.gh.gh, prPollMs: 100, prRestPollMs: 100, ...QUICK });
    await storedName(stood.runDir, a.id, NEW);
    const pullRequest = () => inStore(stood.runDir, a.id).pullRequest;
    const newestOf = (): string => git(a.worktree, "log", "-1", "--format=%s", NEW).trim();
    // Neither the head whose routing names the old branch nor the commit of the row after it holds an inspection of the renamed branch, so the hold names what is owed there and no branch that is gone.
    expect(await until(() => pullRequest()?.held ?? undefined, "what holds the merge", { read: pullRequest })).toBe("No inspection is cleared at the pull request's head, so Owlery does not merge it until one is.");
    await until(() => (newestOf() === RENAMED_ROUTING_SUBJECT ? true : undefined), "the commit of the row", { read: newestOf });
    expect(stood.gh.calls().filter((call) => call.includes(" pr merge "))).toEqual([]);
  });
});
