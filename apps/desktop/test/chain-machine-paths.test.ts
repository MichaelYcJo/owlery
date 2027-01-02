// layer: daemon
// A chain's records name no folder of the person's machine (#2163): after each
// stage whose session may write, no text file of the work item's directory
// does at the branch's head, one the session committed itself past the rule
// of its git among them, over which the chain then stops
// (`session-folders.test.ts`), and
// a stage's commit that the daemon's end cut is finished with the texts it was
// kept with (`src/daemon/stage-commit.ts#commitSwept`, `cut-commit.ts`). The
// home is a made-up one, and every session runs on the fake adapter. The pass
// on a merge stands in `daemon-merge-pass.test.ts`, the chain in a pane in
// `machine-paths-commit.test.ts`, and the rule of a text in
// `machine-paths.test.ts`.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { STAGE_STEPS_SUBJECT } from "../src/daemon/chain/record-names";
import { routingText } from "../src/daemon/chain/routing";
import { REVIEW_ALONE, builds, clean, closesBlock, commitFix, fixes, framedFiles, framedForBuild, leavesBlock, phaseRecord, planOf } from "./chain-roles";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, status, write } from "./chain-work-item";
import { CUTS, type Cut, DECISIONS, cutStages, ended, keptAt, readsHead, readsKept, recorded, under } from "./cut-stages";
import { git } from "./repositories";

const HOME = "/Users/ada.b";
beforeEach(() => {
  vi.stubEnv("HOME", HOME);
});
const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  vi.unstubAllEnvs();
});

const { upTo, cutAt } = cutStages(cleanups, ["settled"], { built: REVIEW_ALONE });

const EVIDENCE = `${DIRECTORY}/evidence/run.txt`;
/** The text of a record that names the worktree and the home. */
const ranIn = (cwd: string): string => `ran in ${cwd}/src with ${HOME}/.tool\n`;
/** A step in words that name the home and a file of the worktree. */
const leaves = (cwd: string): string => leavesBlock(`Publish ${cwd}/page.md.`, `\`cp ${cwd}/page.md ${HOME}/out\``, "A publication leaves the machine.");
/** A crafter whose pass does `pass`, commits a record that names both, once, and whose answer leaves the step. */
const naming = (pass: (cwd: string, prompt: string) => string | undefined) => (cwd: string, prompt: string): string => {
  const answer = pass(cwd, prompt) ?? "";
  if (!existsSync(join(cwd, EVIDENCE))) {
    write(cwd, EVIDENCE, ranIn(cwd));
    git(cwd, "add", "--", EVIDENCE);
    git(cwd, "commit", "--quiet", "-m", "docs: keep the run", "--", EVIDENCE);
  }
  return `${answer}\n${leaves(cwd)}`;
};
/** A plan of one phase whose row names the home. */
const NAMING_PLAN = planOf([""]).replace("The greeting's part 1", `The greeting of ${HOME}/notes.md`);
/** The stages whose session may write, each with the roles of a chain that comes to it: the frame of a plan, the build of its one phase, and the passes of `CUTS`. */
const WRITING: Cut[] = [
  {
    is: "frame",
    role: "framer",
    given: {
      // A framer commits nothing, so the record stands at the head before it.
      framer: (cwd) => {
        for (const [file, text] of Object.entries(framedFiles(NAMING_PLAN))) if (file.startsWith("frame/")) write(cwd, `${DIRECTORY}/${file}`, text);
        return leaves(cwd);
      },
    },
    subject: "chore: record the frame of the work item",
    record: `${DIRECTORY}/frame/plan.md`,
    then: [],
    request: 1,
    from: (item) => {
      git(item.worktree, "reset", "--quiet", "--hard", item.baseCommit ?? "main");
      write(item.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, item.branch ?? "", TODAY).replace("| Planning | the session |", "| Planning | framer |"));
      write(item.worktree, EVIDENCE, ranIn(item.worktree));
      commitAll(item.worktree, "chore: declare the routing of the work item made from issue #52");
    },
  },
  {
    is: "build",
    given: { proofer: clean, crafter: naming((cwd, prompt) => builds(cwd, prompt)) },
    subject: "chore: record phase 1 of the build",
    record: phaseRecord(1),
    then: ["proofer"],
    from: (item) => void framedForBuild(item, NAMING_PLAN),
  },
  { ...CUTS["fix-pass"], given: { crafter: naming(fixes) } },
  { ...CUTS.comments, given: { proofer: clean, crafter: naming((cwd) => closesBlock(1, `fixed ${commitFix(cwd)}`)) } },
  {
    ...CUTS.failure,
    given: {
      proofer: clean,
      crafter: naming((cwd) => {
        write(cwd, "fixed.txt", "fixed\n");
        return ["```aicd", `verdict: fixed ${commitAll(cwd, "fix: answer the failed check")}`, `case: ${cwd}/test/greet.test.ts > greets`, "```", ""].join("\n");
      }),
    },
  },
];

/** What the head's records of the work item hold that names a folder of the machine, as git's own search finds it. */
function named(worktree: string): string {
  try {
    return git(worktree, "grep", "-n", "-F", "-e", HOME, "-e", worktree, "HEAD", "--", DIRECTORY);
  } catch (error) {
    if ((error as { status?: number }).status === 1) return "";
    throw error;
  }
}

describe("the records a chain commits", () => {
  it.each(WRITING)("name no folder of the machine once the stage $is is committed, with the record its session committed itself, and the worktree holds no change (S26)", async (cut) => {
    const on = await upTo(cut);
    await on.starts();
    const chain = await ended(on.c);
    expect([chain.state, under(on.worktree, cut.subject).length]).toEqual([cut.role === "framer" ? "rested" : "stopped", 1]);
    expect([named(on.worktree), status(on.worktree)]).toEqual(["", []]);
    expect(readsHead(on.worktree, EVIDENCE)).toBe("ran in src with ~/.tool\n");
    expect(git(on.worktree, "show", "--format=", "--name-only", under(on.worktree, cut.subject)[0] ?? "").trim().split("\n")).toEqual(expect.arrayContaining([DECISIONS, EVIDENCE, cut.record]));
    expect(recorded(on.worktree).steps[0]).toMatchObject({ does: "Publish page.md.", how: "`cp page.md ~/out`" });
  });

  it("name none in the commit of what a build left that failed for want of its record, whose session committed the record (S26)", async () => {
    const on = await upTo({ ...CUTS["fix-pass"], is: "build", given: { crafter: naming(() => undefined) }, from: (item) => void framedForBuild(item, NAMING_PLAN) });
    await on.starts();
    await on.c.chain(1, "stopped");
    expect(git(on.worktree, "log", "-1", "--format=%s").trim()).toBe(STAGE_STEPS_SUBJECT);
    expect([named(on.worktree), readsHead(on.worktree, EVIDENCE), status(on.worktree)]).toEqual(["", "ran in src with ~/.tool\n", []]);
  });

  it.each(WRITING.slice(0, 3))("name none where the daemon's end cut the commit of the stage $is, which the next start makes from the texts it kept, with no second session of the stage (S29)", async (cut) => {
    const { worktree, runDir, next } = await cutAt(cut);
    const kept = readsKept(runDir);
    const gives = JSON.stringify([kept.texts.map(({ after }) => after), kept.blocks]);
    expect([gives.includes(HOME), gives.includes(`${worktree}/`)]).toEqual([false, false]);
    expect(readsHead(worktree, EVIDENCE)).toContain(HOME);
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect(started()).toEqual(cut.then.filter((role) => role !== "inspector"));
    const [commit = "", ...more] = under(worktree, cut.subject);
    expect([more, named(worktree), status(worktree), existsSync(keptAt(runDir))]).toEqual([[], "", [], false]);
    expect(readsHead(worktree, EVIDENCE, commit)).toBe("ran in src with ~/.tool\n");
  });
});
