// layer: logic
// What a person's word on a chain that waits decides from values
// (`src/daemon/wait-word.ts`, #1248, scenarios S3 to S5, S10 and S11): the word
// that starts a build without work it waits for, whether it is taken at its
// worktree's turn, and the two texts it writes, and the chain a stop stores. Each case calls the function with the values it is
// given. The commit of those texts and the chain's start stand in
// `daemon-wait-word.test.ts`. The last case reads the inspector's definition
// in the tree, which has the record of the word read.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { routeRows } from "../src/daemon/routing-declaration";
import { type WaitItem, NOTHING_TO_STOP_SAYS, NOT_WAITING_SAYS, looseSays, noCommitForWord, startWithoutAsked, startWithoutTurn, waitStopped, wordPaths, wordWritten } from "../src/daemon/wait-word";
import type { WhatRuns } from "../src/daemon/word-tries";
import type { Chain } from "../src/shared/protocol-chain";
import { crafterRouting, planOf } from "./chain-roles";
import { ownPath } from "./own-repository";

const F = "```";
const DAY = "2026-12-26";
const plan = (after: string): string => `${planOf([""])}\n## Overlap with the release\n\n${F}iadd\nbuild-after: ${after}\n${F}\n`;
const waitsFor = (...issues: number[]) => issues.map((issue) => ({ issue, says: `#${String(issue)} has not merged into \`main\`` }));

describe("the word a client asks", () => {
  const asked = { workItemId: 3, issues: [7, 9], grounds: "It is done elsewhere." };

  it("gives each issue once in the order given, with the grounds trimmed", () => {
    expect(startWithoutAsked({ ...asked, issues: [9, 7, 9], grounds: "  Done elsewhere.\n" })).toEqual({ workItemId: 3, issues: [9, 7], grounds: "Done elsewhere." });
  });

  it("refuses a word with no grounds, no issue or a value that is no issue's number, saying that nothing was written (S5)", () => {
    for (const grounds of ["", " \n\t", undefined, 4]) expect(startWithoutAsked({ ...asked, grounds }), String(grounds)).toEqual({ refused: "Nothing was written: say why the build starts without that work." });
    for (const issues of [[], undefined, "7", [7, "9"], [0], [-7], [7.5], [null]]) expect(startWithoutAsked({ ...asked, issues }), JSON.stringify(issues)).toEqual({ refused: "Nothing was written: name each issue the build starts without." });
    expect(startWithoutAsked({ ...asked, workItemId: "3" })).toEqual({ refused: "Nothing was written: the word names no work item." });
  });
});

describe("whether the word is taken at its worktree's turn", () => {
  const IDLE: WhatRuns = { chain: false, works: false, paneStage: null };
  const resting: Chain = { state: "rested", says: "Waits.", stages: [], since: 1, waits: "prerequisites", waitsFor: waitsFor(7) };
  type Item = WaitItem & { branch: string | null };
  /** The turn's answer for a work item that waits, with what the case changes. */
  const turn = (item: Partial<Item> = {}, more: { gone?: string; runs?: boolean; what?: Partial<WhatRuns>; held?: undefined } = {}) => {
    const held = "held" in more ? undefined : { item: { archivedAt: null, branch: "feature", chain: resting, pullRequest: null, ...item } };
    return { held, answer: startWithoutTurn({ whyNoRun: () => more.gone ?? null, workItem: () => held, chainRuns: () => more.runs ?? false, whatRuns: () => ({ ...IDLE, ...more.what }) }) };
  };

  it("takes a word on a chain that rests on the work its build is built after while nothing works in the worktree, with the branch and the chain", () => {
    const { held, answer } = turn();
    expect(answer).toEqual({ held, branch: "feature", chain: resting });
  });

  it("refuses a word where nothing can run, where the chain does not rest on that work or a run of it stands, and where the work item has no branch (S5, S7)", () => {
    expect(turn({}, { gone: "the folder of work item 3 is gone: /w" }).answer).toEqual({ refused: "Nothing was written: the folder of work item 3 is gone: /w." });
    const others: (Chain | null)[] = [null, { ...resting, waits: "request" }, { ...resting, waits: undefined }, { ...resting, state: "running" }, { ...resting, state: "stopped" }];
    for (const chain of others) expect(turn({ chain }).answer, JSON.stringify(chain)).toEqual({ refused: NOT_WAITING_SAYS });
    expect(turn({ archivedAt: 5 }).answer).toEqual({ refused: NOT_WAITING_SAYS });
    expect(turn({}, { held: undefined }).answer).toEqual({ refused: NOT_WAITING_SAYS });
    expect(turn({}, { runs: true }).answer).toEqual({ refused: NOT_WAITING_SAYS });
    expect(turn({ branch: null }).answer).toEqual({ refused: "Nothing was written: the work item has no branch yet." });
  });

  it("refuses a word on work whose pull request merged with the merge, first of every reason, and takes one whose pull request is open or closed (#2074, S7)", () => {
    const merged = { pullRequest: { number: 12, state: "merged" as const } };
    const refused = { refused: "Nothing was written: the work item's pull request #12 merged, so no build of it is left to start." };
    const answers = [turn(merged), turn(merged, { gone: "the folder of work item 3 is gone: /w" }), turn({ ...merged, branch: null }), turn({ ...merged, chain: { ...resting, state: "stopped" } }), turn({ ...merged, chain: null }), turn(merged, { what: { works: true } })];
    expect(answers.map(({ answer }) => answer)).toEqual(answers.map(() => refused));
    // A chain that runs waits for nothing, and an archived work item is refused as one.
    for (const item of [{ ...merged, chain: { ...resting, state: "running" as const } }, { ...merged, archivedAt: 5 }]) expect(turn(item).answer).toEqual({ refused: NOT_WAITING_SAYS });
    for (const state of ["open", "closed"] as const) expect(turn({ pullRequest: { number: 12, state } }).answer, state).toMatchObject({ branch: "feature" });
  });

  it("refuses a word while a session works in the work item, a pane runs a stage of its chain or the worktree's gate runs (S5)", () => {
    const until = "Start the build without that work once that has ended.";
    expect(turn({}, { what: { works: true } }).answer).toEqual({ refused: `Nothing was written: a session of the work item, or an agent it started, is working. ${until}` });
    expect(turn({}, { what: { paneStage: { kind: "round" } as WhatRuns["paneStage"] } }).answer).toEqual({ refused: `Nothing was written: a pane of the work item is running a stage of its chain. ${until}` });
    expect(turn({}, { what: { paneStage: { kind: "gate" } as WhatRuns["paneStage"] } }).answer).toEqual({ refused: `Nothing was written: the worktree's broad gate is running or waits for its turn. ${until}` });
  });

  it("says why the worktree takes no commit, and which file holds a change no commit holds (S5)", () => {
    expect([noCommitForWord(null), noCommitForWord("a merge is under way in the worktree")]).toEqual([null, "Nothing was written: a merge is under way in the worktree."]);
    expect(looseSays(["a/routing.md"])).toBe("Nothing was written: a/routing.md holds a change no commit holds. Commit it or take it back first.");
    expect(looseSays(["a/frame/plan.md", "a/routing.md"])).toBe("Nothing was written: a/frame/plan.md and a/routing.md hold a change no commit holds. Commit it or take it back first.");
  });
});

describe("the two texts a word writes", () => {
  const paths = wordPaths("agentory/threads/1-a");
  const routing = crafterRouting("feature");
  const written = (after: string, issues: number[], more: { grounds?: string; routing?: string; list?: Chain["waitsFor"] } = {}) =>
    wordWritten({ issues, grounds: more.grounds ?? "It is done elsewhere" }, { plan: { path: paths.plan, text: plan(after) }, routing: { path: paths.routing, text: more.routing ?? routing } }, "list" in more ? more.list : waitsFor(7, 9), DAY);

  it("names the plan and the routing of the work item's directory", () => {
    expect(paths).toEqual({ plan: "agentory/threads/1-a/frame/plan.md", routing: "agentory/threads/1-a/routing.md" });
  });

  it("leaves in the block the issues the word does not take out, one that merged among them, and `none` where it takes out each (S2, S3)", () => {
    expect(written("#7 #8 #9", [9])).toMatchObject({ plan: plan("#7 #8") });
    expect(written("#7 #8 #9", [9, 7])).toMatchObject({ plan: plan("#8") });
    expect(written("#7 #9", [7, 9])).toMatchObject({ plan: plan("none") });
  });

  it("says of each file what the word changes there in words that file holds, the block's line as it reads and as it read, and how the routing's line opens (S6)", () => {
    for (const [after, issues, now] of [["#7 #9", [7, 9], "none"], ["#7 #8 #9", [9, 7], "#8"]] as const) {
      const texts = written(after, [...issues]);
      if ("refused" in texts) throw new Error(texts.refused);
      const opens = "Changed 2026-12-26 by the person, in the work item's view: the build starts without waiting for #7 and #9.";
      expect(texts.holds).toEqual({ plan: `the line "build-after: ${now}", which read "build-after: ${after}" before`, routing: `the line that opens "${opens}"` });
      expect([texts.plan.split("\n").includes(`build-after: ${now}`), plan(after).split("\n").includes(`build-after: ${after}`), texts.routing.includes(`\n${opens}`)]).toEqual([true, true, true]);
    }
  });

  it("adds to the routing one line at the end of *Why this way* that names each issue in the block's order, the day and the grounds, and leaves what it declares (S4)", () => {
    const texts = written("#7 #8 #9", [9, 7], { grounds: "It is done\nelsewhere" });
    if ("refused" in texts) throw new Error(texts.refused);
    const line = "Changed 2026-12-26 by the person, in the work item's view: the build starts without waiting for #7 and #9. Grounds: It is done elsewhere.";
    expect(texts.routing.split("\n").filter((each) => !routing.split("\n").includes(each))).toEqual([line]);
    expect(texts.routing.slice(texts.routing.indexOf("## Why this way"))).toContain(line);
    expect(routeRows(texts.routing)).toEqual(routeRows(routing));
    // Text of the grounds that would read as markup elsewhere stays on that line.
    for (const grounds of ["## Why this way", "| Review | none |", "<!-- a note", "```iadd"]) expect(written("#7", [7], { grounds }), grounds).toMatchObject({ plan: plan("none") });
  });

  it("refuses a word on an issue the block does not name, on one the chain no longer waits for, and on a block or a routing that does not read (S5)", () => {
    expect(written("#7 #9", [7, 8, 12])).toEqual({ refused: `Nothing was written: ${paths.plan} does not name #8 and #12 among the work its build is built after.` });
    expect(written("none", [7])).toEqual({ refused: `Nothing was written: ${paths.plan} does not name #7 among the work its build is built after.` });
    expect(written("#7 #8 #9", [7, 8])).toEqual({ refused: "Nothing was written: the build does not wait for #8." });
    // A chain stored without its list is read by its block alone.
    expect(written("#7 #8 #9", [8], { list: undefined })).toMatchObject({ plan: plan("#7 #9") });
    expect(written("7", [7])).toMatchObject({ refused: expect.stringMatching(/^Nothing was written: agentory\/threads\/1-a\/frame\/plan\.md does not name the work its build waits for: line \d+: .+[^.]\.$/u) as string });
    expect(written("#7", [7], { routing: "# Routing\n" })).toEqual({ refused: `Nothing was written: ${paths.routing} cannot take the word: the routing declares no branch.` });
    // A comment that swallows the routing's end would swallow the word's line with it.
    expect(written("#7", [7], { routing: `${routing}\n<!-- a note\n` })).toEqual({ refused: `Nothing was written: ${paths.routing} cannot take the word: the line of the person's word would not read as text, or would change what the routing declares.` });
  });
});

describe("a person's stop of a chain that waits", () => {
  const stages = [{ kind: "frame" }] as unknown as Chain["stages"];
  const onWork: Chain = { state: "rested", says: "The build waits.", stages, since: 1, waits: "prerequisites", waitsFor: waitsFor(7, 9) };
  const onRequest: Chain = { state: "rested", says: "The work item waits for its request's answers: Second.", stages, since: 1, waits: "request" };
  const stop = (chain: Chain | null, more: { archivedAt?: number; runs?: boolean; pullRequest?: WaitItem["pullRequest"] } = {}) => waitStopped({ archivedAt: more.archivedAt ?? null, chain, pullRequest: more.pullRequest ?? null }, more.runs ?? false, 50, DAY);

  it("stores the chain stopped with its stages and no mark of the rest, and says that a person stopped it, the day and what it waited for (S10)", () => {
    expect(stop(onWork)).toEqual({ state: "stopped", says: "A person stopped the chain on 2026-12-26. It waited for the work its build is built after: #7 and #9.", stages, since: 50, stoppedByPerson: true });
    expect(stop({ ...onWork, waitsFor: undefined })).toEqual({ state: "stopped", says: "A person stopped the chain on 2026-12-26. It waited for the work its build is built after.", stages, since: 50, stoppedByPerson: true });
    expect(stop(onRequest)).toEqual({ state: "stopped", says: "A person stopped the chain on 2026-12-26. It waited for its request's answers: Second.", stages, since: 50, stoppedByPerson: true });
  });

  it("refuses a stop of a chain that rests on neither wait, runs, or belongs to an archived or unknown work item (S11)", () => {
    const refused = { refused: NOTHING_TO_STOP_SAYS };
    for (const chain of [null, { ...onWork, waits: undefined }, { ...onWork, waits: "usage" as const }, { ...onWork, state: "running" as const }, { ...onRequest, state: "stopped" as const }]) expect(stop(chain), JSON.stringify(chain)).toEqual(refused);
    for (const chain of [onWork, onRequest]) expect([stop(chain, { runs: true }), stop(chain, { archivedAt: 3 })]).toEqual([refused, refused]);
    expect(waitStopped(undefined, false, 50, DAY)).toEqual(refused);
  });

  it("refuses a stop on work whose pull request merged with the merge, and takes one whose pull request is open or closed (#2074, S7)", () => {
    const merged = { number: 12, state: "merged" as const };
    const refused = { refused: "Nothing was stopped: the work item's pull request #12 merged, so no chain of it waits to start." };
    for (const chain of [onWork, onRequest, { ...onWork, waitsFor: undefined }]) expect(stop(chain, { pullRequest: merged })).toEqual(refused);
    expect([stop(onWork, { pullRequest: merged, archivedAt: 3 }), stop({ ...onWork, state: "running" }, { pullRequest: merged, runs: true })]).toEqual([{ refused: NOTHING_TO_STOP_SAYS }, { refused: NOTHING_TO_STOP_SAYS }]);
    for (const state of ["open", "closed"] as const) expect(stop(onWork, { pullRequest: { ...merged, state } }), state).toMatchObject({ state: "stopped" });
  });
});

describe("who reads the record of the word", () => {
  it("is the inspector, whose first step has it read `routing.md` (S4)", () => {
    const definition = readFileSync(join(ownPath("apps/desktop/role-bundle", import.meta.filename), "agents", "inspector.md"), "utf8");
    expect(/^1\. ([\s\S]*?)(?=^2\. )/mu.exec(definition)?.[1]).toMatch(/Read `routing\.md`, /u);
  });
});
