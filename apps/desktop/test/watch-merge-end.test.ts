// layer: daemon
// What the watch does once its call of a work item's merge has ended
// (`src/daemon/daemon-pull-request.ts`, #1641's M1 to M4, M7, M15 and M16):
// it reads the pull request again whatever the call answered, stores what that
// read says, asks no second merge before a read has answered, and has the next
// daemon read the pull request before any call. Every daemon runs on the world
// and the stand-in for `gh` of `watch-merge-cases.ts`, so no case reaches
// GitHub. The judgment and its sentences stand in `merge-end.test.ts`.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { VIEW_FIELDS } from "../src/daemon/github";
import { WATCH_ASKS_AGAIN } from "../src/daemon/merge-end";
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

  it("holds the pull request for the person where GitHub did not merge it, names the check the base's rules require that its head lacks, asks no second merge at the same head and checks, and drops the hold at a person's press that merges it (M2, M3, M16)", async () => {
    const rules = [{ type: "pull_request", parameters: { allowed_merge_methods: ["squash"] } }, { type: "required_status_checks", parameters: { required_status_checks: [{ context: "inspection" }, { context: "check", integration_id: 15368 }] } }];
    const w = await alone(["refuse-1", REFUSAL], ["rules", JSON.stringify(rules)]);
    const says = `${DID_NOT} The rules on release/x require \`check\`, of which GitHub lists no passed run at the head. ${WATCH_ASKS_AGAIN}`;
    expect(await heldAs(w, says)).toMatchObject({ state: "open", personHold: "call" });
    await readAgain(w, 7);
    expect([pull(w)?.held, pull(w)?.personHold, merges(w).length]).toEqual([says, "call", 1]);
    // A read that holds the merge for another reason is no wait for the person, and the hold stands again at the head and checks of the call.
    w.gh.set("running-1");
    await readAgain(w, 8);
    expect([pull(w)?.checks, pull(w)?.held === says, pull(w)?.personHold]).toEqual(["pending", false, undefined]);
    w.gh.unset("running-1");
    await readAgain(w, 9);
    expect([pull(w)?.held, pull(w)?.personHold, merges(w).length]).toEqual([says, "call", 1]);
    w.gh.unset("refuse-1");
    expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.first.id })).toMatchObject({ type: "pullRequestMerged", requestId: 1 });
    const stored = await merged(w);
    expect([stored?.held, stored?.personHold]).toEqual([undefined, undefined]);
  });

  it("says GitHub took the merge where the call ended with 0 and the pull request is open, with no wait for the person, and asks no second one at the same head and checks (M7)", async () => {
    const w = await alone(["took-1"]);
    expect((await heldAs(w, TOOK))?.personHold).toBeUndefined();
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
