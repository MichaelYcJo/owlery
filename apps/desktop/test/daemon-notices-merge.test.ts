// layer: daemon
// A merge a person gave Owlery that GitHub refuses while no window is
// connected, as a running daemon tells it (`src/daemon/daemon-notices.ts`,
// #1266 with #1641's M12): the watch asks the merge through the stand-in for
// `gh` of `watch-merge-cases.ts`, so nothing reaches GitHub, and hands the
// notice to a stand-in for the program that shows it. A client here is a
// window. Which refusals are told is held by `merge-left.test.ts` and
// `daemon-notices.test.ts`.
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { RECORD_FILE, workItemDirectory } from "../src/daemon/decision-record";
import { withDecision } from "../src/daemon/decision-record-text";
import type { PullRequest } from "../src/shared/protocol-github";
import { client } from "./chain-run";
import { noticeStandIn } from "./notice-stand-in";
import { CASE_MS, pause, until } from "./waits";
import { cleanups, urlOf, watching } from "./watch-merge-cases";

type Window = Awaited<ReturnType<typeof client>>;
const TOLD = { title: "First work", body: "GitHub did not merge the pull request" };
/** What a case waits for a hand that must not come: several gatherings. */
const NO_HAND = 600;

/** The daemon on two cleared work items whose merge the person gave it, with a window connected, past its first whole read, in which the checks of both ran, so no merge is asked yet. GitHub will refuse the first work item's. */
async function stood() {
  const folder = mkdtempSync(join(tmpdir(), "owlery-notices-merge-"));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  const program = noticeStandIn(folder);
  const options = { listsWaitMs: CASE_MS, prPollMs: 50, prRestPollMs: 50, noticeGatherMs: 100, noticeApartMs: 0, notifier: program.notifier };
  const w = await watching(
    (gh) => {
      gh.set("running-1");
      gh.set("running-2");
      gh.set("refuse-1", "GraphQL: no.");
    },
    {},
    null,
    true,
    options,
  );
  await readAgain(w.c);
  const stored = (): PullRequest | null | undefined => (JSON.parse(readFileSync(join(w.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; pullRequest: PullRequest | null }[] }[] }).repositories[0]!.workItems.find(({ id }) => id === w.first.id)?.pullRequest;
  /** Waits until the daemon stored the first pull request's merge as left to the person, or as not. */
  const isLeft = (left: boolean) => until(() => ((stored()?.personHold === "call") === left ? true : undefined), left ? "the merge left to the person" : "the hold taken away while the check runs");
  /** Has a read find the check running, which takes the hold away, and a later one find it passed, which sets it again. */
  const again = async (): Promise<void> => {
    w.gh.set("running-1");
    await isLeft(false);
    w.gh.unset("running-1");
    await isLeft(true);
  };
  /** Starts another daemon on what the one before stored, once that one closed. */
  const restarted = async () => {
    await w.d.close();
    return w.start({ gh: w.gh.gh, ...options });
  };
  return { ...w, program, stored, isLeft, again, restarted };
}

/** Has the window read the lists again, so the daemon's first whole read has ended: `listsWaitMs` stands past the case's own waits, so no answer comes before that end. */
async function readAgain(c: Window): Promise<void> {
  c.send({ type: "readLists", requestId: 1 });
  await c.message("done", (m) => m.requestId === 1);
}

/** Closes the window, and is over once its connection ended. */
async function leaves(c: Window): Promise<void> {
  const closed = new Promise<void>((resolve) => c.socket.once("close", () => resolve()));
  c.socket.close();
  await closed;
}

describe("a merge GitHub refuses, and the window (#1266, #1641)", () => {
  it("is handed to the program once while no window is connected, and named as told to a window that connects later, though its hold goes and comes again meanwhile", async () => {
    const s = await stood();
    await leaves(s.c);
    s.gh.unset("running-1");
    await until(() => (s.program.runs().length > 0 ? true : undefined), "the program's run");
    expect(s.program.said()).toEqual([[TOLD]]);
    await s.again();
    const later = await client(s.url, cleanups);
    const ready = await later.message("ready");
    expect(ready.notices).toBeUndefined();
    expect(ready.mergesLeftTold?.map(({ workItemId, refusal }) => [workItemId, (JSON.parse(refusal) as string[])[0]])).toEqual([[s.first.id, urlOf(1)]]);
    await leaves(later);
    // A wait that measures time on purpose: a second hand of the refusal would have come within it.
    await pause(NO_HAND, "no second hand of the refusal");
    expect(s.program.runs()).toHaveLength(1);
  });

  it("is handed to the program once while no window is connected where a heavy decision the person has not read holds it (#548, S21)", async () => {
    const s = await stood();
    const record = join(workItemDirectory(s.first.worktree, s.c.workItem(s.first.id)!.branch)!, RECORD_FILE);
    writeFileSync(record, withDecision(existsSync(record) ? readFileSync(record, "utf8") : "", { kind: "local", decided: "The drafts go to a file.", grounds: "The frame names no store.", heavy: "A later change moves every draft.", by: "crafter" }));
    await s.c.until(() => (s.c.workItem(s.first.id)?.decisions?.some(({ read }) => read === false) ? true : undefined));
    await leaves(s.c);
    s.gh.unset("running-1");
    await until(() => (s.program.runs().length > 0 ? true : undefined), "the program's run");
    expect(s.program.said()).toEqual([[{ ...TOLD, body: "A heavy decision waits for your read before the merge" }]]);
    // A wait that measures time on purpose: the reads that find the same hold again would have handed a second within it.
    await pause(NO_HAND, "no second hand of the hold");
    expect(s.program.runs()).toHaveLength(1);
  });

  it("is not told by the daemon where a window was sent it and then left, though its hold goes and comes again after that", async () => {
    const s = await stood();
    s.gh.unset("running-1");
    await s.c.until(() => (s.c.workItem(s.first.id)?.pullRequest?.personHold === "call" ? true : undefined));
    await leaves(s.c);
    await s.again();
    // A wait that measures time on purpose: a hand of the refusal the window was sent would have come within it.
    await pause(NO_HAND, "no hand of the refusal the window was sent");
    expect(s.program.runs()).toEqual([]);
  });

  it("is handed to the program once while no window is connected at a draft, though the hold goes and comes again, once more at another reason, and at no start of another daemon on the same hold (#2016, S1, S3)", async () => {
    const s = await stood();
    await leaves(s.c);
    const holds = (personHold: PullRequest["personHold"]) => until(() => (s.stored()?.personHold === personHold ? true : undefined), `the stored hold ${String(personHold)}`);
    const DRAFT = { ...TOLD, body: "The pull request is a draft, so its merge waits for you" };
    s.gh.set("draft-1");
    await until(() => (s.program.runs().length > 0 ? true : undefined), "the program's run");
    expect(s.program.said()).toEqual([[DRAFT]]);
    // The check still runs, so without the draft the merge waits for it and for nobody.
    s.gh.unset("draft-1");
    await holds(undefined);
    s.gh.set("draft-1");
    await holds("draft");
    s.gh.set("base-1", "release/y");
    await until(() => (s.program.runs().length > 1 ? true : undefined), "the program's second run");
    expect(s.program.said()).toEqual([[DRAFT], [{ ...TOLD, body: "Owlery does not merge into the pull request's base" }]]);

    const again = await client(await s.restarted(), cleanups);
    const ready = await again.message("ready");
    expect([ready.notices, again.workItem(s.first.id)?.pullRequest?.personHold]).toEqual([undefined, "into"]);
    await readAgain(again);
    await leaves(again);
    // A wait that measures time on purpose: the reads that find the hold again would have handed it within it.
    await pause(NO_HAND, "no hand of the hold the daemon before told");
    expect(s.program.runs()).toHaveLength(2);
  });
});
