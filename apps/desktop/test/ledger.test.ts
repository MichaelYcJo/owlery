// layer: logic
import { appendFileSync, chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Ledger } from "../src/daemon/ledger";
import type { LedgerEntry } from "../src/shared/protocol-ledger";

// No volume the suite runs on fills up, so a case gives the disk the room it has left: an append then writes what fits of its text and
// throws where the rest does not fit, as a write to a full disk does. Every other case appends as the system does.
const disk = vi.hoisted(() => ({ room: Number.POSITIVE_INFINITY }));
vi.mock("node:fs", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:fs")>();
  return {
    ...actual,
    appendFileSync: (...[file, data, options]: Parameters<typeof actual.appendFileSync>) => {
      const text = String(data);
      const fits = text.slice(0, disk.room);
      if (fits.length > 0) actual.appendFileSync(file, fits, options);
      disk.room -= fits.length;
      if (fits.length < text.length) throw Object.assign(new Error("ENOSPC: no space left on device, write"), { code: "ENOSPC" });
    },
  };
});

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

function runFolder(): string {
  const runDir = mkdtempSync(join(tmpdir(), "owlery-ledger-"));
  cleanups.push(() => rmSync(runDir, { recursive: true, force: true }));
  return runDir;
}

/** What `console.error` is given until the case ends. */
function errors(): unknown[][] {
  const said: unknown[][] = [];
  const error = console.error;
  console.error = (...args: unknown[]) => void said.push(args);
  cleanups.push(() => {
    console.error = error;
  });
  return said;
}

const lines = (runDir: string): string[] => readFileSync(join(runDir, "ledger.jsonl"), "utf8").split("\n");

/** An entry of work item 7 that started at `startedAt`, with what else a case gives it. */
function entry(startedAt: number, more: Partial<LedgerEntry> = {}): LedgerEntry {
  return {
    workItemId: 7,
    repo: "/repos/project",
    branch: "owlery/asked-in",
    stage: { role: "proofer", stage: "round" },
    chain: { kind: "round", round: 1 },
    startedAt,
    endedAt: startedAt + 500,
    state: "finished",
    stopped: null,
    usage: { costUsd: 0.25, converted: true, models: [{ model: "owl-1", inputTokens: 10, outputTokens: 20, cacheReadTokens: null, cacheWriteTokens: 0, costUsd: 0.25 }] },
    account: { id: 0, name: "System default" },
    model: "opus",
    head: "3f2a9c1".padEnd(40, "a"),
    session: "s-7f3",
    given: { agent: "agents/proofer.md", documents: ["skills/code-review/SKILL.md"] },
    windows: [{ window: "seven_day", from: 0.5, to: 0.52, resetsAt: 1_797_775_200_000 }],
    kept: { context: 87_000, until: 1_797_503_600_000, rules: "3f2a9c1be04d7a55" },
    resumed: null,
    ...more,
  };
}

describe("Ledger", () => {
  it("gives each entry the account its stage ran under, by the id and the name it was written with, and a line written before entries named an account with none (scenario 10)", () => {
    const runDir = runFolder();
    const ledger = new Ledger(runDir);
    const work = entry(1000, { account: { id: 1, name: "Work" } });
    const home = entry(1100, { account: { id: 2, name: "Home" } });
    for (const added of [work, home]) ledger.add(added);
    const { account: _, ...before } = entry(1200);
    appendFileSync(join(runDir, "ledger.jsonl"), `${JSON.stringify(before)}\n`);
    expect(new Ledger(runDir).read(7, 0)).toEqual({ entries: [work, home, entry(1200, { account: null })], unread: 0 });
  });

  it("gives each entry the model its stage was launched on, an alias or a full name a workflow file states, none for the CLI's own default, and a line written before entries named a model with none (scenario 4, its ledger's part)", () => {
    const runDir = runFolder();
    const ledger = new Ledger(runDir);
    const named = [entry(1000, { model: "sonnet" }), entry(1100, { model: "claude-opus-4-1" }), entry(1200, { model: null })];
    for (const added of named) ledger.add(added);
    const { model: _, ...before } = entry(1300);
    appendFileSync(join(runDir, "ledger.jsonl"), `${JSON.stringify(before)}\n`);
    expect(new Ledger(runDir).read(7, 0)).toEqual({ entries: [...named, entry(1300, { model: null })], unread: 0 });
  });

  it("gives each entry the commit its stage started on, its session's own id and what its launch was given, none of the three for a broad gate, and a line written before entries named them with none (scenario 1)", () => {
    const runDir = runFolder();
    const ledger = new Ledger(runDir);
    const named = [entry(1000), entry(1100, { given: { agent: "agents/crafter.md", documents: [] } }), entry(1200, { stage: { role: null, stage: "gate" }, chain: { kind: "gate", round: 1 }, usage: null, account: null, model: null, session: null, given: null })];
    for (const added of named) ledger.add(added);
    const { head: _, session: __, given: ___, ...before } = entry(1300);
    appendFileSync(join(runDir, "ledger.jsonl"), `${JSON.stringify(before)}\n`);
    expect(new Ledger(runDir).read(7, 0)).toEqual({ entries: [...named, entry(1300, { head: null, session: null, given: null })], unread: 0 });
  });

  it("gives each entry how far each usage window of its account rose while its stage ran, none for a stage the daemon read no values of, and a line written before entries named the windows with none (S11)", () => {
    const runDir = runFolder();
    const ledger = new Ledger(runDir);
    const named = [entry(1000), entry(1100, { windows: [{ window: "five_hour", from: 0.1, to: 0.1, resetsAt: 1_797_500_000_000 }, { window: null, from: 0, to: 1, resetsAt: 5 }] }), entry(1200, { windows: null })];
    for (const added of named) ledger.add(added);
    const { windows: _, ...before } = entry(1300);
    appendFileSync(join(runDir, "ledger.jsonl"), `${JSON.stringify(before)}\n`);
    expect(new Ledger(runDir).read(7, 0)).toEqual({ entries: [...named, entry(1300, { windows: null })], unread: 0 });
  });

  it("gives each entry how its stage's session stood as it ended, none for a pane's stage and a broad gate, and a line written before entries named it with none and not as a line it could not read (S2)", () => {
    const runDir = runFolder();
    const ledger = new Ledger(runDir);
    const named = [entry(1000), entry(1100, { kept: { context: 0, until: 5, rules: "r" } }), entry(1200, { usage: null, session: null, kept: null }), entry(1250, { stage: { role: null, stage: "gate" }, chain: { kind: "gate", round: 1 }, kept: null })];
    for (const added of named) ledger.add(added);
    const { kept: _, ...before } = entry(1300);
    appendFileSync(join(runDir, "ledger.jsonl"), `${JSON.stringify(before)}\n`);
    expect(new Ledger(runDir).read(7, 0)).toEqual({ entries: [...named, entry(1300, { kept: null })], unread: 0 });
  });

  it("gives each entry the conversation its stage was asked to go on with, beside a session it named or none, and a line written before entries named it with none (S2)", () => {
    const runDir = runFolder();
    const ledger = new Ledger(runDir);
    const named = [entry(1000), entry(1100, { resumed: "s-7f3" }), entry(1200, { resumed: "s-7f3", session: null, state: "failed", kept: null })];
    for (const added of named) ledger.add(added);
    const { resumed: _, ...before } = entry(1300);
    appendFileSync(join(runDir, "ledger.jsonl"), `${JSON.stringify(before)}\n`);
    expect(new Ledger(runDir).read(7, 0)).toEqual({ entries: [...named, entry(1300, { resumed: null })], unread: 0 });
  });

  it("gives an entry whose cost is a guess with the mark, and a line with none, as one written before entries named it, with none (S2 of #141)", () => {
    const runDir = runFolder();
    const guess = entry(1000, { usage: { costUsd: 0.25, converted: true, guessed: true, models: [] } });
    const ledger = new Ledger(runDir);
    ledger.add(guess);
    ledger.add(entry(2000));
    expect(JSON.parse(lines(runDir)[0]!)).toMatchObject({ usage: { guessed: true } });
    const { entries, unread } = new Ledger(runDir).read(7, 0);
    expect(entries).toEqual([guess, entry(2000)]);
    expect(entries.map(({ usage }) => usage !== null && "guessed" in usage)).toEqual([true, false]);
    expect(unread).toBe(0);
  });

  it("appends each entry as one line of a file the user alone can read, and gives a work item's entries in the order they were added, to a second store on the folder too", () => {
    const runDir = runFolder();
    const ledger = new Ledger(runDir);
    const first = entry(1000);
    const other = entry(1100, { workItemId: 8 });
    const second = entry(1200, { stage: null, chain: null, state: "failed", stopped: "limit", usage: null });
    for (const added of [first, other, second]) ledger.add(added);
    expect(lines(runDir)).toEqual([JSON.stringify(first), JSON.stringify(other), JSON.stringify(second), ""]);
    expect(statSync(join(runDir, "ledger.jsonl")).mode & 0o777).toBe(0o600);
    expect(ledger.read(7, 0)).toEqual({ entries: [first, second], unread: 0 });
    expect(new Ledger(runDir).read(8, 0)).toEqual({ entries: [other], unread: 0 });
    expect(new Ledger(runDir).read(9, 0)).toEqual({ entries: [], unread: 0 });
  });

  it("gives a repository's entries of every work item in the order they were added, and none of another repository, from the file and from what it holds since an append failed", () => {
    const runDir = runFolder();
    const ledger = new Ledger(runDir);
    const first = entry(1000);
    const other = entry(1100, { workItemId: 8 });
    const elsewhere = entry(1200, { repo: "/repos/other" });
    for (const added of [first, other, elsewhere]) ledger.add(added);
    expect(new Ledger(runDir).ofRepository("/repos/project")).toEqual([first, other]);
    expect(new Ledger(runDir).ofRepository("/repos/none")).toEqual([]);
    const held = new Ledger(undefined);
    held.add(other);
    expect(held.ofRepository("/repos/project")).toEqual([other]);
  });

  it("adds an entry that is on its way once it is known, and has a reader that can wait for it wait for the entries of its own work item alone (H4 of #141)", async () => {
    const ledger = new Ledger(runFolder());
    let known = (_entry: LedgerEntry): void => {};
    const written = ledger.addLater(7, new Promise((resolve) => (known = resolve)));
    expect([ledger.settled(2), ledger.settled(7) === undefined, ledger.settled() === undefined]).toEqual([undefined, false, false]);
    expect(await ledger.readSettled(2, 0)).toEqual({ entries: [], unread: 0 });
    const reading = ledger.readSettled(7, 0);
    expect(ledger.read(7, 0).entries).toEqual([]);
    known(entry(5));
    expect((await reading).entries).toEqual([entry(5)]);
    await written;
    expect(ledger.settled()).toBeUndefined();
  });

  it("adds no entry on its way of a chain's stage that another store on the folder entered meanwhile, by the stage, its round, its start and its session, and adds every entry that differs in one of them or names no chain's stage (H4 of #141)", async () => {
    const runDir = runFolder();
    const held = entry(5, { usage: null });
    new Ledger(runDir).add(held);
    const outside = entry(5, { chain: null, session: "s-outside" });
    const others = [entry(5, { chain: { kind: "judgment", round: 1 } }), entry(5, { chain: { kind: "round", round: 2 } }), entry(4), entry(6), entry(5, { session: null }), outside, outside];
    const ledger = new Ledger(runDir);
    for (const each of [entry(5), ...others, entry(5, { session: null })]) await ledger.addLater(7, Promise.resolve(each));
    expect(ledger.read(7, 0).entries).toEqual([held, ...others]);
    // An entry no line of a file holds is kept as it was given, with no session where it names none.
    const inMemory = new Ledger(undefined);
    const { session: _, ...unnamed } = held;
    for (const each of [unnamed, unnamed, { ...unnamed, session: null }]) await inMemory.addLater(7, Promise.resolve(each));
    expect(inMemory.read(7, 0).entries).toEqual([unnamed]);
  });

  it("gives an empty ledger where its file does not exist", () => {
    const said = errors();
    expect(new Ledger(runFolder()).read(7, 0)).toEqual({ entries: [], unread: 0 });
    expect(said).toEqual([]);
  });

  it("gives a work item no entry that started before the time it is read from, and gives one that started at that time", () => {
    const runDir = runFolder();
    const ledger = new Ledger(runDir);
    // An earlier work item under the same id, before `repositories.json` was lost.
    const earlier = entry(900);
    const atCreation = entry(1000);
    ledger.add(earlier);
    ledger.add(atCreation);
    expect(ledger.read(7, 1000)).toEqual({ entries: [atCreation], unread: 0 });
    expect(ledger.read(7, 1001)).toEqual({ entries: [], unread: 0 });
  });

  it("counts each line it cannot read as an entry, gives the others, and leaves those lines in the file at the next add", () => {
    const runDir = runFolder();
    const kept = entry(1000);
    const written = [JSON.stringify(kept), "{not json", JSON.stringify({ workItemId: 7, startedAt: 1000 })];
    writeFileSync(join(runDir, "ledger.jsonl"), `${written.join("\n")}\n`);
    const ledger = new Ledger(runDir);
    expect(ledger.read(7, 0)).toEqual({ entries: [kept], unread: 2 });
    const added = entry(2000);
    ledger.add(added);
    expect(lines(runDir)).toEqual([...written, JSON.stringify(added), ""]);
    expect(ledger.read(7, 0)).toEqual({ entries: [kept, added], unread: 2 });
  });

  it("writes the next entry on a line of its own after a last line a crash cut, and the first entry of an empty file on its first line", () => {
    const runDir = runFolder();
    const torn = JSON.stringify(entry(1000)).slice(0, 40);
    writeFileSync(join(runDir, "ledger.jsonl"), torn);
    const ledger = new Ledger(runDir);
    const added = entry(2000);
    ledger.add(added);
    expect(lines(runDir)).toEqual([torn, JSON.stringify(added), ""]);
    expect(ledger.read(7, 0)).toEqual({ entries: [added], unread: 1 });
    // A crash between the file's creation and its first line leaves it empty.
    writeFileSync(join(runDir, "ledger.jsonl"), "");
    ledger.add(added);
    expect(lines(runDir)).toEqual([JSON.stringify(added), ""]);
  });

  it("reads as an entry only a line with every field in its type, a branch a name or none for a work item with no branch yet, a stage a pair the protocol lists, the gate or none, a chain's stage a kind the protocol lists with a whole round or none, a usage with its mark, and an account with a whole id and a name or none, a model a name or none, a head and a session each a name or none, what was given an agent's path with a list of documents' paths or none, the windows a list of at least one window with a name or none, two shares from 0 to 1 whose last is not below its first and a reset time, or none, and reads a line an earlier build wrote with no chain's stage as one that names none", () => {
    const runDir = runFolder();
    const good = entry(1000);
    const model = good.usage!.models[0]!;
    const wrong: unknown[] = [
      [],
      null,
      { ...good, workItemId: "7" },
      { ...good, repo: null },
      { ...good, branch: 1 },
      { ...good, stage: { role: "proofer", stage: "inspection" } },
      { ...good, stage: { role: null, stage: "round" } },
      { ...good, stage: { role: "proofer", stage: "gate" } },
      { ...good, stage: "gate" },
      { ...good, chain: "round" },
      { ...good, chain: [] },
      // A kind the protocol does not list: `build` is one since #54, so the case names another.
      { ...good, chain: { kind: "deploy", round: 1 } },
      { ...good, chain: { kind: "constructor", round: 2 } },
      { ...good, chain: { round: 1 } },
      { ...good, chain: { kind: "round" } },
      { ...good, chain: { kind: "round", round: "1" } },
      { ...good, chain: { kind: "round", round: 1.5 } },
      { ...good, chain: { kind: "round", round: -1 } },
      { ...good, startedAt: "1000" },
      { ...good, endedAt: null },
      { ...good, state: "working" },
      { ...good, stopped: "crash" },
      { ...good, usage: undefined },
      { ...good, usage: { costUsd: "0.25", converted: true, models: [] } },
      { ...good, usage: { costUsd: 0.25, converted: "yes", models: [] } },
      { ...good, usage: { costUsd: 0.25, models: [] } },
      { ...good, usage: { costUsd: 0.25, converted: true, models: {} } },
      // The mark of a guess is true where it stands, and nothing else.
      ...[false, null, "true", 1].map((guessed) => ({ ...good, usage: { ...good.usage, guessed } })),
      { ...good, usage: { costUsd: 0.25, converted: true, models: [null] } },
      { ...good, usage: { costUsd: 0.25, converted: true, models: [{ ...model, model: 1 }] } },
      ...(["inputTokens", "outputTokens", "cacheReadTokens", "cacheWriteTokens", "costUsd"] as const).map((count) => ({ ...good, usage: { ...good.usage, models: [{ ...model, [count]: "10" }] } })),
      { ...good, account: "Work" },
      { ...good, account: [] },
      { ...good, account: { id: "1", name: "Work" } },
      { ...good, account: { id: 1.5, name: "Work" } },
      { ...good, account: { id: -1, name: "Work" } },
      { ...good, account: { id: 1 } },
      { ...good, account: { id: 1, name: 7 } },
      { ...good, model: 1 },
      { ...good, model: { name: "opus" } },
      { ...good, model: "" },
      { ...good, head: 1 },
      { ...good, head: "" },
      { ...good, session: 7 },
      { ...good, session: "" },
      { ...good, given: "agents/proofer.md" },
      { ...good, given: [] },
      { ...good, given: { agent: 1, documents: [] } },
      { ...good, given: { agent: "", documents: [] } },
      { ...good, given: { agent: "agents/proofer.md" } },
      { ...good, given: { agent: "agents/proofer.md", documents: "skills/code-review/SKILL.md" } },
      { ...good, given: { agent: "agents/proofer.md", documents: [1] } },
      // A list of windows is never empty, and each of its windows holds a name or none, two shares from 0 to 1 whose last is not below its first, and a reset time.
      { ...good, windows: [] },
      { ...good, windows: { window: "seven_day", from: 0.5, to: 0.52, resetsAt: 1 } },
      { ...good, windows: [null] },
      { ...good, windows: [{ window: 7, from: 0.5, to: 0.52, resetsAt: 1 }] },
      { ...good, windows: [{ window: "", from: 0.5, to: 0.52, resetsAt: 1 }] },
      { ...good, windows: [{ from: 0.5, to: 0.52, resetsAt: 1 }] },
      { ...good, windows: [{ window: "seven_day", from: "0.5", to: 0.52, resetsAt: 1 }] },
      { ...good, windows: [{ window: "seven_day", from: 0.5, to: null, resetsAt: 1 }] },
      { ...good, windows: [{ window: "seven_day", from: -0.1, to: 0.52, resetsAt: 1 }] },
      { ...good, windows: [{ window: "seven_day", from: 0.5, to: 1.2, resetsAt: 1 }] },
      { ...good, windows: [{ window: "seven_day", from: 0.52, to: 0.5, resetsAt: 1 }] },
      { ...good, windows: [{ window: "seven_day", from: 0.5, to: 0.52 }] },
      { ...good, windows: [{ window: "seven_day", from: 0.5, to: 0.52, resetsAt: "1" }] },
      { ...good, windows: [{ window: "seven_day", from: 0.5, to: 0.52, resetsAt: 1 }, "five_hour"] },
      // How a session stood holds a whole context, a time and a digest that is no empty text.
      { ...good, kept: "87000" },
      { ...good, kept: [] },
      { ...good, kept: { until: 1, rules: "r" } },
      { ...good, kept: { context: 1.5, until: 1, rules: "r" } },
      { ...good, kept: { context: -1, until: 1, rules: "r" } },
      { ...good, kept: { context: 1, rules: "r" } },
      { ...good, kept: { context: 1, until: "1", rules: "r" } },
      { ...good, kept: { context: 1, until: 1 } },
      { ...good, kept: { context: 1, until: 1, rules: "" } },
      // The conversation a stage went on with is a name.
      { ...good, resumed: "" },
      { ...good, resumed: 7 },
    ];
    const right = [
      entry(1001, { stage: { role: "crafter", stage: "fix-pass" }, chain: { kind: "fix-pass", round: 1 } }),
      // The crafter's build of a phase, whose chain stage holds the phase in its round (scenario 6 of #54).
      entry(1013, { stage: { role: "crafter", stage: "build" }, chain: { kind: "build", round: 2 } }),
      entry(1002, { stage: { role: "inspector", stage: "inspection" }, chain: { kind: "inspection", round: 2 } }),
      entry(1003, { stage: null, chain: null, usage: null }),
      entry(1004, { usage: { costUsd: null, converted: false, models: [] } }),
      entry(1006, { state: "failed", stopped: "request", usage: null }),
      entry(1007, { state: "failed", stopped: "daemon", usage: null }),
      // The orchestrator's one pair, for a ruling and for a judgment, which the chain's stage tells apart.
      entry(1008, { stage: { role: "orchestrator", stage: "judgment" }, chain: { kind: "ruling", round: 2 } }),
      entry(1009, { stage: { role: "orchestrator", stage: "judgment" }, chain: { kind: "judgment", round: 2 } }),
      entry(1010, { stage: { role: null, stage: "gate" }, chain: { kind: "gate", round: 0 }, usage: null, account: null }),
      // A stage of a work item that had no branch yet.
      entry(1012, { branch: null }),
      entry(1013, { model: null }),
      entry(1014, { head: null, session: null, given: null }),
    ];
    // A field the protocol does not name is not given with the entry.
    const more = { ...entry(1005), vendor: "x", stage: { role: "proofer", stage: "round", more: "x" }, chain: { kind: "round", round: 1, more: "x" }, usage: { ...good.usage, raw: "x", models: [{ ...model, raw: "x" }] }, account: { id: 0, name: "System default", folder: "x" }, given: { ...good.given, more: "x" }, windows: good.windows!.map((window) => ({ ...window, status: "ok" })), kept: { ...good.kept, more: "x" } };
    // A line a build before the chain's stage was named wrote: every field but `chain`.
    const { chain: _, ...earlier } = entry(1011);
    writeFileSync(join(runDir, "ledger.jsonl"), `${[...wrong, ...right, more, earlier].map((value) => JSON.stringify(value)).join("\n")}\n`);
    expect(new Ledger(runDir).read(7, 0)).toEqual({ entries: [...right, entry(1005), entry(1011, { chain: null })], unread: wrong.length });
  });

  it("reads a line an earlier build wrote for the stage of the sealer, `sealer` at `seal` with the chain's stage `seal`, as the inspector's at the stage `inspection`", () => {
    const runDir = runFolder();
    const earlier = { ...entry(1000), stage: { role: "sealer", stage: "seal" }, chain: { kind: "seal", round: 2 } };
    writeFileSync(join(runDir, "ledger.jsonl"), `${JSON.stringify(earlier)}\n`);
    expect(new Ledger(runDir).read(7, 0)).toEqual({ entries: [entry(1000, { stage: { role: "inspector", stage: "inspection" }, chain: { kind: "inspection", round: 2 } })], unread: 0 });
  });

  it("keeps an entry whose append failed, says so in its log, gives it in every read meanwhile, and writes it before the next entry once the file can be written", () => {
    const said = errors();
    const runDir = runFolder();
    // A folder where the file would be refuses the append, and the read.
    mkdirSync(join(runDir, "ledger.jsonl"));
    const ledger = new Ledger(runDir);
    const kept = entry(1000);
    ledger.add(kept);
    expect(said.map((args) => String(args[0]))).toEqual([expect.stringMatching(/^an entry of the ledger was not written: /)]);
    expect(ledger.read(7, 0)).toEqual({ entries: [kept], unread: 0 });
    expect(said.map((args) => String(args[0]))).toEqual([expect.stringMatching(/^an entry of the ledger was not written: /), expect.stringMatching(/^the ledger was not read: /)]);
    rmSync(join(runDir, "ledger.jsonl"), { recursive: true });
    const next = entry(2000);
    ledger.add(next);
    expect(lines(runDir)).toEqual([JSON.stringify(kept), JSON.stringify(next), ""]);
    expect(ledger.read(7, 0)).toEqual({ entries: [kept, next], unread: 0 });
    expect(said).toHaveLength(2);
  });

  it("gives back an entry of the gate, which has no usage", () => {
    const runDir = runFolder();
    const gate = entry(1000, { stage: { role: null, stage: "gate" }, chain: { kind: "gate", round: 1 }, usage: null });
    new Ledger(runDir).add(gate);
    expect(new Ledger(runDir).read(7, 0)).toEqual({ entries: [gate], unread: 0 });
  });

  it("gives the entries held since an append failed after the lines of a file it can still read", () => {
    const said = errors();
    const runDir = runFolder();
    const ledger = new Ledger(runDir);
    const first = entry(1000);
    ledger.add(first);
    // A file the user can read and not write refuses the append alone.
    chmodSync(join(runDir, "ledger.jsonl"), 0o400);
    const second = entry(2000);
    ledger.add(second);
    expect(ledger.read(7, 0)).toEqual({ entries: [first, second], unread: 0 });
    chmodSync(join(runDir, "ledger.jsonl"), 0o600);
    const third = entry(3000);
    ledger.add(third);
    expect(lines(runDir)).toEqual([first, second, third].map((written) => JSON.stringify(written)).concat(""));
    expect(said.map((args) => String(args[0]))).toEqual([expect.stringMatching(/^an entry of the ledger was not written: /)]);
  });

  it("writes each entry once where an append fails part way, as on a full disk, and leaves the line it cut", () => {
    errors();
    cleanups.push(() => {
      disk.room = Number.POSITIVE_INFINITY;
    });
    const runDir = runFolder();
    const ledger = new Ledger(runDir);
    const [first, second, third] = [entry(1000), entry(2000), entry(3000)];
    disk.room = 0;
    ledger.add(first);
    // Room for the first entry's line and the first 10 characters of the second's.
    disk.room = JSON.stringify(first).length + 1 + 10;
    ledger.add(second);
    disk.room = Number.POSITIVE_INFINITY;
    ledger.add(third);
    expect(lines(runDir)).toEqual([JSON.stringify(first), JSON.stringify(second).slice(0, 10), JSON.stringify(second), JSON.stringify(third), ""]);
    expect(ledger.read(7, 0)).toEqual({ entries: [first, second, third], unread: 1 });
  });

  it("keeps the entries in memory alone where it is given no run directory", () => {
    const said = errors();
    const ledger = new Ledger(undefined);
    const first = entry(1000);
    ledger.add(first);
    ledger.add(entry(1100, { workItemId: 8 }));
    expect(ledger.read(7, 0)).toEqual({ entries: [first], unread: 0 });
    expect(ledger.read(7, 1001)).toEqual({ entries: [], unread: 0 });
    expect(said).toEqual([]);
  });
});
