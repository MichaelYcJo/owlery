// layer: daemon
// How often a chain asks git for what a commit holds under `agentory/`: the
// daemon keeps it in memory (`src/daemon/commit-files.ts`), and what it keeps
// and when it asks again is `commit-files.test.ts`'s. The case is one chain of
// the daemon's to its pull request, on the fake adapter.
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, expect, it } from "vitest";
import { roles } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { chainPasses } from "./chain-stages";
import { type Cleanups, DIRECTORY, head } from "./chain-work-item";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { STATE_MS } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const builtWork = world(() => stageWorld("built"));

/** The stages the case's chain runs. */
const STAGES = ["round", "fix-pass", "round", "gate", "inspection", "pull-request"] as const;

/** The case's limit, which encloses the waits of `chainPasses`, each with its own bound: the chain's start, the begin and the end of each stage, and the rest. */
const CHAIN_MS = (2 + 2 * STAGES.length) * STATE_MS;

/** A read of what a commit named by its whole id holds under `agentory/`, but the list of all of it, as the readers of a commit's files start one where nothing is kept. The one other read that has its form is the small change's of `config.json`, at `small-change.ts`. */
const ONE_BY_ONE = /^(?:show .*[0-9a-f]{40}:agentory\/(?!config\.json$)|ls-tree -z --name-only [0-9a-f]{40} -- agentory\/)/u;

it("lists the records of each commit once and reads each of their texts once in each folder for the readers of `commit-reads.ts`, and runs the stages it ran before (S1)", async () => {
  const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles(), commitPollMs: 600_000 });
  const a = stood.workItems[0]!;
  const [bin, noted, path] = [join(stood.made.base, "noting-bin"), join(stood.made.base, "noted.txt"), process.env.PATH ?? ""];
  mkdirSync(bin);
  standIn(join(bin, "git"), `case "$1" in ls-tree|show|cat-file) echo "$(pwd -P)|$*" >> '${noted}';; esac\nPATH='${path}' exec git "$@"`);
  process.env.PATH = `${bin}:${path}`;
  cleanups.push(() => void (process.env.PATH = path));
  expect(await stood.c.startChain(a.id)).toBe("done");
  const chain = await chainPasses(stood.c, a.id, STAGES);
  // The close waits for each git the daemon started, so nothing is noted after it.
  await stood.d.close();
  process.env.PATH = path;
  expect([chain.says, chain.stages.map(({ kind, round, state }) => [kind, round, state])]).toEqual(["Pull request #1 is open.", [["round", 1, "finished"], ["fix-pass", 1, "finished"], ["round", 2, "finished"], ["gate", 2, "finished"], ["inspection", 2, "finished"], ["pull-request", 2, "finished"]]]);
  const reads = readFileSync(noted, "utf8").split("\n").slice(0, -1).map((line) => line.split("|") as [string, string]);
  const of = (kind: RegExp): string[] => reads.filter(([, args]) => kind.test(args)).map((read) => read.join(" "));
  const [lists, texts] = [of(/^ls-tree -r -t -z [0-9a-f]{40} -- agentory\/$/u), of(/^cat-file blob [0-9a-f]{40}$/u)];
  // The head the chain rests at was read, and its inspection from the object that holds it.
  expect(lists).toContain(`${a.worktree} ls-tree -r -t -z ${head(a.worktree)} -- agentory/`);
  expect(texts).toContain(`${a.worktree} cat-file blob ${git(a.worktree, "rev-parse", `HEAD:${DIRECTORY}/inspection.md`).trim()}`);
  expect([lists, texts]).toEqual([[...new Set(lists)], [...new Set(texts)]]);
  expect(of(ONE_BY_ONE)).toEqual([]);
}, CHAIN_MS);
