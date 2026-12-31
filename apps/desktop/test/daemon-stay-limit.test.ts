// layer: daemon
// How a running daemon with no client ends once waits alone have kept it for
// the six hours (`src/daemon/daemon-clients.ts#ClientsSubject.idled`, #2049
// S10, S13 and S18 to S20), here for merges and releases a person gave Owlery,
// over real git and a stand-in for `gh`: the last read before that end, and
// what the person is told, by a stand-in for the program that shows notices.
// The words of each notice are `stay.test.ts`'s, from values, and how notices
// are grouped is `daemon-notices.test.ts`'s. The same end for a check, of which
// nobody is told, is in `daemon-stay.test.ts`, and for one release's close in
// `daemon-stay-release.test.ts`.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { RELEASES_FILE } from "../src/daemon/releases";
import { STAY_LIMIT_MS, STOPPED_WAITING } from "../src/daemon/stay";
import { releaseMergeWords } from "../src/shared/protocol-release";
import { client } from "./chain-run";
import { NOW, head } from "./chain-work-item";
import { closeOf, heldRelease } from "./held-release";
import { answersEach, noticeStandIn } from "./notice-stand-in";
import { removeFolder } from "./remove-folder";
import { exit, leaves, NO_EXIT, NO_READ, RUNS, type Run, staying, stored } from "./stay-merges";
import { pause, until } from "./waits";
import { cleanups, delegated, watching } from "./watch-merge-cases";

/** What the stand-in for the program that shows notices does where it shows nothing until the file `shown` stands beside it. */
const HELD = `while [ ! -e "$(dirname "$0")/shown" ] && [ -e "$0" ]; do sleep 0.02; done; ${answersEach("shown")}`;
/** That stand-in, in a folder of its own, which the case's end removes. */
function shows(then?: string) {
  const folder = mkdtempSync(join(tmpdir(), "owlery-stay-merge-"));
  cleanups.push(() => removeFolder(folder));
  return { folder, program: noticeStandIn(folder, then) };
}

describe("a daemon with no client whose waits reached their limit (#2049)", () => {
  it("makes at the last read a merge that came to be owed while the Mac slept, and ends at the limit where one is not, which alone the person is told of, before the daemon asks to exit (S10, S13)", async () => {
    const { program, folder } = shows(HELD);
    const { exits, clock, options } = staying({ prPollMs: NO_READ, prRestPollMs: NO_READ, notifier: program.notifier });
    const w = await watching(({ set }) => set("runs", RUNS), {}, null, true, options);
    await leaves(w, w.first.id, w.second.id);
    // No read is under way as GitHub's answers change, so the last read alone gives them.
    await until(() => (w.d["parts"].pullRequest.watching === undefined ? true : undefined), "the end of the reads the client's hello asked for");
    w.gh.set("behind", "0");
    w.gh.set(`checks-${String(w.second.id)}`, "[]");
    w.gh.unset("runs");
    clock.now += STAY_LIMIT_MS;
    await until(() => (program.runs().length > 0 && stored(w)[0] === "merged" ? true : undefined), "the last read's merge, and the program's run as the daemon ends", { read: () => [stored(w), program.said()] });
    // A wait that measures time on purpose: an exit that waits for no program would have come within it.
    await pause(NO_EXIT, "no exit while the program shows the notice");
    expect([exits, stored(w)]).toEqual([[], ["merged", "open"]]);
    writeFileSync(join(folder, "shown"), "");
    await exit(w, exits);
    // The last read also finds the workflow run of each head over, which finishes both, and says so beside the wait that stopped.
    const told = program.runs().flat().filter(({ body }) => body !== "Finished");
    expect([exits, told.map(({ title, body }) => ({ title, body }))]).toEqual([["wait limit"], [{ title: w.second.title, body: STOPPED_WAITING.merge }]]);
    expect(told.map(({ id }) => id.split(":")[3])).toEqual([`work-item/${String(w.second.id)}`]);
  });

  /** Ends the daemon's stay for the merges of both work items at the limit, with the program for notifications given, the first work item muted where the case says, and gives the lines the daemon wrote to its log of what was not shown. */
  async function endsAtLimit(notifier: DaemonOptions["notifier"], muted: boolean): Promise<string[]> {
    const { exits, clock, options } = staying({ prPollMs: NO_READ, prRestPollMs: NO_READ, notifier });
    const w = await watching(({ set }) => set("runs", RUNS), {}, null, true, options);
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    cleanups.push(() => log.mockRestore());
    if (muted) expect(await w.c.asked({ type: "setWorkItem", requestId: 7, id: w.first.id, muted })).toMatchObject({ type: "done" });
    await leaves(w, w.first.id, w.second.id);
    clock.now += STAY_LIMIT_MS;
    await exit(w, exits);
    expect(exits).toEqual(["wait limit"]);
    return log.mock.calls.map(([line]) => String(line)).filter((line) => line.startsWith("notifications not shown"));
  }

  it("ends at the limit with nothing told of a muted work item's merge, and where the program fails, which the log says (S18, S19)", async () => {
    const { program } = shows("exit 3");
    expect(await endsAtLimit(program.notifier, true)).toEqual(["notifications not shown, 1 of 1: its program ended with no answer (exit code 3)"]);
    expect(program.said()).toEqual([[{ title: "Second work", body: STOPPED_WAITING.merge }]]);
  });

  it("ends at the limit in a daemon that was given no program that shows notices, which the log says (S19)", async () => {
    expect(await endsAtLimit(undefined, false)).toEqual(["notifications not shown, the daemon was given no program that shows them"]);
  });

  it("tells two merges and the two releases that wait beside them as one notification that counts them, where all four stand at the limit (S20)", async () => {
    const { program } = shows();
    const { exits, clock, options } = staying({ prPollMs: NO_READ, prRestPollMs: NO_READ, releaseClose: true, releaseCloseMs: NO_READ, notifier: program.notifier });
    // Each release has merged into `main` and waits for its tag, and GitHub answers no read of its pull request, so neither close goes on.
    const w = await delegated(({ set }) => ["behind", "view-fails-80"].forEach((name) => set(name, "0")));
    w.gh.set("runs", RUNS);
    const release = heldRelease({ close: closeOf({ mergeCommit: head(w.made.repo) }) });
    const releases = [1, 2].map((id) => ({ ...release, id, version: `0.${String(id)}.0`, branch: `release/${String(id)}`, answers: { ...release.answers, releaseMerge: { by: "owlery" as const, words: releaseMergeWords("owlery", "main"), at: NOW } } }));
    writeFileSync(join(w.runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 3, releases }), { mode: 0o600 });
    const started = await w.start({ gh: w.gh.gh, ...options });
    const c = await client(started, cleanups);
    await c.message("ready");
    const run: Run = { d: started.d, c, runDir: w.runDir };
    await until(() => (started.d["parts"].releaseClose.stays().every((wait) => "unsettled" in wait) ? true : undefined), "the read of each close, which GitHub does not answer");
    await leaves(run, 1, 2);
    expect(started.d["parts"].releaseClose.stays().map(({ is }) => is)).toEqual(["release", "release"]);
    clock.now += STAY_LIMIT_MS;
    await exit(run, exits);
    expect([exits, program.said()]).toEqual([["wait limit"], [[{ title: "Owlery", body: "Owlery stopped waiting for 2 merges and 2 releases in the background after six hours. Open Owlery to go on" }]]]);
  });
});
