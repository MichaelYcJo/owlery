// layer: daemon
// A stage that leaves in the worktree a repository Owlery's record does not
// hold (#470), over the chain of a daemon: the stop that names it, the two
// ways on, the commit that waits, a daemon that ends during the stage, and
// that no git of the daemon's runs what the repository names. Which
// repositories a read names is `planted-gitlinks.test.ts`'s. Each case runs a
// fix pass of a crafter on the fake adapter in a temporary repository with
// real git, and none starts an agent.
import { existsSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadsStood, whyNoGit } from "../src/daemon/planted-gitlinks-kept";
import { STAGE_QUESTIONS_SUBJECT } from "../src/daemon/chain/record-names";
import { routingText } from "../src/daemon/chain/routing";
import { readDecisionRecord, withDecision, withNoBatch } from "../src/daemon/decision-record-text";
import { REVIEW_ALONE, askBlock, builds, clean, fixes, framedForBuild, planOf, type CrafterWork } from "./chain-roles";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, write } from "./chain-work-item";
import { CUTS, type Cut, DECISIONS, cutStages, ended, keptAt, readsKept, recorded, under } from "./cut-stages";
import { changed } from "./hand-git-cases";
import { ready } from "./planted-repositories";
import { git } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  beforeRead = (): void => {};
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo } = cutStages(cleanups, []);
const SUBJECT = CUTS["fix-pass"].subject;
const passes = (crafter: CrafterWork): Cut => ({ ...CUTS["fix-pass"], given: { crafter } });
const recordIn = (runDir: string, id: number): string => join(runDir, "inner-repositories", `${String(id)}.json`);
/** Whether the record of the first work item stands. */
const standsIn = (runDir: string): boolean => existsSync(recordIn(runDir, 1));
/** The sentence that record says the chain stopped with, null where none stands or the chain did not stop. */
const stoppedIn = (runDir: string): string | null => (standsIn(runDir) ? (JSON.parse(readFileSync(recordIn(runDir, 1), "utf8")) as { stopped: string | null }).stopped : null);

/** What a case does right before each read a git of the daemon's asks for. */
let beforeRead = (): void => {};
vi.mock("../src/daemon/planted-gitlinks-kept", async (original) => {
  const kept = await original<typeof import("../src/daemon/planted-gitlinks-kept")>();
  return { ...kept, whyNoGit: (worktree: string) => (beforeRead(), kept.whyNoGit(worktree)) };
});

/** The crafter of a fix pass that commits its fix and, in its first session alone, leaves something in the worktree. */
const once = (leaves: (cwd: string) => void): Cut => {
  let left = false;
  return passes((cwd, prompt) => {
    if (left) return fixes(cwd, prompt);
    left = true;
    const answer = fixes(cwd, prompt);
    leaves(cwd);
    return answer;
  });
};
/** Commits a gitlink for a repository planted at a path, as a command could, with no git run inside it. */
const commits = (made: ReturnType<typeof ready>, path: string) => (cwd: string): void => {
  made.enters(cwd, path, made.plants(cwd, path));
  git(cwd, "commit", "--quiet", "-m", "chore: a library");
};
/** The state of a chain and how many fix passes it ran. */
const passesOf = ({ state, stages }: Awaited<ReturnType<typeof ended>>): [string, number] => [state, stages.filter(({ kind }) => kind === "fix-pass").length];
/** What opens the stop on `vendor/x`. */
const NAMED = "The fix pass of round 1 ended with `vendor/x` in the worktree, a repository that did not stand there when the stage began; its git directory is ";

describe("a question asked in the run that leaves such a repository (#470, #2009)", () => {
  const STORE = "Which store holds the drafts?";
  const ASKS = askBlock({ asks: STORE, grounds: "The frame names none." });
  const head = (worktree: string): string => git(worktree, "rev-parse", "HEAD").trim();
  /** The questions the head's record holds, and the ids its rulings name. */
  const asked = (worktree: string): [string[], string[]] => {
    const { stageQuestions, decisions, steps } = recorded(worktree);
    return [stageQuestions.map(({ asks }) => asks), [...decisions, ...steps].flatMap(({ grounds }) => /^On question (\d+): /u.exec(grounds)?.[1] ?? [])];
  };

  it.each<[string, (made: ReturnType<typeof ready>) => (cwd: string) => void, string, string[]]>([
    ["a pass that failed over it, which runs again after the ruling", (made) => (cwd) => void made.plants(cwd, "vendor/x"), STAGE_QUESTIONS_SUBJECT, ["ruling finished", "fix-pass finished"]],
    ["a pass whose own commit waits, which runs no second time", (made) => commits(made, "vendor/x"), SUBJECT, ["ruling finished", "round finished"]],
  ])("is kept in the run folder with no commit and nothing written in the worktree, and is committed and ruled on once the person continued, for %s", async (_what, leaves, subject, then) => {
    const made = ready(cleanups);
    let left = "";
    const work = once((cwd) => (leaves(made)(cwd), void (left = head(cwd))));
    const { crafter } = work.given;
    let ran = 0;
    const { c, worktree, starts, runDir } = await upTo(passes(async (cwd, prompt) => `${(await crafter?.(cwd, prompt)) ?? ""}${(ran += 1) === 1 ? `\n${ASKS}` : ""}`));
    await starts();
    const stopped = await ended(c);
    expect([stopped.state, stopped.says?.startsWith(NAMED), head(worktree), existsSync(join(worktree, DECISIONS)), made.ran()]).toEqual(["stopped", true, left, false, false]);
    expect(readsKept(runDir)).toMatchObject({ subject, refused: null, blocks: [{ is: "ask", text: expect.stringContaining(STORE) }] });
    rmSync(join(worktree, "vendor"), { recursive: true });
    if (subject === SUBJECT) {
      git(worktree, "update-index", "--force-remove", "vendor/x");
      git(worktree, "commit", "--quiet", "-m", "chore: no library");
    }
    expect(await c.startChain(1)).toBe("done");
    await c.until(() => ((c.workItem(1)?.chain?.stages.length ?? 0) > stopped.stages.length ? true : undefined));
    expect((await ended(c)).stages.slice(stopped.stages.length).map(({ kind, state }) => `${kind} ${state}`).slice(0, 2)).toEqual(then);
    expect([under(worktree, subject).length, asked(worktree), existsSync(keptAt(runDir)), made.ran()]).toEqual([1, [[STORE], ["1"]], false, false]);
  });

  it("is kept with the decision that tells of a build's change of the record of decisions, and with no part of that change, and is ruled on once the repository is gone and the person continued (#2037)", async () => {
    const made = ready(cleanups);
    let [ran, left] = [0, ""];
    const crafter: CrafterWork = (cwd, prompt) => {
      // The build that runs again finds its code committed and its phase record written.
      if ((ran += 1) > 1) return undefined;
      const said = builds(cwd, prompt) ?? "";
      writeFileSync(join(cwd, DECISIONS), withDecision("", { kind: "chosen", decided: "The session's own.", grounds: "It wrote it.", by: "crafter" }));
      made.plants(cwd, "vendor/x");
      left = head(cwd);
      return `${said}\n${ASKS}`;
    };
    const { c, worktree, starts, runDir } = await upTo({ is: "build", given: { proofer: clean, crafter }, subject: "chore: record phase 1 of the build", record: "", then: [], from: (item) => void framedForBuild(item, planOf([""])) });
    await starts();
    const stopped = await ended(c);
    expect(stopped.says).toContain("ended with `vendor/x` in the worktree");
    expect([head(worktree), existsSync(keptAt(runDir)), made.ran()]).toEqual([left, true, false]);
    rmSync(join(worktree, "vendor"), { recursive: true });
    expect(await c.startChain(1)).toBe("done");
    await c.until(() => ((c.workItem(1)?.chain?.stages.length ?? 0) > stopped.stages.length ? true : undefined));
    expect((await ended(c)).stages[stopped.stages.length]).toMatchObject({ kind: "ruling", state: "finished" });
    expect(asked(worktree)).toEqual([[STORE], ["1"]]);
    const { decisions } = readDecisionRecord(git(worktree, "show", `HEAD:${DECISIONS}`));
    expect(decisions.filter(({ kind, decided }) => decided === "The session's own." || (kind === "local" && decided.includes("`decisions.md`"))).map(({ by }) => by)).toEqual(["owlery"]);
  });
});

describe("a stage that leaves a repository Owlery has no record of (#470)", () => {
  it("stops the chain with the entry and its git directory named, runs nothing it names, and makes the stage's own commit, with no second session, once the person committed its removal and continued (A5, A7)", async () => {
    const made = ready(cleanups);
    const { c, worktree, starts, runDir } = await upTo(once(commits(made, "vendor/x")));
    await starts();
    const chain = await ended(c);
    expect([chain.state, chain.says]).toEqual([
      "stopped",
      `${NAMED}\`${join(realpathSync(worktree), "vendor", "x", ".git")}\`. Git run in the worktree runs what the settings of a repository there name, so run no git there, in a terminal or an editor, until \`vendor/x\` is gone. Delete \`vendor/x\`, and then commit that where git tracks it; or, where you made it, commit it or have git ignore it. Then continue the chain, and Owlery asks no second time about what you left as it is.`,
    ]);
    // The commit waits, and counts as refused by nobody, so a signing program that refuses it later has its first refusal.
    expect([under(worktree, SUBJECT), readsKept(runDir).refused, made.ran(), standsIn(runDir)]).toEqual([[], null, false, true]);
    rmSync(join(worktree, "vendor"), { recursive: true });
    git(worktree, "update-index", "--force-remove", "vendor/x");
    git(worktree, "commit", "--quiet", "-m", "chore: no library");
    expect(await c.startChain(1)).toBe("done");
    expect(passesOf(await ended(c))).toEqual(["rested", 1]);
    expect([under(worktree, SUBJECT).length, made.ran(), standsIn(runDir)]).toEqual([1, false, false]);
  });

  it("holds the person's staging and push until the chain continues, goes on with the entry standing once the person continued, and names it after no later stage", async () => {
    const made = ready(cleanups);
    const { c, worktree, starts } = await upTo(once(commits(made, "vendor/x")));
    await starts();
    expect((await ended(c)).says).toContain(NAMED);
    writeFileSync(join(worktree, "new.txt"), "new\n");
    expect(await changed(c, 1, "stage", "new.txt", null)).toContain("Owlery ran no git here, since `vendor/x` did not stand in the worktree when the chain's stage began");
    rmSync(join(worktree, "new.txt"));
    expect(await c.asked({ type: "pushWorkItem", requestId: 71, workItemId: 1 })).toMatchObject({ type: "error", message: expect.stringContaining("Owlery ran no git here, since `vendor/x`") });
    expect(await c.startChain(1)).toBe("done");
    expect(passesOf(await ended(c))).toEqual(["rested", 1]);
    expect(under(worktree, SUBJECT)).toHaveLength(1);
  });

  it("keeps the stop, the record and each git's wait where the start the person asked for is refused over a change no commit holds, and lets go of them once the chain started (#314, S10, S11)", async () => {
    const made = ready(cleanups);
    const { c, worktree, starts, runDir } = await upTo(once(commits(made, "vendor/x")));
    await starts();
    const stopped = await ended(c);
    expect([stopped.says?.startsWith(NAMED), stoppedIn(runDir)]).toEqual([true, stopped.says]);
    writeFileSync(join(worktree, "new.txt"), "new\n");
    expect(await c.asked({ type: "startInspection", requestId: 91, workItemId: 1 })).toMatchObject({ type: "error", message: expect.stringContaining("The worktree holds a change no commit holds, at new.txt.") });
    expect([c.workItem(1)?.chain, stoppedIn(runDir)]).toEqual([stopped, stopped.says]);
    const held = expect.stringContaining("Owlery ran no git here, since `vendor/x` did not stand in the worktree when the chain's stage began");
    expect(await changed(c, 1, "stage", "new.txt", null)).toEqual(held);
    expect(await c.asked({ type: "pushWorkItem", requestId: 92, workItemId: 1 })).toMatchObject({ type: "error", message: held });
    expect(await c.asked({ type: "planArchive", requestId: 93, id: 1 })).toMatchObject({ type: "archivePlan", removable: held });
    const loss = await c.asked({ type: "readLoss", requestId: 94, id: 1 });
    expect(loss.type === "workItemLoss" ? loss.loss.uncommitted : loss).toContain("vendor/x, a repository Owlery did not look inside");
    // With the repository out of the worktree the window's act runs, as the sentence says, and it waits again once the repository is back.
    const aside = join(runDir, "vendor-aside");
    renameSync(join(worktree, "vendor"), aside);
    expect(await changed(c, 1, "stage", "new.txt", null)).toMatchObject({ type: "indexChanged" });
    expect(await changed(c, 1, "unstage", "new.txt", null)).toMatchObject({ type: "indexChanged" });
    renameSync(aside, join(worktree, "vendor"));
    expect(await changed(c, 1, "stage", "new.txt", null)).toEqual(held);
    expect(made.ran()).toBe(false);
    rmSync(join(worktree, "new.txt"));
    expect([await c.startChain(1), standsIn(runDir), await whyNoGit(worktree)]).toEqual(["done", false, null]);
    expect(passesOf(await ended(c))).toEqual(["rested", 1]);
  });

  it("goes on by itself after a person's press that rested the chain on its request's hold, and stops no second time over what they were told of (#314)", async () => {
    const made = ready(cleanups);
    const plants = once((cwd) => void made.plants(cwd, "vendor/x"));
    // The work item holds its batch, so it keeps its request at the stop, and waits for the others of it.
    const from = (item: { worktree: string; branch?: string | null }): void => {
      write(item.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, item.branch ?? "", TODAY, null, REVIEW_ALONE));
      write(item.worktree, DECISIONS, withNoBatch("", "The session left no question for the person."));
      commitAll(item.worktree, "chore: declare the work item's routing");
    };
    const { c, d, worktree, starts, runDir } = await upTo({ ...plants, request: 1, from });
    await starts();
    const stopped = await ended(c);
    expect(stopped.says).toContain(NAMED);
    rmSync(join(worktree, "vendor"), { recursive: true });
    c.send({ type: "createWorkItem", requestId: 95, repo: c.workItem(1)!.repo, title: "Another" });
    const other = (await c.message("workItemCreated")).workItem.id;
    d["parts"].store.setWorkItem(other, { request: 1 });
    expect(await c.asked({ type: "startInspection", requestId: 96, workItemId: 1 })).toMatchObject({ type: "inspectionStarted" });
    await c.until(() => (c.workItem(1)?.chain?.waits === "request" ? true : undefined));
    expect(standsIn(runDir)).toBe(false);
    d["parts"].store.setWorkItem(other, { request: 2 });
    d["parts"].chainStart.startRequest(1);
    await c.until(() => ((c.workItem(1)?.chain?.stages.length ?? 0) > stopped.stages.length ? true : undefined));
    expect(passesOf(await ended(c))).toEqual(["rested", 2]);
  });

  it("stops the chain on one that is gone again when the stage's commit asks, and that commit is made (#470)", async () => {
    const made = ready(cleanups);
    const { c, worktree, starts, runDir } = await upTo(once(commits(made, "vendor/x")));
    // The read after the stage has named it, and it goes before the commit's own read.
    beforeRead = (): void => {
      if (stoppedIn(runDir) !== null) rmSync(join(worktree, "vendor"), { recursive: true, force: true });
    };
    await starts();
    const chain = await ended(c);
    expect([chain.state, chain.says?.startsWith(NAMED), under(worktree, SUBJECT).length, stoppedIn(runDir)]).toEqual(["stopped", true, 1, chain.says]);
  });

  it("lets go of the record with the work item that is deleted, and of one an earlier work item left under the id of a new one (#470)", async () => {
    const made = ready(cleanups);
    const { c, worktree, starts, runDir } = await upTo(once(commits(made, "vendor/x")));
    await starts();
    await ended(c);
    expect([standsIn(runDir), await whyNoGit(worktree)]).toEqual([true, expect.stringContaining("vendor/x")]);
    writeFileSync(recordIn(runDir, 2), "left by an earlier work item");
    c.send({ type: "createWorkItem", requestId: 80, repo: c.workItem(1)!.repo, title: "Another" });
    expect((await c.message("workItemCreated")).workItem.id).toBe(2);
    expect(existsSync(recordIn(runDir, 2))).toBe(false);
    const loss = await c.asked({ type: "readLoss", requestId: 81, id: 1 });
    const stamp = loss.type === "workItemLoss" ? loss.loss.stamp : "";
    expect((await c.asked({ type: "deleteWorkItem", requestId: 82, id: 1, stamp, force: true, running: { panes: [], headless: [] } })).type).toBe("done");
    expect([standsIn(runDir), await whyNoGit(worktree)]).toEqual([false, null]);
  });

  it("names one that is a link, where git's own read of the worktree fails over it", async () => {
    const made = ready(cleanups);
    const { c, worktree, starts } = await upTo(once((cwd) => made.enters(cwd, "vendor/x", made.plants(cwd, "vendor/x", "linked"))));
    await starts();
    expect((await ended(c)).says).toContain(NAMED);
    expect(made.ran()).toBe(false);
    rmSync(join(worktree, "vendor"), { recursive: true });
    git(worktree, "update-index", "--force-remove", "vendor/x");
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
  });

  it("names an untracked repository beside the change no commit holds that fails the pass, and starts again once the person deleted it", async () => {
    const made = ready(cleanups);
    const { c, worktree, starts } = await upTo(once((cwd) => void made.plants(cwd, "vendor/x")));
    await starts();
    const { says } = await ended(c);
    expect(says).toContain(NAMED);
    expect(says).toMatch(/left as it is\. The fix pass of round 1 failed: .* at vendor\/x\/\.$/u);
    expect(made.ran()).toBe(false);
    rmSync(join(worktree, "vendor"), { recursive: true });
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
  });

  it("reads the worktree against the record a daemon that ended during the stage left, at the next daemon's start of the chain", async () => {
    const made = ready(cleanups);
    let close = (): void => {};
    const on = await upTo(
      once((cwd) => {
        commits(made, "vendor/x")(cwd);
        close();
      }),
    );
    const closed = new Promise<void>((resolve) => (close = () => resolve(on.d.close())));
    await on.starts();
    await closed;
    expect(standsIn(on.runDir)).toBe(true);
    // The next daemon is another process, which holds none of this one's records: a run folder that holds none has this one forget them.
    loadsStood(join(on.made.base, "no-run-folder"), [on.item]);
    const next = await on.next();
    const chain = await next.c.until(() => {
      const now = next.c.workItem(1)?.chain;
      return now?.says?.includes("vendor/x") === true ? now : undefined;
    });
    expect(chain.state).toBe("stopped");
    expect(chain.says).toContain("The stage that Owlery's end cut ended with `vendor/x` in the worktree");
    expect([made.ran(), next.started()]).toEqual([false, []]);
    expect(await next.c.startChain(1)).toBe("done");
    expect((await ended(next.c)).state).toBe("rested");
  });
});
