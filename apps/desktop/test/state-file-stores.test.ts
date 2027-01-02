// layer: logic
// What each store of the accounts, of the person's settings and of the
// daemon's own notes does with a file of its own it does not read
// (`src/daemon/state-file.ts` holds the acts they share, and
// `state-file.test.ts` its cases): which files it finds unread, what it starts
// with, what it says, and the file it writes after. What a store holds of a
// file that reads stands in the store's own cases.
import { chmodSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { AccountStore } from "../src/daemon/accounts";
import { BUDGETS_FILE, BudgetsStore } from "../src/daemon/budgets";
import { HEAVY_READS_FILE, HeavyReads } from "../src/daemon/heavy-reads";
import { KeepAwakeStore } from "../src/daemon/keep-awake";
import { LastLook } from "../src/daemon/last-look";
import { AgentMemoryStore, LimitsStore } from "../src/daemon/machine";
import { type Keeping, READY_FILE, ReadyFile } from "../src/daemon/ready-worktrees-file";
import { RecordTimes } from "../src/daemon/record-times";
import { STAGE_MODELS_FILE, StageModelsStore } from "../src/daemon/stage-models";
import { STAGE_RANGES_FILE, StageRangesStore } from "../src/daemon/stage-ranges";
import type { SetAside } from "../src/daemon/state-file";
import { partialOf } from "../src/daemon/whole-file";
import { type Budget, noBudgets } from "../src/shared/budgets";
import type { Decision } from "../src/shared/protocol-decisions";
import { ROLE_STAGES } from "../src/shared/protocol-roles";
import { removeFolder } from "./remove-folder";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A run folder of the case's own, and what the console's error stream was told while the case ran. */
function started(): { runDir: string; said: string[] } {
  const runDir = mkdtempSync(join(tmpdir(), "owlery-state-stores-"));
  cleanups.push(() => {
    chmodSync(runDir, 0o700);
    removeFolder(runDir);
  });
  const said: string[] = [];
  const error = console.error;
  console.error = (...parts: unknown[]) => void said.push(parts.join(" "));
  cleanups.push(() => {
    console.error = error;
  });
  return { runDir, said };
}

const now = (): number => Date.UTC(2026, 11, 23, 9, 5, 7);

/** A store as the cases below read it: what it holds, what became of its file, and a change that has it write. */
interface Held {
  held: () => unknown;
  aside: () => SetAside | null;
  change: () => void;
}

/** One store's file: its name, the store on a run folder, the files it refuses whole, those it reads and so leaves alone, the files it reads in part, each with what it then holds, and its words. */
interface Row {
  file: string;
  start: (runDir: string) => Held;
  refuses: unknown[];
  reads: unknown[];
  parts?: { json: unknown; held: unknown }[];
  /** Whether the store writes a new file at once in place of one it refuses whole. */
  atOnce?: true;
  /** What was not read, what the store started with where it took nothing, what is not kept where the file could not be moved, and what the text says after. */
  words: { what: string; did: string; lost: string; after?: string };
}

const budgets = (stages: Record<string, Budget>, workItem: Budget = { tokens: null, usd: null }) => ({ stages: { ...noBudgets().stages, ...stages }, workItem });
const setOf = <T>(get: (stage: (typeof ROLE_STAGES)[number]["stage"]) => T | null) => Object.fromEntries(ROLE_STAGES.flatMap(({ stage }) => (get(stage) === null ? [] : [[stage, get(stage)]])));
const KEEPING: Keeping = { command: null, state: "waiting", why: null, since: 1, made: null, worktree: null, kilobytes: null, taking: null };
const ACCOUNT = { id: 1, name: "Work", adapter: "claude", folder: "/r/work", made: false };

const ROWS: Row[] = [
  {
    file: "accounts.json",
    start: (runDir) => {
      const store = new AccountStore(runDir, now);
      return { held: () => store.listed().map(({ name, keyed }) => [name, keyed]), aside: () => store.setAside(), change: () => void store.setKeyed(0, store.listed()[0]?.keyed !== true) };
    },
    // The new file holds the next id, which `accounts.test.ts` reads.
    atOnce: true,
    refuses: [[], { defaultId: 0, accounts: [] }, { nextId: "2", defaultId: 1, accounts: [{ ...ACCOUNT, id: "1" }] }, { accounts: [{ ...ACCOUNT, id: 0, folder: 7 }], defaultId: 1 }],
    reads: [{ nextId: 2, defaultId: 0, accounts: [ACCOUNT] }, { nextId: 1, defaultId: 0, accounts: [], later: true }],
    words: { what: "its list of accounts", did: "started with System default alone", lost: "no change to the accounts", after: " A repository or a work item set to one of those accounts keeps that setting, and runs under System default until you choose another account or Owlery reads that list again." },
  },
  {
    file: BUDGETS_FILE,
    start: (runDir) => {
      const store = new BudgetsStore(runDir, now);
      return { held: () => store.get(), aside: () => store.setAside(), change: () => store.set(budgets({ build: { tokens: (store.get().stages.build.tokens ?? 0) + 1, usd: null } })) };
    },
    refuses: [[1], 5],
    reads: [{}, { stages: { round: { tokens: 5 } } }, { stages: { round: { tokens: null, usd: null } }, workItem: { usd: null } }, { stages: { gate: { tokens: "x" } }, workItem: { tokens: null, usd: 2, per: "day" }, later: 1 }],
    parts: [
      { json: { stages: { round: { tokens: 5, usd: null }, build: { tokens: 0.5, usd: 3 } } }, held: budgets({ round: { tokens: 5, usd: null }, build: { tokens: null, usd: 3 } }) },
      { json: { stages: { round: { tokens: 5, usd: "2" } } }, held: budgets({ round: { tokens: 5, usd: null } }) },
      { json: { stages: { round: { tokens: 5 }, build: 4 }, workItem: { usd: 2 } }, held: budgets({ round: { tokens: 5, usd: null } }, { tokens: null, usd: 2 }) },
      { json: { stages: { round: { tokens: 5 } }, workItem: [] }, held: budgets({ round: { tokens: 5, usd: null } }) },
      { json: { stages: 4, workItem: { usd: 2 } }, held: budgets({}, { tokens: null, usd: 2 }) },
    ],
    words: { what: "the budgets you set", did: "started with none", lost: "no change to the budgets" },
  },
  {
    file: "limits.json",
    start: (runDir) => {
      const store = new LimitsStore(runDir, now);
      return { held: () => store.get(), aside: () => store.setAside(), change: () => store.set({ agents: (store.get().agents ?? 0) + 1 }) };
    },
    refuses: [[3], "3"],
    reads: [{}, { agents: 3 }, { panes: 2, later: "x" }],
    parts: [1000, null].map((panes) => ({ json: { agents: 3, panes }, held: { agents: 3, worktrees: null, panes: null, heavyCommands: null, scrollback: null, diskKeptFree: null, usageHold: null } })),
    words: { what: "the limits you set for this machine", did: "started with none", lost: "no change to the limits" },
  },
  {
    file: STAGE_MODELS_FILE,
    start: (runDir) => {
      const store = new StageModelsStore(runDir, now);
      return { held: () => setOf((stage) => store.get(stage)), aside: () => store.setAside(), change: () => store.set("build", store.get("build") === "haiku" ? "opus" : "haiku") };
    },
    refuses: [["round"], 7],
    reads: [{}, { round: "sonnet" }, { review: "gpt", round: "opus" }],
    parts: ["gpt", null].map((inspection) => ({ json: { round: "sonnet", inspection }, held: { round: "sonnet" } })),
    words: { what: "the default models you set for the stages", did: "started with none", lost: "no change to the default models" },
  },
  {
    file: STAGE_RANGES_FILE,
    start: (runDir) => {
      const store = new StageRangesStore(runDir, now);
      return { held: () => setOf((stage) => store.get(stage)), aside: () => store.setAside(), change: () => store.set("build", { lowest: store.get("build")?.lowest === "haiku" ? "opus" : "haiku", highest: null }) };
    },
    refuses: [["round"], 7],
    reads: [{}, { round: { lowest: "sonnet" } }, { review: 4, round: { highest: "opus", later: 1 } }],
    parts: [{ lowest: "gpt" }, null].map((inspection) => ({ json: { round: { lowest: "sonnet" }, inspection }, held: { round: { lowest: "sonnet", highest: null } } })),
    words: { what: "the model ranges you set for the stages", did: "started with none", lost: "no change to the model ranges" },
  },
  {
    file: "keep-awake.json",
    start: (runDir) => {
      const store = new KeepAwakeStore(runDir, now);
      return { held: () => store.get(), aside: () => store.setAside(), change: () => store.set(store.get() === "never" ? "always" : "never") };
    },
    refuses: [{ choice: "sometimes" }, {}, []],
    reads: [{ choice: "always" }, { choice: "never", later: 1 }],
    words: { what: "your choice of when to keep the Mac awake", did: 'started with "While an agent works"', lost: "no change to that choice" },
  },
  {
    file: READY_FILE,
    start: (runDir) => {
      const file = new ReadyFile(runDir, now);
      return {
        held: () => ({ keepings: Object.fromEntries(file.keepings), leaving: Object.fromEntries(file.leaving) }),
        aside: () => file.setAside(),
        change: () => {
          file.leaving.set(`/w/${String(file.leaving.size)}`, "/r/new");
          file.write();
        },
      };
    },
    refuses: [[], "x"],
    reads: [{}, { repositories: { "/r/one": KEEPING } }, { repositories: {}, leaving: { "/w/x": "/r/one" }, later: 1 }],
    parts: [
      { json: { repositories: { "/r/one": KEEPING, "/r/two": { ...KEEPING, state: "asleep" } }, leaving: { "/w/x": "/r/one", "/w/y": 4 } }, held: { keepings: { "/r/one": KEEPING }, leaving: { "/w/x": "/r/one" } } },
      { json: { repositories: { "/r/one": KEEPING }, leaving: { "/w/y": 4 } }, held: { keepings: { "/r/one": KEEPING }, leaving: {} } },
      { json: { repositories: { "/r/two": 1 }, leaving: { "/w/x": "/r/one" } }, held: { keepings: {}, leaving: { "/w/x": "/r/one" } } },
      { json: { repositories: [], leaving: { "/w/x": "/r/one" } }, held: { keepings: {}, leaving: { "/w/x": "/r/one" } } },
    ],
    words: { what: "its list of the repositories that keep a worktree ready", did: "started with none", lost: "no change to that list" },
  },
  {
    file: "last-look.json",
    start: (runDir) => {
      const store = new LastLook(runDir, now);
      return { held: () => store.get(), aside: () => store.setAside(), change: () => store.record((store.get()?.at ?? 0) + 1, [], []) };
    },
    refuses: [[], { at: 1, sessions: [] }, { at: 1, sessions: [], workItems: [{ id: 1 }] }],
    reads: [{ at: 1, sessions: [], workItems: [] }, { at: 1, sessions: [], workItems: [], later: 1 }],
    words: { what: "its note of when you last looked", did: "started with none", lost: "no later look" },
  },
  {
    file: HEAVY_READS_FILE,
    start: (runDir) => {
      const store = new HeavyReads(runDir, now);
      const heavy = (id: number): Decision => ({ id, kind: "chosen", says: "Kept.", grounds: "None.", by: "crafter", state: "decided", reversal: null, landed: null, since: null, heavy: "It costs." });
      const held = () => [1, 2, 3].filter((id) => store.marked(7, [heavy(id)])[0]?.read);
      return {
        held,
        aside: () => store.setAside(),
        change: () => {
          const next = heavy(held().length + 1);
          store.record(7, [next], [next]);
        },
      };
    },
    refuses: [[], {}, { workItems: [{ id: "7", decisions: [] }] }, { workItems: [{ id: 7, decisions: [{ id: 1, says: "Kept." }] }] }],
    reads: [{ workItems: [] }, { workItems: [{ id: 7, decisions: [{ id: 1, says: "Kept.", heavy: "It costs." }] }], later: 1 }],
    words: { what: "its record of the heavy decisions you read", did: "started with none, so each heavy decision counts as unread", lost: "no later read" },
  },
  {
    file: "record-times.json",
    start: (runDir) => {
      const store = new RecordTimes(runDir, now);
      // The store answers a time as it is told a block, so what it holds is asked with one, at a clock that only a store with no time of the block gives back.
      let clock = 100;
      return {
        held: () => [...store.since(7, [{ id: 1, state: "decided" }], 99)],
        aside: () => store.setAside(),
        change: () => {
          store.drop([7]);
          store.since(7, [{ id: 1, state: "decided" }], clock++);
          store.flush();
        },
      };
    },
    refuses: [[], { workItems: [] }, { workItems: { 7: { 1: { state: 3, since: 5 } } } }],
    reads: [{ workItems: {} }, { workItems: { 7: { 1: { state: "decided", since: 5, later: 1 } } }, later: 1 }],
    words: { what: "the times it first read each decision and question at", did: "started with none, so the age of each starts again", lost: "no such time" },
  },
  {
    file: "agent-memory.json",
    start: (runDir) => {
      const store = new AgentMemoryStore(runDir, now);
      return { held: () => store.kilobytes(), aside: () => store.setAside(), change: () => void store.note(`pane-${String(store.kilobytes().length)}`, 700) };
    },
    refuses: [{ kilobytes: [700] }, 700],
    reads: [[], [{ footprintKilobytes: 700 }], [{ footprintKilobytes: 700 }, { footprintKilobytes: 0 }, "800"], [700, 800]],
    words: { what: "its measurements of the agents' memory", did: "started with none", lost: "no measurement" },
  },
];

describe.each(ROWS.map((row) => [row.file, row] as const))("the store of `%s`", (name, { start, refuses, reads, parts = [], atOnce, words }) => {
  const kept = name.replace(".json", "-unread-20261223T090507Z.json");
  const moved = (runDir: string, partly = false): string =>
    `Owlery could not read ${partly ? "all of " : ""}${words.what}, so it kept the file as ${join(runDir, kept)} and ${partly ? "started with those it could read" : words.did}. Nothing in that file was changed.${words.after ?? ""}`;
  const unmoved = (runDir: string, partly = false): string =>
    `Owlery could not read ${partly ? "all of " : ""}${words.what} at ${join(runDir, name)}, nor move it aside. The file stays as it is, and ${words.lost} is kept once the daemon stops.${words.after ?? ""}`;

  it("keeps aside a file it refuses whole, starts as on no file, writes a new one at the next change, or at once where its next start needs it, and reads that one at the next start, saying nothing (A2, A3, A11, A12)", () => {
    const none = start(started().runDir).held();
    for (const [text, mode] of [["{ not json", 0o600], ["{}", 0o000], ...refuses.map((json) => [JSON.stringify(json), 0o600] as const)] as const) {
      const { runDir, said } = started();
      const file = join(runDir, name);
      writeFileSync(file, text, { mode });
      const store = start(runDir);
      expect([store.held(), store.aside()], text).toEqual([none, { refused: file, keptAs: join(runDir, kept), partly: false, says: moved(runDir) }]);
      expect(said, text).toEqual([moved(runDir)]);
      expect(readdirSync(runDir).sort(), text).toEqual((atOnce ? [kept, name] : [kept]).sort());
      // A daemon that ended here leaves the kept file, which the next start does not read.
      expect([start(runDir).aside(), said.length], text).toEqual([null, 1]);
      store.change();
      expect(readdirSync(runDir).sort(), text).toEqual([kept, name].sort());
      const next = start(runDir);
      expect([next.held(), next.aside(), said.length], text).toEqual([store.held(), null, 1]);
      chmodSync(join(runDir, kept), 0o600);
      expect(readFileSync(join(runDir, kept), "utf8")).toBe(text);
    }
  });

  it("leaves a file alone that reads, one with a field or a key it does not know among them (A5)", () => {
    for (const json of reads) {
      const { runDir, said } = started();
      const text = JSON.stringify(json);
      writeFileSync(join(runDir, name), text);
      expect(start(runDir).aside(), text).toBeNull();
      expect([readdirSync(runDir), readFileSync(join(runDir, name), "utf8"), said]).toEqual([[name], text, []]);
    }
  });

  // A store that takes nothing of a file it refuses has no such case.
  if (parts.length > 0) it("keeps aside whole a file it reads in part, holds that part, and writes it at once, or at the next change where that write fails (A4, A13)", () => {
    for (const { json, held } of parts) {
      const { runDir, said } = started();
      const text = JSON.stringify(json);
      writeFileSync(join(runDir, name), text);
      const store = start(runDir);
      expect([store.held(), store.aside()?.says, said], text).toEqual([held, moved(runDir, true), [moved(runDir, true)]]);
      expect(readFileSync(join(runDir, kept), "utf8")).toBe(text);
      const next = start(runDir);
      expect([next.held(), next.aside()], text).toEqual([held, null]);
      const failing = started().runDir;
      writeFileSync(join(failing, name), text);
      // A folder stands at the name of the partial file, so the first write fails.
      mkdirSync(partialOf(join(failing, name)));
      const unwritten = start(failing);
      expect([unwritten.held(), readdirSync(failing).includes(name)], text).toEqual([held, false]);
      removeFolder(partialOf(join(failing, name)));
      unwritten.change();
      expect(start(failing).held(), text).toEqual(unwritten.held());
    }
  });

  it("leaves a file it cannot move as it stands, keeps a change in memory alone, and says so (A6)", () => {
    for (const [text, partly] of [["{ not json", false], ...parts.map(({ json }) => [JSON.stringify(json), true] as const)] as const) {
      const { runDir, said } = started();
      const file = join(runDir, name);
      writeFileSync(file, text);
      chmodSync(runDir, 0o500);
      const store = start(runDir);
      expect(store.aside()).toEqual({ refused: file, keptAs: null, partly, says: unmoved(runDir, partly) });
      expect([said.length, said[0]?.startsWith(`${unmoved(runDir, partly)} The move failed: EACCES`)]).toEqual([1, true]);
      // The folder takes a write again, so a write that was tried would go over the file.
      chmodSync(runDir, 0o700);
      const before = store.held();
      store.change();
      expect(store.held()).not.toEqual(before);
      expect([readdirSync(runDir), readFileSync(file, "utf8")]).toEqual([[name], text]);
    }
  });
});
