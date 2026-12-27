// layer: daemon
// What the watch does once its call of a work item's merge has ended
// (`src/daemon/daemon-pull-request.ts`, #1641's M1 to M7, M15 and M16):
// it reads the pull request again whatever the call answered, stores what that
// read says, asks no second merge before a read has answered, and has the next
// daemon read the pull request before any call; and while no read has
// answered, it asks no other delegated merge into that base, until a read
// answers or the work item is archived. Every daemon runs on the world
// and the stand-in for `gh` of `watch-merge-cases.ts`, so no case reaches
// GitHub. The judgment and its sentences stand in `merge-end.test.ts`.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { VIEW_FIELDS } from "../src/daemon/github";
import { WATCH_ASKS_AGAIN } from "../src/daemon/merge-end";
import { NEXT_READ_SAYS } from "../src/daemon/merge-waits";
import type { PullRequest } from "../src/shared/protocol-github";
import { client } from "./chain-run";
import { cleanups, urlOf, watching } from "./watch-merge-cases";

type World = Awaited<ReturnType<typeof watching>>;
const REFUSAL = "GraphQL: Required status check \"check\" is expected.";
const DID_NOT = `Owlery's merge did not go through: gh pr merge exited with code 1: ${REFUSAL}`;
const UNREAD = "Owlery does not know whether GitHub merged the pull request, since its read after the merge failed, and reads it again: gh pr view exited with code 1: HTTP 502.";
const TOOK = "GitHub took Owlery's merge and holds the pull request open, as where a merge queue merges it later, so Owlery asks no second merge at this head and these checks.";
const VIEW = `pr view ${urlOf(1)} --json ${VIEW_FIELDS}`;

const pull = (w: World): PullRequest | null | undefined => w.c.workItem(w.first.id)?.pullRequest;
const heldAs = (w: World, held: string) => w.c.until(() => (pull(w)?.held === held ? pull(w) : undefined));
const merged = (w: World) => w.c.until(() => (pull(w)?.state === "merged" ? pull(w) : undefined));
/** The calls of the first work item's merge. */
const merges = (w: World): string[] => w.gh.calls().filter((line) => line.includes(` pr merge ${urlOf(1)} `));
/** Has the watch read again, and waits for the end of that turn. */
const readAgain = async (w: World, requestId: number): Promise<void> => {
  w.c.send({ type: "readLists", requestId });
  await w.c.message("done", (m) => m.requestId === requestId);
};
/** The watch on a world whose second pull request's check runs, so the first's merge alone is owed. */
const alone = (...flags: [string, string?][]) =>
  watching((gh) => {
    gh.set("running-2");
    for (const [name, text] of flags) gh.set(name, text);
  });

describe("the end of the watch's merge (#1641)", () => {
  it("stores the pull request merged, with no hold, where the call failed and the read after it says GitHub merged it (M1)", async () => {
    const w = await alone(["cut-1"]);
    const stored = await merged(w);
    expect([stored?.held, stored?.personHold, merges(w).length]).toEqual([undefined, undefined, 1]);
    // The read after the call stored it, and no later read of the watch.
    expect(w.callsIn(w.first).filter((line) => line === VIEW)).toHaveLength(2);
  });

  it("holds the pull request for the person where GitHub did not merge it, names the check the base's rules require that its head lacks, asks no second merge at the same head and checks, and keeps the hold through a person's press that GitHub refuses too, and drops it at one that merges it (M2, M3, M16)", async () => {
    const rules = [{ type: "pull_request", parameters: { allowed_merge_methods: ["squash"] } }, { type: "required_status_checks", parameters: { required_status_checks: [{ context: "inspection" }, { context: "check", integration_id: 15368 }] } }];
    const w = await alone(["refuse-1", REFUSAL], ["rules", JSON.stringify(rules)]);
    const says = `${DID_NOT} The rules on release/x require \`check\`, of which GitHub lists no passed run at the head. ${WATCH_ASKS_AGAIN}`;
    expect(await heldAs(w, says)).toMatchObject({ state: "open", personHold: "call" });
    // The lists the daemon sends have the line wait for the person (M10).
    expect(w.c.workItem(w.first.id)?.state).toEqual({ is: "waiting", why: "merge", since: null });
    await readAgain(w, 7);
    expect([pull(w)?.held, pull(w)?.personHold, merges(w).length]).toEqual([says, "call", 1]);
    // A read that holds the merge for another reason is no wait for the person, and the hold stands again at the head and checks of the call.
    w.gh.set("running-1");
    await readAgain(w, 8);
    expect([pull(w)?.checks, pull(w)?.held === says, pull(w)?.personHold]).toEqual(["pending", false, undefined]);
    w.gh.unset("running-1");
    await readAgain(w, 9);
    expect([pull(w)?.held, pull(w)?.personHold, merges(w).length]).toEqual([says, "call", 1]);
    // A press GitHub refuses too leaves the hold as it stood in every list, so the line does not leave the person and come back.
    const from = w.c.messages.length;
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 2, workItemId: w.first.id })).toEqual({ type: "error", requestId: 2, message: `GitHub did not merge pull request #1: gh pr merge exited with code 1: ${REFUSAL}` });
    await readAgain(w, 10);
    const lists = w.c.messages.slice(from).flatMap((m) => (m.type === "inbox" ? m.workItems : [])).filter(({ id }) => id === w.first.id);
    expect(lists.length).toBeGreaterThan(0);
    expect(new Set(lists.map(({ pullRequest }) => JSON.stringify([pullRequest?.held, pullRequest?.personHold])))).toEqual(new Set([JSON.stringify([says, "call"])]));
    w.gh.unset("refuse-1");
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id })).toMatchObject({ type: "pullRequestMerged", requestId: 1 });
    const stored = await merged(w);
    expect([stored?.held, stored?.personHold]).toEqual([undefined, undefined]);
  });

  it("drops the hold at a person's press whose own read finds the pull request at another head, which that press refuses to merge (M16)", async () => {
    const w = await alone(["refuse-1", REFUSAL]);
    await heldAs(w, `${DID_NOT} ${WATCH_ASKS_AGAIN}`);
    await readAgain(w, 7);
    w.gh.set("head-1", "b".repeat(40));
    const answer = await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id });
    expect(answer).toMatchObject({ type: "error", message: expect.stringContaining("The head of pull request #1 on GitHub is bbbbbbb") as string });
    const read = await w.c.until(() => (pull(w)?.head === "b".repeat(40) ? pull(w) : undefined));
    expect([read?.held, read?.personHold]).toEqual([NEXT_READ_SAYS, undefined]);
  });

  it("says GitHub took the merge where the call ended with 0 and the pull request is open, with no wait for the person, and asks no second one at the same head and checks (M7)", async () => {
    const w = await alone(["took-1"]);
    expect((await heldAs(w, TOOK))?.personHold).toBeUndefined();
    // GitHub's merge queue has the pull request, as the stand-in answers the read of it (`watch-merge-persons.test.ts` holds its other answers).
    await readAgain(w, 7);
    expect([pull(w)?.held, merges(w).length]).toEqual([TOOK, 1]);
  });

  it.each([
    ["merged it", [["cut-1"]], undefined, undefined],
    ["did not merge it", [["refuse-1", REFUSAL]], `${DID_NOT} ${WATCH_ASKS_AGAIN}`, "call"],
    ["took it and holds it open", [["took-1"]], TOOK, undefined],
  ] as const)("says that Owlery does not know while no read answers after the call, asks no second merge, and judges the first read that answers with how the call ended, where GitHub %s (M4)", async (_, flags, held, personHold) => {
    const w = await alone(["lost-1"], ...(flags as readonly (readonly [string, string?])[]).map(([name, text]): [string, string?] => [name, text]));
    expect(await heldAs(w, UNREAD)).toMatchObject({ state: "open" });
    expect(pull(w)?.personHold).toBeUndefined();
    await readAgain(w, 7);
    expect([pull(w)?.held, pull(w)?.failure, merges(w).length]).toEqual([UNREAD, "gh pr view exited with code 1: HTTP 502", 1]);
    w.gh.unset("view-fails-1");
    w.c.send({ type: "readLists", requestId: 8 });
    const read = held === undefined ? await merged(w) : await heldAs(w, held);
    expect([read?.held, read?.personHold]).toEqual([held, personHold]);
    await readAgain(w, 9);
    expect(merges(w)).toHaveLength(1);
  });

  it("reads the pull request again after the shorter wait while Owlery does not know what became of its merge (M4)", async () => {
    const w = await watching((gh) => ["running-2", "lost-1", "took-1"].forEach((name) => gh.set(name)), {}, null, true, { prPollMs: 100 });
    await heldAs(w, UNREAD);
    const views = (): number => w.callsIn(w.first).filter((line) => line === VIEW).length;
    const from = views();
    await w.c.until(() => (views() >= from + 2 ? true : undefined));
    w.gh.unset("view-fails-1");
    await heldAs(w, TOOK);
    expect(merges(w)).toHaveLength(1);
  });

  it("answers a person's press that GitHub merged the pull request already, while Owlery does not know what became of its own merge (M16)", async () => {
    const w = await alone(["lost-1"], ["cut-1"]);
    await heldAs(w, UNREAD);
    w.gh.unset("view-fails-1");
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id })).toEqual({ type: "error", requestId: 1, message: "Pull request #1 merged already." });
    expect([(await merged(w))?.held, merges(w).length]).toEqual([undefined, 1]);
  });

  /** The hold of the second work item while no read has said what became of the first's merge. */
  const WAITS = 'Owlery has not read what became of its merge of the work item "First work" into release/x, so it asks no other merge into release/x until GitHub answers for that pull request or that work item is archived. "Merge" in the work item\'s view asks at once.';
  /** Both merges owed, the first's end not read: GitHub made it, and answers for the second pull request alone. */
  const unreadFirst = async (more: Partial<DaemonOptions> = {}) => {
    const w = await watching((gh) => {
      gh.set("lost-1");
      gh.set("cut-1");
      gh.set("behind", "0");
    }, {}, null, true, more);
    const other = () => w.c.workItem(w.second.id)?.pullRequest;
    const others = () => w.gh.calls().filter((line) => line.includes(` pr merge ${urlOf(2)} `)).length;
    await heldAs(w, UNREAD);
    await w.c.until(() => (other()?.held === WAITS ? true : undefined));
    await readAgain(w, 7);
    expect([other()?.held, other()?.personHold, others(), merges(w).length]).toEqual([WAITS, undefined, 0, 1]);
    return { w, other, others };
  };

  it("asks no other merge a person gave it into the base while no read says what became of the first, whose hold names that work item, and asks it once a read of the first has answered, with no wait for the second's own next read, a minute away (M5)", async () => {
    const { w, other, others } = await unreadFirst({ prPollMs: 100 });
    w.gh.unset("view-fails-1");
    await merged(w);
    await w.c.until(() => (other()?.state === "merged" ? true : undefined));
    expect([others(), merges(w).length]).toEqual([1, 1]);
  });

  it("holds the base no more once the first work item is archived, though GitHub never answers for its pull request, and merges the second at its next read (M5)", async () => {
    const { w, other, others } = await unreadFirst();
    expect(await w.c.asked({ type: "archiveWorkItem", requestId: 2, id: w.first.id, running: { panes: [], headless: [] } })).toMatchObject({ type: "done" });
    w.c.send({ type: "readLists", requestId: 8 });
    await w.c.until(() => (other()?.state === "merged" ? true : undefined));
    expect([others(), merges(w).length]).toEqual([1, 1]);
  });

  it("does not hold a person's press of Merge on another pull request into the base (M5)", async () => {
    const { w, others } = await unreadFirst();
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.second.id })).toMatchObject({ type: "pullRequestMerged", requestId: 1 });
    expect(others()).toBe(1);
  });

  it("stores nothing of a merge the daemon's close ended, and has the next daemon read the pull request before any call, which asks no second merge of one GitHub merged meanwhile (M15)", async () => {
    const w = await alone(["merge-held"]);
    await w.c.until(() => (merges(w).length === 1 ? true : undefined));
    await w.d.close();
    const store = JSON.parse(readFileSync(join(w.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; pullRequest: PullRequest | null }[] }[] };
    const stored = store.repositories[0]!.workItems.find(({ id }) => id === w.first.id)?.pullRequest;
    expect([stored?.state, stored?.readAt, stored?.held, stored?.personHold]).toEqual(["open", 1, undefined, undefined]);
    // GitHub makes the merge after the daemon's end.
    w.gh.set("merged-1");
    const from = w.callsIn(w.first).length;
    const c = await client(await w.start({ gh: w.gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    await c.until(() => (c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect([w.callsIn(w.first)[from], merges(w).length]).toEqual([VIEW, 1]);
  });
});
