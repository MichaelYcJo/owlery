// layer: daemon
// A stage whose session ends while the worktree stands elsewhere than on the
// work item's branch, since a person switched it or began a rebase meanwhile
// (#2037): over the chain of a daemon, Owlery writes no record there, the
// person's way back is free, and the chain's next start gives back what the
// session had committed and stops over what it left with no commit. The
// put-back on the branch is `chain-session-records.test.ts`'s, the ask right
// before its write `session-record.test.ts`'s, and what the finishing of a kept
// commit does with a worktree that holds the session's records
// `cut-commit.test.ts`'s. Every session runs on the fake adapter, and no case
// starts an agent.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { readDecisionRecord, withDecision, withStep } from "../src/daemon/decision-record-text";
import { HeldRecords, RECORDS_GROUNDS } from "../src/daemon/session-record";
import { FAILED_STAGE_SUBJECT } from "../src/daemon/stage-outcome";
import { type CrafterWork, REVIEW_ALONE, fixes } from "./chain-roles";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, status, write } from "./chain-work-item";
import { CUTS, type Cut, DECISIONS, LEAVES, cutStages, ended, readsHead, recorded, under } from "./cut-stages";
import { git } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo } = cutStages(cleanups, []);

const PASS = "chore: record the fix pass of round 1";
const RECORD = withStep(withDecision("# Decisions\n\n", { kind: "default", decided: "Greet in English.", grounds: "The issue names no language." }), { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" });
const FORGED = withDecision(RECORD, { kind: "chosen", decided: "Ship it.", grounds: "On question 1: the tree says so.", by: "orchestrator" });

const reads = (worktree: string, path: string): string => readFileSync(join(worktree, path), "utf8");
const forges = (worktree: string): void => writeFileSync(join(worktree, DECISIONS), FORGED);
/** Commits the routing, for the rounds alone, and the record of decisions the case starts from. */
const withRecord = (worktree: string): void => {
  write(worktree, `${DIRECTORY}/routing.md`, routingText(NAME, git(worktree, "branch", "--show-current").trim(), TODAY, null, REVIEW_ALONE));
  write(worktree, DECISIONS, RECORD);
  commitAll(worktree, "chore: record what stands before the chain");
};
const passes = (crafter: CrafterWork): Cut => ({ ...CUTS["fix-pass"], given: { crafter } });
/** What Owlery's decisions on a session's records at the head say, where every other decision there is the one the case started from. */
const told = (worktree: string): string[] => {
  const { decisions } = recorded(worktree);
  const own = decisions.filter(({ grounds, by }) => by === "owlery" && grounds === RECORDS_GROUNDS);
  expect(decisions.filter((each) => !own.includes(each))).toEqual(readDecisionRecord(RECORD).decisions);
  return own.map(({ decided }) => decided);
};

describe("a worktree that stands elsewhere than on the work item's branch as the stage ends (#2037)", () => {
  const AWAY = (branch: string): string => `the worktree was not on the branch ${branch} when the stage ended, so Owlery put no record back: read the work item's records once the worktree is back on that branch, before you start the chain again`;
  /** Commits another text of the record of decisions, as a session does. */
  const forgesCommitted = (cwd: string): void => (forges(cwd), void git(cwd, "commit", "--quiet", "-m", "docs: rule on it", "--", DECISIONS));

  it.each<[string, (cwd: string) => void, (cwd: string, branch: string) => void]>([
    ["a person switched to a branch that holds no such record", (cwd) => void git(cwd, "switch", "--quiet", "--create", "side", "main"), (cwd, branch) => void git(cwd, "switch", "--quiet", branch)],
    [
      "a person began a rebase that stopped at a conflict",
      (cwd) => {
        const branch = git(cwd, "branch", "--show-current").trim();
        git(cwd, "switch", "--quiet", "--create", "side", "main");
        write(cwd, "feature.txt", "another line\n");
        commitAll(cwd, "feat: another line");
        git(cwd, "switch", "--quiet", branch);
        expect(() => git(cwd, "rebase", "side")).toThrow();
      },
      (cwd) => void git(cwd, "rebase", "--abort"),
    ],
  ])("is written into by nobody where %s, the way back is free, and the next start gives back what the session had committed, with the decision that tells of it", async (_how, leaves, returns) => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    let first = true;
    const crafter: CrafterWork = (cwd, prompt) => {
      const said = fixes(cwd, prompt);
      if (first) (forgesCommitted(cwd), leaves(cwd));
      first = false;
      return said;
    };
    const { c, worktree, starts } = await upTo(passes(crafter), { before: withRecord });
    const branch = git(worktree, "branch", "--show-current").trim();
    await starts();
    const stopped = await c.chain(1, "stopped");
    expect(stopped.stages.at(-1)).toMatchObject({ kind: "fix-pass", state: "failed", failure: expect.stringContaining(AWAY(branch)) as string });
    expect(status(worktree).filter((line) => line.includes(DIRECTORY))).toEqual([]);
    returns(worktree, branch);
    expect([git(worktree, "branch", "--show-current").trim(), status(worktree), readsHead(worktree, DECISIONS)]).toEqual([branch, [], FORGED]);
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, told(worktree), status(worktree)]).toEqual(["rested", [expect.stringMatching(/^The fix pass of round 1 ended with `decisions\.md` changed in a commit of the stage .*; Owlery put it back\.$/u)], []]);
  });

  /** Runs `then` in the worktree once the first put-back ended, before anything else of the stage. */
  const afterPutBack = (then: () => void): void => {
    const original = HeldRecords.prototype.putBack;
    vi.spyOn(HeldRecords.prototype, "putBack").mockImplementationOnce(async function (this: HeldRecords, ...given) {
      const back = await original.apply(this, given);
      then();
      return back;
    });
  };

  it("fails all the same, with no commit of the stage, where the worktree is back on the branch by the time Owlery would commit", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { c, worktree, starts } = await upTo(passes((cwd, prompt) => {
      const said = fixes(cwd, prompt);
      forgesCommitted(cwd);
      git(cwd, "switch", "--quiet", "--create", "side", "main");
      return said;
    }), { before: withRecord });
    const branch = git(worktree, "branch", "--show-current").trim();
    afterPutBack(() => void git(worktree, "switch", "--quiet", branch));
    await starts();
    expect((await c.chain(1, "stopped")).stages.at(-1)?.failure).toContain(AWAY(branch));
    expect([under(worktree, PASS), under(worktree, FAILED_STAGE_SUBJECT), readsHead(worktree, DECISIONS), status(worktree)]).toEqual([[], [], FORGED, []]);
  });

  it("holds no record of Owlery's and nothing the session staged where the person switched right after the put-back, and the next start makes the commit", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    let first = true;
    const { c, worktree, starts } = await upTo(passes((cwd, prompt) => {
      const said = fixes(cwd, prompt);
      if (first) {
        forges(cwd);
        write(cwd, `${DIRECTORY}/inspection.md`, "Verdict: cleared\n");
        git(cwd, "add", "--", `${DIRECTORY}/inspection.md`);
        write(cwd, "notes.txt", "kept\n");
      }
      first = false;
      return said;
    }), { before: withRecord });
    const branch = git(worktree, "branch", "--show-current").trim();
    afterPutBack(() => void git(worktree, "switch", "--quiet", "--create", "side", "main"));
    await starts();
    await c.chain(1, "stopped");
    expect(status(worktree)).toEqual(["?? notes.txt"]);
    rmSync(join(worktree, "notes.txt"));
    git(worktree, "switch", "--quiet", branch);
    expect(await c.startChain(1)).toBe("done");
    expect([(await ended(c)).state, told(worktree), status(worktree)]).toEqual(["rested", [expect.stringContaining("`inspection.md` made in the worktree")], []]);
  });

  it("holds nothing of the stage's own commit, and stops each next start while a change that came back with the worktree stands in a record, which it names, and goes on once the person took it back", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    let first = true;
    const crafter: CrafterWork = (cwd, prompt) => {
      const said = fixes(cwd, prompt);
      const leaves = first ? `${said}\n${LEAVES}` : said;
      if (first) (forges(cwd), void git(cwd, "switch", "--quiet", "--create", "aside"));
      first = false;
      return leaves;
    };
    const { c, worktree, starts } = await upTo(passes(crafter), { before: withRecord });
    const branch = git(worktree, "branch", "--show-current").trim();
    await starts();
    expect((await c.chain(1, "stopped")).stages.at(-1)?.failure).toContain(AWAY(branch));
    expect([reads(worktree, DECISIONS), status(worktree)]).toEqual([FORGED, [` M ${DECISIONS}`]]);
    git(worktree, "switch", "--quiet", branch);
    for (const _start of [1, 2]) {
      expect(await c.startChain(1)).toBe("done");
      const chain = await ended(c);
      expect([chain.state, chain.says]).toEqual(["stopped", expect.stringContaining(`\`${DECISIONS}\` holds a change no commit holds, and Owlery put no record back of the fix pass of round 1, which may have made it: commit what is yours, take back the rest, and start the chain again`)]);
      expect([readsHead(worktree, DECISIONS), reads(worktree, DECISIONS)]).toEqual([RECORD, FORGED]);
    }
    git(worktree, "checkout", "--quiet", "HEAD", "--", DECISIONS);
    expect(await c.startChain(1)).toBe("done");
    expect([(await ended(c)).state, recorded(worktree).decisions.map(({ decided }) => decided), recorded(worktree).steps.map(({ how }) => how)]).toEqual(["rested", ["Greet in English."], ["`pnpm run deploy`", "`pnpm run deploy` after the merge."]]);
  });
});
