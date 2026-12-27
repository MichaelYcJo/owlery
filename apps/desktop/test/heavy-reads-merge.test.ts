// layer: daemon
// A merge the person delegated, held on a heavy decision until a window
// reports that the person read it (`src/daemon/heavy-reads.ts`, #548), on the
// world of `watch-merge-cases.ts` with its stand-in for `gh`. A client here
// is a window, and a daemon here reads GitHub again only at a `readLists` or
// where a report makes a read due, so a merge without either would be the
// report's own. What a report records stands in `heavy-reads.test.ts`, and
// that the judgment right before the call counts by it in `merge-ask.test.ts`.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { heavyUnreadSays, recordRefusedSays } from "../src/daemon/chain/says";
import { RECORD_FILE, workItemDirectory } from "../src/daemon/decision-record";
import { withDecision, withStep } from "../src/daemon/decision-record-text";
import { HEAVY_READS_FILE } from "../src/daemon/heavy-reads";
import { NEXT_READ_SAYS } from "../src/daemon/merge-waits";
import { client } from "./chain-run";
import { head } from "./chain-work-item";
import { git } from "./repositories";
import { CASE_MS, pause } from "./waits";
import { cleanups, urlOf, watching } from "./watch-merge-cases";

type World = Awaited<ReturnType<typeof watching>>;
type Window = World["c"];

const UNREAD_1 = heavyUnreadSays({ heavy: 1, steps: 0 });
/** Every wait of the watch stands past the case, and a `readLists` is answered only once the read it asked for has ended. */
const SLOW = { listsWaitMs: CASE_MS, prPollMs: CASE_MS, prRestPollMs: CASE_MS };

/** The daemon on the two cleared work items whose merge the person gave it, past its first read, in which each one's check ran, so it judged no record yet. The record of the first then gains the heavy decisions given by their texts, and a step where `step` is set, which the daemon has read. */
async function holding(decisions: string[], step = false) {
  const w = await watching((gh) => ["running-1", "running-2"].forEach((flag) => gh.set(flag)), {}, null, true, SLOW);
  await readAgain(w.c);
  const record = join(workItemDirectory(w.first.worktree, w.c.workItem(w.first.id)!.branch)!, RECORD_FILE);
  let text = existsSync(record) ? readFileSync(record, "utf8") : "";
  for (const decided of decisions) text = withDecision(text, { kind: "local", decided, grounds: "The frame names no store.", heavy: "A later change moves every draft.", by: "crafter" });
  if (step) text = withStep(text, { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" });
  writeFileSync(record, text);
  await w.c.until(() => (heavyOf(w.c, w).length === decisions.length && (w.c.workItem(w.first.id)?.steps?.length ?? 0) === (step ? 1 : 0) ? true : undefined));
  return w;
}

const heavyOf = (c: Window, w: World) => (c.workItem(w.first.id)?.decisions ?? []).filter(({ heavy }) => typeof heavy === "string");
/** What a window that showed the decisions of the first work item reports, all of them or those `only` names by their text. */
const report = (c: Window, w: World, only?: string) => ({ type: "decisionsRead", workItemId: w.first.id, decisions: heavyOf(c, w).filter(({ says }) => only === undefined || says === only).map(({ id, says, heavy }) => ({ id, says, heavy })) });
const merges = (w: World): string[] => w.gh.calls().filter((call) => call.includes(` pr merge ${urlOf(w.first.id)} `));
const readsFile = (w: World) => join(w.runDir, HEAVY_READS_FILE);

let asks = 100;
/** Has the daemon read every pull request again, and is over once it has. */
async function readAgain(c: Window): Promise<void> {
  asks += 1;
  expect(await c.asked({ type: "readLists", requestId: asks })).toEqual({ type: "done", requestId: asks });
}

/** What the lists say of the first work item's hold: the person's hold, its sentence and the line's state and row. */
const line = (c: Window, w: World) => {
  const item = c.workItem(w.first.id);
  return { personHold: item?.pullRequest?.personHold, held: item?.pullRequest?.held, is: item?.state?.is, why: item?.state?.why };
};

describe("a delegated merge and the person's read of a heavy decision (#548)", () => {
  it("is held on a decision a window only listed, with a line that waits for the person, though that window says the person looked, as a window of an earlier build does (S1, S13, S19)", async () => {
    const w = await holding(["The drafts go to a file."]);
    w.gh.unset("running-1");
    w.c.send({ type: "looked" });
    await readAgain(w.c);
    expect([heavyOf(w.c, w).map(({ read }) => read), line(w.c, w), merges(w)]).toEqual([[false], { personHold: "read", held: UNREAD_1, is: "waiting", why: "merge" }, []]);
    w.c.send({ type: "looked" });
    await readAgain(w.c);
    expect([merges(w), existsSync(readsFile(w))]).toEqual([[], false]);
  });

  it("is asked at once where a window reports the read, whose lists hold no wait for the person before GitHub answers, and the read writes nothing in the worktree (S2, S6, S22)", async () => {
    const w = await holding(["The drafts go to a file."]);
    w.gh.unset("running-1");
    await readAgain(w.c);
    expect(line(w.c, w).personHold).toBe("read");
    const tree = () => [head(w.first.worktree), git(w.first.worktree, "status", "--porcelain")];
    const before = tree();
    w.gh.set("view-held-1");
    w.c.send(report(w.c, w));
    await w.c.until(() => (heavyOf(w.c, w)[0]?.read === true ? true : undefined));
    const after = line(w.c, w);
    expect([after.personHold, after.held, after.why === "merge", merges(w), tree()]).toEqual([undefined, NEXT_READ_SAYS, false, [], before]);
    w.gh.set("view-released-1");
    await w.c.until(() => (merges(w).length === 1 ? true : undefined));
  });

  it("is held on what is left unread where a report names one decision of two, and says how many, though GitHub does not answer", async () => {
    const w = await holding(["The drafts go to a file.", "The page keeps its address."]);
    w.gh.unset("running-1");
    await readAgain(w.c);
    expect(line(w.c, w).held).toBe(heavyUnreadSays({ heavy: 2, steps: 0 }));
    // GitHub answers no read from here on, so the sentence of the last one would stand with its count.
    w.gh.set("view-fails-1");
    w.c.send(report(w.c, w, "The drafts go to a file."));
    await w.c.until(() => (line(w.c, w).held === UNREAD_1 ? true : undefined));
    expect([heavyOf(w.c, w).map(({ read }) => read), line(w.c, w).personHold, merges(w)]).toEqual([[true, false], "read", []]);
  });

  it("holds each read once where two windows report it, and nothing of a report that names no such decision or work item, which gets no answer (S11, S18)", async () => {
    const w = await holding(["The drafts go to a file."]);
    w.gh.unset("running-1");
    const other = await client(w.url, cleanups);
    await other.message("ready");
    const good = report(w.c, w);
    const [read] = good.decisions;
    for (const bad of [{ ...good, workItemId: 999 }, { ...good, decisions: [{ ...read, says: "Another." }] }, { type: "decisionsRead", workItemId: w.first.id }]) other.send(bad);
    await readAgain(other);
    expect([line(other, w).personHold, existsSync(readsFile(w)), merges(w)]).toEqual(["read", false, []]);
    w.c.send(good);
    other.send(good);
    await w.c.until(() => (merges(w).length === 1 ? true : undefined));
    await readAgain(other);
    expect(JSON.parse(readFileSync(readsFile(w), "utf8"))).toEqual({ workItems: [{ id: w.first.id, decisions: [read] }] });
    expect(other.messages.filter(({ type }) => type === "error")).toEqual([]);
  });

  it("is held while the reader refuses a block of decisions.md, names the line and why, and is judged again at once where the text is mended or taken out, and at no other write of the record (S25, S26)", async () => {
    const w = await holding([]);
    const record = join(workItemDirectory(w.first.worktree, w.c.workItem(w.first.id)!.branch)!, RECORD_FILE);
    const before = existsSync(record) ? readFileSync(record, "utf8") : "";
    writeFileSync(record, `${before}\n\`\`\`aicd\ndecision: 90 chosen\ngrounds: None names it.\nheavy: A later change moves every draft.\n\`\`\`\n`);
    await w.c.until(() => (w.c.workItem(w.first.id)?.unread?.length === 1 ? true : undefined));
    w.gh.unset("running-1");
    await readAgain(w.c);
    const [refused] = w.c.workItem(w.first.id)!.unread;
    expect([line(w.c, w), merges(w)]).toEqual([{ personHold: "record", held: recordRefusedSays([refused!]), is: "waiting", why: "merge" }, []]);
    // A step written below the block costs no read of GitHub.
    const reads = () => w.gh.calls().filter((call) => call.includes(` pr view ${urlOf(w.first.id)} `)).length;
    const read = reads();
    writeFileSync(record, withStep(readFileSync(record, "utf8"), { does: "File one follow-up issue for each open `should` of round 1 that goes to one: round-1#1.", how: "File an issue.", grounds: "Filing an issue leaves the machine.", by: "owlery" }));
    await w.c.until(() => (w.c.workItem(w.first.id)?.steps?.length === 1 ? true : undefined));
    await pause(500, "a read of GitHub that the write would have made due");
    expect(reads()).toBe(read);
    // Mended, the block is a heavy decision like any other, which waits for its read.
    writeFileSync(record, readFileSync(record, "utf8").replace("decision: 90 chosen\n", "decision: 90 chosen\ndecided: The drafts go to a file.\n").replace("moves every draft.\n", "moves every draft.\nstate: decided\n"));
    await w.c.until(() => (line(w.c, w).personHold === "read" ? true : undefined));
    expect([heavyOf(w.c, w).length, merges(w)]).toEqual([1, []]);
    writeFileSync(record, before);
    await w.c.until(() => (merges(w).length === 1 ? true : undefined));
  });

  it("leaves no read of a work item the person deletes", async () => {
    const w = await holding(["The drafts go to a file."]);
    w.c.send(report(w.c, w));
    await w.c.until(() => (heavyOf(w.c, w)[0]?.read === true ? true : undefined));
    expect(existsSync(readsFile(w))).toBe(true);
    const loss = await w.c.asked({ type: "readLoss", requestId: 1, id: w.first.id });
    const stamp = loss.type === "workItemLoss" ? loss.loss.stamp : "";
    expect(await w.c.asked({ type: "deleteWorkItem", requestId: 2, id: w.first.id, stamp, force: true, running: { panes: [], headless: [] } })).toMatchObject({ type: "done" });
    expect(JSON.parse(readFileSync(readsFile(w), "utf8"))).toEqual({ workItems: [] });
  });

  it("is held by a daemon that finds the decision in the last look alone, and is not by one that finds the read (S8)", async () => {
    const w = await holding(["The drafts go to a file."]);
    w.c.send({ type: "looked" });
    await readAgain(w.c);
    expect((JSON.parse(readFileSync(join(w.runDir, "last-look.json"), "utf8")) as { workItems: { id: number; decisions: unknown[] }[] }).workItems.find(({ id }) => id === w.first.id)?.decisions).toHaveLength(1);
    const sent = report(w.c, w);
    await w.d.close();
    w.gh.unset("running-1");
    const second = await client(await w.start({ gh: w.gh.gh, ...SLOW }), cleanups);
    await second.message("ready");
    await second.until(() => (line(second, w).personHold === "read" ? true : undefined));
    expect(merges(w)).toEqual([]);
    second.send(sent);
    await second.until(() => (merges(w).length === 1 ? true : undefined));
  });

  it("waits for the person on a step left for them until they mark it taken, and carries no wait where a check still runs over an unread decision (S20; #2016, S1, S4)", async () => {
    const w = await holding([], true);
    w.gh.unset("running-1");
    await readAgain(w.c);
    expect([line(w.c, w).held, line(w.c, w).personHold, line(w.c, w).is, line(w.c, w).why, merges(w)]).toEqual([heavyUnreadSays({ heavy: 0, steps: 1 }), "step", "waiting", "merge", []]);
    // GitHub is asked no more, so the lists that follow the mark alone end the wait.
    w.gh.set("view-held-1");
    expect(await w.c.asked({ type: "markStepTaken", requestId: 1, workItemId: w.first.id, stepId: 1 })).toMatchObject({ type: "done" });
    await w.c.until(() => (line(w.c, w).personHold === undefined ? true : undefined));
    expect(line(w.c, w).why).not.toBe("merge");
    const running = await holding(["The drafts go to a file."]);
    await readAgain(running.c);
    expect([line(running.c, running).personHold, line(running.c, running).why, merges(running)]).toEqual([undefined, "checks", []]);
  });
});
