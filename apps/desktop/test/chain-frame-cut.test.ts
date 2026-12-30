// layer: daemon
// The commit of the frame, and of the reframe after a round, that the
// daemon's end cut or that git refused (#1940): the chain's next start makes
// it from what the daemon kept, with the files the framer left, the batch of
// the hand-over and the step once, and starts no second framer; and a word the
// person gave a question of the batch meanwhile stays. The other stages stand
// in `chain-stage-cut.test.ts`, `chain-build-cut.test.ts`,
// `chain-inspection-cut.test.ts` and `chain-merge-cut.test.ts`, and the runs
// these cases take in `cut-stages.ts#cutStages`. Every session runs on the
// fake adapter, and no case starts an agent.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { withAnswer } from "../src/daemon/decision-record-text";
import { asksFold, builds, crafterRouting, foldBlock, framedFiles, judges, noted, planOf, roles } from "./chain-roles";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, refuseOnce, status, write } from "./chain-work-item";
import { type Cut, DECISIONS, LEAVES, STEP, committedOnce, cutStages, ended, keptAt, nothingWritten, readsHead, readsKept, recorded, rewrites, standsOf, steps, under } from "./cut-stages";
import { branchOf, git } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo, cutAt } = cutStages(cleanups, []);

const DESIGN = `${DIRECTORY}/frame/design.md`;
const PLAN = `${DIRECTORY}/frame/plan.md`;
const QUESTIONS = `${DIRECTORY}/frame/questions.md`;
const ASKS = "Does the greeting end with a full stop?";
const framed = (rows = ""): Record<string, string> => ({ ...framedFiles(planOf([""])), "frame/questions.md": `# Questions for the planner: cleared work\n${rows}` });
/** Writes the frame's three files, and leaves the step. */
const frames = (rows?: string) => (cwd: string): string => {
  for (const [file, text] of Object.entries(framed(rows))) if (file.startsWith("frame/")) write(cwd, `${DIRECTORY}/${file}`, text);
  return LEAVES;
};
/** The work item as a hand-over of an issue leaves it: its routing names a framer, and nothing is built. */
const FRAME: Cut = {
  is: "frame",
  role: "framer",
  given: { framer: frames() },
  subject: "chore: record the frame of the work item",
  record: DESIGN,
  then: [],
  request: 1,
  from: (item) => {
    git(item.worktree, "reset", "--quiet", "--hard", item.baseCommit ?? "main");
    write(item.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(item as { branch: string }), TODAY).replace("| Planning | the session |", "| Planning | framer |"));
    write(item.worktree, `${DIRECTORY}/issue.md`, "# Issue #52: a role session frames the work\n");
    commitAll(item.worktree, "chore: declare the routing of the work item made from issue #52, and record the issue");
  },
};
/** The reframe after round 1, whose one finding the orchestrator folds into the frame, on a framed work item whose one phase the chain builds first. */
const REFRAME: Cut = {
  is: "frame",
  role: "framer",
  given: {
    crafter: builds,
    orchestrator: (prompt) => (asksFold(prompt) ? foldBlock("yes", [1], "The design does not name it.") : judges(prompt)),
    framer: (cwd) => {
      write(cwd, DESIGN, `${readFileSync(join(cwd, DESIGN), "utf8")}Reframed 2026-12-01 by framer, after round 1.\n`);
      return LEAVES;
    },
  },
  subject: "chore: record the reframe after round 1",
  record: DESIGN,
  then: ["crafter", "proofer"],
  request: 1,
  from: (item) => {
    git(item.worktree, "reset", "--quiet", "--hard", item.baseCommit ?? "main");
    write(item.worktree, "feature.txt", "A greeting\n");
    commitAll(item.worktree, "feat: greet");
    write(item.worktree, `${DIRECTORY}/routing.md`, crafterRouting(branchOf(item as { branch: string })).replace("| Planning | the session |", "| Planning | framer |"));
    for (const [file, text] of Object.entries(framed())) write(item.worktree, `${DIRECTORY}/${file}`, text);
    commitAll(item.worktree, "chore: record the frame of the work item");
  },
};
const FRAMES: [string, Cut, string[], number][] = [["the frame", FRAME, [DESIGN, PLAN, QUESTIONS], 0], ["the reframe after a round", REFRAME, [DESIGN], 1]];

describe("a frame whose commit was cut or refused", () => {
  it.each(FRAMES)("is committed once by the next start, with the files the framer left, its batch and its step, listed finished, with no second framer, for %s (S1, S2, S13)", async (_what, cut, files, round) => {
    const { worktree, runDir, next, from } = await cutAt(cut, { refusing: true });
    const kept = readsKept(runDir);
    expect(kept).toMatchObject({ stage: { kind: "frame", round }, head: from, cell: null, subject: cut.subject, then: { asks: null, stops: null } });
    expect(kept.paths).toEqual(expect.arrayContaining(files));
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, started()]).toEqual(["rested", cut.then]);
    expect(standsOf(worktree, runDir, cut)).toEqual(committedOnce(cut, files));
    expect(chain.stages.findLast(({ kind }) => kind === "frame")).toMatchObject({ round, state: "finished", failure: null, startedAt: kept.stage.startedAt });
    // The batch, which holds no question, stands once.
    expect(readsHead(worktree, DECISIONS).match(/^batch: none$/gmu)).toHaveLength(1);
  });

  it.each(FRAMES)("stops the chain with git's words where it is refused, and is committed once by the next start with no second framer, for %s (S16)", async (_what, cut, files) => {
    const { adapter, started } = noted(roles(cut.given));
    const { c, worktree, starts } = await upTo(cut, { options: { roleAdapter: adapter } });
    refuseOnce(worktree, cut.subject);
    await starts();
    expect((await c.chain(1, "stopped")).says).toMatch(/: error: the signer refuses; the chain's next start makes that commit again before it starts any session\.$/u);
    const before = started.length;
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect(started.slice(before).map(({ role }) => role?.role)).toEqual(cut.then);
    expect([under(worktree, cut.subject).length, steps(worktree), readsHead(worktree, files[0] ?? "").includes("Framed "), status(worktree)]).toEqual([1, STEP(), true, []]);
  });

  it.each(FRAMES)("runs again where the person put its files back meanwhile, so one commit holds the framer's files and the step once, for %s", async (_what, cut, files) => {
    const { worktree, next } = await cutAt(cut, { then: nothingWritten });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect([started(), under(worktree, cut.subject).length, steps(worktree), status(worktree)]).toEqual([["framer", ...cut.then], 1, STEP(), []]);
    expect(recorded(worktree).decisions.filter(({ grounds }) => grounds.includes(`${files[0] ?? ""} no longer holds what the stage left`))).toHaveLength(1);
  });

  it("hands over what the framer that runs again asks beside the answers the person gave the first one, none twice, and waits for it", async () => {
    const row = (at: number, asks: string): string => `| Q${String(at)} | ${asks} | a person | (a) Yes. (b) No. | (a) | open |\n`;
    const HEAD = "\n| # | Question | Who can answer | Options & what each implies | Default until answered | Status |\n|---|---|---|---|---|---|\n";
    let runs = 0;
    const cut: Cut = { ...FRAME, given: { framer: (cwd) => frames((runs += 1) === 1 ? HEAD + row(1, ASKS) + row(2, "Does it start?") : HEAD + row(1, "Is it blue?") + row(2, ASKS))(cwd) } };
    const { worktree, runDir, next } = await cutAt(cut, {
      then: (at, dir) => {
        rewrites((text) => withAnswer(withAnswer(text, 1, "It ends with none."), 2, "It does."))(at);
        writeFileSync(keptAt(dir), JSON.stringify({ ...readsKept(dir), refused: "error: the signer refuses" }));
      },
    });
    refuseOnce(worktree, cut.subject);
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, started(), under(worktree, cut.subject).length]).toEqual(["parked", ["framer"], 1]);
    expect(recorded(worktree).questions.map(({ asks, state }) => [asks, state.is])).toEqual([[ASKS, "answered"], ["Does it start?", "answered"], ["Is it blue?", "open"]]);
    expect(existsSync(keptAt(runDir))).toBe(false);
  });

  it("holds the question the framer left for the person once, with the answer they gave before the chain ran, in the batch and in the row of `frame/questions.md`, and parks on none (S2, S5)", async () => {
    const rows = `\n| # | Question | Who can answer | Options & what each implies | Default until answered | Status |\n|---|---|---|---|---|---|\n| Q1 | ${ASKS} | a person | (a) It does. (b) It does not. | (a) | open |\n`;
    const cut: Cut = { ...FRAME, given: { framer: frames(rows) } };
    const { worktree, next } = await cutAt(cut, { then: rewrites((text) => withAnswer(text, 1, "It ends with none.")) });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    expect([(await ended(c)).state, started()]).toEqual(["rested", []]);
    expect(recorded(worktree).questions.map(({ asks, state }) => [asks, state])).toEqual([[ASKS, { is: "answered", answer: "It ends with none." }]]);
    expect(readsHead(worktree, QUESTIONS)).toMatch(/\| answered \S+ by the person: \*\*It ends with none\.\*\* \|/u);
    expect([under(worktree, cut.subject).length, steps(worktree), status(worktree)]).toEqual([1, STEP(), []]);
  });
});
