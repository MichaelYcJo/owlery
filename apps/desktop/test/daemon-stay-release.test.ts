// layer: daemon
// How long a running daemon with no client stays for a release it closes
// (`src/daemon/daemon-release-close.ts#ReleaseCloseSubject.stays`, #2049 S6,
// S7 and S10), on a copy of the world of `release-settle-world.ts`: a real
// clone, a bare remote and a stand-in for the person's `gh` whose merges move
// that remote. Which releases stay from values is `release-close-stays.test.ts`'s,
// a close that stops for the person with no client is in
// `daemon-release-close-stops.test.ts`, and the work a closing release holds
// back, which its tag lets go, is in `daemon-release-hold.test.ts`.
import { basename } from "node:path";
import { describe, expect, it } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { type IdleCause, STAY_LIMIT_MS, STOPPED_WAITING } from "../src/daemon/stay";
import { noticeStandIn } from "./notice-stand-in";
import { CLOSING, NOW, OWLERY, addWork, openInto, refusingGit, settling } from "./release-settle-world";
import { git } from "./repositories";
import { pause, until } from "./waits";

/** What a case lets pass for an exit that must not come: many idle waits. */
const NO_EXIT = 600;
/** A time between two reads that no case reaches, so the only reads are the ones something asks for. */
const NO_READ = 600_000;
type World = Awaited<ReturnType<typeof settling>>;

/** A daemon on the world whose clock the case moves, whose idle wait is 50 ms, with a client and the program for notifications given; `exits`, why it asked to exit, each time; `leaves`, which has the client leave; and `ended`, which waits for the first request to exit. */
async function staying(w: World, releaseCloseMs = 50, notifier?: DaemonOptions["notifier"]) {
  const exits: IdleCause[] = [];
  const clock = { now: NOW };
  const run = await w.start({ releaseCloseMs, prRestPollMs: 50, idleExitMs: 50, onIdle: (cause) => exits.push(cause), now: () => clock.now, notifier });
  const leaves = async (): Promise<void> => {
    run.c.socket.close();
    await until(() => (run.d["clients"].size === 0 ? true : undefined), "the daemon's end of the connection");
  };
  const ended = (): Promise<true> => until(() => (exits.length > 0 ? true : undefined), "the daemon's own request to exit");
  const release = () => run.d["parts"].releases.releases.release(1);
  return { ...run, exits, clock, leaves, ended, stands: release };
}
const merged = (w: World): string[] => w.calls().filter((call) => call.startsWith("merged "));

describe("a daemon with no client and a release it closes (#2049)", () => {
  it("stays through the settle, the checks of both pull requests, the merges and the tag, and then ends (S6)", async () => {
    const w = await settling({ release: OWLERY });
    w.set("pending-91", "");
    w.set("pending-92", "");
    const run = await staying(w);
    await run.release(({ close }) => close?.says?.startsWith("A check on the head of the settle's pull request #91 still runs") === true);
    await run.leaves();
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it.
    await pause(NO_EXIT, "no exit while a check of the settle runs");
    expect([run.exits, merged(w)]).toEqual([[], []]);
    w.drop("pending-91");
    await until(() => (run.stands()?.close?.says?.startsWith("A check on the head of the release's pull request #92") === true ? true : undefined), "the close's wait for the check of the release's pull request", { read: () => run.stands()?.close?.says });
    await pause(NO_EXIT, "no exit while a check of the release's pull request runs");
    expect([run.exits, merged(w)]).toEqual([[], ["merged 91"]]);
    w.drop("pending-92");
    await run.ended();
    expect([run.exits, merged(w), run.stands()?.state]).toEqual([["idle"], ["merged 91", "merged 92"], "closed"]);
    expect(git(w.remote, "rev-parse", "refs/tags/v0.8.0^{commit}").trim()).toBe(git(w.remote, "rev-parse", "refs/heads/main").trim());
  });

  it("reads the close once more at the limit, where the clock passed it between two reads, as while the Mac slept, goes on with what that read found, and tells the person of the release that still waits then (S10, S12, S13)", async () => {
    const w = await settling({ release: OWLERY });
    w.set("pending-91", "");
    const program = noticeStandIn(w.base);
    const run = await staying(w, NO_READ, program.notifier);
    // The read at the daemon's start opened the settle's pull request, and no timed one comes.
    await run.release(({ close }) => close?.says?.startsWith("Owlery opened the pull request #91 to settle the release") === true);
    await run.leaves();
    w.drop("pending-91");
    w.set("pending-92", "");
    const before = w.reads();
    run.clock.now += STAY_LIMIT_MS;
    await run.ended();
    // That read merged the settle, and the close still waits, so the stay ends at its limit.
    expect([run.exits, merged(w), run.stands()?.state, w.reads() > before]).toEqual([["wait limit"], ["merged 91"], "open", true]);
    expect(program.runs().map((handed) => handed.map(({ id, ...said }) => ({ ...said, opens: id.split(":")[3] })))).toEqual([[{ title: `Release 0.8.0 of ${basename(w.repo)}`, body: STOPPED_WAITING.release, opens: "release/1" }]]);
  });

  it("stays to the limit for a release into whose branch somebody else's pull request is open, and tells the person that the close waits for that one, until it has closed (S10)", async () => {
    const w = await settling({ release: OWLERY });
    openInto(w, 1002);
    const program = noticeStandIn(w.base);
    const run = await staying(w, 50, program.notifier);
    await run.release(({ close }) => close?.says?.startsWith("Waits for the pull requests open into") === true);
    await run.leaves();
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it.
    await pause(NO_EXIT, "no exit while the pull request is open");
    expect([run.exits, run.d["parts"].releaseClose.stays()]).toEqual([[], [{ is: "release", releaseId: 1, othersOpen: true }]]);
    run.clock.now += STAY_LIMIT_MS;
    await run.ended();
    expect([run.exits, program.runs().map((handed) => handed.map(({ body }) => body))]).toEqual([["wait limit"], [[STOPPED_WAITING.releaseOthersOpen]]]);
    // The daemon goes on after it asked, since the case's end closes it.
    w.set("pending-91", "");
    w.closePull(1002, false);
    await until(() => (JSON.stringify(run.d["parts"].releaseClose.stays()) === JSON.stringify([{ is: "release", releaseId: 1 }]) ? true : undefined), "the read that finds no other pull request open", { read: () => run.d["parts"].releaseClose.stays() });
  });

  it("stays while git does not say whose merge the delegated work is that the close leaves out, and closes the release once git answers (S5)", async () => {
    const w = await settling({ release: { ...OWLERY, close: { ...CLOSING.close!, pullRequest: null, holdsSince: NOW - 1 } } });
    addWork(w, { id: 2, destination: "merge", merge: "Owlery" });
    openInto(w, 1002);
    w.set("pending-91", "");
    const refusing = refusingGit(w);
    const run = await staying(w);
    await until(() => (run.stands()?.close?.says?.includes("#91") === true ? true : undefined), "the close's wait for its settle", { read: () => run.stands()?.close?.says });
    refusing.fail("rev-parse --verify refs/heads/feat/work-2");
    await run.release(({ close }) => close?.says?.startsWith("Waits for the work to merge") === true);
    await run.leaves();
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it.
    await pause(NO_EXIT, "no exit while git fails");
    expect([run.exits, run.d["parts"].releaseClose.stays()]).toEqual([[], [{ is: "release", releaseId: 1, unsettled: true }]]);
    refusing.answers();
    w.drop("pending-91");
    await until(() => (run.stands()?.state === "closed" ? true : undefined), "the release's close", { read: () => run.stands()?.close?.says });
    expect(merged(w).slice(0, 2)).toEqual(["merged 91", "merged 92"]);
  });

  it("ends beside delegated work whose branch keeps its merge with the person, which the close waits for, and which the store alone would leave out, and says the release's wait again once the person merged that work (S7)", async () => {
    const w = await settling({ release: { ...OWLERY, close: { ...CLOSING.close!, pullRequest: null, holdsSince: NOW - 1 } } });
    addWork(w, { id: 2, destination: "merge", merge: "the person" });
    openInto(w, 1002);
    w.set("pending-91", "");
    const run = await staying(w);
    await run.release(({ close }) => close?.says?.startsWith("Waits for the work to merge") === true);
    await run.leaves();
    await run.ended();
    expect([run.exits, merged(w), run.d["parts"].releaseClose.stays()]).toEqual([["idle"], [], []]);
    // The daemon goes on after it asked, since the case's end closes it.
    w.set("merged-1002", w.tip);
    w.closePull(1002, true);
    await until(() => (run.stands()?.close?.says?.startsWith("A check on the head of the settle's pull request #91") === true ? true : undefined), "the close's wait for the check of the settle", { read: () => run.stands()?.close?.says });
    expect(run.d["parts"].releaseClose.stays()).toEqual([{ is: "release", releaseId: 1 }]);
  });
});
