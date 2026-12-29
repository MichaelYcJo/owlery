// layer: daemon
// Which stop of the person's a release's close carries
// (`src/daemon/daemon-release-close.ts` and `daemon-release-settle.ts`, H3 and
// H7 of #2016), on a daemon that runs the close of a release whose merge the
// person gave Owlery over a real clone and a bare remote, with the settle on:
// a stop for the settle and one for the tag, whose reasons stand in git alone,
// one of the merge, one of a review and one of a pull request the person
// closed, each at the commit it stopped at and gone once a read finds its
// reason gone; once the close has begun, one of no work item left and one of a
// pull request open into the branch, at its number; none for a check that runs, a settler at work or a merge the
// person kept; and the hour of reads that failed. The stand-in for the
// person's `gh` is `release-settle-world.ts`'s, so nothing reaches GitHub. The
// stop of a check GitHub does not list stands in `daemon-release-close.test.ts`,
// what each judgment names in `release-close.test.ts`, `release-settle.test.ts`
// and `release-merge.test.ts`, which stop a failed read ends in
// `release-close-stops.test.ts`, and the stored form in `releases.test.ts`. One
// case has the daemon tell a stop before it ends by itself (#2049).
import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TOOK_SAYS } from "../src/daemon/merge-end";
import { READS_FAILED } from "../src/daemon/read-failures";
import { closeSays } from "../src/daemon/release-close";
import { settleSays } from "../src/daemon/release-settle";
import type { ListedRelease, ReleaseClose } from "../src/shared/protocol-release";
import { noticeStandIn } from "./notice-stand-in";
import { BRANCH, CLOSING, NOW, OWLERY, RELEASE, named, openInto, refusingGit, reviewsOf, settling, versionTip } from "./release-settle-world";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { STATE_MS, pause } from "./waits";

type World = Awaited<ReturnType<typeof settling>>;
type Run = Awaited<ReturnType<World["start"]>>;

/** The limit of a case that waits for hours of failed reads, past the bounds of the waits it takes in turn (`docs/testing.md` *Waits*): the reads of three hours, and at most ten waits beside them. */
const HOUR = { timeout: (3 * READS_FAILED + 10) * STATE_MS };

/** The waits between two reads of the close, and between two failed ones that are counted, cut to moments, since each case waits for several reads. */
const OFTEN = { releaseCloseMs: 30, prRestPollMs: 30 };

afterEach(() => vi.unstubAllEnvs());

/** Waits until the newest lists carry a close as `where` takes it, and gives it. */
const close = (run: Run, where: (close: ReleaseClose, release: ListedRelease) => boolean): Promise<ReleaseClose> =>
  run.c.until(() => {
    const latest = run.latest();
    return latest?.close != null && where(latest.close, latest) ? latest.close : undefined;
  });
/** Waits for the stop of a kind. */
const stopped = (run: Run, is: string): Promise<ReleaseClose> => close(run, ({ stops }) => stops?.is === is);
/** Waits for the closed release, whose close holds no stop. */
const closed = async (run: Run): Promise<void> => {
  const ended = await close(run, (_, { state }) => state === "closed");
  expect(ended).toMatchObject({ tagged: true, says: null });
  expect([ended.stops, ended.heldForPerson]).toEqual([undefined, undefined]);
};
/** The kinds of the stops the lists have carried, each as often as it came to stand. */
const kinds = (run: Run): string[] =>
  run.c.messages
    .flatMap((m) => (m.type === "ready" || m.type === "inbox" ? (m.releases ?? []) : []))
    .map(({ close: at }) => at?.stops?.is ?? "none")
    .filter((is, index, all) => is !== all[index - 1]);
/** Where the stops the lists have carried stood, once each. */
const places = (run: Run): string[] => [...new Set(run.c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? (m.releases ?? []) : [])).flatMap(({ close: at }) => at?.stops?.at ?? []))];
/** Waits until the close was read `count` times more. */
const readsMore = async (w: World, run: Run, count: number): Promise<void> => {
  for (let read = 1; read <= count; read += 1) {
    const from = w.reads();
    await run.c.until(() => (w.reads() > from ? true : undefined));
  }
};

describe("a close that stopped for the person", () => {
  it("carries the stop of the settle at the tip whose version files wait for the person, one of its own at each such tip, and none once a change into the branch mended them, and closes (S12, S14)", async () => {
    const w = await settling({ release: OWLERY });
    const first = versionTip(w, "1.0.0");
    const run = await w.start(OFTEN);
    expect(await stopped(run, "settle")).toMatchObject({ heldForPerson: true, stops: { is: "settle", at: first }, says: expect.stringContaining("not older than the release's number") as string });
    const second = versionTip(w, "1.0.1");
    expect(await close(run, ({ stops }) => stops?.at === second)).toMatchObject({ stops: { is: "settle", at: second } });
    // The next tip owes the close, so a call that fails after that leaves no stop of the settle behind.
    w.set("fail-create", "HTTP 502\n");
    versionTip(w, "0.8.0", true);
    const failed = await close(run, ({ says }) => says?.includes("gh pr create exited with code 1: HTTP 502") === true);
    expect([failed.stops, failed.heldForPerson]).toEqual([undefined, undefined]);
    await closed(run);
    expect(kinds(run)).toEqual(["none", "settle", "none"]);
  });

  it("carries the stop of the tag at the merge commit where the remote holds the release's tag on another commit, through a read of the remote's tags that fails, and through the clone's own copy of that tag, and none once the person took both away, and closes (S12, S13, S14)", async () => {
    const w = await settling({ release: OWLERY });
    git(w.repo, "push", "--quiet", "origin", "main:refs/tags/v0.8.0");
    const { fail, answers } = refusingGit(w);
    const run = await w.start(OFTEN);
    const stop = await stopped(run, "tag");
    expect(stop).toMatchObject({ heldForPerson: true, stops: { is: "tag", at: w.remoteAt("main") }, mergeCommit: w.remoteAt("main"), tagged: false });
    fail("ls-remote");
    const failed = await close(run, ({ says }) => says?.startsWith("Owlery could not read") === true);
    expect(failed.stops).toEqual(stop.stops);
    answers();
    git(w.repo, "push", "--quiet", "origin", ":refs/tags/v0.8.0");
    // The close fetched the remote's tag into the clone before it merged, so the clone's own holds it next, at the same place.
    expect((await close(run, ({ says }) => says?.includes("stands in the clone at") === true)).stops).toEqual(stop.stops);
    git(w.repo, "tag", "--delete", "v0.8.0");
    await closed(run);
    expect(kinds(run)).toEqual(["none", "tag", "none"]);
  });

  it("carries the stop of a review that requests changes, then the one of a merge GitHub refused, at the head of the settle's pull request and then of the release's, and none at a read that failed after Owlery owed the merge or found it made by the person (S12, S13, S14)", async () => {
    const w = await settling({ release: OWLERY });
    w.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1]));
    w.set("refuse-91", "GraphQL: Pull Request is not mergeable\n");
    w.set("refuse-92", "GraphQL: Pull Request is not mergeable\n");
    const { fail, answers } = refusingGit(w);
    const run = await w.start(OFTEN);
    /** Has dana approve while the read of the base just before the merge fails, and has that read answer once the close said so with no stop. */
    const failsPastTheReview = async (number: number): Promise<void> => {
      w.set(`base-again-fails-${String(number)}`, "HTTP 502\n");
      w.set("reviews", reviewsOf(["dana", "APPROVED", 2]));
      const failed = await close(run, ({ says }) => says?.startsWith("Owlery could not read the pull request's base again") === true);
      expect([failed.stops, failed.heldForPerson]).toEqual([undefined, undefined]);
      w.drop(`base-again-fails-${String(number)}`);
    };
    expect(await stopped(run, "changes")).toMatchObject({ heldForPerson: true, stops: { is: "changes", at: w.remoteAt(w.settle) } });
    await failsPastTheReview(91);
    expect(await stopped(run, "merge")).toMatchObject({ heldForPerson: true, stops: { is: "merge", at: w.remoteAt(w.settle) }, says: expect.stringContaining("not mergeable") as string });
    w.drop("refuse-91");
    const release = await close(run, ({ stops }) => stops?.is === "merge" && stops.at === w.remoteAt(BRANCH));
    expect(release.pullRequest?.number).toBe(92);
    w.set("reviews", reviewsOf(["dana", "CHANGES_REQUESTED", 1]));
    expect((await stopped(run, "changes")).stops?.at).toBe(w.remoteAt(BRANCH));
    await failsPastTheReview(92);
    const refused = await stopped(run, "merge");
    fail("ls-remote");
    expect((await close(run, ({ says }) => says?.startsWith("Owlery could not read the close") === true)).stops).toEqual(refused.stops);
    // The person merges the pull request by hand while git still fails at the remote's tags.
    const head = w.remoteAt(BRANCH);
    const merge = git(w.remote, "commit-tree", `${head}^{tree}`, "-p", w.remoteAt("main"), "-p", head, "-m", "Merge pull request #92").trim();
    git(w.remote, "update-ref", "refs/heads/main", merge);
    w.set("merged-92", merge);
    expect((await close(run, ({ mergeCommit, stops }) => mergeCommit === merge && stops === undefined)).says).toContain("git ls-remote exited with code 128");
    answers();
    await closed(run);
  });

  it("carries the stop of a pull request the person closed, the settle's at the tip and the release's at its head, and none once it is open again (S12, S14)", async () => {
    const w = await settling({ release: OWLERY });
    w.set("closes-91", "");
    const run = await w.start(OFTEN);
    // Three reads find the settle's pull request closed, each with its own words or its own way: the one after Owlery's call, the view while the list still reads it open, and the list. All are one stop.
    await stopped(run, "held");
    expect(await close(run, ({ says }) => says === settleSays.closed(91))).toMatchObject({ heldForPerson: true, stops: { is: "held", at: w.tip } });
    w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 91, url: "https://github.com/owner/project/pull/91", state: "CLOSED" }]));
    w.closePull(91, false);
    await readsMore(w, run, 2);
    expect(run.latest()?.close).toMatchObject({ stops: { is: "held", at: w.tip }, says: settleSays.closed(91) });
    expect(places(run)).toEqual([w.tip]);
    w.drop("closes-91");
    w.set("closed-92", "");
    w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 91, url: "https://github.com/owner/project/pull/91", state: "OPEN" }]));
    w.drop("closed-91");
    expect(await close(run, ({ says }) => says === closeSays.closed(92))).toMatchObject({ heldForPerson: true, stops: { is: "held", at: w.remoteAt(BRANCH) } });
    w.drop("closed-92");
    await closed(run);
  });
});

describe("a close that has begun and waits for what no line of a work item says", () => {
  it("carries one stop at the tip while the release's last work item is archived, over the read that lifts the release's hold and those after it, and none once that work item is back (S12, S14)", async () => {
    const w = await settling({ release: OWLERY });
    w.set("pending-91", "");
    const run = await w.start(OFTEN);
    await close(run, ({ says }) => says?.startsWith("A check on the head of the settle's pull request #91 still runs") === true);
    run.c.send({ type: "archiveWorkItem", requestId: 5, id: 1, running: { panes: [], headless: [] } });
    await run.c.message("done", ({ requestId }) => requestId === 5);
    expect(await stopped(run, "held")).toMatchObject({ heldForPerson: true, stops: { is: "held", at: w.tip }, says: expect.stringMatching(/^No work item of this release is left/u) as string });
    await close(run, ({ holdsSince }) => holdsSince === null);
    await readsMore(w, run, 2);
    run.c.send({ type: "restoreWorkItem", requestId: 6, id: 1 });
    await run.c.message("done", ({ requestId }) => requestId === 6);
    await close(run, ({ says }) => says?.startsWith("A check on") === true);
    expect(kinds(run)).toEqual(["none", "held", "none"]);
    w.drop("pending-91");
    await closed(run);
  });

  it("carries none for a pull request open into the branch before the close has begun, and once the release's own is open the stop at that pull request's number, which stays while a second one stands beside it, moves to the second once the first is closed, and goes with it (S12, S14)", async () => {
    const w = await settling({ release: OWLERY });
    openInto(w, 77);
    w.set("pending-92", "");
    const run = await w.start(OFTEN);
    await close(run, ({ says }) => says?.includes("#77 (feat: work 77)") === true);
    await readsMore(w, run, 2);
    openInto(w);
    await close(run, ({ says }, { state }) => state === "closing" && says?.includes("#92 still runs") === true);
    expect(kinds(run)).toEqual(["none"]);
    openInto(w, 77);
    expect(await stopped(run, "held")).toMatchObject({ heldForPerson: true, stops: { is: "held", at: "#77" }, says: expect.stringContaining("#77 (feat: work 77)") as string });
    openInto(w, 77, 78);
    expect((await close(run, ({ says }) => says?.includes("#78") === true)).stops?.at).toBe("#77");
    openInto(w, 78);
    await close(run, ({ stops }) => stops?.at === "#78");
    openInto(w);
    w.drop("pending-92");
    await closed(run);
    expect([kinds(run), places(run)]).toEqual([["none", "held", "none"], ["#77", "#78"]]);
  });

  it("carries the stop at the number of the settle's pull request that a commit on the branch left behind, and none once the person closed it, and closes (S12, S14)", async () => {
    const w = await settling({ release: OWLERY });
    w.set("pending-91", "");
    const run = await w.start(OFTEN);
    await close(run, ({ says }) => says?.startsWith("A check on the head of the settle's pull request #91 still runs") === true);
    versionTip(w, "0.7.1");
    expect(await stopped(run, "held")).toMatchObject({ heldForPerson: true, stops: { is: "held", at: "#91" }, says: expect.stringMatching(/^Waits for the pull requests open into .+ #91 /u) as string });
    w.closePull(91, false);
    await closed(run);
    expect([kinds(run), places(run)]).toEqual([["none", "held", "none"], ["#91"]]);
  });

  it("carries the stop of a pull request open into the branch on a release an earlier build left closing, whose close does not say since when it holds the merges (S12)", async () => {
    const w = await settling({ release: { ...OWLERY, state: CLOSING.state, close: CLOSING.close } });
    w.set("branch-92", BRANCH);
    openInto(w, 77);
    const run = await w.start(OFTEN);
    expect(await stopped(run, "held")).toMatchObject({ heldForPerson: true, stops: { is: "held", at: "#77" } });
    expect(run.latest()?.close).not.toHaveProperty("holdsSince");
  });

  it("carries none for a pull request open into the branch once the person stopped the close by closing the settle's (S13)", async () => {
    const w = await settling({ release: OWLERY });
    w.set("pending-91", "");
    const run = await w.start(OFTEN);
    await close(run, ({ says }) => says?.startsWith("A check on the head of the settle's pull request #91 still runs") === true);
    w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 91, url: "https://github.com/owner/project/pull/91", state: "CLOSED" }]));
    w.closePull(91, false);
    await close(run, ({ liftedBy, stops }) => liftedBy === "settle" && stops?.at === w.tip);
    openInto(w, 77);
    expect((await close(run, ({ says }) => says?.includes("#77 (feat: work 77)") === true)).stops).toBeUndefined();
    expect(places(run)).toEqual([w.tip]);
  });

  it("carries none for a pull request open into the branch once the person stopped the close by closing the settle's while the release's own is open, at the read that finds both and once the branch moved past that tip (S13)", async () => {
    const w = await settling({ release: { ...OWLERY, state: CLOSING.state, close: { ...CLOSING.close!, holdsSince: NOW } } });
    w.set("branch-92", BRANCH);
    w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 91, url: "https://github.com/owner/project/pull/91", state: "CLOSED" }]));
    openInto(w, 77);
    const run = await w.start(OFTEN);
    await close(run, ({ liftedBy, says }) => liftedBy === "settle" && says?.includes("#77 (feat: work 77)") === true);
    versionTip(w, "0.7.0");
    await readsMore(w, run, 2);
    expect(run.latest()?.close).toMatchObject({ liftedBy: "settle", says: expect.stringContaining("#77 (feat: work 77)") as string });
    expect(kinds(run)).toEqual(["none"]);
  });
});

describe("a daemon with no window that nothing keeps (#2049)", () => {
  it("waits for the read of a release's close under way, hands on the stop that read found, and only then asks to exit (S16)", async () => {
    const w = await settling({ release: OWLERY });
    w.set("pending-91", "");
    // The person's `gh`, whose list of the pull requests into the branch waits while the file `hold` stands, and says so in the file `held`.
    const [gh, hold, held] = ["slow-gh", "hold", "held"].map((name) => join(w.folder, name)) as [string, string, string];
    standIn(gh, `case "$2" in *"/pulls?"*) if [ -e '${hold}' ]; then : > '${held}'; while [ -e '${hold}' ]; do sleep 0.02; done; fi ;; esac\nexec '${join(w.folder, "gh")}' "$@"`);
    const program = noticeStandIn(w.base);
    const exits: string[] = [];
    // No case waits for the gathering, so only the end of the daemon hands on what it gathered.
    const run = await w.start({ ...OFTEN, gh: [gh], idleExitMs: 50, onIdle: (cause) => exits.push(cause), notifier: program.notifier, noticeGatherMs: 600_000, noticeApartMs: 0 });
    await close(run, ({ says }) => says?.startsWith("A check on the head of the settle's pull request #91 still runs") === true);
    w.set("refuse-91", "GraphQL: Pull Request is not mergeable\n");
    w.set("hold", "");
    await run.c.until(() => (existsSync(held) ? true : undefined));
    w.drop("pending-91");
    run.c.socket.close();
    // A wait that measures time on purpose: an exit that waited for no read would have come within it, many idle waits long.
    await pause(600, "no exit while the close is read");
    expect([exits, program.said()]).toEqual([[], []]);
    w.drop("hold");
    await run.c.until(() => (exits.length > 0 ? true : undefined));
    expect([exits, program.said().flat().map(({ body }) => body)]).toEqual([["idle"], ["GitHub did not merge the pull request"]]);
  });
});

describe("a close that did not stop for the person", () => {
  it("carries no stop while a check runs, and keeps the one that stands through a read that failed for less than the hour (S13)", async () => {
    const w = await settling({ release: OWLERY });
    w.set("pending-91", "");
    const run = await w.start(OFTEN);
    await close(run, ({ says }) => says?.startsWith("A check on the head of the settle's pull request #91 still runs") === true);
    w.set("fail-pulls", "HTTP 502\n");
    await close(run, ({ says }) => says?.startsWith("Owlery could not read") === true);
    await close(run, ({ says }) => says?.startsWith("A check on") === true);
    expect(kinds(run)).toEqual(["none"]);
    w.set("refuse-91", "GraphQL: Pull Request is not mergeable\n");
    w.drop("pending-91");
    const stop = await stopped(run, "merge");
    w.set("fail-pulls", "HTTP 502\n");
    expect(await close(run, ({ says }) => says?.startsWith("Owlery could not read") === true)).toMatchObject({ heldForPerson: true, stops: stop.stops });
    expect(kinds(run)).toEqual(["none", "merge"]);
  });

  it("carries no stop where the person kept the release's merge, though the settle's pull request was closed (S12)", async () => {
    const w = await settling({ release: RELEASE });
    w.set(`listed-${named(w.settle)}`, JSON.stringify([{ number: 91, url: "https://github.com/owner/project/pull/91", state: "CLOSED" }]));
    const run = await w.start(OFTEN);
    expect(await close(run, ({ says }) => says === settleSays.closed(91))).toMatchObject({ heldForPerson: true });
    expect(kinds(run)).toEqual(["none"]);
  });
});

describe("a close no read could judge for an hour", () => {
  it("carries the stop `unread` with the failed read's own sentence once the reads failed for the hour, keeps it over a read of the merge queue that failed, over later failures and another daemon's start, and none from the read that comes through on (S22)", HOUR, async () => {
    const w = await settling({ release: OWLERY });
    // GitHub takes the merge into its queue, so each read of the close that comes through ends at the read of that queue.
    w.set("accept-91", "");
    const { fail, answers, refused } = refusingGit(w);
    const run = await w.start(OFTEN);
    await close(run, ({ says }) => says === TOOK_SAYS);
    const from = Date.now();
    fail("fetch");
    await readsMore(w, run, READS_FAILED - 2);
    expect(kinds(run)).toEqual(["none"]);
    const hour = await stopped(run, "unread");
    expect(hour).toMatchObject({ heldForPerson: true, says: expect.stringMatching(/^Owlery could not read the close of release 0\.8\.0, and reads it again: git fetch exited with code 128: /u) as string });
    expect(Number(hour.stops?.at)).toBeGreaterThanOrEqual(from);
    expect(refused()).toBeGreaterThanOrEqual(READS_FAILED);
    // A read of the queue that failed says neither that the close was judged nor that it was not, so the stop stays (H7).
    w.set("queue-fails", "");
    answers();
    expect(await close(run, ({ says }) => says === TOOK_SAYS)).toMatchObject({ heldForPerson: true, stops: hour.stops });
    fail("fetch");
    await close(run, ({ says }) => says?.startsWith("Owlery could not read") === true);
    w.drop("queue-fails");
    await run.d.close();
    const again = await w.start(OFTEN);
    await readsMore(w, again, READS_FAILED + 2);
    expect(again.latest()?.close).toMatchObject({ heldForPerson: true, stops: hour.stops });
    answers();
    const judged = await close(again, ({ says }) => says === TOOK_SAYS);
    expect([judged.stops, judged.heldForPerson]).toEqual([undefined, undefined]);
    // The read that came through ended the count, so the next hour begins at a failure after it, and not at one of this daemon's before.
    const later = Date.now();
    fail("fetch");
    await readsMore(w, again, READS_FAILED - 2);
    expect(Number((await stopped(again, "unread")).stops?.at)).toBeGreaterThanOrEqual(later);
  });

  it("carries none while work of the release is still to merge (S22)", HOUR, async () => {
    const w = await settling({ release: OWLERY, open: true });
    const { fail } = refusingGit(w);
    fail("fetch");
    const run = await w.start(OFTEN);
    await readsMore(w, run, READS_FAILED + 3);
    expect(run.latest()?.close?.says).toMatch(/^Owlery could not read/u);
    expect(kinds(run)).toEqual(["none"]);
  });
});
