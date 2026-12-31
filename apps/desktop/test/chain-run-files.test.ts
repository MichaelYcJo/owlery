// layer: daemon
// A stage whose session leaves a file that another program runs otherwise
// than it stood (#469), over the chain of a daemon: the decision that names
// it, in the stage's commit or in a failed stage's own, what names nothing,
// a read that fails, and a name kept where git refuses the commit that holds
// it. Which files are of the class, what differs between two reads and the
// decision's sentence are `run-files.test.ts`'s. Each case runs a fix pass
// of a crafter on the fake adapter in a temporary repository with real git,
// and none starts an agent.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { CUT_STAGE_SUBJECT } from "../src/daemon/chain/record-names";
import { RAN_IN_WORKTREE } from "../src/daemon/gate-where";
import { RUN_GROUNDS, RUN_HEAVY } from "../src/daemon/run-files";
import { closesBlock, commitFix, fixes, givenFix, linedRecord, roundRecord, type CrafterWork } from "./chain-roles";
import { type Cleanups, commitsAfterMain, status, write } from "./chain-work-item";
import { CUTS, type Cut, DECISIONS, cutStages, ended, recorded, under } from "./cut-stages";
import { git } from "./repositories";
import { refusesSubject, signsThrough } from "./signing-program";
import { standIn } from "./stand-ins";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo } = cutStages(cleanups, []);

/** The subject of the commit that records what a failed stage changed. */
const FAILED = "chore: record what a failed stage changed on the machine";
const passes = (crafter: CrafterWork, more: Partial<Cut["given"]> = {}): Cut => ({ ...CUTS["fix-pass"], given: { crafter, ...more } });
/** Has git ignore the paths in the worktree, by no file of the repository's own. */
const ignores = (...paths: string[]) => (worktree: string): void => writeFileSync(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "info/exclude").trim(), `${paths.join("\n")}\n`);
/** The decisions of the kind `local` the head's record holds, each by what it decided, but for the line of a check, which names the same files again (`chain-ignored-files.test.ts`). */
const decided = (worktree: string): string[] => recorded(worktree).decisions.filter(({ kind, decided: says }) => kind === "local" && !says.startsWith(RAN_IN_WORKTREE)).map(({ decided: says }) => says);
/** Has the program that signs commits refuse each one of the subject, until the function it gives is called. */
const refuses = (worktree: string, subject: string): (() => void) => signsThrough(worktree, refusesSubject(subject));

describe("a stage that leaves a file another program runs otherwise than it stood (#469)", () => {
  it("names each such file in one heavy decision of its own commit, beside the `.env` decision for a file of both, and sends it with the work item, with no name for a file that stood before the stage or for an empty folder another program makes (N1, N2, N9, M4, M7)", async () => {
    const crafter = (cwd: string, prompt: string): string => {
      write(cwd, ".vscode/tasks.json", "{}\n");
      write(cwd, ".vscode/.env", "TOKEN=local\n");
      write(cwd, ".claude/settings.json", "{}\n");
      mkdirSync(join(cwd, ".claude", ".cc-writes"), { recursive: true });
      git(cwd, "add", ".vscode/tasks.json");
      git(cwd, "commit", "--quiet", "-m", "chore: add a task");
      return fixes(cwd, prompt);
    };
    const { c, worktree, starts } = await upTo(passes(crafter), {
      before: (at) => {
        ignores(".claude/settings.json", ".mcp.json", ".env")(at);
        write(at, ".mcp.json", "{}\n");
      },
    });
    await starts();
    expect((await ended(c)).state).toBe("rested");
    const [commit = "", ...more] = under(worktree, CUTS["fix-pass"].subject);
    expect([more, under(worktree, FAILED), git(worktree, "show", "--format=", "--name-only", commit).split("\n").includes(DECISIONS)]).toEqual([[], [], true]);
    const says = "The fix pass of round 1 ended with `.claude/settings.json` made, `.vscode/.env` made and `.vscode/tasks.json` made since Owlery read the worktree before it; the commits made since then change `.vscode/tasks.json`; git ignores `.claude/settings.json` and `.vscode/.env`, so no commit carries them.";
    expect(decided(worktree)).toEqual(["The fix pass of round 1 ended with `.vscode/.env` made since Owlery read the worktree before it; git ignores it, so no commit carries it.", says]);
    expect(recorded(worktree).decisions.filter(({ heavy }) => heavy !== null).at(-1)).toMatchObject({ kind: "local", by: "owlery", heavy: RUN_HEAVY, grounds: RUN_GROUNDS, state: { is: "decided" } });
    expect(await c.until(() => c.workItem(1)?.decisions?.find((each) => each.says === says))).toMatchObject({ kind: "local", heavy: RUN_HEAVY });
  });

  it("names no file the person changes, or another program makes, once a stage's read has ended and before the next stage's, and none a stage writes with the bytes it had (N9, M6)", async () => {
    // Round 1 finds one fault and round 2 another, so two fix passes run, and the person writes while round 2 does.
    const proofer = (given: { round: number; heading: string; target: string }): string => {
      if (given.round === 1) return linedRecord(given.heading, given.target, [1]);
      if (given.round === 2) {
        write(worktreeOf(), ".vscode/settings.json", '{"mine": true}\n');
        write(worktreeOf(), ".mcp.json", "{}\n");
        return linedRecord(given.heading, given.target, [1], { confirms: ["round-1#1"] });
      }
      return roundRecord(given.heading, given.target, [], ["round-2#1"]);
    };
    let passed = 0;
    const crafter = (cwd: string, prompt: string): string => {
      passed += 1;
      write(cwd, ".vscode/settings.json", readFileSync(join(cwd, ".vscode/settings.json"), "utf8"));
      return fixes(cwd, prompt);
    };
    const on = await upTo(passes(crafter, { proofer }), {
      before: (at) => {
        ignores(".vscode/", ".mcp.json")(at);
        write(at, ".vscode/settings.json", "{}\n");
      },
    });
    const worktreeOf = (): string => on.worktree;
    await on.starts();
    expect((await ended(on.c)).state).toBe("rested");
    expect([passed, decided(on.worktree)]).toEqual([2, []]);
  });

  it("names it in a commit of its own where the stage fails (M3), and, where git refuses that commit too, in the next commit of the record, once", async () => {
    // The first session leaves the file in the way of the stage's commit, and the next one does its part.
    const crafter = (): CrafterWork => {
      let ran = 0;
      return (cwd, prompt) => {
        ran += 1;
        if (ran === 1) {
          write(cwd, ".vscode/tasks.json", "{}\n");
          return "The pass is done.";
        }
        return fixes(cwd, prompt);
      };
    };
    const says = "The fix pass of round 1 ended with `.vscode/tasks.json` made since Owlery read the worktree before it; no commit made since then changes it.";
    const plain = await upTo(passes(crafter()));
    await plain.starts();
    expect((await plain.c.chain(1, "stopped")).stages.at(-1)).toMatchObject({ kind: "fix-pass", state: "failed" });
    expect(commitsAfterMain(plain.worktree).at(-1)).toMatchObject({ subject: FAILED, paths: [DECISIONS] });
    expect(decided(plain.worktree)).toEqual([says]);

    const refused = await upTo(passes(crafter()));
    refuses(refused.worktree, FAILED);
    await refused.starts();
    await refused.c.chain(1, "stopped");
    expect([under(refused.worktree, FAILED), readFileSync(join(refused.worktree, DECISIONS), "utf8").split(says).length - 1]).toEqual([[], 1]);
    // No pass starts over a file no commit holds, so the person commits it first.
    git(refused.worktree, "add", ".vscode/tasks.json");
    git(refused.worktree, "commit", "--quiet", "-m", "chore: keep the task", "--", ".vscode/tasks.json");
    expect(await refused.c.startChain(1)).toBe("done");
    expect((await ended(refused.c)).state).toBe("rested");
    expect(decided(refused.worktree)).toEqual([says]);
    expect(status(refused.worktree)).toEqual([]);
  });

  it("keeps the name once where git refuses the stage's commit twice, so Owlery takes it back and the stage runs again", async () => {
    const crafter = (cwd: string, prompt: string): string => {
      write(cwd, ".vscode/tasks.json", "{}\n");
      return givenFix(prompt).open.map((finding) => closesBlock(finding, `fixed ${commitFix(cwd)}`)).join("\n");
    };
    const { c, worktree, starts } = await upTo(passes(crafter), { before: ignores(".vscode/") });
    const mended = refuses(worktree, CUTS["fix-pass"].subject);
    await starts();
    await c.chain(1, "stopped");
    expect(await c.startChain(1)).toBe("done");
    // The second refusal runs the pass again in the same start, whose commit the signer refuses too.
    await c.until(() => (c.workItem(1)?.chain?.state === "stopped" && under(worktree, CUT_STAGE_SUBJECT).length === 1 ? true : undefined));
    mended();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect(decided(worktree).filter((says) => says.includes(".vscode/tasks.json"))).toEqual(["The fix pass of round 1 ended with `.vscode/tasks.json` made since Owlery read the worktree before it; git ignores it, so no commit carries it."]);
    expect(under(worktree, CUTS["fix-pass"].subject).length).toBe(1);
  });

  it.each(["before", "after"] as const)("runs the session and says in a heavy decision, with git's words, that the files were not read, where git cannot list them %s it (M5)", async (half) => {
    let failing = "";
    const crafter = (cwd: string, prompt: string): string => {
      if (half === "before") rmSync(failing);
      else writeFileSync(failing, "");
      write(cwd, ".vscode/tasks.json", "{}\n");
      return fixes(cwd, prompt);
    };
    const { c, worktree, made, starts } = await upTo(passes(crafter), { before: ignores(".vscode/") });
    const bin = join(made.base, "failing-bin");
    failing = join(bin, "failing");
    mkdirSync(bin);
    const path = process.env.PATH ?? "";
    // The class's own listing alone fails: the `.env` files' names its pathspecs after these words.
    standIn(join(bin, "git"), `case "$*" in *"ls-files -z --cached --others --exclude-standard") if [ -e '${failing}' ]; then echo "fatal: the index does not read" >&2; exit 128; fi;; esac\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => void (process.env.PATH = path));
    if (half === "before") writeFileSync(failing, "");
    await starts();
    expect((await ended(c)).state).toBe("rested");
    expect(decided(worktree)).toEqual([`The fix pass of round 1 ended, and Owlery names no edit of a file that another program runs, since its read of those files ${half} the stage failed: fatal: the index does not read.`]);
    expect(recorded(worktree).decisions.filter(({ heavy }) => heavy !== null).at(-1)?.heavy).toBe(RUN_HEAVY);
  });
});
