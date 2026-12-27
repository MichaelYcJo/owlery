// layer: process
// The calls of `gh` that read an issue a build waits for, and how long what
// they gave is kept (`src/daemon/issue-done-reads.ts`, #2017), over a stand-in
// for `gh` that answers each page of the issue's mentions by its cursor. What
// the base holds is the case's word, and the same reads in a daemon stand in
// `daemon-issue-done.test.ts`.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IssueDoneReads } from "../src/daemon/issue-done-reads";
import { issuePage, mention } from "./issue-done-cases";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  vi.useRealTimers();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const commit = (number: number): string => String(number).padStart(40, "0");
const REPOSITORY = { id: 1, folder: tmpdir() };
const REST_MS = 300_000;

/** The reads over a stand-in for `gh` that answers the page of each cursor given, `first` the newest, with its text, and exits 1 for a page that has none, and that waits, where `waits` says so, until the case's `release`; the cursors asked for so far, in order; and `ended`, which ends the calls as the daemon's close does. */
function reading(pages: Record<string, unknown>, waits = false) {
  const base = mkdtempSync(join(tmpdir(), "owlery-issue-done-"));
  cleanups.push(() => rmSync(base, { recursive: true, force: true }));
  const folder = join(base, "pages");
  mkdirSync(folder);
  const put = (cursor: string, page: unknown): void => writeFileSync(join(folder, cursor), JSON.stringify(page));
  for (const [cursor, page] of Object.entries(pages)) put(cursor, page);
  const gh = standIn(
    join(base, "gh"),
    [
      "c=first",
      'for arg in "$@"; do case "$arg" in cursor=*) c=${arg#cursor=} ;; esac; done',
      `echo "$c" >> '${base}/asked'`,
      ...(waits ? [`while [ ! -e '${base}/released' ] && [ -e "$0" ]; do sleep 0.02; done`] : []),
      `[ -e '${folder}'/"$c" ] || { echo "HTTP 502: Bad Gateway." >&2; exit 1; }`,
      `cat '${folder}'/"$c"`,
    ].join("\n"),
  );
  const ending = new AbortController();
  const reads = new IssueDoneReads({ cli: (cwd) => Promise.resolve({ gh: [gh], env: process.env as Record<string, string>, cwd, limitMs: 60_000, ended: ending.signal }), restMs: () => REST_MS });
  const asked = (): string[] => (existsSync(join(base, "asked")) ? readFileSync(join(base, "asked"), "utf8").trim().split("\n") : []);
  return { reads, asked, put, ended: () => ending.abort(), release: () => writeFileSync(join(base, "released"), "") };
}

/** A base that holds the commits given, with each commit it was asked of, in order. */
function base(...held: number[]) {
  const asked: string[] = [];
  return { asked, holds: (of: string): Promise<boolean> => (asked.push(of), Promise.resolve(held.map(commit).includes(of))) };
}

/** A page of 100 mentions in all but its content, so the count of the whole decides how many pages are read. */
const of = (total: number, cursor: string | null, ...mentions: unknown[]) => issuePage(mentions, { total, cursor });

describe("the calls that read an issue a build waits for", () => {
  it("reads the pages of the mentions from the newest back until the base holds a closing commit, and no page after it, and gives the newest closing commit where the base holds none (S2, S16)", async () => {
    const { reads, asked } = reading({ first: of(250, "b", mention(40), mention(41)), b: of(250, "c", mention(30)), c: of(250, null, mention(20)) });
    const second = base(30);
    expect(await reads.read(REPOSITORY, 7, second.holds)).toEqual({ is: "done", commit: commit(30) });
    expect([asked(), second.asked]).toEqual([["first", "b"], [41, 40, 30].map(commit)]);
    // Another build's base holds none of them: the pages read stand, and the one page left is read.
    expect(await reads.read(REPOSITORY, 7, base().holds)).toEqual({ is: "unheld", by: { pullRequest: 41, commit: commit(41) } });
    expect(asked()).toEqual(["first", "b", "c"]);
  });

  it("names what GitHub says closed the issue before the pull requests whose descriptions close it, and asks the base of it first (S3, S5)", async () => {
    const closer = { __typename: "Commit", oid: commit(9) };
    const { reads } = reading({ first: issuePage([mention(40)], { state: "CLOSED", closer }) });
    const none = base();
    expect(await reads.read(REPOSITORY, 7, none.holds)).toEqual({ is: "unheld", by: { pullRequest: null, commit: commit(9) } });
    expect(none.asked).toEqual([9, 40].map(commit));
  });

  it("never asks the base of a merge GitHub names no commit of, and says of an issue nothing closes whether it reads open or closed (S5, S6)", async () => {
    const { reads } = reading({ first: issuePage([mention(40, { mergeCommit: null })]) });
    const none = base();
    expect(await reads.read(REPOSITORY, 7, none.holds)).toEqual({ is: "unheld", by: { pullRequest: 40, commit: null } });
    expect(none.asked).toEqual([]);
    expect(await reading({ first: issuePage([]) }).reads.read(REPOSITORY, 7, none.holds)).toEqual({ is: "open" });
    expect(await reading({ first: issuePage([], { state: "CLOSED", closer: null }) }).reads.read(REPOSITORY, 7, none.holds)).toEqual({ is: "closed" });
  });

  it("reads no more pages than hold the mentions the first page counted, and leaves an issue not read where GitHub gives a page it had given before, with no page after it (S7, S16)", async () => {
    // GitHub names an older page than the 200 mentions the first page counted fill.
    const bounded = reading({ first: of(200, "b"), b: of(200, "c"), c: of(200, null, mention(20)) });
    expect(await bounded.reads.read(REPOSITORY, 7, base(20).holds)).toEqual({ is: "open" });
    expect(bounded.asked()).toEqual(["first", "b"]);
    const again = reading({ first: of(900, "b"), b: of(900, "b", mention(40)) });
    expect(await again.reads.read(REPOSITORY, 7, base(40).holds)).toEqual({ is: "unread", why: "GitHub gave a page of the issue's mentions it had given before" });
    expect(again.asked()).toEqual(["first", "b"]);
  });

  it("gives why a page was not read, with no full stop at its end, a later page's failure as the first one's (S7)", async () => {
    const { reads } = reading({ first: of(200, "b", mention(40)) });
    expect(await reads.read(REPOSITORY, 7, base().holds)).toEqual({ is: "unread", why: "gh api graphql exited with code 1: HTTP 502: Bad Gateway" });
    const none = new IssueDoneReads({ cli: () => Promise.reject(new Error("no gh stands on the PATH.")), restMs: () => REST_MS });
    expect(await none.read(REPOSITORY, 7, base().holds)).toEqual({ is: "unread", why: "no gh stands on the PATH" });
  });

  it("asks GitHub once for two builds that read one issue at once, keeps what it gave, a failure too, until the rest wait has passed, and says when it asks again; it asks again at once where what it keeps is forgotten, and for another repository's issue of that number (S9)", async () => {
    const { reads, asked, put, release } = reading({}, true);
    const both = [reads.read(REPOSITORY, 7, base(40).holds), reads.read(REPOSITORY, 7, base().holds)];
    await until(() => (asked().length === 1 ? true : undefined), "the first call");
    // A read under way is no answer yet, so it gives no time of the next.
    expect(reads.dueAt(1, [7])).toBeNull();
    release();
    const failed = { is: "unread", why: "gh api graphql exited with code 1: HTTP 502: Bad Gateway" };
    expect(await Promise.all(both)).toEqual([failed, failed]);
    expect(asked()).toHaveLength(1);
    put("first", issuePage([mention(40)]));
    const due = reads.dueAt(1, [7, 8]) ?? 0;
    vi.useFakeTimers({ toFake: ["Date"], now: due - 1 });
    expect(await reads.read(REPOSITORY, 7, base(40).holds)).toEqual(failed);
    vi.setSystemTime(due);
    expect(await reads.read(REPOSITORY, 7, base(40).holds)).toEqual({ is: "done", commit: commit(40) });
    expect([asked().length, reads.dueAt(1, [7])]).toEqual([2, due + REST_MS]);
    reads.forget();
    expect(reads.dueAt(1, [7])).toBeNull();
    await reads.read(REPOSITORY, 7, base(40).holds);
    await reads.read({ ...REPOSITORY, id: 2 }, 7, base(40).holds);
    expect(asked()).toHaveLength(4);
  });
});
