// layer: daemon
// A person's removal of a repository while the daemon closes a release of it
// (`src/daemon/release-removal.ts`, `src/daemon/daemon-release-close.ts` and
// `src/daemon/daemon-repositories.ts`, #2194's `frame/design.md` S1 to S4, S6
// and H1): a removal pressed before a write of the close holds that write,
// one pressed while a merge or the tag is under way is refused and carried
// out once it ended, one refused on a ground of its own leaves the close
// going on, and the answer says what is left of the release. Each case holds
// one call of the world's `gh` or one git at the moment the removal is
// pressed in, on a copy of the world of `release-settle-world.ts`, so no case
// reaches GitHub. What a removal says of a release, and which write and
// removal exclude each other, stand in `release-removal.test.ts`; a removal
// during a release's opening in `daemon-releases.test.ts`, and during the
// rename of its milestone in `daemon-release-number.test.ts`.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { TOOK_SAYS } from "../src/daemon/merge-end";
import { settleBranch } from "../src/daemon/release-settle";
import type { ServerMessage } from "../src/shared/protocol";
import { answerTo } from "./daemon-archive-cases";
import { NONE_RUNNING, cleanups, heldGit } from "./daemon-run";
import { BRANCH, OWLERY, T, settling, urlOf, versionTip, write } from "./release-settle-world";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

type World = Awaited<ReturnType<typeof settling>>;
type Run = Awaited<ReturnType<World["start"]>>;
type Answer = Extract<ServerMessage, { type: "done" | "error" }>;

/** A world whose release Owlery merges and tags, with nothing left to settle where the setting is off. The release's pull request is then #91, and #92 where the setting is on, after the settle's #91. */
async function closing(settles: boolean): Promise<World> {
  const w = await settling({ settles, release: OWLERY });
  if (!settles) versionTip(w, "0.8.0", true);
  return w;
}

/** Whether git was called with arguments that hold each part, for `heldGit`. */
const gitHolds = (...parts: string[]): string => `case " $* " in *${parts.map((part) => `"${part}"*`).join("")}) true ;; *) false ;; esac`;

/** Presses the removal of the world's repository with what the person was shown, changed as the case says, and gives the answer. */
const remove = async (run: Run, more: Record<string, unknown> = {}): Promise<Answer> => (await answerTo(run.c, { type: "removeRepository", id: 1, workItems: [1], running: NONE_RUNNING, ...more })) as Answer;

/** Waits until the read of the close under way has ended. */
async function readEnded(run: Run): Promise<void> {
  await (run.d["parts"].releaseClose as unknown as { reading: Map<number, { done: Promise<void> }> }).reading.get(1)?.done;
}

/** Presses the removal again until it is carried out, and gives that answer. */
const removedAtLast = (run: Run): Promise<Answer> =>
  until(async () => {
    const answer = await remove(run);
    return answer.type === "done" ? answer : undefined;
  }, "a removal that is carried out");

const merges = (w: World): string[] => w.calls().filter((call) => call.startsWith("pr merge "));
const tagAt = (folder: string): string => git(folder, "for-each-ref", "--format=%(objectname)", "refs/tags/v0.8.0").trim();
/** Whether the daemon keeps the repository. */
const kept = (run: Run): boolean => run.d["parts"].store.repository(1) !== undefined;

const REFUSED = (does: string): string => `Owlery is ${does} right now, which cannot be taken back, so nothing was removed. That takes seconds, or ten minutes at most where GitHub or your signing program does not answer. Press "Remove" again then.`;
const NOT_MERGED = (number: number): string => `Owlery does not merge or tag release 0.8.0 any more. Its pull request #${String(number)} into main stays on GitHub: ${urlOf(number)}. To publish the release, merge it there and push the tag v0.8.0 on its merge commit.`;
const NOT_CLOSED = "Owlery does not settle or close release 0.8.0 any more. Its branch release/next stays on GitHub, with any pull request that is open into it. To publish the release, merge the branch into main and push the tag v0.8.0 on the merge commit.";
const UNKNOWN = `Owlery does not know whether GitHub merged release 0.8.0 into main. Look at its pull request: ${urlOf(91)}. If it is merged, publish the release by pushing the tag v0.8.0 on its merge commit. If it is still open, GitHub may merge it later: close it there to stop that. Owlery does not tag the release any more.`;

describe("a removal before a write of a release's close", () => {
  it.each([
    ["off", false, 91],
    ["on", true, 92],
  ])("has Owlery ask for no merge of the release and make no tag, and names the pull request it leaves, where the setting that settles releases is %s (S1)", async (_setting, settles, number) => {
    const w = await closing(settles);
    const main = w.remoteAt("main");
    w.set("hold-again", String(number));
    const run = await w.start();
    // The read of the pull request's base is the last call before the merge.
    await run.c.until(() => (w.held("again") ? true : undefined));
    expect(await remove(run)).toMatchObject({ type: "done", said: NOT_MERGED(number) });
    w.drop("hold-again");
    await readEnded(run);
    expect(merges(w).filter((call) => call.includes(urlOf(number)))).toEqual([]);
    expect([w.remoteAt("main"), tagAt(w.remote), tagAt(w.repo)]).toEqual([main, "", ""]);
  });

  it("has Owlery ask for no merge from the press on, while the removal still waits for its turn of the daemon's changes (S1)", async () => {
    const w = await closing(false);
    w.set("hold-again", "91");
    const run = await w.start();
    await run.c.until(() => (w.held("again") ? true : undefined));
    let goes = (): void => undefined;
    void run.d["changes"].queue({ repository: 1 }, () => new Promise<void>((resolve) => (goes = resolve)));
    const answered = remove(run);
    // The daemon takes a client's messages in their order, so it has the press once it answers what came after it.
    await answerTo(run.c, { type: "setRepository", id: 1, name: "Renamed" });
    w.drop("hold-again");
    await readEnded(run);
    expect([merges(w), kept(run)]).toEqual([[], true]);
    goes();
    expect(await answered).toMatchObject({ type: "done", said: NOT_MERGED(91) });
  });

  it("makes and pushes no tag of a release it had merged, and neither does the next daemon, and says which commit the person tags (S2)", async () => {
    const w = await closing(false);
    const held = heldGit(w.base, gitHolds(" ls-remote ", "refs/tags/v0.8.0"));
    const run = await w.start();
    await run.c.until(() => (held.waiting() ? true : undefined));
    const commit = w.remoteAt("main");
    expect(await remove(run)).toMatchObject({ type: "done", said: `Release 0.8.0 is merged into main, and Owlery does not tag it any more. To publish it, put the tag v0.8.0 on the commit ${commit} and push the tag, unless it is there already.` });
    held.release();
    await readEnded(run);
    expect([merges(w).length, tagAt(w.remote), tagAt(w.repo)]).toEqual([1, "", ""]);
    await run.d.close();
    const calls = w.calls().length;
    const next = await w.start();
    await readEnded(next);
    await next.d.close();
    expect([w.calls().length, tagAt(w.remote), tagAt(w.repo)]).toEqual([calls, "", ""]);
  });

  it.each([
    ["before the push of the settle's branch, pushes none", [" commit-tree "], false],
    ["during the push of the settle's branch, opens no pull request from it", [" push ", ":refs/heads/settle/"], true],
  ])("%s, and says that Owlery does not close the release any more (S6)", async (_moment, parts, pushed) => {
    const w = await settling();
    const held = heldGit(w.base, gitHolds(...parts));
    const run = await w.start();
    await run.c.until(() => (held.waiting() ? true : undefined));
    expect(await remove(run)).toMatchObject({ type: "done", said: NOT_CLOSED });
    held.release();
    await readEnded(run);
    expect([w.remoteAt(w.settle) !== "", w.opened(w.settle)]).toEqual([pushed, []]);
  });

  it("opens no pull request of the release (S6)", async () => {
    const w = await closing(false);
    w.set("hold-list", "");
    const run = await w.start();
    await run.c.until(() => (w.held("list") ? true : undefined));
    expect(await remove(run)).toMatchObject({ type: "done", said: NOT_CLOSED });
    w.drop("hold-list");
    await readEnded(run);
    expect(w.calls().filter((call) => call.startsWith("pr create"))).toEqual([]);
  });

  it("goes for the setting that settles releases too: the person who turned it off before the push of the settle's branch gets none (S6)", async () => {
    const w = await settling();
    const held = heldGit(w.base, gitHolds(" commit-tree "));
    const run = await w.start();
    await run.c.until(() => (held.waiting() ? true : undefined));
    expect(await answerTo(run.c, { type: "setRepository", id: 1, settlesReleases: false })).toMatchObject({ type: "done" });
    held.release();
    await readEnded(run);
    expect([w.remoteAt(w.settle), w.opened(w.settle)]).toEqual(["", []]);
    // The next read says what the close waits for with the setting off, and no read said that the one before it stopped.
    await run.release((release) => release.close?.says?.startsWith("Waits for the settle of the release") === true);
    expect(run.said().filter((says) => !says.startsWith("Waits for the settle of the release"))).toEqual([]);
  });
});

describe("a removal while Owlery merges or tags a release", () => {
  it.each([
    ["the release into main", false, "merging release 0.8.0 into main"],
    ["the pull request that settles the release", true, "merging the pull request that settles release 0.8.0 into release/next"],
  ])("is refused during the merge of %s, removes nothing, and is carried out once the release closed (S3)", async (_merge, settles, does) => {
    const w = await closing(settles);
    w.set("hold-merge", "91");
    const run = await w.start();
    await run.c.until(() => (w.held("merge") ? true : undefined));
    expect(await remove(run)).toMatchObject({ type: "error", message: REFUSED(does) });
    expect([kept(run), existsSync(w.worktree)]).toEqual([true, true]);
    w.drop("hold-merge");
    await run.release((release) => release.state === "closed");
    expect(tagAt(w.remote)).not.toBe("");
    const answer = await remove(run);
    expect([answer.type, "said" in answer, kept(run)]).toEqual(["done", false, false]);
  });

  it("is refused during the push of the tag, and is carried out once the release closed (S3)", async () => {
    const w = await closing(false);
    const held = heldGit(w.base, gitHolds(" push ", "refs/tags/v0.8.0"));
    const run = await w.start();
    await run.c.until(() => (held.waiting() ? true : undefined));
    expect(await remove(run)).toMatchObject({ type: "error", message: REFUSED("tagging release 0.8.0") });
    expect(kept(run)).toBe(true);
    held.release();
    await run.release((release) => release.state === "closed");
    expect(tagAt(w.remote)).not.toBe("");
    expect((await remove(run)).type).toBe("done");
  });

  it("is carried out once the limit of a merge that hangs has ended it (S3)", async () => {
    const w = await closing(false);
    w.set("hold-merge", "91");
    // The limit holds for each call of `gh`, so it leaves the others the time they take on a loaded machine.
    const run = await w.start({ githubLimitMs: 4000 });
    await run.c.until(() => (w.held("merge") ? true : undefined));
    expect(await remove(run)).toMatchObject({ type: "error", message: REFUSED("merging release 0.8.0 into main") });
    expect(await removedAtLast(run)).toMatchObject({ said: NOT_MERGED(91) });
    expect(kept(run)).toBe(false);
  });

  it("is refused while the person's signing program holds the tag, is carried out once the limit of the signature has ended it, and no tag stands (S2, S3)", async () => {
    const w = await closing(false);
    const started = join(w.base, "signing");
    git(w.repo, "config", "tag.gpgSign", "true");
    git(w.repo, "config", "gpg.program", standIn(join(w.base, "signs"), `touch '${started}'; while [ -e "$0" ]; do sleep 0.05; done; exit 1`));
    // The limit holds from before git starts, so it leaves the program's start and the press the time they take on a loaded machine.
    const run = await w.start({ commitLimitMs: 6000 });
    await run.c.until(() => (existsSync(started) ? true : undefined));
    expect(await remove(run)).toMatchObject({ type: "error", message: REFUSED("tagging release 0.8.0") });
    const answer = await removedAtLast(run);
    expect((answer as { said?: string }).said).toContain(`put the tag v0.8.0 on the commit ${w.remoteAt("main")}`);
    expect([tagAt(w.remote), tagAt(w.repo)]).toEqual(["", ""]);
  });

  it("says that it does not know whether GitHub merged the release where GitHub took the merge and has made none yet (H1)", async () => {
    const w = await closing(false);
    w.set("accept-91", "");
    const run = await w.start();
    await run.release((release) => release.close?.says === TOOK_SAYS);
    expect(await remove(run)).toMatchObject({ type: "done", said: UNKNOWN });
  });

  it("says so too where the daemon started again since, and has not read the pull request yet (H1)", async () => {
    const w = await closing(false);
    w.set("accept-91", "");
    const first = await w.start();
    await first.release((release) => release.close?.says === TOOK_SAYS);
    await first.d.close();
    w.set("hold-view", "91");
    const run = await w.start();
    await run.c.until(() => (w.held("view") ? true : undefined));
    expect(await remove(run)).toMatchObject({ type: "done", said: UNKNOWN });
    w.drop("hold-view");
    await readEnded(run);
    expect(merges(w).length).toBe(1);
  });

  it("says that the pull request was closed where the person closed it after GitHub took the merge (H1)", async () => {
    const w = await closing(false);
    w.set("accept-91", "");
    const run = await w.start();
    await run.release((release) => release.close?.says === TOOK_SAYS);
    w.set("closed-91", "");
    await run.release((release) => release.close?.liftedBy === "release");
    expect(await remove(run)).toMatchObject({
      type: "done",
      said: `Owlery does not merge or tag release 0.8.0 any more. Its pull request #91 into main was closed without a merge: ${urlOf(91)}. To publish the release, reopen it and merge it there, and push the tag v0.8.0 on its merge commit.`,
    });
  });
});

describe("a removal that is refused on a ground of its own", () => {
  it("leaves the close going on, which merges and tags the release (S4)", async () => {
    const w = await closing(false);
    w.set("hold-again", "91");
    const run = await w.start();
    await run.c.until(() => (w.held("again") ? true : undefined));
    expect(await remove(run, { workItems: [] })).toMatchObject({ type: "error", message: "A work item was added since you looked. Read it again." });
    w.drop("hold-again");
    await run.release((release) => release.state === "closed");
    expect([merges(w).length, tagAt(w.remote) !== ""]).toEqual([1, true]);
  });
});

describe("a removal while a settler judges a release's records", () => {
  /** The world with a tip that owes a settler's judgment, and an adapter whose settler never ends by itself. */
  async function judged() {
    const w = await settling();
    git(w.repo, "switch", "--quiet", BRANCH);
    write(w.repo, "docs/rules.md", "# Rules\n");
    write(w.repo, `${T}/1-a/frame/design.md`, "# Design\n");
    git(w.repo, "add", "--all");
    git(w.repo, "commit", "--quiet", "-m", "docs: the release's design");
    git(w.repo, "push", "--quiet", "origin", BRANCH);
    git(w.repo, "switch", "--quiet", "main");
    const worktrees = (): number => git(w.repo, "worktree", "list", "--porcelain").split("\n").filter((line) => line.startsWith("worktree ")).length;
    const nothingPushed = () => expect([w.remoteAt(settleBranch("0.8.0", w.remoteAt(BRANCH))), w.calls().filter((call) => call.startsWith("pr create"))]).toEqual(["", []]);
    return { w, worktrees, stood: worktrees(), adapter: fakeAdapter({ work: () => new Promise<void>(() => undefined) }), nothingPushed };
  }

  /** The judgments under way, each as what it settles as. */
  const judgments = (run: Run): Set<Promise<void>> => (run.d["parts"].releaseClose as unknown as { judgments: { underWay: Set<Promise<void>> } }).judgments.underWay;

  it("stops the settler's session and removes its worktree, and pushes nothing (S6)", async () => {
    const { w, worktrees, stood, adapter, nothingPushed } = await judged();
    const run = await w.start({ roleAdapter: adapter });
    await run.c.until(() => (adapter.starts.length === 1 ? true : undefined));
    expect(worktrees()).toBe(stood + 1);
    expect(await remove(run)).toMatchObject({ type: "done", said: NOT_CLOSED });
    // The worktree goes once the session has ended.
    await run.c.until(() => (worktrees() === stood ? true : undefined));
    nothingPushed();
  });

  it("begins no judgment at a read that was under way as the person pressed the removal (S6)", async () => {
    const { w, worktrees, stood, adapter, nothingPushed } = await judged();
    w.set("hold-list", "");
    const run = await w.start({ roleAdapter: adapter });
    await run.c.until(() => (w.held("list") ? true : undefined));
    expect(await remove(run)).toMatchObject({ type: "done", said: NOT_CLOSED });
    w.drop("hold-list");
    await readEnded(run);
    expect([judgments(run).size, adapter.starts.length, worktrees()]).toEqual([0, 0, stood]);
    nothingPushed();
  });
});
