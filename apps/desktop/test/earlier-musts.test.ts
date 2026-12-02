// layer: process
// The list the prompt of the orchestrator's judgment of a route gives of the
// earlier work items that hold a `must` finding (`chain/earlier-musts.ts`).
// The records stand in a temporary repository's commit, and the module reads
// them with the daemon's own reader of a round record, with no copy of it.
import { afterEach, describe, expect, it } from "vitest";
import { earlierMusts } from "../src/daemon/chain/earlier-musts";
import { type Cleanups, commitAll, head, write } from "./chain-work-item";
import { temporaryRepository } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const F = "```";
const THREADS = "agentory/threads";
/** An `iadd` block from its lines. */
const block = (...lines: string[]): string => [`${F}iadd`, ...lines, F].join("\n");
/** A round record whose findings are given as `[severity, location, close location]`, the close block with a location of its own where one is given. */
const record = (...findings: [string, string, string | null][]): string =>
  [
    "# Review round 1: an earlier work item",
    "",
    block("target: 0123abc against main"),
    "",
    "## Findings",
    "",
    ...findings.flatMap(([severity, location, close], at) => [
      `### ${String(at + 1)}. A symptom`,
      "",
      block(`severity: ${severity}`, `location: ${location}`, "evidence: read `src/a.ts:1`"),
      "",
      "Why it matters: a reason.",
      "",
      ...(close === null ? [] : [block("verdict: fixed 89abcde", "answer: Done.", `location: ${close}`), ""]),
    ]),
    "",
  ].join("\n");

/** A repository whose one commit after `main` holds the round records `records` gives, by work item and round, and the commit. */
function repositoryWith(records: Record<string, string[]>): { repo: string; head: string } {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  for (const [item, rounds] of Object.entries(records)) {
    write(made.repo, `${THREADS}/${item}/routing.md`, "routing\n");
    rounds.forEach((text, at) => write(made.repo, `${THREADS}/${item}/trail/rounds/round-${String(at + 1)}.md`, text));
  }
  commitAll(made.repo, "chore: the records");
  return { repo: made.repo, head: head(made.repo) };
}

describe("the earlier work items that hold a `must` finding", () => {
  const JUDGED = `${THREADS}/1700000600-judged`;
  const records = {
    "1700000100-check": [record(["must", "`pr-check/chain_check.py:40`, `src/a.ts`", "`test/a.test.ts`"], ["should", "`docs/x.md`", null]), record(["must", "`src/a.ts:9`, `src/b.ts`", null])],
    "1700000200-style": [record(["should", "`docs/x.md`", null])],
    // Round 10 sorts before round 2 by name, and the paths follow the rounds' numbers.
    "1700000250-ten": [record(["must", "`src/one.ts`", null]), record(["must", "`src/two.ts`", null]), ...Array.from({ length: 7 }, () => record(["should", "`docs/y.md`", null])), record(["must", "`src/ten.ts`", null])],
    "1700000300-records": [record(["must", `\`${THREADS}/1700000300-records/frame/design.md\``, `\`${THREADS}/1700000300-records/gaps.md\``])],
    "1700000400-unread": [`${record(["must", "`src/unread.ts`", null])}\n${F}iadd\nseverity: must\n`],
    "1700000500-nothing": [],
    "1700000600-judged": [record(["must", "`src/own.ts`", null])],
  };

  it("lists a work item whose rounds hold a `must` finding with the paths of the finding and of its close block, each once and in the records' order, without a line or a span", () => {
    const { repo, head: at } = repositoryWith(records);
    return expect(earlierMusts(repo, at, JUDGED)).resolves.toEqual([{ directory: `${THREADS}/1700000100-check`, paths: ["pr-check/chain_check.py", "src/a.ts", "test/a.test.ts", "src/b.ts"] }, { directory: `${THREADS}/1700000250-ten`, paths: ["src/one.ts", "src/two.ts", "src/ten.ts"] }]);
  });

  it("lists no work item for a `should` finding only, for a `must` finding that names only the work items' records, for a record the reader refuses, a fence that never closes among its lines, which leaves its finding read, for a work item with no record, and for the work item that is judged", async () => {
    const { repo, head: at } = repositoryWith(records);
    const listed = (await earlierMusts(repo, at, JUDGED))?.map(({ directory }) => directory);
    for (const left of ["1700000200-style", "1700000300-records", "1700000400-unread", "1700000500-nothing", "1700000600-judged"]) expect(listed).not.toContain(`${THREADS}/${left}`);
  });

  it("gives an empty list where no earlier work item holds one, and reads the judged work item's directory from the top of the worktree or absolute", async () => {
    const { repo, head: at } = repositoryWith({ "1700000200-style": records["1700000200-style"], [JUDGED.slice(THREADS.length + 1)]: records["1700000600-judged"] });
    await expect(earlierMusts(repo, at, JUDGED)).resolves.toEqual([]);
    await expect(earlierMusts(repo, at, `${repo}/${JUDGED}`)).resolves.toEqual([]);
  });

  it("gives null where the commit cannot be read", () => {
    const { repo } = repositoryWith(records);
    return expect(earlierMusts(repo, "0".repeat(40), JUDGED)).resolves.toBeNull();
  });
});
