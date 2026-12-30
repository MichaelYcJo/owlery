// layer: logic
// The decisions of a release's settle that read no git, no `gh` and no store
// (`src/daemon/release-settle.ts`, #239, `frame/design.md` *Scope* items 3 and
// 7, H2, H4, A4 to A7, A9 to A11 and A13, #1107's H3 and A1 to A10, and
// #1633's A1 and A10):
// whether a read of the close reads the settle and what the settle then does,
// whether Owlery merges its pull request, the settle's branch, the title and
// the body of its pull request, its commit's subject, and its sentences, with
// what the version files owe at the tip (#1698's `frame/design.md` H4, S1,
// S2, S4 and S5). Their reach to git and
// GitHub stands in `release-settle-github.test.ts`, and the daemon's steps in
// `daemon-release-settle.test.ts`.
import { describe, expect, it } from "vitest";
import type { MergeReads } from "../src/daemon/chain/pull-request";
import type { ClosePullRequest, CloseWorkItem } from "../src/daemon/release-close";
import type { SettleKept } from "../src/shared/protocol-settle";
import { movesOf, settleBody, settleBranch, settleMergeOwed, settleRead, settleSays, settleStep, settleSubject, settleTitle } from "../src/daemon/release-settle";
import { SETTLE_SUBJECT } from "../src/daemon/settle-removal";
import type { VersionMove, VersionOwed } from "../src/daemon/version-files";

const TIP = "0123456789abcdef0123456789abcdef01234567";
/** What the version files owe at a tip where the records root names none (#1698's `frame/design.md` S5). */
const NO_FILE: VersionOwed = { is: "none" };
/** Two files that name the marker before release 0.12.0, which the settle's commit moves (#1698's H4). */
const MOVES: VersionMove[] = [
  { path: "apps/x/package.json", version: "0.11.1-next", mode: "100644", text: '{ "version": "0.12.0" }\n' },
  { path: "VERSION", version: "0.11.0", mode: "100755", text: "0.12.0\n" },
];
/** What the version files owe where a move is owed, and where one of them names a version that is not older, as `version-files.ts#versionOwed` gives each. */
const MOVE: VersionOwed = { is: "moves", moves: MOVES };
const REFUSED_SAYS = "`VERSION` names the version `1.0.0`, which is not older than the release's number `0.12.0`, and Owlery moves no version that is not older";
const REFUSED: VersionOwed = { is: "refused", says: REFUSED_SAYS };

/** A work item of the release whose pull request reads as given, or none, archived where said. */
const item = (state: "open" | "merged" | "closed" | null, archived = false): CloseWorkItem => ({ issue: 7, branch: "feat/x", archived, pullRequest: state === null ? null : { number: 11, state } });
const UNSETTLED = [{ directory: "agentory/threads/1-x", why: null }];

describe("whether a read of the close reads the settle", () => {
  it("reads it once each work item that is not archived merged and the tip holds a directory the close waits for, and an archived one holds nothing (A4)", () => {
    expect(settleRead({ version: NO_FILE, workItems: [item("merged"), item(null, true), item("open", true)], unsettled: UNSETTLED })).toBe(true);
  });

  it("does not read it while a work item has not merged, where none is left that is not archived, or where the tip reads settled (A5, A6)", () => {
    for (const workItems of [[item("merged"), item("open")], [item("merged"), item("closed")], [item("merged"), item(null)], [item("merged", true)], []]) expect(settleRead({ version: NO_FILE, workItems, unsettled: UNSETTLED })).toBe(false);
    expect(settleRead({ version: NO_FILE, workItems: [item("merged")], unsettled: [] })).toBe(false);
  });

  it("reads it where a move is owed or the version files refuse at the tip though the close waits for no directory, not where they name none or each holds the number, and not while the work has not merged (#1698's H4, S1, S4, S5)", () => {
    for (const version of [MOVE, REFUSED]) {
      expect(settleRead({ version, workItems: [item("merged")], unsettled: [] }), version.is).toBe(true);
      expect(settleRead({ version, workItems: [item("merged"), item("open")], unsettled: [] }), version.is).toBe(false);
    }
    for (const version of [NO_FILE, { is: "holds" } as const]) expect(settleRead({ version, workItems: [item("merged")], unsettled: [] }), version.is).toBe(false);
    expect(movesOf(MOVE)).toEqual(MOVES);
    for (const version of [NO_FILE, { is: "holds" } as const, REFUSED]) expect(movesOf(version), version.is).toEqual([]);
  });
});

describe("what the settle does at a read of the close", () => {
  const BRANCH = "release/v0.12.0";
  const pull = (number: number, state: "open" | "merged" | "closed") => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, state });
  const open = (...numbers: number[]) => numbers.map((number) => ({ number, title: `pull ${String(number)}` }));
  const step = (openPullRequests: ReturnType<typeof open>, found: ReturnType<typeof pull> | null, removes = ["agentory/threads/1-x"], kept: SettleKept[] = [], personMerges: string | null = null, owlery = false, judge = false, judged = false, version: VersionOwed = NO_FILE) => settleStep({ branch: BRANCH, openPullRequests, found, removes, kept, personMerges, owlery, judge, judged, version });
  /** A directory the close waits for that the removal keeps, as the release's branch's own work. */
  const OWN: SettleKept = { directory: "agentory/threads/2-y", rows: [{ line: null, why: "its routing.md declares the branch release/v0.12.0, the release's branch, so it is that branch's own work" }] };

  it("starts where no pull request is open into the branch, none of the tip's settle is listed and the removal removes a directory (A4, A10)", () => {
    expect(step([], null)).toEqual({ does: "start" });
  });

  it("judges where a settler's judgment is owed and no pull request of the tip's settle is listed, before the removal's removing nothing is read, and not while another pull request is open into the branch or where the tip's settle is listed (#1633's A1, A11)", () => {
    for (const removes of [[], ["agentory/threads/1-x"]]) expect(step([], null, removes, [], null, false, true), String(removes.length)).toEqual({ does: "judge" });
    expect(step(open(85), null, undefined, [], null, false, true)).toEqual({ does: "nothing" });
    expect(step([], pull(91, "open"), undefined, [], null, false, true)).toEqual({ does: "say", says: settleSays.waits(91, BRANCH) });
    expect(step([], pull(91, "closed"), undefined, [], null, false, true)).toEqual({ does: "say", says: settleSays.closed(91), stops: "held" });
    expect(step([], pull(91, "merged"), undefined, [], null, false, true)).toEqual({ does: "nothing" });
  });

  it("waits for the person's merge where the settle's pull request of the tip is open, whether or not the list of open ones held it yet, and starts nothing again (A4, A9)", () => {
    expect(step(open(91), pull(91, "open"))).toEqual({ does: "say", says: settleSays.waits(91, BRANCH) });
    expect(step([], pull(91, "open"))).toEqual({ does: "say", says: settleSays.waits(91, BRANCH) });
  });

  it("does nothing while another pull request is open into the branch, a settle's of an earlier tip among them, beside the tip's own or not, so the close names each (A5, A13)", () => {
    expect(step(open(85), null)).toEqual({ does: "nothing" });
    expect(step(open(85, 91), pull(91, "open"))).toEqual({ does: "nothing" });
    expect(step(open(85), pull(91, "closed"))).toEqual({ does: "nothing" });
    expect(step(open(85, 91), pull(91, "open"), undefined, [], null, true)).toEqual({ does: "nothing" });
  });

  it("judges Owlery's merge of the settle's pull request of the tip where the release's answer gives Owlery the release's merge, and pushes and opens nothing again (#1107's A1, H3)", () => {
    expect(step(open(91), pull(91, "open"), undefined, [], null, true)).toEqual({ does: "merge", found: pull(91, "open") });
    expect(step([], pull(91, "open"), undefined, [], null, true)).toEqual({ does: "merge", found: pull(91, "open") });
  });

  it("does not judge Owlery's merge of the settle's pull request of the tip whose branch holds what a settler wrote, and says it waits for the person's merge, whatever the release's answer on its merge (#1633's A10)", () => {
    const says = "Owlery opened the pull request #91 to settle the release, and a settler's session wrote into it, which no one has read, so Owlery does not merge it: it waits for your merge into `release/v0.12.0`, and the close goes on once you merged it.";
    for (const owlery of [true, false]) expect(step([], pull(91, "open"), undefined, [], null, owlery, false, true), String(owlery)).toEqual({ does: "say", says, stops: "held" });
    expect(settleSays.judged(91, BRANCH)).toBe(says);
    expect(step(open(85, 91), pull(91, "open"), undefined, [], null, true, false, true)).toEqual({ does: "nothing" });
    expect(step([], pull(91, "merged"), undefined, [], null, true, false, true)).toEqual({ does: "nothing" });
  });

  it("says that the settle keeps each directory the close waits for where the removal removes none, a closed pull request of the tip's settle beside it or not, and nothing where it keeps none of them or the tip's settle merged (A7)", () => {
    expect(step([], null, [], [OWN])).toEqual({ does: "say", says: settleSays.keeps([OWN]), stops: "settle" });
    expect(step([], pull(91, "closed"), [], [OWN])).toEqual({ does: "say", says: settleSays.keeps([OWN]), stops: "settle" });
    expect(step([], null, [])).toEqual({ does: "nothing" });
    expect(step([], pull(91, "merged"))).toEqual({ does: "nothing" });
  });

  it("says, where the person keeps the merge of the release's pull request, that the settle keeps each directory and that the pull request waits for that merge, and nothing where it keeps none (A7)", () => {
    const personMerges = "The release's pull request #92 waits for your merge into `main`, then for the tag `v0.12.0` on its merge commit.";
    expect(step([], null, [], [OWN], personMerges)).toEqual({ does: "say", says: settleSays.keeps([OWN], personMerges), stops: "settle" });
    expect(step([], null, [], [], personMerges)).toEqual({ does: "nothing" });
  });

  it("starts where the removal removes a directory beside one it keeps that the close waits for (A7, A8)", () => {
    expect(step([], null, ["agentory/threads/1-x"], [OWN])).toEqual({ does: "start" });
  });

  it("stops where the settle's pull request of the tip was closed without a merge, and opens no other (A11)", () => {
    expect(step([], pull(91, "closed"))).toEqual({ does: "say", says: settleSays.closed(91), stops: "held" });
    // The person closed it between the list of the pull requests into the branch and the read of its own.
    expect(step(open(91), pull(91, "closed"))).toEqual({ does: "say", says: settleSays.closed(91), stops: "held" });
  });

  it("starts where a move is owed and the removal removes no directory, and stops or does nothing for the tip's settle closed or merged, as for a removal (#1698's H4, S1)", () => {
    expect(step([], null, [], [], null, false, false, false, MOVE)).toEqual({ does: "start" });
    expect(step([], pull(91, "closed"), [], [], null, false, false, false, MOVE)).toEqual({ does: "say", says: settleSays.closed(91), stops: "held" });
    expect(step([], pull(91, "merged"), [], [], null, false, false, false, MOVE)).toEqual({ does: "nothing" });
    expect(step([], pull(91, "open"), [], [], null, true, false, false, MOVE)).toEqual({ does: "merge", found: pull(91, "open") });
    // Every named file holding the number owes no move, so the removal that removes nothing does nothing.
    expect(step([], null, [], [], null, false, false, false, { is: "holds" })).toEqual({ does: "nothing" });
  });

  it("says that the settle keeps each directory the close waits for where the removal removes none, though a move is owed, since the close waits for them after any settle (#1698's H4, A7)", () => {
    expect(step([], null, [], [OWN], null, false, false, false, MOVE)).toEqual({ does: "say", says: settleSays.keeps([OWN]), stops: "settle" });
  });

  it("stops with the version files' sentence where they refuse at the tip, before a settler's judgment, Owlery's merge and the person's of an open pull request of the tip's settle, and does nothing while another pull request is open into the branch (#1698's H4, S4)", () => {
    const stopped = { does: "say", says: settleSays.stopped(REFUSED_SAYS, BRANCH), stops: "settle" };
    expect(step([], null, undefined, [], null, false, false, false, REFUSED)).toEqual(stopped);
    expect(step([], null, [], [OWN], null, false, false, false, REFUSED)).toEqual(stopped);
    expect(step([], null, undefined, [], null, false, true, false, REFUSED)).toEqual(stopped);
    for (const owlery of [true, false]) expect(step([], pull(91, "open"), undefined, [], null, owlery, false, false, REFUSED), String(owlery)).toEqual(stopped);
    expect(step(open(85), null, undefined, [], null, false, true, false, REFUSED)).toEqual({ does: "nothing" });
    // A read of the files that git failed is a later read's to end, and no stop of the person's (#2016's H3).
    expect(step([], null, undefined, [], null, false, false, false, { is: "refused", says: REFUSED_SAYS, readFailed: true })).toEqual({ does: "say", says: settleSays.stopped(REFUSED_SAYS, BRANCH), readFailed: true });
  });
});

describe("whether Owlery merges the settle's pull request", () => {
  const BRANCH = "release/v0.12.0";
  const HEAD = "fedcba9876543210fedcba9876543210fedcba98";
  const ready: ClosePullRequest = { number: 91, state: "open", base: BRANCH, draft: false, head: HEAD, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], inspected: true };
  const given = { branch: BRANCH, tip: TIP, pullRequest: ready, settle: true };
  const reads: MergeReads = { reviews: { holds: false, why: null }, method: { method: "squash", why: null }, runs: { ended: true, why: null }, tip: { holds: true, why: null } };

  it("asks for the reads of GitHub only once every other condition holds, the head being the settle's commit of the tip among them, and merges with the method they give once they hold too (#1107's A1, H3)", () => {
    expect(settleMergeOwed({ ...given, reads: null })).toEqual({ owed: "read" });
    expect(settleMergeOwed({ ...given, reads })).toEqual({ owed: true, method: "squash" });
  });

  it("holds with no read of GitHub where the view reads the settle's pull request merged or closed, which the list read open, before every other condition (#1107's A10)", () => {
    expect(settleMergeOwed({ ...given, pullRequest: { ...ready, state: "merged" }, settle: false, reads: null })).toEqual({ owed: false, says: "The settle's pull request #91 merged into `release/v0.12.0`, and the close goes on at its next read." });
    expect(settleMergeOwed({ ...given, pullRequest: { ...ready, state: "closed", draft: true }, settle: false, reads: null })).toEqual({ owed: false, says: settleSays.closed(91), heldForPerson: true, stops: { is: "held", at: TIP } });
  });

  it("holds, with the sentence of the first that does not hold, for the base, the draft, each check, the inspection and the head that is no settle's commit of the tip, in that order (#1107's A3, A4, A7)", () => {
    const held = (pullRequest: Partial<ClosePullRequest>, settle = true) => settleMergeOwed({ ...given, pullRequest: { ...ready, ...pullRequest }, settle, reads });
    expect(held({ base: "main", draft: true }, false)).toEqual({ owed: false, says: "Owlery merges the settle's pull request #91 only into `release/v0.12.0`, the release's branch, and it merges into `main`.", heldForPerson: true, stops: { is: "held", at: TIP } });
    expect(held({ draft: true, checks: "failed" }, false)).toEqual({ owed: false, says: "Owlery merges the settle's pull request #91 once it is no draft.", heldForPerson: true, stops: { is: "held", at: TIP } });
    expect(held({ checks: "pending" }, false)).toEqual({ owed: false, says: "A check on the head of the settle's pull request #91 still runs, and Owlery merges once Owlery's inspection has passed and no other check has failed or is still running, so a check GitHub skipped lets the merge go." });
    expect(held({ checks: "failed", list: [{ name: "records", state: "failed", link: null }] }, false)).toEqual({ owed: false, says: "The check records failed on the head of the settle's pull request #91, so Owlery does not merge it.", heldForPerson: true, stops: { is: "check", at: HEAD } });
    const uninspected = "GitHub lists no check inspection that concluded SUCCESS on the head of the settle's pull request #91, so Owlery does not merge it.";
    expect(held({ inspected: false }, false)).toEqual({ owed: false, says: uninspected, heldForPerson: true, unlisted: "inspection" });
    expect(held({ checks: "none" }, false)).toEqual({ owed: false, says: uninspected, heldForPerson: true, unlisted: "inspection" });
    expect(held({ inspected: false, inspectionCheck: { state: "passed", link: null } }, false)).toEqual({ owed: false, says: "Owlery could not read from GitHub whether the check inspection on the head of the settle's pull request #91 judged the work, so it does not merge it until a later read does.", readFailed: true });
    expect(held({ inspected: false, inspectionCheck: { state: "failed", link: null } }, false)).toEqual({ owed: false, says: uninspected, heldForPerson: true, stops: { is: "check", at: HEAD } });
    expect(held({}, false)).toEqual({ owed: false, says: "The head fedcba9 of the settle's pull request #91 is not the settle Owlery made of the tip 0123456, so Owlery does not merge it, and it waits for your merge into `release/v0.12.0`.", heldForPerson: true, stops: { is: "held", at: TIP } });
    expect(settleMergeOwed({ ...given, settle: false, reads: null })).toEqual({ owed: false, says: settleSays.notSettle(91, HEAD, TIP, BRANCH), heldForPerson: true, stops: { is: "held", at: TIP } });
  });

  it("holds for a request for changes before the method, the base's tip and the runs, with the settle's own sentence, for a read of the reviews that failed with that read's sentence, and then for each read's own sentence in that order (#1107's A5)", () => {
    const behind = { holds: false as const, behind: 1, why: "behind" };
    const all: MergeReads = { reviews: { holds: true, changes: ["dana"], why: "the work item's sentence" }, method: { method: null, why: "no method" }, tip: behind, runs: { ended: false, reason: "running", why: "running" } };
    expect(settleMergeOwed({ ...given, reads: all })).toEqual({ owed: false, says: settleSays.changesHeld(91, ["dana"]), heldForPerson: true, stops: { is: "changes", at: HEAD } });
    expect(settleMergeOwed({ ...given, reads: { ...all, reviews: { holds: true, changes: [], why: "unread" } } })).toEqual({ owed: false, says: "unread", readFailed: true });
    expect(settleMergeOwed({ ...given, reads: { ...reads, method: { method: null, why: "no method" }, tip: behind } })).toEqual({ owed: false, says: "no method", readFailed: true });
    expect(settleMergeOwed({ ...given, reads: { ...reads, tip: behind, runs: { ended: false, reason: "running", why: "running" } } })).toEqual({ owed: false, says: "behind" });
    expect(settleMergeOwed({ ...given, reads: { ...reads, runs: { ended: false, reason: "running", why: "running" } } })).toEqual({ owed: false, says: "running" });
    expect(settleMergeOwed({ ...given, reads: { ...reads, tip: { holds: false, behind: null, why: "unread" } } })).toEqual({ owed: false, says: "unread", readFailed: true });
    expect(settleMergeOwed({ ...given, reads: { ...reads, runs: { ended: false, reason: "unread", why: "unread" } } })).toEqual({ owed: false, says: "unread", readFailed: true });
    // Of one read, what a later read may answer otherwise and what only a person changes (#2017, round 3).
    expect(settleMergeOwed({ ...given, reads: { ...reads, method: { method: null, why: "no method", disallowed: true } } })).toEqual({ owed: false, says: "no method", heldForPerson: true, stops: { is: "held", at: TIP } });
    for (const reason of ["failed", "base"] as const) expect(settleMergeOwed({ ...given, reads: { ...reads, runs: { ended: false, reason, why: reason } } })).toEqual({ owed: false, says: reason, heldForPerson: true, stops: { is: "check", at: HEAD } });
  });
});

describe("the settle's sentences", () => {
  it("say that Owlery opened the settle's pull request and merges it, that a head is no settle Owlery made and the person merges it, whose requests for changes hold Owlery's merge, and that Owlery merged it (#1107's A1, A3, A5, A9)", () => {
    expect(settleSays.opened(91, "release/v0.12.0")).toBe("Owlery opened the pull request #91 to settle the release, and merges it into `release/v0.12.0` once its checks have passed.");
    expect(settleSays.notSettle(91, "fedcba9876543210", TIP, "release/v0.12.0")).toBe("The head fedcba9 of the settle's pull request #91 is not the settle Owlery made of the tip 0123456, so Owlery does not merge it, and it waits for your merge into `release/v0.12.0`.");
    expect(settleSays.changesHeld(91, ["dana"])).toBe("Owlery holds the merge of the settle's pull request #91 while the changes dana requested stand: it merges once dana approves or the request is dismissed on GitHub, and your own merge of the pull request on GitHub goes over it.");
    expect(settleSays.changesHeld(91, ["dana", "lee"])).toBe("Owlery holds the merge of the settle's pull request #91 while the changes dana and lee requested stand: it merges once each of them approves or their request is dismissed on GitHub, and your own merge of the pull request on GitHub goes over them.");
    expect(settleSays.merged(91, "release/v0.12.0")).toBe("Owlery merged the settle's pull request #91 into `release/v0.12.0`, and the close goes on at its next read.");
  });

  it("say what the settle waits for, why it stopped, and that a call failed with its words (A4, A10, A11, A14)", () => {
    expect(settleSays.waits(91, "release/v0.12.0")).toBe("Owlery opened the pull request #91 to settle the release, and it waits for your merge into `release/v0.12.0`.");
    expect(settleSays.closed(91)).toBe("The settle's pull request #91 was closed without a merge, so the settle stopped: reopen it to settle the release, or settle the records by hand.");
    expect(settleSays.other("settle/v0.12.0-0123456", "origin", "fedcba9876543210", TIP)).toBe("The branch `settle/v0.12.0-0123456` stands on the remote origin at fedcba9, which is no settle of the tip 0123456, so Owlery pushed nothing over it: remove the branch, or settle the records by hand.");
    expect(settleSays.failed("0.12.0", "gh pr list exited with code 1: HTTP 502: Bad Gateway.")).toBe("Owlery could not start the settle of release 0.12.0, and tries again at the next read: gh pr list exited with code 1: HTTP 502: Bad Gateway.");
  });

  it("say that the settle stopped and pushed nothing with the version files' own sentence, and that a change into the release's branch that mends it lets it go on (#1698's H4, S4)", () => {
    expect(settleSays.stopped(REFUSED_SAYS, "release/v0.12.0")).toBe(
      "The settle of the release stopped before it pushed anything: `VERSION` names the version `1.0.0`, which is not older than the release's number `0.12.0`, and Owlery moves no version that is not older. Owlery reads the key `Version files` and the files it names again at each read of the close, so a change into `release/v0.12.0` that mends it lets the settle go on.",
    );
  });

  it("say that the settle keeps each directory the close waits for, each with the reasons the removal keeps it, so it starts none (A7)", () => {
    expect(settleSays.keeps([{ directory: "agentory/threads/1-x", rows: [{ line: null, why: "its routing.md declares the branch release/v0.12.0, the release's branch, so it is that branch's own work" }] }])).toBe(
      "Owlery's settle keeps agentory/threads/1-x (its routing.md declares the branch release/v0.12.0, the release's branch, so it is that branch's own work), which the close of the release waits for, so it starts no settle: mend or remove it by hand.",
    );
    expect(
      settleSays.keeps([
        { directory: "agentory/threads/1-x", rows: [{ line: null, why: "its routing.md declares the branch release/v0.12.0, the release's branch, so it is that branch's own work" }, { line: null, why: "agentory/threads/1-x/decisions.md is a link" }] },
        { directory: "agentory/threads/2-x", rows: [{ line: null, why: "agentory/threads/2-x is a link" }] },
      ]),
    ).toBe(
      "Owlery's settle keeps agentory/threads/1-x (its routing.md declares the branch release/v0.12.0, the release's branch, so it is that branch's own work; agentory/threads/1-x/decisions.md is a link) and agentory/threads/2-x (agentory/threads/2-x is a link), which the close of the release waits for, so it starts no settle: mend or remove them by hand.",
    );
  });

  it("say, where the person keeps the merge of the release's pull request, that the settle keeps each directory and that the pull request waits for that merge, and not that the close waits for them (A7)", () => {
    const personMerges = "The release's pull request #92 waits for your merge into `main`, then for the tag `v0.12.0` on its merge commit.";
    expect(settleSays.keeps([{ directory: "agentory/threads/1-x", rows: [{ line: null, why: "agentory/threads/1-x is a link" }] }], personMerges)).toBe(
      "Owlery's settle keeps agentory/threads/1-x (agentory/threads/1-x is a link), so it starts no settle: mend or remove it by hand before you merge the release's pull request. The release's pull request #92 waits for your merge into `main`, then for the tag `v0.12.0` on its merge commit.",
    );
    expect(
      settleSays.keeps(
        [
          { directory: "agentory/threads/1-x", rows: [{ line: null, why: "agentory/threads/1-x is a link" }] },
          { directory: "agentory/threads/2-x", rows: [{ line: null, why: "agentory/threads/2-x is a link" }] },
        ],
        personMerges,
      ),
    ).toBe(
      "Owlery's settle keeps agentory/threads/1-x (agentory/threads/1-x is a link) and agentory/threads/2-x (agentory/threads/2-x is a link), so it starts no settle: mend or remove them by hand before you merge the release's pull request. The release's pull request #92 waits for your merge into `main`, then for the tag `v0.12.0` on its merge commit.",
    );
  });
});

describe("the settle's branch and its pull request's title", () => {
  it("names the branch for the release's version and the first seven characters of the tip, and the title for the version (H2, H4)", () => {
    expect(settleBranch("0.12.0", TIP)).toBe("settle/v0.12.0-0123456");
    expect(settleTitle("0.12.0")).toBe("chore: settle the records of release 0.12.0");
  });
});

describe("the settle's pull request's body", () => {
  it("says why Owlery opened it and that it writes no rule change, and names each directory removed and each kept with the rows that keep it, each as a code span (H4, A8)", () => {
    const body = settleBody({ version: "0.12.0", branch: "release/v0.12.0" }, ["agentory/threads/1-x", "agentory/threads/2-x"], [
      {
        directory: "agentory/threads/3-y",
        rows: [
          { line: 3, why: "question 2 is open; asks: May the run push the branch to `origin`?" },
          { line: null, why: "row G1 of gaps.md is open; closes #12" },
        ],
      },
    ]);
    expect(body).toBe(
      [
        "Owlery opened this pull request to settle release 0.12.0: the repository's setting \"Settle a release once its work has merged\" is on, and each work item of the release has merged into `release/v0.12.0`.",
        "",
        "Its one commit removes the work records Owlery's settle reader does not keep. It writes no rule change into the policy documents, and each file it removes stays in the repository's history.",
        "",
        "## Directories it removes",
        "",
        "- `agentory/threads/1-x`",
        "- `agentory/threads/2-x`",
        "",
        "## Directories it keeps",
        "",
        "- `agentory/threads/3-y`",
        "  - Line 3 of `decisions.md`: ``question 2 is open; asks: May the run push the branch to `origin`?``",
        "  - `row G1 of gaps.md is open; closes #12`",
      ].join("\n"),
    );
  });

  it("says under the directories it keeps where the press of a row stands, on the release's branch, for a row a press ends or a reversed decision's, and says nothing of it where no press ends a row (#2023, S8)", () => {
    const release = { version: "0.12.0", branch: "release/v0.12.0" };
    const kept = (row: SettleKept["rows"][number]): string => settleBody(release, [], [{ directory: "agentory/threads/3-y", rows: [{ line: 3, why: "question 2 is open; asks: May the run push?" }, row] }]);
    const says = "With `release/v0.12.0` checked out in the repository's main checkout and level with the remote, \"Settle the records…\" of its menu in Owlery shows a press beside each row above that still keeps its directory and that a person can end there. Each such press makes one commit in that checkout, which Owlery does not push. A directory goes at the settle after those commits have reached the branch and no row keeps it, and is kept until then.";
    for (const row of [{ line: 9, why: "step 1", ends: { row: { is: "step" as const, id: 1 }, does: ["take" as const] } }, { line: 9, why: "decision 1 is reversed", decision: 1 }]) expect(kept(row).split("\n").slice(-3)).toEqual([expect.stringContaining(row.why), "", says]);
    expect(kept({ line: null, why: "row 1 of gaps.md is open" })).not.toContain("Settle the records");
  });

  it("holds no heading of the directories it keeps where it keeps none", () => {
    expect(settleBody({ version: "0.12.0", branch: "release/v0.12.0" }, ["agentory/threads/1-x"], [])).not.toContain("## Directories it keeps");
  });

  it("names each file whose version the commit moves, with the version it named and the number, before the directories, and says the commit writes the number, beside a removal or alone (#1698's H4, S1, S2)", () => {
    const release = { version: "0.12.0", branch: "release/v0.12.0" };
    const opening = "Owlery opened this pull request to settle release 0.12.0: the repository's setting \"Settle a release once its work has merged\" is on, and each work item of the release has merged into `release/v0.12.0`.";
    const moved = ["## Files whose version it moves", "", "- `apps/x/package.json`: from `0.11.1-next` to `0.12.0`", "- `VERSION`: from `0.11.0` to `0.12.0`"];
    expect(settleBody(release, ["agentory/threads/1-x"], [{ directory: "agentory/threads/3-y", rows: [{ line: null, why: "agentory/threads/3-y is a link" }] }], MOVES)).toBe(
      [
        opening,
        "",
        "Its one commit removes the work records Owlery's settle reader does not keep, and writes the release's number 0.12.0 into each file below that names an older version. It writes no rule change into the policy documents, and each file it removes stays in the repository's history.",
        "",
        ...moved,
        "",
        "## Directories it removes",
        "",
        "- `agentory/threads/1-x`",
        "",
        "## Directories it keeps",
        "",
        "- `agentory/threads/3-y`",
        "  - `agentory/threads/3-y is a link`",
      ].join("\n"),
    );
    expect(settleBody(release, [], [], MOVES)).toBe([opening, "", "Its one commit writes the release's number 0.12.0 into each file below, which names an older version, and removes no work record. It writes no rule change into the policy documents.", "", ...moved].join("\n"));
  });
});

describe("the settle's commit's subject", () => {
  it("is the removal's where the commit moves no version, and names the version it moves to beside a removal or alone (#1698's H4, S5)", () => {
    expect(settleSubject("0.12.0", { removes: ["agentory/threads/1-x"], moves: [] })).toBe(SETTLE_SUBJECT);
    expect(settleSubject("0.12.0", { removes: [], moves: [] })).toBe(SETTLE_SUBJECT);
    expect(settleSubject("0.12.0", { removes: ["agentory/threads/1-x"], moves: MOVES })).toBe("chore: settle the released work records and move the version to 0.12.0");
    expect(settleSubject("0.12.0", { removes: [], moves: MOVES })).toBe("chore: move the version to 0.12.0");
  });
});
