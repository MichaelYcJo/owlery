// What the cases of a stage whose commit is cut or refused run on: a chain
// run up to the commit of one stage, and what an end of the daemon at that
// commit leaves (`cutStages`), for each file that names a stage as a `Cut`.
// `CUTS` holds those of `chain-stage-cut.test.ts`,
// `chain-stage-cut-worktree.test.ts` and `chain-stage-refused.test.ts`: a review round, the fix pass of a round, the
// pass of a batch of line comments and the pass on a failure of a check, each
// leaving one step for the person. The frame's stand in
// `chain-frame-cut.test.ts`, a build's in `chain-build-cut.test.ts` and the
// inspection's in `chain-inspection-cut.test.ts`. Every session runs on the
// fake adapter.
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import { readRefusals } from "../src/daemon/chain/answers";
import { type RouteAnswer, routingText } from "../src/daemon/chain/routing";
import { reviewedSays } from "../src/daemon/chain/says";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { RAN_IN_WORKTREE } from "../src/daemon/gate-where";
import { REVIEW_ALONE, type Roles, clean, closesBlock, commitFix, fixes, leavesBlock, leavesInRoundOne, noted, roles } from "./chain-roles";
import { GATE_GIVEN, type Stage, client, stageWorld, standing } from "./chain-run";
import { chainEnds } from "./chain-stages";
import { type Cleanups, DIRECTORY, NAME, TODAY, TRAILER, commitAll, commitsAfterMain, head, refuseOnce, status, write } from "./chain-work-item";
import { branchOf, git } from "./repositories";
import { world } from "./worlds";

export const DECISIONS = `${DIRECTORY}/decisions.md`;
export const ROUND = `${DIRECTORY}/trail/rounds/round-1.md`;
/** The broad gate's command: it fails until the worktree holds `fixed.txt`. */
const GATE = `[ -e fixed.txt ] && exit 0; echo " FAIL  test/greet.test.ts > greets"; exit 3`;
export const LEAVES = leavesBlock("Publish the page.", "`pnpm run deploy` after the merge.", "A publication leaves the machine.");
/** A call the stage's rule refuses, since its path leaves the worktree. */
const OUTSIDE = { tool: "Write", action: "write" as const, path: "../outside.txt", text: "../outside.txt" };

/** A crafter whose pass does `pass` and then leaves the step. */
export const leaving = (pass: (cwd: string, prompt: string) => string) => (cwd: string, prompt: string): string => `${pass(cwd, prompt)}\n${LEAVES}`;

/** One stage of the chain whose commit a case cuts: its roles, the subject and the record of its commit, the trailer below the routing's, and the sessions the chain starts once that commit stands. */
export interface Cut {
  given: Roles;
  subject: string;
  record: string;
  built?: string;
  then: string[];
  is: "round" | "fix-pass" | "comments" | "failure" | "frame" | "build" | "inspection";
  /** The role of the stage's session, the crafter's where absent. */
  role?: string;
  /** The stage of the world its chain starts from, `built` where absent. */
  world?: Stage;
  /** The request the work item stands in, none where absent. */
  request?: number;
  /** Changes the world's work item before its chain starts. */
  from?: (item: { worktree: string; branch?: string | null; baseCommit?: string | null }) => void;
}
export const CUTS: Record<"round" | "fix-pass" | "comments" | "failure", Cut> = {
  round: { is: "round", role: "proofer", given: leavesInRoundOne(), subject: "chore: record review round 1", record: ROUND, then: ["inspector"] },
  "fix-pass": { is: "fix-pass", given: { crafter: leaving(fixes) }, subject: "chore: record the fix pass of round 1", record: ROUND, built: "fake-2", then: ["proofer", "inspector"] },
  comments: {
    is: "comments",
    given: { proofer: clean, crafter: leaving((cwd) => closesBlock(1, `fixed ${commitFix(cwd)}`)) },
    subject: "chore: record the fix pass of line comments, batch 1",
    record: `${DIRECTORY}/trail/comments/batch-1.md`,
    built: "fake-2",
    then: ["proofer"],
  },
  failure: {
    is: "failure",
    world: "settled",
    given: {
      proofer: clean,
      crafter: leaving((cwd) => {
        write(cwd, "fixed.txt", "fixed\n");
        return ["```aicd", `verdict: fixed ${commitAll(cwd, "fix: answer the failed check")}`, "case: test/greet.test.ts > greets", "answer: The greeting ends.", "```", ""].join("\n");
      }),
    },
    subject: "chore: record the fix pass of failure 1 of a check",
    record: `${DIRECTORY}/trail/gate-failures/failure-1.md`,
    built: "fake-1",
    then: ["proofer", "inspector"],
  },
};
/** The one step each of those answers leaves, once `state` stands on it. */
export const STEP = (state: "left" | "taken" = "left"): [string, string][] => [["Publish the page.", state]];

/** What the record of decisions holds of a `.env` file that git ignores and that the fix pass of round 1 made: the mark of the pass, and the line of the broad gate's run after it, whose words a check's record says too (H5 of #2028). */
export const ENV_MADE = [
  "The fix pass of round 1 ended with `.env` made since Owlery read the worktree before it; git ignores it, so no commit carries it.",
  `${RAN_IN_WORKTREE} While a stage whose session may write ran, files git ignores changed: in no folder that git ignores whole, \`.env\` new. Owlery compared each file's times, size and number, not its text, so this does not say who wrote a file or whether its text differs.`,
] as const;

export const readsHead = (worktree: string, path: string, commit = "HEAD"): string => git(worktree, "show", `${commit}:${path}`);
export const recorded = (worktree: string) => readDecisionRecord(readsHead(worktree, DECISIONS));
export const steps = (worktree: string) => recorded(worktree).steps.map(({ does, state }) => [does, state]);
/** How many refused calls the head's record of them holds. */
export const refusedCalls = (worktree: string): number => readRefusals(readsHead(worktree, `${DIRECTORY}/trail/refusals.md`)).refusals.length;
/** The commits under a subject, the newest first. */
export const under = (worktree: string, subject: string): string[] => git(worktree, "log", "--format=%H", "--fixed-strings", `--grep=${subject}`).split("\n").filter((line) => line !== "");
export const keptAt = (runDir: string): string => join(runDir, "stage-commits", "1.json");
type Kept = { stage: { kind: string; startedAt: number }; texts: { path: string; before: string | null; after: string }[]; paths: string[]; blocks: unknown[]; reversals: unknown[]; then: { asks: unknown; stops: string | null } } & Record<string, unknown>;
/** Puts a file where the run folder's folder of kept commits stands, so the daemon can keep no stage's commit. */
export const keepsNoCommit = (runDir: string): void => writeFileSync(join(runDir, "stage-commits"), "a file where the folder stands");
export const readsKept = (runDir: string): Kept => JSON.parse(readFileSync(keptAt(runDir), "utf8")) as Kept;

type Client = Awaited<ReturnType<typeof client>>;
/** The chain once it runs no more. */
export const ended = (c: Client) =>
  chainEnds(c, 1);

/**
 * The chain of a work item the store held as running, once the daemon that
 * loaded it has started it again and it runs no more, or refused that start.
 * The daemon's first lists give such a chain as stopped, with the sentence
 * "The daemon ended while …", and the start comes after them in the queue of
 * changes, so a case that waits for `stopped` alone can act before it (#2206).
 */
export const ownStartEnded = (c: Client, id: number) =>
  chainEnds(c, id, undefined, (chain) => !chain.says.startsWith("The daemon ended while "));

/** Changes the text of the worktree's record of decisions, as a person's word leaves it. */
export const rewrites = (change: (text: string) => string) => (worktree: string): void => writeFileSync(join(worktree, DECISIONS), change(readFileSync(join(worktree, DECISIONS), "utf8")));
/** Puts the work item's directory back as the head holds it, as an end of the daemon before its first write leaves it. */
export const nothingWritten = (worktree: string): void => {
  git(worktree, "checkout", "--quiet", "HEAD", "--", DIRECTORY);
  git(worktree, "clean", "--quiet", "-fd", "--", DIRECTORY);
};

/** What stands of a stage's commit: the paths and the trailers of each commit under its subject, the oldest first, the head's steps and count of refused calls, whether a commit is kept, and git's status. */
export function standsOf(worktree: string, runDir: string, cut: Pick<Cut, "subject">) {
  return { commits: commitsAfterMain(worktree).filter(({ subject }) => subject === cut.subject).map(({ paths, body }) => [paths, body.split("\n")]), steps: steps(worktree), refused: refusedCalls(worktree), kept: existsSync(keptAt(runDir)), loose: status(worktree) };
}

/** `standsOf` of a stage's one commit, which holds the paths given with the record of decisions and of refused calls, and the one step the stage left. */
export const committedOnce = (cut: Cut, paths: readonly string[]): ReturnType<typeof standsOf> => ({ commits: [[[...paths, DECISIONS, `${DIRECTORY}/trail/refusals.md`].sort(), [TRAILER, ...(cut.built === undefined ? [] : [`AICD-Built-By: ${cut.built}`])]]], steps: STEP(), refused: 1, kept: false, loose: [] });

/** The runs of one file's cases up to a stage's commit, on worlds built once for the file, whose body calls it: the one with nothing recorded, and one for each other stage of the world given. `routes` gives the route a world's work item takes, by the world's stage, so its chains end where the file's facts do (`chain-run.ts#BuildOptions`); a stage it names none for takes the route the chain's start writes. */
export function cutStages(cleanups: Cleanups, others: readonly Stage[] = ["settled"], routes: Partial<Record<Stage, RouteAnswer>> = {}) {
  /** The work item `Cleared work` as `standing` builds it, built once for the file. */
  const builtWork = world(() => stageWorld("built", undefined, { route: routes.built }));
  /** That work item at each other stage, whose broad gate runs the command a case gives, and passes where it gives none. */
  const worlds = new Map(others.map((stage) => [stage, world(() => stageWorld(stage, ["Cleared work"], { gate: GATE_GIVEN, route: routes[stage] }))]));

  /** A copy of the stage's world with its daemon, whose chain then runs up to the stage's commit: `before` changes the world first. */
  async function upTo(cut: Cut, more: { before?: (worktree: string) => void; refusing?: true; options?: Partial<Parameters<typeof standing>[2]> } = {}) {
    let sessions = 0;
    // Each session of the case has an id of its own over its daemons, as an agent's have.
    const adapter = () => noted(roles(cut.given, { session: () => ({ id: `fake-${String((sessions += 1))}`, model: "fake" }), ...(more.refusing ? { asks: (_prompt, role) => (role?.role === (cut.role ?? "crafter") ? [OUTSIDE] : []) } : {}) }));
    const stood = await standing(cleanups, ["Cleared work"], { world: worlds.get(cut.world ?? "built") ?? builtWork, ...(cut.is === "failure" ? { gateCommand: GATE } : {}), roleAdapter: adapter().adapter, request: cut.request, ...more.options });
    const a = stood.workItems[0]!;
    if (cut.is === "comments" && routes.built !== REVIEW_ALONE) {
      write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, REVIEW_ALONE));
      commitAll(a.worktree, "chore: declare the work item's routing");
    }
    cut.from?.(a);
    more.before?.(a.worktree);
    const starts = async (): Promise<void> => {
      expect(await stood.c.startChain(1)).toBe("done");
      if (cut.is !== "comments") return;
      await stood.c.until(() => (stood.c.workItem(1)?.chain?.says === reviewedSays(1) ? true : undefined));
      const end = { side: "new", line: 1 } as const;
      expect(await stood.c.asked({ type: "addLineComment", requestId: 901, workItemId: 1, source: { kind: "branch" }, path: "feature.txt", start: end, end, text: "End the greeting." })).toMatchObject({ type: "lineComments" });
      expect(await stood.c.asked({ type: "sendLineComments", requestId: 902, workItemId: 1 })).toMatchObject({ type: "lineCommentsSent", to: "chain" });
    };
    /** Another daemon on the same run folder, with a client of it and the roles of the sessions it starts. */
    const next = async () => {
      const { adapter: noting, started } = adapter();
      const daemon = await stood.start({ roleAdapter: noting });
      const c = await client(daemon, cleanups);
      await c.message("ready");
      return { c, d: daemon.d, started: () => started.map(({ role }) => role?.role) };
    };
    return { ...stood, worktree: a.worktree, item: a, starts, next };
  }

  /**
   * Runs a chain to the commit of the stage and leaves the worktree and the
   * kept commit as an end of the daemon at that commit leaves them, with no
   * daemon running: `then` changes them next, as a person or another cut would.
   */
  async function cutAt(cut: Cut, more: Parameters<typeof upTo>[1] & { then?: (worktree: string, runDir: string) => void } = {}) {
    const on = await upTo(cut, more);
    const { worktree, runDir, made } = on;
    const [records, file] = [join(made.base, "cut"), join(made.base, "cut.json")];
    refuseOnce(worktree, cut.subject, `cp -R '${join(worktree, DIRECTORY)}' '${records}'; cp '${keptAt(runDir)}' '${file}'`);
    await on.starts();
    expect((await on.c.chain(1, "stopped")).says).toContain("error: the signer refuses");
    await on.d.close();
    // What the refusal then wrote into the kept commit goes with the copy the signing program took before it.
    expect(readsKept(runDir)).toMatchObject({ refused: "error: the signer refuses" });
    rmSync(join(worktree, DIRECTORY), { recursive: true });
    cpSync(records, join(worktree, DIRECTORY), { recursive: true });
    cpSync(file, keptAt(runDir));
    const from = head(worktree);
    expect(under(worktree, cut.subject)).toEqual([]);
    more.then?.(worktree, runDir);
    return { ...on, from };
  }

  return { builtWork, upTo, cutAt };
}
