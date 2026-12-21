// layer: daemon
// The processes a run of the daemon's broad gate left once its command had
// ended (#602): the record of a run that passed names them above its run
// block, the failure of a run that failed names them, and a run again for
// the load names the earlier run's below that run's sentence. Each command
// leaves a real process, which the daemon reads with the machine's `ps`.
// Every session runs on the fake adapter, on a copy of a world whose broad
// gate runs the command a case gives, and no case starts an agent. The child
// a program leaves in a group of its own stands in `chain-gate.test.ts`, and
// which processes of a listing are a run's in `gate-leftovers.test.ts`.
import { mkdtempSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { earlierRunSays } from "../src/daemon/chain/says";
import type { Chain } from "../src/shared/protocol-chain";
import { clean, roles } from "./chain-roles";
import { GATE_GIVEN, standing, stageWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, write } from "./chain-work-item";
import { LEFT_PROGRAM, LEFT_TIMES, escaped, leaves, leftNamed, leftPid } from "./left-processes";
import { removeFolder } from "./remove-folder";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` whose broad gate runs the command a case gives the daemon it starts on a copy (`chain-run.ts#GATE_GIVEN`). */
const givenWork = world(() => stageWorld("built", ["Cleared work"], { gate: GATE_GIVEN }));

const GATE_PATH = `${DIRECTORY}/trail/gate.md`;

/** A folder outside every worktree, which a command writes into and whose removal ends the processes it left. */
function outside(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-gate-case-")));
  cleanups.push(() => removeFolder(made));
  return made;
}
const env = (more: Record<string, string> = {}): Record<string, string> => ({ PATH: process.env.PATH ?? "/usr/bin:/bin", ...more });

/** The pattern of the process a command `leaves` left in `out`, as a paragraph and a clause name it. */
const named = (out: string, name: string): string => leftNamed(cleanups, out, name);

const kinds = (chain: Chain): [string, string][] => chain.stages.map(({ kind, state }) => [kind, state]);

describe("the processes a run of the broad gate left", () => {
  it("are named in the record of a run that passed, directly above its run block, where one stands in the group of the command's shell and names no folder, and arguments that hold backticks, a fence, a line break, a tab and a comment's opener are named by a text the record's reader reads, so the stage passes (S2, S5)", async () => {
    const out = outside();
    const odd = ` '\`a\`' '\`\`\`' "$(printf 'l1\\nl2\\tt')" '<!--'`;
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: leaves("odd", odd), gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    expect(kinds(await c.chain(a.id, "rested"))).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    const record = git(a.worktree, "show", `HEAD:${GATE_PATH}`);
    // The machine's `ps` writes a line break and a tab as escapes, and the record holds no backtick of the arguments.
    const item = `${escaped(`\`/usr/bin/perl -e ${LEFT_PROGRAM} ${out} odd 'a' ''' l1`)}[^\`\\t\\n]*l2[^\`\\t\\n]*t <!--\` \\(pid ${leftPid(cleanups, out, "odd")}, running for ${LEFT_TIMES}`;
    expect(record).toMatch(new RegExp(`\\n\\nOnce its command had ended, the run below left 1 process running: ${item}\\.\\n\\n\`\`\`aicd\\nrun: `, "u"));
  });

  it("are named in the failure of a run that failed, which the stage and the chain's sentence of its stop carry, and nothing is committed (S3)", async () => {
    const out = outside();
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: `${leaves("failed")}; exit 3`, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    // A route with no review round hands no failure to a pass, so the chain stops on it.
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, a.branch ?? "", TODAY, null, { route: "inspection", destination: "stop", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    const at = git(a.worktree, "rev-parse", "HEAD").trim();
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    const failure = new RegExp(`^the command exited with code 3, and once its command had ended it left 1 process running: ${named(out, "failed")}$`, "u");
    expect(stopped.stages.at(-1)).toMatchObject({ kind: "gate", state: "failed", failure: expect.stringMatching(failure) as string });
    expect(stopped.says).toBe(`The broad gate failed: ${stopped.stages.at(-1)?.failure ?? ""}.`);
    expect(git(a.worktree, "rev-parse", "HEAD").trim()).toBe(at);
  });

  it("are named in the failure of a pass whose record the reader refused, after the reader's sentence, since no paragraph was committed, which the chain's sentence of its stop carries, and nothing is committed (H3, round-1#2)", async () => {
    const out = outside();
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: `${leaves("refused")}; echo '<!-- hidden -->' > "$OWLERY_GATE_NOTES"`, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    const reader = "the notes the broad gate's command left hold a line Owlery cannot read, line 1: the line begins with `<!--`, and a record carries no HTML comment: the check reads one as text, so delete the comment";
    const failure = new RegExp(`^${escaped(`${reader}, and once its command had ended it left 1 process running: `)}${named(out, "refused")}$`, "u");
    expect(stopped.stages.at(-1)).toMatchObject({ kind: "gate", state: "failed", failure: expect.stringMatching(failure) as string });
    expect(stopped.says).toBe(`The broad gate failed: ${stopped.stages.at(-1)?.failure ?? ""}.`);
    // The head holds no record of the gate.
    expect(git(a.worktree, "ls-tree", "--name-only", "HEAD", GATE_PATH).trim()).toBe("");
  });

  it("are named for each run of a gate run again for the load: the earlier run's in its failure and below its sentence, and the run below's above the run block, each naming only its own (S7)", async () => {
    const out = outside();
    // The first run in a worktree leaves `first` and fails, and the second leaves `second` and passes.
    const gate = `if [ -e "$OUT/first.pid" ]; then ${leaves("second")}; exit 0; fi; ${leaves("first")}; exit 3`;
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: givenWork, gateCommand: gate, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean }), load: () => 9, cores: 4 });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(kinds(chain)).toEqual([["round", "finished"], ["gate", "failed"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "finished"]]);
    const first = named(out, "first");
    const second = named(out, "second");
    expect(chain.stages[1]?.failure).toMatch(new RegExp(`^the command exited with code 3, and once its command had ended it left 1 process running: ${first}$`, "u"));
    const record = git(a.worktree, "show", `HEAD:${GATE_PATH}`);
    const commit = /run: ([0-9a-f]+) against/u.exec(record)?.[1] ?? "";
    const earlier = earlierRunSays({ commit, ended: "exit code 3", load: 9, cores: 4, beside: 0 }).replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
    expect(record).toMatch(new RegExp(`\\n\\n${earlier}\\n\\nOnce its command had ended, the earlier run left 1 process running: ${first}\\.\\n\\nOnce its command had ended, the run below left 1 process running: ${second}\\.\\n\\n\`\`\`aicd\\nrun: `, "u"));
  });
});
