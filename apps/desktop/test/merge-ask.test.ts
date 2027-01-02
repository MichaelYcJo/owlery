// layer: daemon
// The last look before a merge and the merge as one act of the worktree's
// turn (`src/daemon/merge-ask.ts`, #705's `frame/design.md` H1 and scenarios
// M1 to M6), for the watch's merge and for a person's press of "Merge": what
// the person changed of the route meanwhile, an act of the worktree under
// way, and the branch's head that moved. Every daemon runs on the world of
// `watch-merge-cases.ts`, two work items whose cleared pull requests the
// person delegated the merge of, with its stand-in for `gh`, real git, real
// worktrees, whose commits a program signs. What the look keeps of the base, the release's
// hold and the order of two merges stands in `watch-merge.test.ts`.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { heavyUnreadSays } from "../src/daemon/chain/says";
import { WordSubject } from "../src/daemon/daemon-word";
import { RECORD_FILE, workItemDirectory } from "../src/daemon/decision-record";
import { askedNoneSays } from "../src/daemon/merge-waits";
import { READS_AGAIN } from "../src/daemon/pull-request-watch";
import { withDecision } from "../src/daemon/decision-record-text";
import { DRAFT_SAYS } from "../src/shared/merge-offer";
import { onOwlChain } from "./chain-delegated";
import { head, write } from "./chain-work-item";
import { messageAnswer } from "./merge-message-answer";
import { git } from "./repositories";
import { REFUSES, SIGNER_REFUSES, signsThrough } from "./signing-program";
import { standIn } from "./stand-ins";
import { CASE_MS, pause } from "./waits";
import { baseAgain, cleanups, urlOf, watching } from "./watch-merge-cases";

type World = Awaited<ReturnType<typeof watching>>;
type Item = World["first"];

const CHANGE_SUBJECT = "chore: record the person's change of the work item's route";

/** The daemon of `watching` on a repository on the Owl Chain, whose timed reads of the branches and tries of a change of the route come only after the case, so a call or a commit the case meets is of an act it made. */
async function looking(...flags: string[]): Promise<World> {
  const w = await watching((gh) => ["behind", ...flags].forEach((flag) => gh.set(flag, "0")), {}, null, true, { commitPollMs: CASE_MS, wordPassMs: CASE_MS });
  onOwlChain(w.made.repo);
  git(w.made.repo, "update-ref", "refs/remotes/origin/main", "main");
  git(w.made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
  return w;
}

/** The merges asked of GitHub for the pull request of the work item. */
const merges = (w: World, item: Item): string[] => w.gh.calls().filter((call) => call.includes(` pr merge ${urlOf(item.id)} `));

/** Makes the person's change of the work item's route in its view, to the whole chain with the merge left to Owlery, once the daemon took it. */
async function changeRoute(w: World, item: Item, requestId: number): Promise<void> {
  expect(await w.c.asked({ type: "changeRoute", requestId, workItemId: item.id, route: { route: "whole", destination: "merge" }, grounds: "Review it first." })).toEqual({ type: "done", requestId });
}

/** The sentence a press is refused with where the person changed the route after it. */
const changedSays = (item: Item): string => `You changed the route of work item ${String(item.id)} after you pressed Merge, so Owlery does not merge pull request #${String(item.id)}. Press Merge again if it should still merge.`;

/** A program that signs commits, which notes its start, waits until `go`, and then refuses the commit. */
function hangingSigner(w: World): { started: () => boolean; go: () => void } {
  const [started, go] = [join(w.made.base, "signer-started"), join(w.made.base, "signer-go")];
  signsThrough(w.made.repo, `touch '${started}'\nwhile [ ! -f '${go}' ] && [ -e "$0" ]; do sleep 0.02; done\nexit 1`);
  const free = (): void => writeFileSync(go, "");
  cleanups.push(() => (existsSync(w.made.base) ? free() : undefined));
  return { started: () => existsSync(started), go: free };
}

/** Puts a `git` before the real one on the path that reads the branch's head at once and gives it only once `release` is called, as a git that answers late; every other command runs through. */
function lateHead(w: World, branch: string): { release: () => void; waiting: () => boolean } {
  const bin = join(w.made.base, "late-bin");
  const [arrived, released] = [join(bin, "arrived"), join(bin, "released")];
  const path = process.env.PATH ?? "";
  write(bin, "README", "The git of a case.\n");
  standIn(join(bin, "git"), `PATH='${path}'\nif [ "$*" = 'rev-parse --verify --quiet refs/heads/${branch}' ]; then at=$(git "$@"); touch '${arrived}'; while [ ! -e '${released}' ] && [ -e "$0" ]; do sleep 0.02; done; echo "$at"; exit 0; fi\nexec git "$@"`);
  process.env.PATH = `${bin}:${path}`;
  const release = (): void => {
    if (existsSync(bin)) writeFileSync(released, "");
    process.env.PATH = path;
  };
  cleanups.push(release);
  return { release, waiting: () => existsSync(arrived) };
}

describe("the turn of a worktree taken only where it is free", () => {
  it("runs nothing and does not wait where another act took the turn after the last one ended and before the act, and runs once that one has ended (H1)", async () => {
    // The turns alone, with no daemon around them: no daemon's act can be timed into this moment.
    const word = Object.create(WordSubject.prototype) as WordSubject;
    Object.assign(word, { wordCommits: new Map(), recordCommits: new Map() });
    await word.inWorktree("/worktree", () => Promise.resolve());
    const free = word.inFreeWorktree("/worktree", () => Promise.resolve("ran"));
    let end = (): void => undefined;
    const other = word.inWorktree("/worktree", () => new Promise<void>((resolve) => (end = resolve)));
    expect(await free).toBeNull();
    end();
    await other;
    expect(await word.inFreeWorktree("/worktree", () => Promise.resolve("ran"))).toBe("ran");
  });
});

describe("the watch's last look and its merge", () => {
  it("asks no merge at the head from before a change of the route the person makes while git answers the read of that head: the change is committed only once the look has ended (M1)", async () => {
    const w = await looking("base-again-held", "running-2");
    await w.c.until(() => (w.callsIn(w.first).includes(baseAgain(1)) ? true : undefined));
    const at = head(w.first.worktree);
    const { branch } = w.c.workItem(w.first.id)!;
    // The hello's read of the branches has ended, so the next read of this branch's head is the look's.
    await w.c.until(() => (w.c.workItem(w.first.id)?.branchHead === at ? true : undefined));
    const late = lateHead(w, branch!);
    w.gh.set("base-again-released");
    await w.c.until(() => (late.waiting() ? true : undefined));
    await changeRoute(w, w.first, 1);
    // A wait that measures time on purpose: the change's commit waits for the look's turn, and a commit that took none would land in this time and clear the change the look reads.
    await pause(1500, "the change's commit waits for the turn of the look");
    late.release();
    await w.c.until(() => (git(w.first.worktree, "log", "-1", "--format=%s").trim() === CHANGE_SUBJECT ? true : undefined));
    expect(await w.c.asked({ type: "readLists", requestId: 2 })).toEqual({ type: "done", requestId: 2 });
    expect(merges(w, w.first)).toEqual([]);
  });

  it("merges nothing where the program that signs it holds a commit in the worktree, ends that read and merges the other work item's pull request while the program still holds, and merges at a later read once the commit was refused (M4)", async () => {
    const w = await looking("running-1", "running-2");
    const signer = hangingSigner(w);
    write(w.first.worktree, "feature.txt", "A greeting, changed\n");
    git(w.first.worktree, "add", "feature.txt");
    const commit = w.c.asked({ type: "commitStaged", requestId: 1, workItemId: w.first.id, message: "feat: greet again" });
    await w.c.until(() => (signer.started() ? true : undefined));
    for (const flag of ["running-1", "running-2"]) w.gh.unset(flag);
    // The answer comes once the read of every pull request has ended.
    expect(await w.c.asked({ type: "readLists", requestId: 2 })).toEqual({ type: "done", requestId: 2 });
    expect([merges(w, w.first).length, merges(w, w.second).length, w.callsIn(w.first).filter((call) => call === baseAgain(1)).length]).toEqual([0, 1, 0]);
    expect(w.c.workItem(w.first.id)?.pullRequest?.held).toBe(askedNoneSays("busy"));
    signer.go();
    expect(await commit).toMatchObject({ type: "error", requestId: 1 });
    // The answer waits five seconds at most for the reads, so the merge itself is waited for.
    expect(await w.c.asked({ type: "readLists", requestId: 3 })).toEqual({ type: "done", requestId: 3 });
    await w.c.until(() => (merges(w, w.first).length === 1 ? true : undefined));
  });
});

describe("what the daemon holds of a merge, judged again as the last thing before the call (#2031)", () => {
  const HEAVY = { kind: "local", decided: "The drafts go to a file.", grounds: "The frame names no store.", heavy: "A later change moves every draft.", by: "crafter" } as const;

  it.each<[string, (w: World) => unknown, string, "read" | "into"]>([
    [
      "a heavy decision came into the worktree's record that the person has not read",
      (w) => {
        const record = join(workItemDirectory(w.first.worktree, w.c.workItem(w.first.id)!.branch)!, RECORD_FILE);
        writeFileSync(record, withDecision(existsSync(record) ? readFileSync(record, "utf8") : "", HEAVY));
      },
      heavyUnreadSays({ heavy: 1, steps: 0 }),
      "read",
    ],
    ["the person took the base for merges of their own", (w) => w.c.asked({ type: "setRepository", requestId: 1, id: 1, personMerges: ["release/*"] }), "Owlery never merges into release/x, which matches release/* of the branches you merge, so that merge is left to you.", "into"],
  ])("asks no merge of the watch, and says why, where %s while GitHub answered the look's own read of the base, and the head did not move", async (_what, meanwhile, says, personHold) => {
    const w = await looking("base-again-held", "running-2");
    await w.c.until(() => (w.callsIn(w.first).includes(baseAgain(1)) ? true : undefined));
    const at = head(w.first.worktree);
    await meanwhile(w);
    w.gh.set("base-again-released");
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held === says ? true : undefined));
    expect([merges(w, w.first), head(w.first.worktree), w.c.workItem(w.first.id)?.pullRequest?.personHold]).toEqual([[], at, personHold]);
  });

  it("asks no merge of the watch where the person archives the work item while GitHub answers the look's own read of the base", async () => {
    const w = await looking("base-again-held", "running-2");
    await w.c.until(() => (w.callsIn(w.first).includes(baseAgain(1)) ? true : undefined));
    const archived = w.c.asked({ type: "archiveWorkItem", requestId: 1, id: w.first.id, running: { panes: [], headless: [] } });
    expect(await archived).toMatchObject({ type: "done", requestId: 1 });
    w.gh.set("base-again-released");
    // The answer comes once the read of every pull request under way has ended.
    expect(await w.c.asked({ type: "readLists", requestId: 2 })).toEqual({ type: "done", requestId: 2 });
    expect(merges(w, w.first)).toEqual([]);
  });

  it("refuses a person's press where a read of the watch found the pull request made a draft while GitHub answered the look's own read of the base", async () => {
    const w = await looking("base-again-held", "running-1", "running-2");
    const answer = w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.callsIn(w.first).includes(baseAgain(1)) ? true : undefined));
    w.gh.set("draft-1");
    expect(await w.c.asked({ type: "readLists", requestId: 2 })).toEqual({ type: "done", requestId: 2 });
    w.gh.set("base-again-released");
    expect(await answer).toEqual({ type: "error", requestId: 1, message: DRAFT_SAYS });
    expect(merges(w, w.first)).toEqual([]);
  });
});

describe("the message of the merge (#2063)", () => {
  /** A squash whose message is the pull request's body, which closes issue 7 and quotes a closing word in code. */
  const BODY = "Closes #7\n\n- `2ece0ca` says `fixes #12`.";
  const QUOTED = messageAnswer({ description: BODY, subject: "feat: greet (#1)", body: BODY });
  const SENT = "Closes #7\n\n- `2ece0ca` says `fixes `#12``.";
  const UNREAD = "Owlery could not read the message GitHub would write into the merge's commit, so it does not merge the pull request: gh api graphql exited with code 1: HTTP 502.";
  /** The call of the merge at the head, with the message above. */
  const told = (w: World): string => `pr merge ${urlOf(1)} --squash --match-head-commit ${head(w.first.worktree)} --subject feat: greet (#1) --body-file -`;
  const mergeCalls = (w: World): string[] => w.callsIn(w.first).filter((call) => call.startsWith("pr merge "));

  it("carries, at the watch's merge and at a person's press, one that closes no issue the description does not close, at the head they judged (S10, S12)", async () => {
    const watched = await looking("running-1", "running-2");
    watched.gh.set("message", QUOTED);
    watched.gh.unset("running-1");
    watched.c.send({ type: "readLists", requestId: 1 });
    await watched.c.until(() => (watched.c.workItem(watched.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect([mergeCalls(watched), watched.gh.mergeBody()]).toEqual([[told(watched)], SENT]);

    const pressed = await looking("running-1", "running-2");
    pressed.gh.set("message", QUOTED);
    expect(await pressed.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: pressed.first.id })).toMatchObject({ type: "pullRequestMerged" });
    expect([mergeCalls(pressed), pressed.gh.mergeBody()]).toEqual([[told(pressed)], SENT]);
  });

  it("holds the merge where GitHub does not give it: the watch says why and merges at its next read, and a press answers with the sentence (S11)", async () => {
    const w = await looking("running-1", "running-2", "message-fails");
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id })).toEqual({ type: "error", requestId: 1, message: UNREAD });
    w.gh.set("message-fails");
    w.gh.unset("running-1");
    w.c.send({ type: "readLists", requestId: 2 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held === `${UNREAD} ${READS_AGAIN}` ? true : undefined));
    expect(mergeCalls(w)).toEqual([]);
    w.c.send({ type: "readLists", requestId: 3 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(mergeCalls(w)).toHaveLength(1);
  });
});

describe("the watch's merge and a chain that is started meanwhile", () => {
  it("asks no merge where the work item's chain was started while GitHub answered the merge's reads, though the head it read still stands: the act before the last look finds the chain running, so the look asks nothing (#705, #2031)", async () => {
    const w = await looking("compare-held", "running-2");
    await w.c.until(() => (w.callsIn(w.first).some((call) => call.includes("/compare/")) ? true : undefined));
    const at = head(w.first.worktree);
    // The chain runs until the case lets go its read of the stored pull request, so the act before the look (`cut-stage-files.ts#CutStageFilesSubject.beforeMerge`) holds the merge and the look reads no base.
    w.gh.set("view-held-1");
    expect(await w.c.startChain(w.first.id)).toBe("done");
    w.gh.set("compare-released");
    // The answer comes once the read of every pull request under way has ended.
    expect(await w.c.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    expect([merges(w, w.first), w.callsIn(w.first).includes(baseAgain(1)), w.c.workItem(w.first.id)?.chain?.state, head(w.first.worktree)]).toEqual([[], false, "running", at]);
    w.gh.set("view-released-1");
    await w.c.chain(w.first.id, "rested");
  });

  it("asks the merge the look judged where the chain was started while GitHub answered the look's own read of the base: the start waits for the look's turn of the worktree, so no chain comes to run under the look (#705)", async () => {
    const w = await looking("base-again-held", "running-2");
    await w.c.until(() => (w.callsIn(w.first).includes(baseAgain(1)) ? true : undefined));
    const start = w.d.startChain(w.first.id, true).then(
      () => "started",
      (error: unknown) => String(error),
    );
    // A wait that measures time on purpose: a start that took no turn would have the chain running in this time, and the look would then ask no merge.
    await pause(1500, "the chain's start waits for the turn of the look");
    expect(w.c.workItem(w.first.id)?.chain?.state).not.toBe("running");
    w.gh.set("base-again-released");
    await start;
    expect(merges(w, w.first)).toHaveLength(1);
  });
});

describe("the last look and the merge of a person's press of Merge", () => {
  it("refuses the press, with a sentence that says why, and asks no merge where the person changed the route after it and the change was committed while an earlier merge into the base took its turn (M2)", async () => {
    // The watch's merge of the second work item is held, so the press on the first has read GitHub and waits for its turn of the base.
    const w = await looking("running-1", "merge-held");
    await w.c.until(() => (merges(w, w.second).length === 1 ? true : undefined));
    const reads = w.callsIn({ worktree: w.made.repo }).length;
    const answer = w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.callsIn({ worktree: w.made.repo }).slice(reads).some((call) => call.includes("/rules/branches/")) ? true : undefined));
    await changeRoute(w, w.first, 2);
    await w.c.until(() => (git(w.first.worktree, "log", "-1", "--format=%s").trim() === CHANGE_SUBJECT && w.c.workItem(w.first.id)?.routeOwed === null ? true : undefined));
    w.gh.set("merge-released");
    expect(await answer).toEqual({ type: "error", requestId: 1, message: changedSays(w.first) });
    expect(merges(w, w.first)).toEqual([]);
  });

  it("refuses the press where the program that signs it refused the commit of a change made after it, so the change still waits, and merges at the next press, the person's newer word (M3, M6)", async () => {
    const w = await looking("running-1", "merge-held");
    signsThrough(w.made.repo, REFUSES);
    await w.c.until(() => (merges(w, w.second).length === 1 ? true : undefined));
    const reads = w.callsIn({ worktree: w.made.repo }).length;
    const answer = w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.callsIn({ worktree: w.made.repo }).slice(reads).some((call) => call.includes("/rules/branches/")) ? true : undefined));
    // A second press, as from another window, waits for the first and came before the change too.
    const behind = w.c.asked({ type: "mergePullRequest", requestId: 4, workItemId: w.first.id });
    await changeRoute(w, w.first, 2);
    await w.c.until(() => (w.c.workItem(w.first.id)?.routeOwed?.why?.includes(SIGNER_REFUSES) === true ? true : undefined));
    w.gh.set("merge-released");
    expect(await answer).toEqual({ type: "error", requestId: 1, message: changedSays(w.first) });
    expect(await behind).toEqual({ type: "error", requestId: 4, message: changedSays(w.first) });
    expect(merges(w, w.first)).toEqual([]);
    // The change still waits for a commit, with nothing under way in the worktree, and it came before this press.
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 3, workItemId: w.first.id })).toMatchObject({ type: "pullRequestMerged", requestId: 3, workItemId: w.first.id });
    expect(merges(w, w.first)).toHaveLength(1);
  });

  it("refuses the press, without waiting for the program that signs it, where that program holds the commit of the person's change in the worktree, and reads nothing more of GitHub (M3, M5)", async () => {
    const w = await looking("running-1", "running-2");
    const signer = hangingSigner(w);
    await changeRoute(w, w.first, 1);
    await w.c.until(() => (signer.started() ? true : undefined));
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 2, workItemId: w.first.id })).toEqual({ type: "error", requestId: 2, message: "Something is under way in the worktree of work item 1, such as a commit, so Owlery does not merge pull request #1 now. Press Merge again once it has ended." });
    expect(w.callsIn(w.first).filter((call) => call === baseAgain(1) || call.startsWith("pr merge"))).toEqual([]);
    signer.go();
  });

  it("refuses the press, with the archive's sentence, and asks no merge where the person archived the work item while an earlier merge into the base took its turn", async () => {
    const w = await looking("running-1", "merge-held");
    await w.c.until(() => (merges(w, w.second).length === 1 ? true : undefined));
    const reads = w.callsIn({ worktree: w.made.repo }).length;
    const answer = w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id });
    await w.c.until(() => (w.callsIn({ worktree: w.made.repo }).slice(reads).some((call) => call.includes("/rules/branches/")) ? true : undefined));
    expect(await w.c.asked({ type: "archiveWorkItem", requestId: 2, id: w.first.id, running: { panes: [], headless: [] } })).toMatchObject({ type: "done" });
    w.gh.set("merge-released");
    expect(await answer).toMatchObject({ type: "error", requestId: 1, message: expect.stringContaining("is archived") });
    expect(merges(w, w.first)).toEqual([]);
  });

  it("refuses the press, naming both heads, and asks no merge where a commit Owlery did not make lands while GitHub answers the look's read of the base", async () => {
    const w = await looking("running-1", "running-2", "base-again-commit-1");
    const at = head(w.first.worktree);
    const answer = await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id });
    const now = head(w.first.worktree);
    expect(now).not.toBe(at);
    expect(answer).toEqual({ type: "error", requestId: 1, message: `The branch's head moved from ${at.slice(0, 7)} to ${now.slice(0, 7)} after you pressed Merge, so Owlery does not merge pull request #1. Press Merge again to have Owlery judge the new head.` });
    expect(merges(w, w.first)).toEqual([]);
  });
});
