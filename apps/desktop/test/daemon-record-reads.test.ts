// layer: pty
// What the daemon reads and writes of a work item's record
// (`src/daemon/daemon-record.ts`): the decisions made without asking and
// their reversal, what the records say of the chain, and the issue the
// work item was picked from. Every daemon runs on the fake adapter, on a
// temporary repository, and no case starts an agent.
import { appendFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withApplied, withCarried, withDecision, withReversal } from "../src/daemon/decision-record-text";
import { git, temporaryRepository } from "./repositories";
import { issueRecordText } from "../src/daemon/issue-record";
import { NO_RECORD, NOTHING_RECORDED, cleanups, daemon, client, branchedByRename, NONE_RUNNING, PROOFER, silent, withWorkItems, withStoredWorkItems, storedWorlds, settled, withDirectory, recordIn, bytesIn, logged, itemOf, parkedByHand, listedAfter } from "./daemon-run";
import { pause } from "./waits";

/** The work items a case starts from, in a world built once for each list of titles for a run and shared by its files (`worlds.ts#sharedWorld`), with no pane: a case that reads a pane starts its own. */
const stored = storedWorlds(["Decided for"], ["Decided for", "No directory", "Two directories"], ["Recorded"], ["Noticed"], ["Routed by hand"], ["Decided for", "Another", "No directory"], ["Taken in"], ["Timed"], ["Archived", "Deleted", "Removed"], ["Unreadable", "Times unwritten"], ["Linked"], ["No directory"], ["Recorded", "Another"], ["Picked", "Another"]);

describe("the decisions made without asking", () => {
  const DEFAULT = { kind: "default", says: "Start from main.", grounds: "frame/questions.md Q1 states main as its default." } as const;
  const ROUTE = { kind: "route", says: "Build it with no framer.", grounds: "The issue names one file, apps/desktop/src/renderer/view.ts." } as const;
  /** A decision as the daemon sends one that stands as made. */
  const made = (id: number, decision: { kind: string; says: string; grounds: string }, since: number, by: string | null = null) => ({ id, ...decision, by, state: "decided", reversal: null, landed: null, since });

  it("writes a decision into the record of one work item and tells every client: that work item holds it with the id 1, the texts given and the daemon's time, the other holds none, no session changes, and the other's headless session finishes; a second decision takes the id 2", async () => {
    const { d, url, c, workItems, sessions } = await withWorkItems(["Decided for", "Goes on"], { now: () => 1234, roleAdapter: fakeAdapter({ delayMs: 100 }) });
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    withDirectory(b);
    const other = await client(url);
    await other.message("ready");
    const headless = await d.startRoleSession(b.id, "Still there?", PROOFER);
    await c.message("headless", (m) => m.headless.id === headless.id);
    c.messages.length = 0;
    other.messages.length = 0;
    const decision = d.decided(a.id, DEFAULT);
    // It returned at once: the session it left alone is still working.
    expect(decision).toEqual(made(1, DEFAULT, 1234));
    expect(recordIn(directory)).toMatchObject({ decisions: [{ id: 1, kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds, by: null, state: { is: "decided" } }], questions: [], refusals: [], notices: [] });
    for (const told of [c, other]) {
      const inbox = await told.message("inbox");
      expect(inbox.workItems).toEqual([{ ...a, decisions: [decision] }, b]);
      expect(inbox.sessions).toEqual(sessions);
      // Nothing but the lists is sent for it, and no headless session was told as changed by it.
      expect(told.messages.filter((m) => m.type !== "headless").map((m) => m.type)).toEqual(["inbox"]);
    }
    expect((await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state !== "working")).headless).toMatchObject({ workItemId: b.id, state: "finished", stopped: null });
    expect(d.decided(a.id, { ...ROUTE, by: "orchestrator" })).toEqual(made(2, ROUTE, 1234, "orchestrator"));
    const later = await (await client(url)).message("ready");
    expect([itemOf(later, a.id)?.decisions, itemOf(later, b.id)?.decisions, later.sessions]).toEqual([[decision, made(2, ROUTE, 1234, "orchestrator")], [], sessions]);
    expect(recordIn(directory)?.decisions.map(({ id, by }) => [id, by])).toEqual([[1, null], [2, "orchestrator"]]);
  });

  it("writes what was decided, its grounds and who decided without the white space at their ends, 2000 characters of each at most and each on one line, and takes each of the four kinds", async () => {
    const { d, workItems } = await withStoredWorkItems(stored(["Decided for"]), { now: () => 5 });
    const id = workItems[0]!.id;
    withDirectory(workItems[0]!);
    expect(d.decided(id, { kind: "scope", says: `  ${"가".repeat(2001)}\n`, grounds: `\t${"g".repeat(1999)}😀 `, by: ` ${"b".repeat(2001)}\n` })).toEqual({ ...made(1, { kind: "scope", says: "가".repeat(2000), grounds: "g".repeat(1999) }, 5), by: "b".repeat(2000) });
    expect(d.decided(id, { ...DEFAULT, says: "Start\r\nfrom main." })?.says).toBe("Start from main.");
    expect((["route", "default", "answered"] as const).map((kind) => d.decided(id, { ...DEFAULT, kind })?.kind)).toEqual(["route", "default", "answered"]);
  });

  it("writes nothing and tells no client for a work item it does not keep, one whose worktree holds no directory, one whose worktree holds two directories that name its branch, a kind that is none of the four, what was decided or grounds that are empty or no text, and who decided that is empty or no text", async () => {
    const { d, c, url, runDir, workItems } = await withStoredWorkItems(stored(["Decided for", "No directory", "Two directories"]));
    const [a, none, two] = workItems as [(typeof workItems)[0], (typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    const twice = [withDirectory(two, "1-first"), withDirectory(two, "2-second")];
    const loose = d.decided.bind(d) as (workItemId: unknown, decision: unknown) => unknown;
    const said = logged();
    expect(loose(99, DEFAULT)).toBeUndefined();
    expect(loose(String(a.id), DEFAULT)).toBeUndefined();
    expect(loose(none.id, DEFAULT)).toBeUndefined();
    expect(loose(two.id, DEFAULT)).toBeUndefined();
    for (const decision of [{ ...DEFAULT, kind: "guess" }, { ...DEFAULT, kind: undefined }, { ...DEFAULT, says: "" }, { ...DEFAULT, says: " \n\t" }, { ...DEFAULT, says: 3 }, { ...DEFAULT, grounds: "  " }, { ...DEFAULT, grounds: null }, { ...DEFAULT, by: " " }, { ...DEFAULT, by: 3 }, null]) {
      expect(loose(a.id, decision)).toBeUndefined();
    }
    // An inbox for any of them would have arrived before the refusal of a start sent after them.
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(["error"]);
    expect([directory, ...twice].map(bytesIn)).toEqual([null, null, null]);
    // Each was refused before the record's writer was asked, so the log holds no line of a write that failed.
    expect(said).toEqual([]);
    expect(readdirSync(join(none.worktree)).includes("agentory")).toBe(false);
    expect(["decisions.json", "asked.json"].map((file) => existsSync(join(runDir, file)))).toEqual([false, false]);
    expect((await (await client(url)).message("ready")).workItems.map(({ decisions, questions, steps, unread, issue }) => ({ decisions, questions, steps, unread, issue }))).toEqual([NO_RECORD, NO_RECORD, NO_RECORD]);
    // The call as the refusals above would have it taken, so the method is the one under test.
    expect(loose(a.id, DEFAULT)).toMatchObject({ id: 1 });
  });

  it("reads the record as the store: a second daemon on the run folder lists two decisions, one reversed, and an open question as the file holds them, and the run folder holds neither `decisions.json` nor `asked.json`; a block written into the file by hand, uncommitted, arrives in an inbox after the next pass; and a block the reader refuses is sent as unread with its line and the reader's reason, the blocks around it listed", async () => {
    const { d, c, made: repository, runDir, workItems } = await withStoredWorkItems(stored(["Recorded"]), { now: () => 1000 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    const file = join(directory, RECORD_FILE);
    d.decided(a.id, ROUTE);
    d.decided(a.id, DEFAULT);
    await parkedByHand(c, a.id, directory, { by: "inspector", questions: [{ asks: "May it push?", grounds: "A push needs the person's approval." }] });
    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: 1, message: "Frame it first." });
    await c.message("done", (m) => m.requestId === 1);
    await d.close();

    const later = await daemon({ runDir, worktreesRoot: repository.root, now: () => 5000, commitPollMs: 30 });
    const lc = await client(later.url);
    const ready = await lc.message("ready");
    const held = [{ ...made(1, ROUTE, 1000), state: "reversed", reversal: "Frame it first." }, made(2, DEFAULT, 1000)];
    const question = { id: 3, asks: "May it push?", grounds: "A push needs the person's approval.", by: "inspector", options: [], default: null, answer: null, since: 1000 };
    expect(itemOf(ready, a.id)).toMatchObject({ decisions: held, questions: [question], unread: [] });
    expect(["decisions.json", "asked.json"].map((name) => existsSync(join(runDir, name)))).toEqual([false, false]);
    expect(git(a.worktree, "status", "--porcelain", "--", "agentory")).toContain("agentory/");

    // A stage writes a block without the daemon's method: the next pass reads it.
    writeFileSync(file, withDecision(readFileSync(file, "utf8"), { kind: "scope", decided: "Leave the phone out.", grounds: "docs/roadmap.md, milestone 2." }));
    const inbox = await lc.message("inbox", (m) => itemOf(m, a.id)?.decisions.length === 3);
    expect(itemOf(inbox, a.id)?.decisions.at(-1)).toEqual(made(4, { kind: "scope", says: "Leave the phone out.", grounds: "docs/roadmap.md, milestone 2." }, 5000));

    // A block with a blank line inside is refused at that line. The blocks around it are still read, and the next block takes an id above the refused one's.
    const before = readFileSync(file, "utf8");
    const fence = "```";
    const broken = `${fence}iadd\ndecision: 5 default\n\ndecided: x\ngrounds: y\nstate: decided\n${fence}\n`;
    // The text ends with a line end, so its count of lines is one under the split's, and the broken block opens after one blank line.
    const opener = before.split("\n").length + 1;
    writeFileSync(file, withDecision(`${before}\n${broken}`, { kind: "answered", decided: "The tree answers it.", grounds: "docs/product.md." }));
    const after = await lc.message("inbox", (m) => (itemOf(m, a.id)?.unread.length ?? 0) > 0);
    expect(itemOf(after, a.id)?.unread).toEqual([{ line: opener + 2, why: "a blank line inside an `iadd` block: its lines are fields, one after another, and the block is not read past it" }]);
    expect(itemOf(after, a.id)?.decisions.map(({ id, kind }) => [id, kind])).toEqual([[1, "route"], [2, "default"], [4, "scope"], [6, "answered"]]);
    expect(itemOf(after, a.id)?.questions).toEqual([question]);
    // A pass that reads the record as it read it last sends nothing.
    await settled(lc);
    lc.messages.length = 0;
    // A wait that measures time on purpose: a pass that sent something would have sent it within it.
    await pause(300, "a pass that sent something");
    expect(lc.messages).toEqual([]);
  });

  it("sends a fence that opens like an `iadd` block and is not one as unread, at its line, beside the refusals in the order of the file", async () => {
    const { d, c, workItems } = await withStoredWorkItems(stored(["Noticed"]), { now: () => 1, commitPollMs: 30 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    const fence = "```";
    writeFileSync(join(directory, RECORD_FILE), `${fence}iadd x\ndecision: 1 default\n${fence}\n\n${fence}iadd\n${fence}\n`);
    const inbox = await c.message("inbox", (m) => (itemOf(m, a.id)?.unread.length ?? 0) > 0);
    expect(itemOf(inbox, a.id)?.unread.map(({ line, why }) => [line, why.slice(0, 22)])).toEqual([[1, "not read: ````iadd x` "], [5, "an empty `iadd` block:"]]);
    expect(itemOf(inbox, a.id)?.decisions).toEqual([]);
    // Nothing is decided on either: the next decision is written, and both lines stay named.
    expect(d.decided(a.id, DEFAULT)).toMatchObject({ id: 1 });
  });

  it("sends a `route` block of the routing that the reader refuses as unread, with `file` naming `routing.md`, beside the record's refusals", async () => {
    const { c, workItems } = await withStoredWorkItems(stored(["Routed by hand"]), { now: () => 1, commitPollMs: 30 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    const fence = "```";
    appendFileSync(join(directory, "routing.md"), `\n${fence}iadd\nroute: left to the orchestrator\njudged: 2026-11-29\n${fence}\n`);
    writeFileSync(join(directory, RECORD_FILE), `${fence}iadd\n${fence}\n`);
    const inbox = await c.message("inbox", (m) => (itemOf(m, a.id)?.unread.length ?? 0) > 1);
    expect(itemOf(inbox, a.id)?.unread).toEqual([
      { line: 1, why: "an empty `iadd` block: its first line opens with `decision:`, `question:`, `batch:` or `step:`" },
      { line: 7, why: "the route block holds `judged:` and not `read:`, `by:` or `grounds:`: a judgment writes the four lines together, and a route not judged yet holds none of them", file: "routing.md" },
    ]);
  });

  it("reverses a decision at a `reverseDecision`: the block reads `reversed` with the message as typed, the answer comes before the inbox that carries it with a new time, and a second reversal, an id that is a question's, an id the record does not hold, a message of white space, a work item it does not keep and one with no directory are each refused with the file byte for byte as it stood and no inbox after", async () => {
    let clock = 1000;
    // The daemon reads the branches at the hello and at a `readLists` alone, and at no interval within the case: a commit the reversal makes reaches no list among the messages the case counts, as a read at the interval could: the `readLists` of `parkedByHand` leaves the next read of the interval where it stood, so it can come at any step after the helper.
    const { d, c, url, workItems } = await withStoredWorkItems(stored(["Decided for", "Another", "No directory"]), { now: () => clock, commitPollMs: 60_000 });
    const [a, b, none] = workItems as [(typeof workItems)[0], (typeof workItems)[0], (typeof workItems)[0]];
    const directories = [withDirectory(a), withDirectory(b)] as const;
    const first = d.decided(a.id, DEFAULT)!;
    const second = d.decided(b.id, ROUTE)!;
    await parkedByHand(c, b.id, directories[1], { questions: [{ asks: "May it push?", grounds: "A push needs the person's approval." }] });
    const other = await client(url);
    await other.message("ready");
    c.messages.length = 0;
    clock = 2000;
    const typed = "기본값 말고 main에서 시작해 주세요";
    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: first.id, message: `  ${typed}\n` });
    const inbox = await listedAfter(c, 1);
    const reversed = { ...first, state: "reversed", reversal: typed, since: 2000 };
    expect([itemOf(inbox, a.id)?.decisions, itemOf(inbox, b.id)?.decisions]).toEqual([[reversed], [second]]);
    expect(recordIn(directories[0])?.decisions.map(({ state }) => state)).toEqual([{ is: "reversed", message: typed }]);
    // Every client is told, and the one that asked alone is answered.
    expect(itemOf(await other.message("inbox"), a.id)?.decisions).toEqual([reversed]);
    expect(other.messages.map((m) => m.type)).toEqual(["ready", "inbox"]);

    c.messages.length = 0;
    clock = 3000;
    const bytes = directories.map(bytesIn);
    const refusals = [
      [2, { workItemId: a.id, decisionId: first.id, message: "again" }, "decision 1 is reversed, and only a decision that stands decided is reversed"],
      [3, { workItemId: b.id, decisionId: 2, message: "a question's id" }, "the record holds no decision 2"],
      [4, { workItemId: b.id, decisionId: 9, message: "of none" }, "the record holds no decision 9"],
      [5, { workItemId: b.id, decisionId: second.id, message: " \n\t" }, "Say why the decision is reversed."],
      [6, { workItemId: 99, decisionId: second.id, message: "nowhere" }, "no work item 99"],
      [7, { workItemId: none.id, decisionId: 1, message: "no record" }, `Work item ${none.id} has no record of decisions.`],
      [8, { workItemId: b.id, decisionId: second.id, message: 3 }, "a reversal names a work item, a decision of it and a message"],
      [9, { workItemId: b.id, decisionId: String(second.id), message: "no id" }, "a reversal names a work item, a decision of it and a message"],
    ] as const;
    for (const [requestId, fields, message] of refusals) {
      c.send({ type: "reverseDecision", requestId, ...fields });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message });
    }
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(refusals.map(() => "error").concat("error"));
    expect(directories.map(bytesIn)).toEqual(bytes);
    const ready = await (await client(url)).message("ready");
    expect([itemOf(ready, a.id)?.decisions, itemOf(ready, b.id)?.decisions]).toEqual([[reversed], [second]]);
    // The message as the refusals above would have it taken, so the case is the one under test.
    c.send({ type: "reverseDecision", requestId: 20, workItemId: b.id, decisionId: second.id, message: "가".repeat(2001) });
    expect(await c.message("done", (m) => m.requestId === 20)).toEqual({ type: "done", requestId: 20 });
    // A message is cut as every text the daemon writes is.
    expect(recordIn(directories[1])?.decisions[0]?.state).toEqual({ is: "reversed", message: "가".repeat(2000) });
  });

  it("sends each decision as its block stands: an applied one with its commit and a carried one with its home, each with the person's message", async () => {
    const { c, workItems } = await withStoredWorkItems(stored(["Taken in"]), { now: () => 1, commitPollMs: 30 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    let text = withDecision(withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base.", by: "orchestrator" }), { kind: "scope", decided: "Leave the phone out.", grounds: "docs/roadmap.md." });
    text = withCarried(withReversal(withApplied(withReversal(text, 1, "Start from the release branch."), 1, "abc1234"), 2, "Take the phone in."), 2, "#53");
    writeFileSync(join(directory, RECORD_FILE), text);
    const inbox = await c.message("inbox", (m) => itemOf(m, a.id)?.decisions.length === 2);
    expect(itemOf(inbox, a.id)?.decisions).toEqual([
      { id: 1, kind: "default", says: "Start from main.", grounds: "The default base.", by: "orchestrator", state: "applied", reversal: "Start from the release branch.", landed: "abc1234", since: 1 },
      { id: 2, kind: "scope", says: "Leave the phone out.", grounds: "docs/roadmap.md.", by: null, state: "carried", reversal: "Take the phone in.", landed: "#53", since: 1 },
    ]);
  });

  it("keeps each block's time as its own: a later pass and a second daemon send the time of the first read, a reversal gives the decision the time of that read and leaves the question's, a block that leaves the file leaves `record-times.json`, and a daemon that starts with the file removed gives every block its start's time", async () => {
    let clock = 1000;
    const { d, c, made: repository, runDir, workItems } = await withStoredWorkItems(stored(["Timed"]), { now: () => clock, commitPollMs: 30 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    const file = join(directory, RECORD_FILE);
    const times = (): unknown => JSON.parse(readFileSync(join(runDir, "record-times.json"), "utf8"));
    d.decided(a.id, DEFAULT);
    await parkedByHand(c, a.id, directory, { questions: [{ asks: "May it push?", grounds: "A push needs the person's approval." }] });
    expect(times()).toEqual({ workItems: { [a.id]: { 1: { state: "decided", since: 1000 }, 2: { state: "open", since: 1000 } } } });
    expect(statSync(join(runDir, "record-times.json")).mode & 0o777).toBe(0o600);
    // A pass at a later clock reads both again, and neither time moves. The block a pass at that clock finds first is the mark that it ran.
    clock = 2000;
    writeFileSync(file, withDecision(readFileSync(file, "utf8"), { kind: "scope", decided: "Leave the phone out.", grounds: "docs/roadmap.md." }));
    const passed = await c.message("inbox", (m) => itemOf(m, a.id)?.decisions.length === 2);
    expect([itemOf(passed, a.id)?.decisions.map(({ since }) => since), itemOf(passed, a.id)?.questions.map(({ since }) => since)]).toEqual([[1000, 2000], [1000]]);

    clock = 3000;
    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: 1, message: "No." });
    await c.message("done", (m) => m.requestId === 1);
    const reversed = await c.message("inbox", (m) => itemOf(m, a.id)?.decisions[0]?.state === "reversed");
    expect([itemOf(reversed, a.id)?.decisions.map(({ since }) => since), itemOf(reversed, a.id)?.questions.map(({ since }) => since)]).toEqual([[3000, 2000], [1000]]);
    await d.close();

    clock = 4000;
    const second = await daemon({ runDir, worktreesRoot: repository.root, now: () => clock, commitPollMs: 30 });
    const sc = await client(second.url);
    const ready = await sc.message("ready");
    expect([itemOf(ready, a.id)?.decisions.map(({ since }) => since), itemOf(ready, a.id)?.questions.map(({ since }) => since)]).toEqual([[3000, 2000], [1000]]);
    // The question's block leaves the file: a record of the two decisions alone is put in its place.
    const kept = readFileSync(file, "utf8");
    const from = kept.indexOf("```iadd\nquestion:");
    const until = kept.indexOf("```\n", from + 3) + 4;
    writeFileSync(file, kept.slice(0, from) + kept.slice(until));
    await sc.message("inbox", (m) => itemOf(m, a.id)?.questions.length === 0);
    expect(times()).toEqual({ workItems: { [a.id]: { 1: { state: "reversed", since: 3000 }, 3: { state: "decided", since: 2000 } } } });
    await second.daemon.close();

    rmSync(join(runDir, "record-times.json"));
    clock = 5000;
    const third = await daemon({ runDir, worktreesRoot: repository.root, now: () => clock });
    const again = await (await client(third.url)).message("ready");
    expect(itemOf(again, a.id)?.decisions.map(({ id, since }) => [id, since])).toEqual([[1, 5000], [3, 5000]]);
    expect(times()).toEqual({ workItems: { [a.id]: { 1: { state: "reversed", since: 5000 }, 3: { state: "decided", since: 5000 } } } });
  });

  it("lists an archived work item under `archived` with what its record holds, the blocks written since the last pass among them, reads it again at its own start, and takes a work item's times out of `record-times.json` at its delete and at its repository's removal", async () => {
    const { d, c, made: repository, runDir, workItems } = await withStoredWorkItems(stored(["Archived", "Deleted", "Removed"]), { now: () => 9 });
    const [archived, deleted, removed] = workItems as [(typeof workItems)[0], (typeof workItems)[0], (typeof workItems)[0]];
    const times = (): { workItems: Record<string, unknown> } => JSON.parse(readFileSync(join(runDir, "record-times.json"), "utf8")) as { workItems: Record<string, unknown> };
    const directory = withDirectory(archived);
    for (const each of [deleted, removed]) withDirectory(each);
    const kept = d.decided(archived.id, DEFAULT)!;
    d.decided(deleted.id, ROUTE);
    d.decided(removed.id, ROUTE);
    await parkedByHand(c, archived.id, directory, { questions: [{ asks: "May it push?", grounds: "A push needs the person's approval." }] });
    const question = { id: 2, asks: "May it push?", grounds: "A push needs the person's approval.", by: null, options: [], default: null, answer: null, since: 9 };
    // A block a stage wrote after the daemon's last read is read at the archive, since no pass reads an archived work item.
    const file = join(directory, RECORD_FILE);
    writeFileSync(file, withDecision(readFileSync(file, "utf8"), { kind: "scope", decided: "Leave the phone out.", grounds: "docs/roadmap.md." }));
    c.send({ type: "archiveWorkItem", requestId: 1, id: archived.id, running: { panes: [], headless: [] } });
    const inbox = await c.message("inbox", (m) => m.archived.length === 1);
    const late = made(3, { kind: "scope", says: "Leave the phone out.", grounds: "docs/roadmap.md." }, 9);
    expect(inbox.archived[0]).toMatchObject({ id: archived.id, decisions: [kept, late], questions: [question] });
    expect(inbox.workItems.map(({ id }) => id)).toEqual([deleted.id, removed.id]);
    expect(Object.keys(times().workItems)).toEqual([String(archived.id), String(deleted.id), String(removed.id)]);

    c.send({ type: "readLoss", requestId: 2, id: deleted.id });
    const { loss } = await c.message("workItemLoss", (m) => m.requestId === 2);
    c.send({ type: "deleteWorkItem", requestId: 3, id: deleted.id, stamp: loss.stamp, force: true, running: { panes: [], headless: [] } });
    await c.message("done", (m) => m.requestId === 3);
    expect(Object.keys(times().workItems)).toEqual([String(archived.id), String(removed.id)]);
    expect(d.decided(deleted.id, DEFAULT)).toBeUndefined();
    await d.close();

    // A daemon that starts reads the archived work item's record, which no pass of it reads.
    writeFileSync(file, withDecision(readFileSync(file, "utf8"), { kind: "answered", decided: "The tree answers it.", grounds: "docs/product.md." }));
    const later = await daemon({ runDir, worktreesRoot: repository.root, commandFor: silent, now: () => 20 });
    const lc = await client(later.url);
    const ready = await lc.message("ready");
    expect(ready.archived[0]).toMatchObject({ id: archived.id, decisions: [kept, late, made(4, { kind: "answered", says: "The tree answers it.", grounds: "docs/product.md." }, 20)], questions: [question] });

    lc.send({ type: "removeRepository", requestId: 4, id: 1, workItems: [archived.id, removed.id], running: NONE_RUNNING });
    await lc.message("done", (m) => m.requestId === 4);
    expect(times()).toEqual({ workItems: {} });
  });

  it("leaves `record-times.json` at its start as it stood, the entries under an id its repositories do not hold among them, and drops what stands under an id, and under no other, where a new work item is given that id", async () => {
    const repository = temporaryRepository();
    cleanups.push(repository.remove);
    const runDir = join(repository.base, "run");
    mkdirSync(runDir);
    // The entries a list of repositories that was lost left behind: under the id the first work item made will take, and under another.
    const stray = JSON.stringify({ workItems: { 1: { 1: { state: "decided", since: 5 } }, 99: { 1: { state: "open", since: 6 } } } });
    writeFileSync(join(runDir, "record-times.json"), stray);
    const { url } = await daemon({ runDir, worktreesRoot: repository.root, commandFor: silent, now: () => 11, commitPollMs: 30 });
    const c = await client(url);
    await c.message("ready");
    expect(readFileSync(join(runDir, "record-times.json"), "utf8")).toBe(stray);
    c.send({ type: "createWorkItem", requestId: 1, repo: repository.repo, title: "Made anew", kind: "shell", cols: 80, rows: 24 });
    const next = (await c.message("workItemCreated", (m) => m.requestId === 1)).workItem;
    expect(next).toMatchObject({ id: 1, ...NO_RECORD });
    // A record whose first block has the id and the state of the stray entry: its time is this daemon's, not the entry's. Its routing names the branch a rename gives the work item.
    const directory = withDirectory(await branchedByRename(c, next, 2));
    writeFileSync(join(directory, RECORD_FILE), withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base." }));
    const inbox = await c.message("inbox", (m) => itemOf(m, 1)?.decisions.length === 1);
    expect(itemOf(inbox, 1)?.decisions[0]?.since).toBe(11);
    expect(JSON.parse(readFileSync(join(runDir, "record-times.json"), "utf8"))).toEqual({ workItems: { 1: { 1: { state: "decided", since: 11 } }, 99: { 1: { state: "open", since: 6 } } } });
  });

  it("stays up where a record cannot be read or written: the work item is sent with one unread line that says why, a decision returns nothing, a reversal is refused with what refused it, and its log says so; and holds the times in memory where `record-times.json` cannot be written", async () => {
    const { d, c, runDir, workItems } = await withStoredWorkItems(stored(["Unreadable", "Times unwritten"]), { now: () => 7, commitPollMs: 30 });
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    withDirectory(b);
    const said = logged();
    // A folder stands where the record goes, so it is neither read nor replaced.
    mkdirSync(join(directory, RECORD_FILE));
    const inbox = await c.message("inbox", (m) => (itemOf(m, a.id)?.unread.length ?? 0) > 0);
    expect(itemOf(inbox, a.id)).toMatchObject({ decisions: [], questions: [], unread: [{ line: 1, why: "the record cannot be read: decisions.md is not a plain file" }] });
    expect(d.decided(a.id, DEFAULT)).toBeUndefined();
    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: 1, message: "No." });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe("decisions.md is not a plain file");
    expect(said.filter((line) => line === "the record was not written: decisions.md is not a plain file")).toHaveLength(1);

    mkdirSync(join(runDir, "record-times.json"));
    expect(d.decided(b.id, DEFAULT)).toMatchObject({ id: 1, since: 7 });
    expect(said.filter((line) => line.startsWith("the times of the records were not written: "))).toHaveLength(1);
    expect(d.decided(b.id, ROUTE)).toMatchObject({ id: 2, since: 7 });
  });

  it("reads a record that is a link as one unread line that says so, and lists nothing of the file the link leads to; a reversal of it is refused with the same words, and the link stays a link to a file that reads as it did", async () => {
    const { c, made: repository, workItems } = await withStoredWorkItems(stored(["Linked"]), { commitPollMs: 30 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    // A file outside the worktree that reads as a record with one decision.
    const outside = join(repository.base, "outside.md");
    const text = withDecision("", { kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds });
    writeFileSync(outside, text);
    symlinkSync(outside, join(directory, RECORD_FILE));
    const refusal = "decisions.md is a link, and Owlery reads it only as a file of its own";
    const inbox = await c.message("inbox", (m) => (itemOf(m, a.id)?.unread.length ?? 0) + (itemOf(m, a.id)?.decisions.length ?? 0) > 0);
    expect(itemOf(inbox, a.id)).toMatchObject({ decisions: [], questions: [], unread: [{ line: 1, why: `the record cannot be read: ${refusal}` }] });
    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: 1, message: "No." });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe(refusal);
    expect([lstatSync(join(directory, RECORD_FILE)).isSymbolicLink(), readFileSync(outside, "utf8")]).toEqual([true, text]);
  });
});

describe("what a work item's records say of its chain", () => {
  const FENCE = "```";
  const A = "a".repeat(40);
  const B = "b".repeat(40);
  const run = (tree: string): string => `${FENCE}iadd\nrun: ${tree} against ${"c".repeat(40)}\n${FENCE}\n`;
  const verdict = (commit: string, says: string): string => `${FENCE}iadd\ntarget: ${commit} against main\nVerdict: ${says}\n${FENCE}\n`;
  /** A file of the directory, the folders above it made. */
  const put = (directory: string, path: string, text: string): void => {
    mkdirSync(join(directory, path, ".."), { recursive: true });
    writeFileSync(join(directory, path), text);
  };

  it("sends a work item whose worktree holds no directory of its own with no frame, no round, no gate and no verdict, at its creation, in `ready` and in an `inbox`", async () => {
    const { c, url, workItems } = await withStoredWorkItems(stored(["No directory"]), { commitPollMs: 30 });
    const a = workItems[0]!;
    expect(a.recorded).toEqual(NOTHING_RECORDED);
    expect(itemOf(await (await client(url)).message("ready"), a.id)?.recorded).toEqual(NOTHING_RECORDED);
    c.send({ type: "setWorkItem", requestId: 1, id: a.id, pinned: true });
    expect(itemOf(await c.message("inbox"), a.id)?.recorded).toEqual(NOTHING_RECORDED);
  });

  it("reads the records of a work item's directory at every pass, uncommitted and once committed alike, the last block of the gate's record and of the inspection, and a reason of 2000 characters at most, and sends every client the lists where they read otherwise and nothing where they read the same", async () => {
    const { c, url, workItems } = await withStoredWorkItems(stored(["Recorded", "Another"]), { commitPollMs: 30 });
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    const other = await client(url);
    await other.message("ready");
    put(directory, "frame/design.md", "# Design\n");
    for (const n of [1, 2, 3]) put(directory, `trail/rounds/round-${n}.md`, `# Round ${n}\n`);
    put(directory, "trail/gate.md", `${run(A)}\n${run(B)}`);
    put(directory, "inspection.md", `${verdict(A, "withheld reason: The suite failed.")}\n${verdict(B, "cleared")}`);
    expect(git(a.worktree, "status", "--porcelain", "--", "agentory")).toContain("?? agentory/");
    const said = { framed: true, rounds: 3, gate: B, verdict: { is: "cleared", commit: B, says: null } };
    for (const told of [c, other]) {
      const inbox = await told.message("inbox", (m) => itemOf(m, a.id)?.recorded?.rounds === 3);
      expect([itemOf(inbox, a.id)?.recorded, itemOf(inbox, b.id)?.recorded]).toEqual([said, NOTHING_RECORDED]);
    }

    // Committed, the records read the same: the inbox the new commit sends carries them as they were.
    git(a.worktree, "add", "agentory");
    git(a.worktree, "commit", "--quiet", "-m", "records");
    const committed = await c.message("inbox", (m) => itemOf(m, a.id)?.newCommits === 1);
    expect(itemOf(committed, a.id)?.recorded).toEqual(said);
    // A pass that reads the records as it read them last sends nothing.
    await settled(c);
    c.messages.length = 0;
    // A wait that measures time on purpose: a pass that sent something would have sent it within it.
    await pause(300, "a pass that sent something");
    expect(c.messages).toEqual([]);

    // A record that reads otherwise is sent, and a reason is cut at 2000 characters.
    put(directory, "inspection.md", verdict(A, `withheld reason: ${"가".repeat(2001)}`));
    const withheld = await c.message("inbox", (m) => itemOf(m, a.id)?.recorded?.verdict?.is === "withheld");
    expect(itemOf(withheld, a.id)?.recorded).toEqual({ ...said, verdict: { is: "withheld", commit: A, says: "가".repeat(2000) } });
  });
});

describe("the issue a work item was picked from", () => {
  const URL = "https://github.com/owner/project/issues/7";
  const RECORD = issueRecordText({ number: 7, title: "Start from an issue", url: URL, state: "open", labels: [], assignees: [], updatedAt: "", author: "owner", createdAt: "2026-11-20T09:00:00Z", body: "Do it.", comments: [] }, Date.UTC(2026, 10, 29));

  it("reads the issue from issue.md of a work item's directory at every pass, uncommitted and once committed alike, sends every client the lists where it reads otherwise, and sends none for a record the reader refuses, which the log names", async () => {
    const { c, url, workItems } = await withStoredWorkItems(stored(["Picked", "Another"]), { commitPollMs: 30 });
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    expect([a.issue, b.issue]).toEqual([null, null]);
    const directory = withDirectory(a);
    const said = logged();
    writeFileSync(join(directory, "issue.md"), RECORD);
    const read = await c.message("inbox", (m) => itemOf(m, a.id)?.issue !== null && itemOf(m, a.id)?.issue !== undefined);
    expect([itemOf(read, a.id)?.issue, itemOf(read, b.id)?.issue]).toEqual([{ number: 7, title: "Start from an issue", url: URL }, null]);
    expect(itemOf(await (await client(url)).message("ready"), a.id)?.issue).toEqual({ number: 7, title: "Start from an issue", url: URL });
    git(a.worktree, "add", "agentory");
    git(a.worktree, "commit", "--quiet", "-m", "records");
    expect(itemOf(await c.message("inbox", (m) => itemOf(m, a.id)?.newCommits === 1), a.id)?.issue).toEqual({ number: 7, title: "Start from an issue", url: URL });
    // A record the reader refuses names no issue, and the log says why.
    writeFileSync(join(directory, "issue.md"), RECORD.replace("state: open", "state: Open"));
    await c.message("inbox", (m) => itemOf(m, a.id)?.issue === null);
    expect(said).toContain(`the issue's record of work item ${String(a.id)} names no issue: its reader refuses it`);
  });
});
