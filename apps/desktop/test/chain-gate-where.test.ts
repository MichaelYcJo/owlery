// layer: daemon
// Where the daemon's check runs, as its record and its failure say it
// (`src/daemon/gate-where.ts`; S18 and H5 of #2028): a `Daemon` on a
// temporary repository in whose new worktrees no setup runs, and whose broad
// gate is a program of a folder git ignores, which the case writes in the
// work item's worktree. The paragraph's place in the record's text is held
// by `inspection-records.test.ts`, which failures say it by
// `gate-outcome.test.ts`, and the same words of a pane's chain command by
// `chain-command-stages.test.ts`.
import { afterEach, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { roles } from "./chain-roles";
import { standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, write } from "./chain-work-item";
import { git } from "./repositories";

const GATE_PATH = `${DIRECTORY}/trail/gate.md`;

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

it("commits a passed run with one line that says it ran in the work item's worktree and loaded a file git ignores as it stood there, directly above its run block, and says in the one sentence of a failed run where it ran (S18 of #2028)", async () => {
  const { c, workItems } = await standing(cleanups, ["Cleared work"], { gate: "sh vendor/check.sh", roleAdapter: roles() });
  const a = workItems[0]!;
  write(a.worktree, ".gitignore", "vendor/\n");
  // A route with no review round hands no failure to a pass, so the chain stops on it.
  write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, a.branch ?? "", TODAY, null, { route: "inspection", destination: "stop", answered: TODAY }));
  commitAll(a.worktree, "chore: declare the work item's routing");
  const ran = git(a.worktree, "rev-parse", "HEAD").trim();
  write(a.worktree, "vendor/check.sh", "exit 0\n");
  expect(await c.startChain(a.id)).toBe("done");
  const passed = await c.chain(a.id, "rested");
  expect(passed.stages.find(({ kind }) => kind === "gate")).toMatchObject({ state: "finished", failure: null });
  const record = git(a.worktree, "show", `HEAD:${GATE_PATH}`);
  expect(record).toBe(
    `# Broad gate: ${NAME}\n\nThis check ran in the work item's worktree, so any file it loaded at a path git ignores was loaded as it stood there, and no review is shown such a file.\n\n\`\`\`aicd\nrun: ${ran} against ${a.baseCommit ?? ""}\n\`\`\`\n`,
  );

  // The same command fails by the ignored file alone, which no commit holds.
  write(a.worktree, "vendor/check.sh", "exit 3\n");
  write(a.worktree, "feature.txt", "Another greeting\n");
  commitAll(a.worktree, "feat: greet again");
  c.messages.length = 0;
  expect(await c.startChain(a.id)).toBe("done");
  const failed = await c.chain(a.id, "stopped");
  const why = "in the work item's worktree, with the files there that git ignores, the command exited with code 3";
  expect(failed.stages.at(-1)).toMatchObject({ kind: "gate", state: "failed", failure: why });
  expect(failed.says).toBe(`The broad gate failed: ${why}.`);
  expect(git(a.worktree, "show", `HEAD:${GATE_PATH}`)).toBe(record);
});
