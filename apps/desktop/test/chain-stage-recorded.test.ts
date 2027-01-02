// layer: daemon
// A stage whose commit was cut or refused and whose record a program, a hook or the
// person changed since (#1940), over the chain of a daemon: where the branch
// holds the record in their words the stage is recorded, and where the
// commit was refused the next start commits the record as it stands, each
// with the stage's step once and no second session; and a branch's new name
// that waits is committed after the kept commit (#1959's C9). What counts as
// the record of each kind of stage stands in `cut-commit.test.ts`. Every
// session runs on the fake adapter, and no case starts an agent.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { CUT_STAGE_SUBJECT } from "../src/daemon/chain/record-names";
import { routingText } from "../src/daemon/chain/routing";
import { RENAMED_ROUTING_SUBJECT } from "../src/daemon/word-commit";
import { REVIEW_ALONE, WHOLE_TO_BRANCH, builds, clean, framedForBuild, noted, phaseOf, phaseRecord, roles } from "./chain-roles";
import { type Cleanups, DIRECTORY, NAME, TODAY, TRAILER, commitAll, commitsAfterMain, refuseOnce, status, write } from "./chain-work-item";
import { CUTS, type Cut, DECISIONS, LEAVES, ROUND, STEP, cutStages, ended, keptAt, readsHead, steps, under } from "./cut-stages";
import { git } from "./repositories";
import { REFUSES, SIGNER_REFUSES, signsThrough } from "./signing-program";
import { standIn } from "./stand-ins";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo, cutAt } = cutStages(cleanups, [], { built: REVIEW_ALONE });
/** The stage of round 1, which the review alone ends with. */
const ROUND_1: Cut = { ...CUTS.round, then: [] };
const PLAN = `${DIRECTORY}/frame/plan.md`;
const ROUTING = `${DIRECTORY}/routing.md`;
const BUILD: Cut = {
  is: "build",
  given: { proofer: clean, crafter: (cwd, prompt) => (builds(cwd, prompt), phaseOf(prompt) === 1 ? LEAVES : undefined) },
  subject: "chore: record phase 1 of the build",
  record: phaseRecord(1),
  then: ["crafter", "proofer"],
  from: (item) => void framedForBuild(item),
};

/** The text of `sh` that ends each file of `paths` whose path holds `of` with an empty line where it lacks one, as a formatter does, and runs `then` where it changed one. */
const formatter = (paths: string, of: string, then: string): string => `changed=0\nfor f in $(${paths} | grep '${of}'); do\n  if [ -n "$(tail -n 1 "$f")" ]; then printf '\\n' >> "$f"; changed=1; fi\ndone\nif [ $changed = 1 ]; then ${then}; fi`;
/** A `pre-commit` hook of that text, which the person's git runs and Owlery's does not. */
const formats = (worktree: string, of: string, then: string): void => {
  standIn(join(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim(), "pre-commit"), `${formatter("git diff --cached --name-only", of, then)}\nexit 0`);
};
/** What stands of the stage once: its step, no decision that it runs again, no kept commit and nothing loose. */
const once = (worktree: string, runDir: string) => [steps(worktree), under(worktree, CUT_STAGE_SUBJECT), existsSync(keptAt(runDir)), status(worktree)];
const ONCE = [STEP(), [], false, []];

describe("a stage's record that a program, a hook or the person changed", () => {
  it.each([
    [ROUND_1, "rounds/round-", ROUND],
    [BUILD, "frame/plan\\|phases/phase-", phaseRecord(1)],
  ])("is committed by the next start as the program that refused it left it, with no second session, for the stage $is (S16)", async (cut, of, record) => {
    const { adapter, started } = noted(roles(cut.given, { session: () => ({ id: "fake-1", model: "fake" }) }));
    const { c, worktree, runDir, starts } = await upTo(cut, { options: { roleAdapter: adapter } });
    signsThrough(worktree, formatter(`printf '%s\\n' "$paths"`, of, "echo formatted >&2; exit 1"));
    await starts();
    // Each later stage's commit is refused once by the program too, and made by the start after it.
    for (let at = 0; at < 6 && (await ended(c)).state === "stopped"; at += 1) expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect(started.map(({ role }) => role?.role)).toEqual([cut.role ?? "crafter", ...cut.then]);
    expect([under(worktree, cut.subject).length, readsHead(worktree, record).endsWith("\n\n"), once(worktree, runDir)]).toEqual([1, true, ONCE]);
  });

  it("stands once where the person committed it by hand in their own words after the refusal, and where a hook changed and staged it in the commit the daemon's end cut (H4)", async () => {
    const { adapter, started } = noted(roles(ROUND_1.given, { session: () => ({ id: "fake-1", model: "fake" }) }));
    const on = await upTo(ROUND_1, { options: { roleAdapter: adapter } });
    refuseOnce(on.worktree, ROUND_1.subject);
    await on.starts();
    await on.c.chain(1, "stopped");
    writeFileSync(join(on.worktree, ROUND), `${readFileSync(join(on.worktree, ROUND), "utf8")}\n`);
    git(on.worktree, "add", "--", DIRECTORY);
    git(on.worktree, "commit", "--quiet", "-m", "chore: the round");
    expect(await on.c.startChain(1)).toBe("done");
    expect((await ended(on.c)).state).toBe("rested");
    expect([started.map(({ role }) => role?.role), once(on.worktree, on.runDir)]).toEqual([["proofer", ...ROUND_1.then], ONCE]);

    const staged = await cutAt(ROUND_1, {
      then: (at) => {
        formats(at, "rounds/round-", `git add '${ROUND}'`);
        git(at, "add", "--", ROUND, DECISIONS);
        git(at, "commit", "--quiet", "-m", ROUND_1.subject, "-m", TRAILER, "--", ROUND, DECISIONS);
      },
    });
    const next = await staged.next();
    expect(await next.c.startChain(1)).toBe("done");
    expect((await ended(next.c)).state).toBe("rested");
    // The index holds the text the hook found, since git commits the paths it was given from an index of its own.
    expect([next.started(), under(staged.worktree, ROUND_1.subject).length, once(staged.worktree, staged.runDir).slice(0, 3)]).toEqual([ROUND_1.then, 1, ONCE.slice(0, 3)]);
    expect(readFileSync(join(staged.worktree, ROUND), "utf8")).toBe(readsHead(staged.worktree, ROUND));
  });

  it("stops the chain with the plan's path where the person changed the plan of a build that was cut, and is finished once they committed it, in a commit the next phase starts after, with no second session of the phase (S8)", async () => {
    const { worktree, runDir, next } = await cutAt(BUILD, { then: (at) => writeFileSync(join(at, PLAN), `${readFileSync(join(at, PLAN), "utf8")}\nA person's line.\n`) });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, chain.says?.startsWith(`The chain stopped: ${PLAN} holds a change that no commit holds`), started(), existsSync(keptAt(runDir))]).toEqual(["stopped", true, [], true]);
    git(worktree, "add", "--", PLAN);
    git(worktree, "commit", "--quiet", "-m", "docs: plan", "--", PLAN);
    expect(await c.startChain(1)).toBe("done");
    expect(await ended(c)).toMatchObject({ state: "rested" });
    expect([started(), once(worktree, runDir), readsHead(worktree, phaseRecord(1)).length > 0]).toEqual([BUILD.then, ONCE, true]);
  });
});

describe("a branch's new name that waits beside a stage's kept commit", () => {
  const NEW = "owlery/second-name";
  /** Round 1 on a route whose next stage is the broad gate, so a stage follows the name's commit. */
  const GATED: Cut = {
    ...CUTS.round,
    from: (item) => {
      write(item.worktree, ROUTING, routingText(NAME, item.branch ?? "", TODAY, null, WHOLE_TO_BRANCH));
      commitAll(item.worktree, "chore: declare the work item's routing");
    },
  };
  /** A round cut in its commit, and the work item then renamed with its branch while the program that signs commits refuses each whose subject `subjects` matches. */
  const renamed = async (subjects: string) => {
    const on = await cutAt(GATED);
    const { c, started } = await on.next();
    const refuses = (pattern: string): void => void signsThrough(on.worktree, `if printf '%s\\n' "$subject" | grep -qx "${pattern}"; then ${REFUSES}; fi`);
    refuses(subjects);
    expect(await c.asked({ type: "renameWorkItem", requestId: 70, id: 1, title: "Second name", branch: true })).toEqual({ type: "done", requestId: 70 });
    await c.until(() => (c.workItem(1)?.wordOwed?.waits === "retry" ? true : undefined));
    return { ...on, c, started, mended: () => refuses("no subject") };
  };
  const after = (worktree: string): string[] => {
    const subjects = commitsAfterMain(worktree).map(({ subject }) => subject);
    return subjects.slice(subjects.indexOf(GATED.subject));
  };

  it("is committed after the kept commit and before the next stage, with no second session of the cut stage (S17)", async () => {
    const { c, worktree, runDir, started, mended } = await renamed(".*");
    mended();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect(after(worktree).slice(0, 3)).toEqual([GATED.subject, RENAMED_ROUTING_SUBJECT, "chore: record the broad gate's run"]);
    expect([started(), once(worktree, runDir), readsHead(worktree, ROUTING).includes(`| Branch | ${NEW} |`)]).toEqual([GATED.then, ONCE, true]);
  });

  it("stops the chain where git refuses it after the kept commit stood, which stays, and the next start commits the name and goes on (S17)", async () => {
    const { c, worktree, runDir, started, mended } = await renamed(RENAMED_ROUTING_SUBJECT);
    expect(await c.startChain(1)).toBe("done");
    expect(await ended(c)).toMatchObject({ state: "stopped", says: `The chain stopped: the branch's new name in ${ROUTING} was not committed: ${SIGNER_REFUSES}.`, stages: [{ kind: "round", state: "finished" }] });
    expect([after(worktree), started(), existsSync(keptAt(runDir)), steps(worktree)]).toEqual([[GATED.subject], [], false, STEP()]);
    mended();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect([after(worktree).slice(0, 2), started(), once(worktree, runDir)]).toEqual([[GATED.subject, RENAMED_ROUTING_SUBJECT], GATED.then, ONCE]);
  });
});
