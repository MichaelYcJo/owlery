// layer: daemon
// A merge the person delegated over a decision they reversed that is not heavy
// (#2048 S13 to S15; #2037 S17): it waits for the commit of the reversal, then for the
// inspection that commit lapsed, and where a new inspection cleared a head that
// still holds the reversal, on a route with no fix pass, for the person. The
// cases run on the world of `heavy-merge-cases.ts` with its stand-in for `gh`.
// What is counted of the two records stands in `pull-request-watch.test.ts`,
// a commit of a reversal that git refuses over daemons that start again in
// `watch-merge-waits.test.ts`, and the fix pass that "New inspection" runs on a
// reversal in `chain-judgments.test.ts`.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { judgedRoutingText, routingText } from "../src/daemon/chain/routing";
import { reversalUnansweredSays } from "../src/daemon/chain/says";
import { withDecision, withReversal } from "../src/daemon/decision-record-text";
import { declaredBranch } from "../src/daemon/routing-declaration";
import { roundRecord } from "./chain-roles";
import { client } from "./chain-run";
import { head } from "./chain-work-item";
import { type World, committed } from "./heavy-merge-cases";
import { noticeStandIn } from "./notice-stand-in";
import { git } from "./repositories";
import { REFUSES, SIGNER_REFUSES, signsThrough } from "./signing-program";
import { pause, until } from "./waits";
import { BASE, cleanups } from "./watch-merge-cases";

const LAPSED = "No inspection is cleared at the pull request's head, so Owlery does not merge it until one is.";
/** A record whose one decision is not heavy, and the same one reversed. */
const MADE = withDecision("", { kind: "local", decided: "The drafts go to a file.", grounds: "The frame names no store.", by: "crafter" });
const REVERSED = withReversal(MADE, 1, "Keep them in the store.");
type Window = Awaited<ReturnType<World["window"]>>;

/** Has the daemon read each pull request again until the first one's hold is as `is` says. */
async function readUntil(c: Window, is: () => boolean): Promise<void> {
  for (let requestId = 100; !is(); requestId += 1) expect(await c.asked({ type: "readLists", requestId })).toEqual({ type: "done", requestId });
}

describe("a delegated merge over a decision the person reversed that is not heavy (#2048)", () => {
  it("waits while no commit holds the reversal, for the person only where git refuses that commit, and then for the inspection the commit lapsed (S13)", async () => {
    const w = await committed(["running-2"], (record) => writeFileSync(record, MADE));
    const signsNoMore = signsThrough(w.at.folder, REFUSES);
    writeFileSync(w.at.record, REVERSED);
    const c = await w.window();
    await c.until(() => (w.hold(c).personHold === "commit" || w.merges().length > 0 ? true : undefined));
    expect(w.merges()).toEqual([]);
    expect(w.hold(c).held).toContain(`waits for the commit of your reversal of 1 decision, which was not made: ${SIGNER_REFUSES}.`);
    signsNoMore();
    await c.until(() => (git(w.first.worktree, "log", "-1", "--format=%s").startsWith("chore: record the person's reversal of decision 1") ? true : undefined));
    await readUntil(c, () => w.hold(c).held === LAPSED);
    expect([w.hold(c).personHold, w.merges()]).toEqual([undefined, []]);
  });

  it.each<[string, (text: string) => string]>([
    ["a line of a pane's session", (text) => `${text}A note.\n`],
    ["a judgment of the route the orchestrator did not make", (text) => judgedRoutingText(text, { route: "direct", grounds: "One line.", look: null }, null, "2026-12-30")],
  ])("waits for the inspection the commit lapsed, and for nothing of the person's, where that commit left out a routing that holds %s, with the branch read by no pass (#2037 S17)", async (_left, edits) => {
    const w = await committed(["running-2"], (record) => {
      const routing = join(dirname(record), "routing.md");
      const left = routingText(basename(dirname(record)), declaredBranch(readFileSync(routing, "utf8"))!, "2026-12-29", null, { route: "left", destination: "merge", answered: "2026-12-29" });
      writeFileSync(routing, judgedRoutingText(left, { route: "inspection", grounds: "One file.", look: null }, head(dirname(record)), "2026-12-29"));
      git(dirname(record), "add", "--", routing);
      writeFileSync(record, MADE);
    });
    const routing = join(w.at.folder, "routing.md");
    const c = await w.window({ commitPollMs: 60_000 });
    await c.until(() => (c.workItem(w.first.id)?.inspection?.state === "cleared" ? true : undefined));
    const edited = edits(readFileSync(routing, "utf8"));
    writeFileSync(routing, edited);
    expect(await c.asked({ type: "reverseDecision", requestId: 1, workItemId: w.first.id, decisionId: 1, message: "Keep them." })).toEqual({ type: "done", requestId: 1 });
    await c.until(() => (c.workItem(w.first.id)?.inspection?.state === "lapsed" ? true : undefined));
    expect(git(w.first.worktree, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n").filter((line) => line !== "")).toEqual(["chore: record the person's reversal of decision 1", w.at.path]);
    await readUntil(c, () => w.hold(c).held === LAPSED);
    expect([w.hold(c).personHold, c.workItem(w.first.id)?.wordOwed, w.merges(), readFileSync(routing, "utf8")]).toEqual([undefined, null, [], edited]);
  });

  it("waits for a new inspection where the branch's head holds the reversal on a route with a review (S14)", async () => {
    const w = await committed(["running-1", "running-2"], (record) => {
      const routing = join(dirname(record), "routing.md");
      writeFileSync(routing, readFileSync(routing, "utf8").replace(/^\| Review \|.*$/mu, "| Review | through the review chain |"));
      // The route owes a round, so the inspection stands cleared only over a record of one.
      const rounds = join(dirname(record), "trail", "rounds");
      mkdirSync(rounds, { recursive: true });
      writeFileSync(join(rounds, "round-1.md"), roundRecord(`# Review round 1: ${basename(dirname(record))}`, `${head(dirname(record))} against ${BASE}`));
      git(dirname(record), "add", "--", routing, rounds);
      writeFileSync(record, MADE);
    });
    const c = await w.window();
    await c.until(() => (c.workItem(w.first.id)?.inspection?.state === "cleared" ? true : undefined));
    expect(await c.asked({ type: "reverseDecision", requestId: 1, workItemId: w.first.id, decisionId: 1, message: "Keep them." })).toEqual({ type: "done", requestId: 1 });
    await c.until(() => (git(w.first.worktree, "log", "-1", "--format=%s").startsWith("chore: record the person's reversal of decision 1") ? true : undefined));
    w.gh.unset("running-1");
    await readUntil(c, () => w.hold(c).held === LAPSED);
    expect([w.hold(c).personHold, w.merges(), c.workItem(w.first.id)?.inspection?.state]).toEqual([undefined, [], "lapsed"]);
  });

  it("waits for the person where the inspection cleared a head that holds the reversal, says the two ways on, and is told once over a further read and a daemon that starts again (S15)", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-reversal-merge-"));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    const program = noticeStandIn(folder);
    const tells = { noticeGatherMs: 50, noticeApartMs: 0, notifier: program.notifier, prPollMs: 100, prRestPollMs: 100 };
    const w = await committed(["running-1", "running-2"], (record) => writeFileSync(record, REVERSED));
    const d = await w.start({ gh: w.gh.gh, ...tells });
    // The daemon tells what a list holds that the one before did not, once its first whole read ended, and while no window is connected.
    const first = await client(d, cleanups);
    await first.message("ready");
    expect(await first.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    const closed = new Promise<void>((over) => first.socket.once("close", () => over()));
    first.socket.close();
    await closed;
    w.gh.unset("running-1");
    await until(() => (program.said().length > 0 ? true : undefined), "the notice of the hold");
    expect(w.merges()).toEqual([]);
    const reads = () => w.gh.calls().filter((call) => call.includes(" pr view ")).length;
    const from = reads();
    await until(() => (reads() > from + 4 ? true : undefined), "further reads of the pull requests");
    await d.d.close();
    const c = await w.window(tells);
    await c.until(() => (w.hold(c).personHold === "reversal" ? true : undefined));
    expect(w.hold(c).held).toBe(reversalUnansweredSays(1));
    expect(c.workItem(w.first.id)).toMatchObject({ pullRequest: { heldForPerson: true }, state: { is: "waiting", why: "merge" } });
    await pause(400, "no second notice of the hold");
    expect(program.said().flat()).toEqual([{ title: "First work", body: "No fix pass answered your reversal, so the merge waits for you" }]);
    expect(w.merges()).toEqual([]);
  });
});
