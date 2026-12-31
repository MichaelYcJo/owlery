// layer: daemon
// What a stage left that the daemon's end cut, a file another program runs or
// a `.env` file, told before the chain goes on (#2031), over the chain of a
// daemon: before a rest on the usage limit, before a round after a person who
// finished the pass by hand, and before a round over a read an earlier build
// kept and passed over, with nothing written where nothing differs, once
// where a daemon ends between the commit and the removal of the read, and
// once where a signing program refuses the commit. A cut stage's unsigned commit is told
// so too where git's settings sign (#2008). The read of a stage at work
// stays. A cut stage that runs again is `chain-run-files-live.test.ts`'s, what the
// decisions say and what keeps one back is `cut-stage-files.test.ts`'s, and a
// merge that waits for it is `cut-files-merge.test.ts`'s. Each case runs on
// the fake adapter in a temporary repository with real git, and none starts
// an agent.
import { copyFileSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { RAN_IN_WORKTREE } from "../src/daemon/gate-where";
import { UNSIGNED_DECIDED } from "../src/daemon/role-signing";
import { type CrafterWork, clean, closeFinding, commitFix, fixes, noted, proofs, roles } from "./chain-roles";
import { PULL_REQUEST_URL, client } from "./chain-run";
import { chainEnds } from "./chain-stages";
import { type Cleanups, NOW, TRAILER, commitAll, commitsAfterMain, head, write } from "./chain-work-item";
import { CUTS, DECISIONS, ROUND, cutStages, ended, recorded, under } from "./cut-stages";
import { git } from "./repositories";
import { asRole, inheritsNoSigning, signs } from "./signed-repositories";
import { refusesSubject, signsThrough } from "./signing-program";

inheritsNoSigning();

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo } = cutStages(cleanups, []);

/** The subject of the commit that tells what a cut stage left. */
const TOLD = "chore: record what a failed stage changed on the machine";
const WROTE = { ".vscode/tasks.json": "{}\n" };
const CUT_PASS = "What differs since Owlery read the worktree before the fix pass of round 1, which the daemon's end cut:";
/** The decision of `WROTE`, which git ignores. */
const TASKS = `${CUT_PASS} \`.vscode/tasks.json\` made; git ignores it, so no commit carries it.`;

/** Has git ignore the paths in the worktree, by no file of the repository's own, so a file a stage leaves there holds up no commit of the chain. */
const ignores = (...paths: string[]) => (worktree: string): void => writeFileSync(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "info/exclude").trim(), `${paths.join("\n")}\n`);
/** The decisions of the kind `local` the head's record holds, each by what it decided, but for the line of a check, which names the same files again (`chain-ignored-files.test.ts`). */
const decided = (worktree: string): string[] => (git(worktree, "ls-files", "--", DECISIONS).trim() === "" ? [] : recorded(worktree).decisions.filter(({ kind, decided: says }) => kind === "local" && !says.startsWith(RAN_IN_WORKTREE)).map(({ decided: says }) => says));
/** Waits until the chain rests at the end of its route: the next daemon's first lists still say how the daemon before it ended. */
const atEnd = (c: Awaited<ReturnType<typeof client>>) => chainEnds(c, 1, "rested", (chain) => chain.atEnd === true);
const keptRead = (runDir: string): string => join(runDir, "run-files", "1.json");

/** A chain whose fix pass wrote the files given, did `then` and named `.vscode/tasks.json` in a call, and was cut by the daemon's end, with no daemon running. */
async function cutPass(files: Record<string, string>, before: (worktree: string) => void = ignores(".vscode/", ".env"), then: (cwd: string) => void = () => undefined) {
  let wrote = (): void => {};
  const written = new Promise<void>((resolve) => (wrote = resolve));
  const crafter: CrafterWork = async (cwd) => {
    for (const [path, text] of Object.entries(files)) write(cwd, path, text);
    then(cwd);
    wrote();
    await new Promise(() => {});
  };
  let sessions = 0;
  const adapter = roles({ crafter }, { session: () => ({ id: `cut-${String((sessions += 1))}`, model: "fake" }), asks: (_prompt, role) => (role?.role === "crafter" ? [{ tool: "Write", action: "write", path: ".vscode/tasks.json", text: ".vscode/tasks.json" }] : []) });
  const stood = await upTo(CUTS["fix-pass"], { before, options: { roleAdapter: adapter } });
  await stood.starts();
  await written;
  await stood.c.until(() => (stood.c.workItem(1)?.chain?.stages.at(-1)?.runFiles?.length === 1 ? true : undefined));
  await stood.d.close();
  /** Another daemon on the run folder, with the roles given, and a client of it; `started` holds the role of each session it began. */
  const next = async (given: Parameters<typeof roles>[0] = {}) => {
    let more = 0;
    const { adapter: noting, started } = noted(roles(given, { session: () => ({ id: `next-${String((more += 1))}`, model: "fake" }) }));
    const daemon = await stood.start({ roleAdapter: noting });
    const c = await client(daemon, cleanups);
    await c.message("ready");
    return { c, d: daemon.d, started: () => started.map(({ role }) => role?.role) };
  };
  return { ...stood, next };
}

/** Has System default's 5-hour window stand at the share given in the run folder, which holds a stage at 95% and none at 1%. */
const limitAt = (runDir: string, used: number): void => writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 1, defaultId: 0, accounts: [], adding: [], systemLimits: [{ status: "ok", used, resetsAt: NOW + 7_200_000, window: "five_hour", at: NOW - 60_000 }] }), { mode: 0o600 });

describe("what a cut stage left, before the chain goes on (#2031)", () => {
  it("stands in two heavy decisions of one commit, one for the file that runs and one for the `.env` file, before the chain rests on the usage limit with no session begun, and the line counts them and says no longer that a stage wrote a file that runs (T1, T4), and once where the daemon ends before it lets go of the kept read (T11)", async () => {
    const { worktree, runDir, next } = await cutPass({ ...WROTE, ".env": "TOKEN=local\n" });
    const spare = join(runDir, "spare.json");
    copyFileSync(keptRead(runDir), spare);
    limitAt(runDir, 0.95);
    const held = await next();
    expect(await held.c.chain(1, "rested")).toMatchObject({ waits: "usage" });
    const both = [TASKS, `${CUT_PASS} \`.env\` made; git ignores it, so no commit carries it.`];
    expect([decided(worktree), held.started(), commitsAfterMain(worktree).at(-1)]).toEqual([both, [], { subject: TOLD, body: TRAILER, paths: [DECISIONS] }]);
    expect(recorded(worktree).decisions.map(({ by, heavy }) => [by, heavy !== null])).toEqual([["owlery", true], ["owlery", true]]);
    await held.c.until(() => (held.c.workItem(1)?.decisions?.filter(({ heavy }) => heavy !== null).length === 2 ? true : undefined));
    expect(held.c.workItem(1)?.chain?.stages.filter((stage) => "runFiles" in stage)).toEqual([]);
    expect(existsSync(keptRead(runDir))).toBe(false);
    await held.d.close();

    // The daemon that told it ended before the kept read was gone, and the limit no longer holds the next one's chain.
    copyFileSync(spare, keptRead(runDir));
    limitAt(runDir, 0.01);
    const again = await next();
    await atEnd(again.c);
    expect([decided(worktree), under(worktree, TOLD).length, existsSync(keptRead(runDir))]).toEqual([both, 1, false]);
  });

  it("stands once more where the stage runs again, leaves the same file and is cut again, though the words are the same (T11)", async () => {
    const { worktree, runDir, next } = await cutPass(WROTE);
    limitAt(runDir, 0.95);
    const held = await next();
    await held.c.chain(1, "rested");
    expect(decided(worktree)).toEqual([TASKS]);
    await held.d.close();
    // The person took the file out, and the stage makes it again.
    rmSync(join(worktree, ".vscode"), { recursive: true });
    limitAt(runDir, 0.01);
    let made = (): void => {};
    const making = new Promise<void>((resolve) => (made = resolve));
    const again = await next({
      crafter: async (cwd) => {
        write(cwd, ".vscode/tasks.json", "{}\n");
        made();
        return new Promise<string>(() => {});
      },
    });
    await making;
    await again.d.close();
    limitAt(runDir, 0.95);
    const last = await next();
    await last.c.chain(1, "rested");
    expect([decided(worktree), under(worktree, TOLD).length, existsSync(keptRead(runDir))]).toEqual([[TASKS, TASKS], 2, false]);
  });

  it("says once that the cut stage's commits are unsigned where git's settings sign, before the chain rests on the usage limit, and nothing more in the run that goes on (#2008)", async () => {
    const { worktree, runDir, next } = await cutPass({ "fixed.txt": "fixed\n" }, signs, (cwd) => void asRole(() => commitAll(cwd, "fix: half of the pass")));
    limitAt(runDir, 0.95);
    const held = await next();
    await held.c.chain(1, "rested");
    expect([decided(worktree), held.started(), under(worktree, TOLD).length, existsSync(keptRead(runDir))]).toEqual([[UNSIGNED_DECIDED], [], 1, false]);
    await held.d.close();
    limitAt(runDir, 0.01);
    const again = await next({ crafter: (cwd, prompt) => asRole(() => fixes(cwd, prompt)) });
    await atEnd(again.c);
    expect([decided(worktree), under(worktree, TOLD).length]).toEqual([[UNSIGNED_DECIDED], 1]);
  });

  it("stands before the round that follows a person who finished the pass by hand, and says that a commit carries the file the person committed (T2)", async () => {
    const { worktree, runDir, next } = await cutPass(WROTE, () => undefined);
    // The next daemon cannot start the chain while the worktree stands on no branch, so nothing is told yet.
    const branch = git(worktree, "branch", "--show-current").trim();
    git(worktree, "checkout", "--quiet", "--detach");
    let before: string[] | undefined;
    const { c } = await next({ proofer: (given) => ((before ??= decided(worktree)), proofs(given)) });
    // The first lists say how the daemon before it ended, and the start is refused after them.
    const refused = await c.until(() => {
      const chain = c.workItem(1)?.chain;
      return chain?.state === "stopped" && !chain.says.startsWith("The daemon ended while") ? chain : undefined;
    });
    expect(refused.stages.at(-1)).toMatchObject({ kind: "fix-pass", state: "failed", runFiles: [".vscode/tasks.json"] });
    expect([decided(worktree), existsSync(keptRead(runDir))]).toEqual([[], true]);
    git(worktree, "checkout", "--quiet", branch);
    closeFinding(worktree, ROUND, 1, `fixed ${commitFix(worktree)}`);
    commitAll(worktree, "chore: finish the pass by hand");
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    const says = [`${CUT_PASS} \`.vscode/tasks.json\` made; the commits made since then change it.`];
    expect([chain.state, chain.stages.slice(0, 3).map(({ kind }) => kind), before, decided(worktree)]).toEqual(["rested", ["round", "fix-pass", "round"], says, says]);
  });

  it("stands before a round over a read an earlier build kept and passed over, names no stage there, and leaves nothing kept (T14)", async () => {
    let before: string[] | undefined;
    let worktreeOf = (): string => "";
    const adapter = roles({ proofer: (given) => ((before ??= decided(worktreeOf())), clean(given)) });
    const on = await upTo(CUTS.round, { before: ignores(".vscode/"), options: { roleAdapter: adapter } });
    const { c, worktree, runDir, item, starts } = on;
    worktreeOf = () => worktree;
    write(dirname(keptRead(runDir)), "1.json", JSON.stringify({ form: 1, createdAt: item.createdAt, worktree, head: head(worktree), merging: null, files: [], staged: [] }));
    write(worktree, ".vscode/tasks.json", "{}\n");
    await starts();
    const chain = await ended(c);
    const says = ["What differs since Owlery read the worktree before a stage that the daemon's end cut: `.vscode/tasks.json` made; git ignores it, so no commit carries it."];
    expect([chain.state, chain.stages[0]?.kind, before, decided(worktree), existsSync(keptRead(runDir))]).toEqual(["rested", "round", says, says, false]);
  });

  it("writes no decision and makes no commit where the file was put back since, and takes the words off the line (T5)", async () => {
    const { worktree, runDir, next } = await cutPass(WROTE);
    rmSync(join(worktree, ".vscode"), { recursive: true });
    const from = head(worktree);
    limitAt(runDir, 0.95);
    const { c } = await next();
    const chain = await c.chain(1, "rested");
    expect([chain.waits, chain.stages.filter((stage) => "runFiles" in stage), head(worktree), existsSync(join(worktree, DECISIONS)), existsSync(keptRead(runDir))]).toEqual(["usage", [], from, false, false]);
  });

  it("stands written in the worktree's record where the program that signs commits refuses its commit, and the chain goes on, whose next commit of the record carries it, once (T10)", async () => {
    const { worktree, next } = await cutPass(WROTE);
    signsThrough(worktree, refusesSubject(TOLD));
    let record = "";
    const { c } = await next({ crafter: (cwd, prompt) => ((record = readFileSync(join(cwd, DECISIONS), "utf8")), fixes(cwd, prompt)) });
    await atEnd(c);
    expect([record.split(TASKS).length - 1, under(worktree, TOLD), decided(worktree)]).toEqual([1, [], [TASKS]]);
  });

  it("leaves the kept read of a stage at work to that stage, over a read of the watch and a press of Merge (T12)", async () => {
    const { worktree, runDir, next } = await cutPass(WROTE);
    const file = join(runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    const at = head(worktree);
    store.repositories[0]!.workItems[0]!.pullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    let wrote = (): void => {};
    const written = new Promise<void>((resolve) => (wrote = resolve));
    let go = (): void => {};
    const goes = new Promise<void>((resolve) => (go = resolve));
    const { c } = await next({
      crafter: async (cwd, prompt) => {
        write(cwd, ".vscode/launch.json", "{}\n");
        wrote();
        await goes;
        return fixes(cwd, prompt);
      },
    });
    await written;
    const [read, from] = [readFileSync(keptRead(runDir), "utf8"), head(worktree)];
    expect(await c.asked({ type: "mergePullRequest", requestId: 1, workItemId: 1 })).toMatchObject({ type: "error", message: "The daemon's chain runs in work item 1, so Owlery does not merge its pull request until the chain rests." });
    await c.asked({ type: "readLists", requestId: 2 });
    expect([readFileSync(keptRead(runDir), "utf8"), head(worktree), decided(worktree)]).toEqual([read, from, [TASKS]]);
    go();
    await atEnd(c);
    expect(decided(worktree)).toEqual([TASKS, "The fix pass of round 1 ended with `.vscode/launch.json` made since Owlery read the worktree before it; git ignores it, so no commit carries it."]);
  });
});
