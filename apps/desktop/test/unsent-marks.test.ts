// layer: process
// Which commits that part a branch from its open pull request are marks of
// steps taken alone (H1 of #2097, S5), over a temporary repository's real git,
// and what stands of a send of them that failed (H2, S7), from values with the
// clock given. That Owlery sends the ones and no other stands in
// `watch-marks.test.ts`, and that a mark leaves the inspection standing in
// `left-steps.test.ts`.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withDecision, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import type { GitHubCli } from "../src/daemon/github";
import { PullRequestFollow } from "../src/daemon/pull-request-follow";
import type { Held } from "../src/daemon/repositories";
import { FailedSends, marksAlone, sendFailedSays } from "../src/daemon/unsent-marks";
import type { PullRequest } from "../src/shared/protocol-github";
import { type Cleanups, DIRECTORY, commitAll, head, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const RECORD = `${DIRECTORY}/${RECORD_FILE}`;
const step = (does: string) => (text: string): string => withStep(text, { does, how: "By hand.", grounds: "It leaves the machine.", by: "crafter" });
const LEFT = step("Tell the team.")(step("Publish the page.")(""));
const decided = (text: string): string => withDecision(text, { kind: "local", decided: "A file.", grounds: "None.", by: "crafter" });

/** A repository whose head, GitHub's in each case, holds a record with two steps left. `marked` commits the marks of the steps given with what the worktree holds. */
function made() {
  const { repo, remove } = temporaryRepository();
  cleanups.push(remove);
  write(repo, RECORD, LEFT);
  const from = commitAll(repo, "docs: record two steps");
  let text = LEFT;
  const marked = (...steps: number[]): string => {
    text = steps.reduce((held, id) => withStepTaken(held, id), text);
    writeFileSync(join(repo, RECORD), text);
    return commitAll(repo, "chore: record your words");
  };
  return { repo, from, marked, alone: (to = head(repo), at = from) => marksAlone(repo, DIRECTORY, at, to) };
}

describe("the commits that part a branch from GitHub's head", () => {
  it("are marks alone where one marks a step, where one marks two, and where each of two marks one, up to the commit asked of and not the branch's head", async () => {
    const [one, both] = [made(), made()];
    const first = one.marked(1);
    expect(await one.alone()).toBe(true);
    one.marked(2);
    expect(await one.alone()).toBe(true);
    write(one.repo, "feature.txt", "Hello.\n");
    commitAll(one.repo, "feat: greet");
    expect([await one.alone(first), await one.alone()]).toEqual([true, false]);
    both.marked(1, 2);
    expect(await both.alone()).toBe(true);
  });

  it.each<[string, (m: ReturnType<typeof made>) => void]>([
    ["nothing, where the two are one commit", () => undefined],
    ["a closing record", ({ repo }) => (write(repo, `${DIRECTORY}/pr.md`, "A report.\n"), void commitAll(repo, "docs: a report"))],
    ["a closing record before a mark", ({ repo, marked }) => (write(repo, `${DIRECTORY}/pr.md`, "A report.\n"), commitAll(repo, "docs: a report"), void marked(1))],
    ["a mark beside a file of its own commit", ({ repo, marked }) => (write(repo, "feature.txt", "Hello.\n"), void marked(1))],
    ["a mark beside a decision in the record", ({ repo }) => (write(repo, RECORD, decided(withStepTaken(LEFT, 1))), void commitAll(repo, "docs: a mark and a decision"))],
    ["a new step in the record", ({ repo }) => (write(repo, RECORD, step("File it.")(LEFT)), void commitAll(repo, "docs: a step"))],
    ["a commit that changes nothing", ({ repo }) => void git(repo, "commit", "--quiet", "--allow-empty", "-m", "chore: nothing")],
    ["a mark in another work item's record", ({ repo }) => {
      const other = join(repo, `${DIRECTORY}-other`, RECORD_FILE);
      mkdirSync(dirname(other));
      writeFileSync(other, withStepTaken(LEFT, 1));
      commitAll(repo, "docs: another's");
    }],
    ["a merge whose sides hold marks alone", ({ repo, marked }) => {
      git(repo, "checkout", "--quiet", "-b", "side");
      marked(1);
      git(repo, "checkout", "--quiet", "-");
      git(repo, "merge", "--quiet", "--no-ff", "--no-edit", "side");
    }],
  ])("are no marks alone where they hold %s", async (_name, make) => {
    const m = made();
    make(m);
    expect(await m.alone()).toBe(false);
  });

  it("are no marks alone where GitHub holds a commit the branch does not, and are not judged where the clone lacks GitHub's commit", async () => {
    const m = made();
    const elsewhere = git(m.repo, "commit-tree", "HEAD^{tree}", "-p", "HEAD", "-m", "chore: another's").trim();
    m.marked(1);
    expect(await m.alone(undefined, elsewhere)).toBe(false);
    await expect(m.alone(undefined, "d".repeat(40))).rejects.toThrow();
  });
});

describe("a hold of the person's on marks that could not be sent, at a read whose send does not go (H2)", () => {
  /** What `send` gives over a branch with one mark, whose pull request the store keeps with the hold given, where the worktree is busy or `by` stands in the way. */
  async function sends(stored: Partial<PullRequest>, still: boolean, by: string | null = null) {
    const m = made();
    git(m.repo, "checkout", "--quiet", "-b", "feature");
    const mark = m.marked(1);
    const read: PullRequest = { number: 1, url: "https://github.com/o/r/pull/1", state: "open", head: m.from, pushed: m.from, checks: "passed", list: [], listCount: 0, readAt: 1, failure: null };
    const never = (): never => {
      throw new Error("the send reads this only after the worktree's turn");
    };
    const follow = new PullRequestFollow({
      options: {},
      store: { workItems: () => [] },
      ledger: { readSettled: never },
      branches: new Map(),
      inspectionOf: never,
      inFreeWorktree: () => Promise.resolve(by === null ? null : { is: "in-the-way", by }) as never,
      pullRequestBodyFile: () => ({ file: join(m.repo, "body"), remove: () => undefined }),
      unreadOf: () => null,
      pushHooks: never,
      cutFiles: { beforeTaking: never },
    });
    const held = { repository: { id: 1, folder: m.repo }, item: { id: 1, createdAt: 1, worktree: m.repo, branch: "feature", baseBranch: "main", baseCommit: m.from, pullRequest: { ...read, ...stored } } } as unknown as Held;
    return { says: sendFailedSays(mark, "no host", true), end: () => follow.send(held, { read, head: mark, directory: DIRECTORY, branch: "feature", cli: {} as GitHubCli, testRunner: { is: "none" } as never, still, inTheWay: () => by }), hold: (says: string) => Object.assign(held.item.pullRequest!, { held: says }) };
  }

  it("stays while the worktree is busy or something else keeps the push back, as the person's in the line where the work item stands still alone, and a send no one waits for says what kept it", async () => {
    for (const [still, by] of [[true, null], [false, null], [true, "a chain"]] as const) {
      const w = await sends({ personHold: "head" }, still, by);
      w.hold(w.says);
      const end = await w.end();
      expect(end).toMatchObject({ sent: false, read: { held: w.says, heldForPerson: true } });
      expect("read" in end && end.read.personHold).toBe(still ? "head" : undefined);
    }
    expect(await (await sends({}, true)).end()).toEqual({ by: "busy" });
    expect(await (await sends({}, true, "a chain")).end()).toEqual({ by: "a chain" });
  });
});

describe("a send of marks that failed (H2)", () => {
  const [A, B] = ["a".repeat(40), "b".repeat(40)];
  const REST = 300_000;

  it("is nobody's at the first failure of a commit and the person's from the second, begins anew at another commit, and is forgotten once a send went", () => {
    const sends = new FailedSends();
    expect(sends.stands(1, A, null)).toBeUndefined();
    const first = sends.failed(1, A, "the remote refused.", 10, undefined);
    expect(first).toEqual({ commit: A, at: 10, says: sendFailedSays(A, "the remote refused", false), persons: false });
    expect(sends.stands(1, A, null)).toBe(first);
    expect(sends.stands(2, A, null)).toBeUndefined();
    expect(sends.stands(1, B, null)).toBeUndefined();
    const second = sends.failed(1, A, "no host", 20, first);
    expect(second).toEqual({ commit: A, at: 20, says: sendFailedSays(A, "no host", true), persons: true });
    sends.drop(1);
    expect(sends.stands(1, A, null)).toBeUndefined();
  });

  it("rests for the time given from its failure on, and no longer where the clock was set back", () => {
    const sends = new FailedSends();
    const failed = sends.failed(1, A, "no host", 1_000, undefined);
    expect([1_000, 1_000 + REST - 1, 1_000 + REST, 999].map((now) => FailedSends.rests(failed, now, REST))).toEqual([true, true, false, false]);
  });

  it("stays the person's in a daemon that starts again where the store holds its sentence for that commit, and is tried there at once", () => {
    const sends = new FailedSends();
    const says = sendFailedSays(A, "no host", true);
    const kept = sends.stands(1, A, says);
    expect(kept).toMatchObject({ commit: A, says, persons: true });
    expect(FailedSends.rests(kept!, 0, REST)).toBe(false);
    for (const stored of [sendFailedSays(B, "no host", true), "The pull request's head is not the branch's."]) expect(sends.stands(1, A, stored)).toBeUndefined();
    // What this daemon saw fail comes before what the store kept.
    const failed = sends.failed(1, A, "read-only", 5, undefined);
    expect(sends.stands(1, A, says)).toBe(failed);
  });

  it("says why once, with one full stop, what Owlery does next, and what the person can do from the second failure on", () => {
    expect(sendFailedSays(A, "the remote refused..", false)).toBe("Owlery could not send the branch's commit aaaaaaa, which marks steps taken, to the pull request: the remote refused. Owlery tries again by itself.");
    expect(sendFailedSays(A, "the remote refused", true)).toBe("Owlery could not send the branch's commit aaaaaaa, which marks steps taken, to the pull request: the remote refused. Put that right or push the branch yourself. Owlery goes on trying, and judges the merge again once the commit is there.");
  });
});
