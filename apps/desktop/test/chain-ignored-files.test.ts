// layer: daemon
// What the record of a check and the work item's record of decisions say of
// the files git ignores that changed while a stage ran (S27, S29 to S31 and H5
// of #2028), and what the path of the work item says of that run (#724): a `Daemon` runs a work item's chain on a temporary repository
// with real git, from round 1 through a fix pass of a crafter on the fake
// adapter to the broad gate. What two reads compare and each form of the line
// are `ignored-files.test.ts`'s, and what is kept between two reads
// `ignored-reads.test.ts`'s.
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, expect, it } from "vitest";
import { RAN_IN_WORKTREE } from "../src/daemon/gate-where";
import { NOTE_RULE_LEAD } from "../src/daemon/chain/prompts";
import { stepWords } from "../src/shared/path-words";
import { type CrafterWork, clean, fixes, noted, proofs, roles, runSection } from "./chain-roles";
import { client } from "./chain-run";
import { type Cleanups, DIRECTORY, commitAll, commitsAfterMain, status, write } from "./chain-work-item";
import { CUTS, type Cut, DECISIONS, cutStages, ended, recorded } from "./cut-stages";
import { git } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo } = cutStages(cleanups, ["built"]);

/** A fix pass that does `work` in the worktree before it fixes the round's finding. */
const passes = (work: (worktree: string) => void): Cut => ({ ...CUTS["fix-pass"], given: { crafter: ((cwd, prompt) => (work(cwd), fixes(cwd, prompt))) satisfies CrafterWork } });
/** Has git ignore the installed packages, by no file of the repository's own, and installs one. */
const installs = (worktree: string): void => {
  writeFileSync(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "info/exclude").trim(), "node_modules/\ndist/\n");
  write(worktree, "node_modules/dep/index.js", "module.exports = false;\n");
};
const LIMITS = "Owlery compared each file's times, size and number, not its text, so this does not say who wrote a file or whether its text differs.";
/** The paragraph above the run block of the head's gate record. */
const paragraph = (worktree: string): string => /\n\n(This check ran .*)\n\n```aicd\nrun: /u.exec(git(worktree, "show", `HEAD:${DIRECTORY}/trail/gate.md`))?.[1] ?? "";
/** Waits until the chain runs no more and holds that it rested, with its sentence beside it where it did not. */
const rests = async (c: Parameters<typeof ended>[0]): Promise<void> => {
  const { state, says } = await ended(c);
  expect({ state, says }).toEqual({ state: "rested", says });
};
/** The note and the whole line the path gives the gate's run, as the daemon composes it from the record it committed (#724). */
const onPath = async (c: Parameters<typeof ended>[0]): Promise<(string | null | undefined)[][]> => {
  const answer = await c.asked({ type: "readPath", requestId: 90, workItemId: 1 });
  return answer.type !== "path" || answer.path === null ? [] : answer.path.steps.filter(({ kind }) => kind === "tests").map((step) => [stepWords(step)?.note, stepWords(step)?.whole]);
};
const PASSED = "The broad gate, the run of all the tests, passed.";
const CHANGED = `${PASSED} Files that git ignores, such as installed packages and build output, changed while an agent worked, so the run may have used one that no review saw. Its record says where.`;
const UNREAD = `${PASSED} Owlery did not check the files that git ignores, such as installed packages and build output, before and after every stage that could change them, so some may have changed unseen.`;
const decided = (worktree: string) => (git(worktree, "ls-tree", "--name-only", "HEAD", DECISIONS) === "" ? [] : recorded(worktree).decisions.filter(({ kind }) => kind === "local"));

it("names in the gate's record the dependency file a fix pass wrote again and the count of its build's output, and holds the same words as one decision that no merge waits for, which the work item's view shows, names nothing that another program changed between two stages, and keeps no read once the work item is deleted (S27 and H5 of #2028)", async () => {
  let top = "";
  const fixing = passes((cwd) => {
    top = cwd;
    write(cwd, "node_modules/dep/index.js", "module.exports = true;\n");
    for (let at = 0; at < 9; at += 1) write(cwd, `dist/page-${String(at)}.js`, "\n");
  });
  const proofer: NonNullable<Cut["given"]["proofer"]> = (given) => {
    // Round 2 judges, and its session may not write: what changes meanwhile is another program's.
    if (given.round === 2) write(top, "node_modules/dep/between.js", "\n");
    return proofs(given);
  };
  const { c, worktree, runDir, starts } = await upTo({ ...fixing, given: { ...fixing.given, proofer } }, { before: installs });
  await starts();
  await rests(c);
  const says = `${RAN_IN_WORKTREE} While a stage whose session may write ran, files git ignores changed: in \`node_modules/\`, \`node_modules/dep/index.js\` changed; in \`dist/\`, 9 new. ${LIMITS}`;
  expect(paragraph(worktree)).toBe(says);
  expect(decided(worktree)).toMatchObject([{ kind: "local", decided: says, by: "owlery", heavy: null, state: { is: "decided" } }]);
  // One commit holds the run and the decision, and nothing of either is left in the worktree.
  expect(commitsAfterMain(worktree).filter(({ subject }) => subject === "chore: record the broad gate's run").map(({ paths }) => paths)).toEqual([[`${DIRECTORY}/decisions.md`, `${DIRECTORY}/trail/gate.md`]]);
  expect(status(worktree)).toEqual([]);
  expect(await c.until(() => c.workItem(1)?.decisions?.find((each) => each.says === says))).toMatchObject({ kind: "local", by: "owlery" });
  expect(await onPath(c)).toEqual([["passed", CHANGED]]);
  const kept = join(runDir, "ignored-files", "1");
  expect(existsSync(kept)).toBe(true);
  const loss = await c.asked({ type: "readLoss", requestId: 2, id: 1 });
  const stamp = loss.type === "workItemLoss" ? loss.loss.stamp : "";
  expect((await c.asked({ type: "deleteWorkItem", requestId: 3, id: 1, stamp, force: true, running: { panes: [], headless: [] } })).type).toBe("done");
  expect(existsSync(kept)).toBe(false);
});

it("tells the crafter who is handed the check's failure which file git ignores changed (S27 of #2028)", async () => {
  const handed: string[] = [];
  const crafter: CrafterWork = (cwd, prompt) => {
    if (!prompt.startsWith("The fix pass of failure 1 of a check")) {
      write(cwd, "node_modules/dep/index.js", "module.exports = true;\n");
      return fixes(cwd, prompt);
    }
    handed.push(prompt);
    write(cwd, "fixed.txt", "fixed\n");
    return ["```aicd", `verdict: fixed ${commitAll(cwd, "fix: answer the failed check")}`, "case: test/greet.test.ts > greets", "answer: The greeting ends.", "```", ""].join("\n");
  };
  const { c, worktree, starts } = await upTo({ ...CUTS["fix-pass"], given: { crafter, proofer: (given) => (given.round < 3 ? proofs(given) : clean(given)) } }, { before: installs, options: { gateCommand: '[ -e fixed.txt ] && exit 0; echo " FAIL  test/greet.test.ts > greets"; exit 3' } });
  await starts();
  await rests(c);
  const says = `While a stage whose session may write ran, files git ignores changed: in \`node_modules/\`, \`node_modules/dep/index.js\` changed. ${LIMITS}`;
  expect(handed).toHaveLength(1);
  expect(handed[0]).toContain(` read whether one of them does before you change the tree. ${says} What the run printed`);
  expect(paragraph(worktree)).toBe(`${RAN_IN_WORKTREE} ${says}`);
});

it("says that no file git ignores changed where a fix pass changed none, and records no decision and no note for the inspection (S29 of #2028)", async () => {
  const prompts: string[] = [];
  const quiet = passes(() => undefined);
  const { c, worktree, starts } = await upTo({ ...quiet, given: { ...quiet.given, inspector: (given, prompt) => (prompts.push(prompt), runSection(given, "cleared", given.owed)) } }, { before: installs });
  await starts();
  await rests(c);
  expect(paragraph(worktree)).toBe(`${RAN_IN_WORKTREE} Owlery read the files git ignores before and after each stage whose session may write, and none was new, changed or gone.`);
  expect(decided(worktree)).toEqual([]);
  expect(await onPath(c)).toEqual([["passed", PASSED]]);
  expect(prompts).toHaveLength(1);
  expect(prompts[0]).not.toContain(NOTE_RULE_LEAD);
});

it("names what a fix pass that the daemon's end cut had changed, once the next daemon ran it again, and says that the pass was not read where nothing of its read is kept, as after a daemon that kept none (S30 and S31 of #2028)", async () => {
  for (const kept of [true, false]) {
    let wrote = (): void => undefined;
    const written = new Promise<void>((resolve) => (wrote = resolve));
    const crafter: CrafterWork = async (cwd) => {
      write(cwd, "node_modules/dep/index.js", "module.exports = true;\n");
      wrote();
      await new Promise(() => undefined);
    };
    const { c, d, worktree, runDir, start, starts } = await upTo(CUTS["fix-pass"], { before: installs, options: { roleAdapter: roles({ crafter }) } });
    await starts();
    await written;
    await c.until(() => (c.workItem(1)?.chain?.stages.at(-1)?.kind === "fix-pass" ? true : undefined));
    await d.close();
    if (!kept) rmSync(join(runDir, "ignored-files"), { recursive: true });
    // Each session has an id of its own, since no inspection is taken from a session that built.
    let sessions = 0;
    const next = await client(await start({ roleAdapter: noted(roles({}, { session: () => ({ id: `next-${String((sessions += 1))}`, model: "fake" }) })).adapter }), cleanups);
    await next.until(() => (next.workItem(1)?.chain?.state === "rested" ? true : undefined));
    const says = kept
      ? `While a stage whose session may write ran, files git ignores changed: in \`node_modules/\`, \`node_modules/dep/index.js\` changed. ${LIMITS}`
      : "Owlery did not read the files git ignores before and after the fix pass of round 1, so what changed among them then is not known.";
    expect(paragraph(worktree)).toBe(`${RAN_IN_WORKTREE} ${says}`);
    expect(decided(worktree).map(({ decided: line }) => line)).toContain(`${RAN_IN_WORKTREE} ${says}`);
    expect(await onPath(next)).toEqual([["passed", kept ? CHANGED : UNREAD]]);
  }
});
