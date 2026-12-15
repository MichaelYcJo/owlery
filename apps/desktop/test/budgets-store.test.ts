// layer: logic
// The store of the person's budgets (`src/daemon/budgets.ts`): the file it
// keeps in a run folder, and what it makes of a file that is absent, that does
// not read or that holds values that do not. Each case that writes a file
// writes it under a temporary folder of its own.
import { chmodSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BUDGETS_FILE, BudgetsStore } from "../src/daemon/budgets";
import { noBudgets } from "../src/shared/budgets";

const cleanups: (() => void)[] = [];
afterEach(() => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A run folder of the case's own. */
function runFolder(): string {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-budgets-")));
  cleanups.push(() => {
    chmodSync(folder, 0o700);
    rmSync(folder, { recursive: true, force: true });
  });
  return folder;
}

/** The budgets with the given changes of the stages and the work item. */
function with_(stages: Record<string, { tokens: number | null; usd: number | null }>, workItem = { tokens: null as number | null, usd: null as number | null }) {
  const none = noBudgets();
  return { stages: { ...none.stages, ...stages }, workItem };
}

describe("the budgets a store keeps", () => {
  it("holds no budget on a run folder with no file, and names nothing in the log for it", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(new BudgetsStore(runFolder()).get()).toEqual(noBudgets());
    expect(log).not.toHaveBeenCalled();
  });

  it("writes every budget to `budgets.json`, readable by the user alone, with a stage that holds none left out, and a store started again on the folder reads them", () => {
    const folder = runFolder();
    const budgets = with_({ round: { tokens: 400000, usd: null }, build: { tokens: null, usd: 5.5 } }, { tokens: null, usd: 20 });
    new BudgetsStore(folder).set(budgets);
    expect(JSON.parse(readFileSync(join(folder, BUDGETS_FILE), "utf8"))).toEqual({ stages: { build: { tokens: null, usd: 5.5 }, round: { tokens: 400000, usd: null } }, workItem: { tokens: null, usd: 20 } });
    expect(statSync(join(folder, BUDGETS_FILE)).mode & 0o777).toBe(0o600);
    expect(new BudgetsStore(folder).get()).toEqual(budgets);
  });

  it("replaces every budget at once: a stage left out of a later set holds none, and the file loses it", () => {
    const folder = runFolder();
    const store = new BudgetsStore(folder);
    store.set(with_({ round: { tokens: 5, usd: null }, build: { tokens: 6, usd: null } }));
    store.set(with_({ build: { tokens: 7, usd: null } }));
    expect(store.get()).toEqual(with_({ build: { tokens: 7, usd: null } }));
    expect(JSON.parse(readFileSync(join(folder, BUDGETS_FILE), "utf8"))).toEqual({ stages: { build: { tokens: 7, usd: null } }, workItem: { tokens: null, usd: null } });
  });

  it("gives a copy, so a change to what it gave or to what it was given changes no budget", () => {
    const store = new BudgetsStore(undefined);
    const given = with_({ round: { tokens: 5, usd: null } });
    store.set(given);
    given.stages.round.tokens = 7;
    store.get().stages.round.tokens = 99;
    store.get().workItem.usd = 99;
    expect(store.get()).toEqual(with_({ round: { tokens: 5, usd: null } }));
  });

  it("keeps the budgets in memory alone where it is given no run folder", () => {
    const store = new BudgetsStore(undefined);
    store.set(with_({}, { tokens: 9, usd: null }));
    expect(store.get().workItem).toEqual({ tokens: 9, usd: null });
  });

  it("holds the budgets in memory where the write throws, and throws what refused it", () => {
    const folder = runFolder();
    const store = new BudgetsStore(folder);
    chmodSync(folder, 0o500);
    expect(() => store.set(with_({ round: { tokens: 5, usd: null } }))).toThrow();
    expect(store.get().stages.round).toEqual({ tokens: 5, usd: null });
  });

  it("reads a value that does not read as no budget for its place, and names nothing in the log for it", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const folder = runFolder();
    writeFileSync(join(folder, BUDGETS_FILE), JSON.stringify({ stages: { round: { tokens: 400000, usd: "x" }, build: { tokens: 0.5, usd: 3 }, gate: { tokens: 1 } }, workItem: { usd: 20.001 } }));
    expect(new BudgetsStore(folder).get()).toEqual(with_({ round: { tokens: 400000, usd: null }, build: { tokens: null, usd: 3 } }));
    expect(log).not.toHaveBeenCalled();
  });

  it("holds no budget and names the file in the log where it is no JSON or holds no object, and a store of a build with a field it does not know keeps the fields it reads", () => {
    for (const text of ["{not json", "[1]x", "null", "5", '"x"']) {
      const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
      const folder = runFolder();
      writeFileSync(join(folder, BUDGETS_FILE), text);
      expect(new BudgetsStore(folder).get(), text).toEqual(noBudgets());
      expect(log, text).toHaveBeenCalledTimes(1);
      expect(String(log.mock.calls[0]?.[0]), text).toContain(join(folder, BUDGETS_FILE));
      log.mockRestore();
    }
    const folder = runFolder();
    writeFileSync(join(folder, BUDGETS_FILE), JSON.stringify({ later: true, stages: {}, workItem: { tokens: 3, usd: null, per: "day" } }));
    expect(new BudgetsStore(folder).get().workItem).toEqual({ tokens: 3, usd: null });
  });

  it("names the file in the log where it stands and cannot be read", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const folder = runFolder();
    writeFileSync(join(folder, BUDGETS_FILE), "{}", { mode: 0o000 });
    expect(new BudgetsStore(folder).get()).toEqual(noBudgets());
    expect(log).toHaveBeenCalledTimes(1);
    expect(String(log.mock.calls[0]?.[0])).toContain(join(folder, BUDGETS_FILE));
  });
});
