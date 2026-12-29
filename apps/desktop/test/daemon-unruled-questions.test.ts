// layer: daemon
// A question a stage asked that nothing ruled on, from the daemon to the lists
// and the record (#2013, `src/daemon/unruled-questions.ts`): once a person
// merged the pull request by hand, over the daemon's own chain whose commit a
// hook refused; of a work item archived with its folder kept or removed, or
// whose worktree a person removed, before and after the daemon starts again
// and once the folder is back; and a person's answer of the question at a
// settle. The stand-ins are the agent's session and `gh`; git and its hooks
// are real, and nothing reaches GitHub. What a step says and when the act is
// tried is `unruled-questions.test.ts`'s, and what the act writes and commits
// `cut-stage-files.test.ts`'s.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { UNRULED_SUBJECT, VERDICT_SUBJECT } from "../src/daemon/chain/record-names";
import type { DaemonOptions } from "../src/daemon/daemon";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { type NewStageQuestion, addedBlocks, readDecisionRecord, withDecision, withStageQuestion, withStep } from "../src/daemon/decision-record-text";
import { type KeptCommit, readKept, writeKept } from "../src/daemon/stage-commit-kept";
import { FAILED_STAGE_SUBJECT } from "../src/daemon/stage-outcome";
import { decisionMark, stepLines } from "../src/renderer/view/decisions";
import type { PullRequest } from "../src/shared/protocol-github";
import { MARKER } from "../src/shared/protocol-repository";
import { askBlock, fixes, runSection } from "./chain-roles";
import { PULL_REQUEST_URL, client as chainClient } from "./chain-run";
import { DIRECTORY as CHAIN_DIRECTORY, head } from "./chain-work-item";
import { CUTS, type Cut, cutStages, keptAt, nothingWritten, readsKept } from "./cut-stages";
import { answerTo, archiveRemoving, restorePlanOf } from "./daemon-archive-cases";
import { DIRECTORY, newest, working } from "./daemon-record-cases";
import { type Client, NONE_RUNNING, cleanups, itemOf } from "./daemon-run";
import { githubStandIn } from "./github-stand-in";
import { viewed } from "./merged-by-hand";
import { commitFile, git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const ASKED = "Which store holds the drafts?";
const STEP = `Answer a question nothing ruled on: ${ASKED}`;
const PORT = "Which port?";
const PORT_STEP = `Answer a question nothing ruled on: ${PORT}`;
const ask = (asks: string): NewStageQuestion => ({ asks, grounds: "The frame names none.", by: "crafter", at: { stage: "build", number: 1 }, options: [], default: null });
const DOT = "Does the greeting end with a full stop?";
const DOT_STEP = `Answer a question nothing ruled on: ${DOT}`;
/** The inspection of a work item whose one verdict asks `DOT`. */
const UNDECIDED = `# Inspection: work\n\n\`\`\`aicd\ntarget: ${"a".repeat(40)} against main\nVerdict: undecided question: ${DOT}\n\`\`\`\n`;
const pull = (at: string, state: PullRequest["state"]): PullRequest => ({ number: 7, url: PULL_REQUEST_URL, state, head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false });

/** Changes the one work item of a run folder whose daemon closed. */
function stores(runDir: string, fields: object): void {
  const file = join(runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: object[] }[] };
  Object.assign(store.repositories[0]!.workItems[0]!, fields);
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
}

describe("a question of a stage whose commit a hook refused, once a person merged by hand", () => {
  const { upTo } = cutStages(cleanups, ["gated"]);

  it("stands in the record with the rest of what the stage left, and as one step the line counts and the view lists, which no later read and no later daemon writes again, and which Mark taken ends (S17, S19, S23)", async () => {
    const cut = CUTS["fix-pass"];
    const on = await upTo({ ...cut, given: { crafter: (cwd, prompt) => `${fixes(cwd, prompt)}\n${askBlock({ asks: ASKED, grounds: "The frame names none." })}` } }, { before: (worktree) => standIn(join(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim(), "commit-msg"), `if head -n 1 "$1" | grep -qxF "${cut.subject}"; then echo "the hook refuses" >&2; exit 1; fi`) });
    const { worktree, runDir } = on;
    await on.starts();
    expect((await on.c.chain(1, "stopped")).says).toContain("the hook refuses");
    expect(readsKept(runDir).blocks.length).toBe(1);
    await on.d.close();
    // The person took the refused records off and pushed the work by hand.
    git(worktree, "checkout", "--quiet", "HEAD", "--", CHAIN_DIRECTORY);
    git(worktree, "clean", "--quiet", "-fd", "--", CHAIN_DIRECTORY);
    const at = head(worktree);
    stores(runDir, { pullRequest: pull(at, "open") });
    on.gh.answer("view", viewed(7, "MERGED", at, git(on.made.repo, "rev-parse", "main").trim()));
    const start = async () => {
      const daemon = await on.start({ prPollMs: 60_000, prRestPollMs: 60_000, commitPollMs: 100 });
      const c = await chainClient(daemon, cleanups);
      await c.message("ready");
      return { c, d: daemon.d };
    };
    const { c, d } = await start();
    const record = () => readDecisionRecord(git(worktree, "show", `HEAD:${CHAIN_DIRECTORY}/${RECORD_FILE}`));
    await until(() => (head(worktree) === at ? undefined : true), "the record's commit after the merge was read");
    const item = await c.until(() => (c.workItem(1)?.pullRequest?.state === "merged" && c.workItem(1)?.steps?.length ? c.workItem(1) : undefined));
    expect([git(worktree, "log", "-1", "--format=%s").trim(), record().stageQuestions.map(({ asks }) => asks), record().steps.map(({ does, by, state }) => [does, by, state])]).toEqual([FAILED_STAGE_SUBJECT, [ASKED], [[STEP, "owlery", "left"]]]);
    expect([decisionMark(item, null)?.text.includes("1 step for you"), stepLines(item).map(({ does }) => does)]).toEqual([true, [STEP]]);

    const { id } = record().steps[0]!;
    expect(await c.asked({ type: "markStepTaken", requestId: 7, workItemId: 1, stepId: id })).toMatchObject({ type: "done" });
    await until(() => (record().steps[0]?.state === "taken" ? true : undefined), "the mark's commit");
    await d.close();
    const marked = head(worktree);
    const next = await start();
    for (const requestId of [8, 9]) expect(await next.c.asked({ type: "readLists", requestId })).toMatchObject({ type: "done" });
    // The close waits for what still writes in the worktree.
    await next.d.close();
    expect([head(worktree), stepLines(next.c.workItem(1)!).map(({ taken }) => taken), decisionMark(next.c.workItem(1)!, null)?.text ?? ""]).toEqual([marked, [true], expect.not.stringContaining("step for you")]);
  });
});

describe("the question of an inspector's undecided verdict, once a person merged by hand", () => {
  const { upTo } = cutStages(cleanups, ["gated"]);
  const cut: Cut = { is: "inspection", role: "inspector", world: "gated", given: { inspector: (given) => runSection(given, `undecided question: ${DOT}`) }, subject: VERDICT_SUBJECT, record: `${CHAIN_DIRECTORY}/inspection.md`, then: [] };

  it.each<[string, boolean]>([
    ["left loose in the worktree", false],
    ["put back, so what the daemon keeps is the only copy", true],
  ])("whose commit a hook refused, with the inspection %s, is one step of the record, and the kept commit goes once a commit holds it; the mark ends it, also after the worktree and the branch are gone and the daemon started again (S17, S19, S23)", async (_what, back) => {
    const on = await upTo(cut, { before: (worktree) => standIn(join(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim(), "commit-msg"), `if head -n 1 "$1" | grep -qxF "${cut.subject}"; then echo "the hook refuses" >&2; exit 1; fi`) });
    const { worktree, runDir } = on;
    await on.starts();
    expect((await on.c.chain(1, "stopped")).says).toContain("the hook refuses");
    expect([readsKept(runDir).blocks, JSON.stringify(readsKept(runDir).texts).includes(DOT)]).toEqual([[], true]);
    await on.d.close();
    if (back) nothingWritten(worktree);
    const at = head(worktree);
    stores(runDir, { pullRequest: pull(at, "open") });
    on.gh.answer("view", viewed(7, "MERGED", at, git(on.made.repo, "rev-parse", "main").trim()));
    const start = async () => {
      const daemon = await on.start({ prPollMs: 60_000, prRestPollMs: 60_000, commitPollMs: 100 });
      const c = await chainClient(daemon, cleanups);
      await c.message("ready");
      return { c, d: daemon.d };
    };
    const { c, d } = await start();
    await until(() => (head(worktree) === at ? undefined : true), "the step's commit after the merge was read");
    const record = () => readDecisionRecord(git(worktree, "show", `HEAD:${CHAIN_DIRECTORY}/${RECORD_FILE}`)).steps.map(({ does, by, state }) => [does, by, state]);
    expect([git(worktree, "log", "-1", "--format=%s").trim(), record()]).toEqual([UNRULED_SUBJECT, [[DOT_STEP, "owlery", "left"]]]);
    await until(() => (existsSync(keptAt(runDir)) ? undefined : true), "the kept commit's removal");
    const item = await c.until(() => (c.workItem(1)?.steps?.length ? c.workItem(1) : undefined));
    expect([decisionMark(item, null)?.text.includes("1 step for you"), stepLines(item).map(({ does }) => does)]).toEqual([true, [DOT_STEP]]);
    expect(await c.asked({ type: "markStepTaken", requestId: 7, workItemId: 1, stepId: item.steps![0]!.id })).toMatchObject({ type: "done" });
    await until(() => (record()[0]?.[2] === "taken" ? true : undefined), "the mark's commit");
    await d.close();
    const again = await start();
    expect(await again.c.asked({ type: "readLists", requestId: 8 })).toMatchObject({ type: "done" });
    expect(stepLines(again.c.workItem(1)!).map(({ taken }) => taken)).toEqual([true]);
    await again.d.close();
    git(on.made.repo, "worktree", "remove", "--force", worktree);
    git(on.made.repo, "branch", "--quiet", "-D", on.item.branch!);
    const last = await start();
    expect(await last.c.asked({ type: "readLists", requestId: 9 })).toMatchObject({ type: "done" });
    expect(stepLines(last.c.workItem(1)!).filter(({ taken }) => !taken)).toEqual([]);
  });

  /** A merged work item whose branch holds the inspection, with no commit kept. */
  const committed = () =>
    working((directory) => {
      mkdirSync(join(directory, "..", ".."), { recursive: true });
      writeFileSync(join(directory, "..", "..", "README.md"), `${MARKER}\n`);
      writeFileSync(join(directory, "inspection.md"), UNDECIDED);
    });

  it("that was committed is one step too, where nothing ruled on it before the merge, and stands in the record once (S18, S19)", async () => {
    const s = await committed();
    await s.d.close();
    const at = head(s.worktree);
    stores(s.runDir, { pullRequest: pull(at, "merged") });
    const { c, d } = await s.start();
    const lists = async () => (expect(await answerTo(c, { type: "readLists" })).toMatchObject({ type: "done" }), itemOf(newest(c), s.id)!);
    const first = await lists();
    expect([first.steps?.map(({ does }) => does), /\d+ steps? for you/u.exec(decisionMark(first, null)?.text ?? "")?.[0]]).toEqual([[DOT_STEP], "1 step for you"]);
    await until(() => (head(s.worktree) === at ? undefined : true), "the step's commit after the merge");
    expect((await lists()).steps?.map(({ id, does }) => [id, does])).toEqual(first.steps?.map(({ id, does }) => [id, does]));
    await d.close();
    expect([git(s.worktree, "log", "--format=%s", `${at}..`).trim(), readDecisionRecord(readFileSync(join(s.worktree, DIRECTORY, RECORD_FILE), "utf8")).steps.length]).toEqual([UNRULED_SUBJECT, 1]);
  });

  it("is shown with nothing written while the work item is archived with its folder removed or its worktree is gone by hand, also after a start (S25, S26)", async () => {
    for (const gone of ["archive", "hand"]) {
      const s = await committed();
      const at = head(s.worktree);
      if (gone === "archive") expect(await archiveRemoving(s.c, s.id)).toMatchObject({ type: "done" });
      else rmSync(s.worktree, { recursive: true });
      const shown = async (c: Client) => (expect(await answerTo(c, { type: "readLists" })).toMatchObject({ type: "done" }), itemOf(newest(c), s.id)!.steps?.map(({ does }) => does));
      expect(await shown(s.c)).toEqual([DOT_STEP]);
      await s.d.close();
      expect(await shown((await s.start()).c)).toEqual([DOT_STEP]);
      expect(git(s.repo, "rev-parse", s.branch).trim()).toBe(at);
    }
  });
});

/** A work item whose record holds a question with no ruling, and of whose failed stage the daemon keeps a commit with a decision and another question, before any daemon read a merge of it: `start` starts the next daemon, and `pullRequest` is what the store says of it, and `options`, as they stand by then, are given to it too. */
async function left(pullRequest: "merged" | null, options: Partial<DaemonOptions> = {}) {
  const s = await working((directory) => {
    mkdirSync(join(directory, "..", ".."), { recursive: true });
    writeFileSync(join(directory, "..", "..", "README.md"), `${MARKER}\n`);
    writeFileSync(join(directory, RECORD_FILE), withStageQuestion("", ask(ASKED)));
  }, options);
  await s.d.close();
  const { runDir, worktree, id } = s;
  const at = head(worktree);
  stores(runDir, { chain: { state: "stopped", says: "The build of phase 1 failed.", since: 1, stages: [{ kind: "build", round: 1, state: "failed", failure: "The commit was refused.", startedAt: 5, endedAt: 6, headlessId: null, refusals: 0, gate: null }] }, ...(pullRequest === null ? {} : { pullRequest: pull(at, "merged") }) });
  const blocks = addedBlocks("", withStageQuestion(withDecision("", { kind: "local", decided: "The name stays.", grounds: "The frame.", by: "crafter" }), ask(PORT)));
  writeKept(runDir, id, { stage: { kind: "build", round: 1, startedAt: 5, refusals: 0 }, directory: DIRECTORY, head: at, texts: [], paths: [`${DIRECTORY}/${RECORD_FILE}`], cell: null, blocks, reversals: [], subject: "chore: record phase 1 of the build", trailers: ["A: b"], refused: "the hook refuses", then: { asks: null, stops: null } } satisfies KeptCommit);
  const text = readFileSync(join(worktree, DIRECTORY, RECORD_FILE), "utf8");
  /** What a client's lists hold of the work item once a read of them ended. */
  const lists = async (c: Client) => {
    expect(await answerTo(c, { type: "readLists" })).toMatchObject({ type: "done" });
    const item = itemOf(newest(c), id)!;
    return { decisions: item.decisions?.map(({ says }) => says), steps: item.steps?.map(({ id: step, does, state }) => [step, does, state]), line: /\d+ steps? for you/u.exec(decisionMark(item, null)?.text ?? "")?.[0] ?? null };
  };
  const written = () => readDecisionRecord(readFileSync(join(worktree, DIRECTORY, RECORD_FILE), "utf8")).steps.map(({ id: step, does, state }) => [step, does, state]);
  return { ...s, at, text, lists, written };
}
/** What the lists hold of `left`: the kept decision, 2, the kept question, 3, which the window is not sent, and the step of each question. */
const OWED = { decisions: ["The name stays."], steps: [[4, STEP, "left"], [5, PORT_STEP, "left"]], line: "2 steps for you" };
const NOTHING_OWED = { decisions: [], steps: [], line: null };

describe("a question nothing ruled on, of a work item whose record nothing can be written into", () => {
  it.each<[string, boolean]>([
    ["its folder removed", true],
    ["its folder kept", false],
  ])("is shown with what the kept commit holds once the work item is archived with %s, also after a start, with nothing written, and is gone once it is restored and its chain can go on (S24, S25, S29)", async (_how, removes) => {
    const s = await left(null);
    const first = await s.start();
    expect(await s.lists(first.c)).toEqual(NOTHING_OWED);
    expect(await (removes ? archiveRemoving(first.c, s.id) : answerTo(first.c, { type: "archiveWorkItem", id: s.id, running: NONE_RUNNING }))).toMatchObject({ type: "done" });
    expect(await s.lists(first.c)).toEqual(OWED);
    await first.d.close();
    const second = await s.start();
    expect(await s.lists(second.c)).toEqual(OWED);
    expect(git(s.repo, "rev-parse", s.branch).trim()).toBe(s.at);
    const stamp = removes ? { stamp: (await restorePlanOf(second.c, s.id)).stamp } : {};
    expect(await answerTo(second.c, { type: "restoreWorkItem", id: s.id, ...stamp, setupCommand: null })).toMatchObject({ type: "done" });
    expect(await s.lists(second.c)).toEqual(NOTHING_OWED);
    expect([head(s.worktree), readFileSync(join(s.worktree, DIRECTORY, RECORD_FILE), "utf8")]).toEqual([s.at, s.text]);
  });

  it("is told in the record under the ids it was shown by once a merged one is restored, and stands there once (S25, S29)", async () => {
    const s = await left("merged");
    stores(s.runDir, { archivedAt: 9 });
    const { c, d } = await s.start();
    expect(await s.lists(c)).toEqual(OWED);
    expect(head(s.worktree)).toBe(s.at);
    expect(await answerTo(c, { type: "restoreWorkItem", id: s.id, setupCommand: null })).toMatchObject({ type: "done" });
    expect(await answerTo(c, { type: "readLists" })).toMatchObject({ type: "done" });
    await until(() => (head(s.worktree) === s.at ? undefined : true), "the record's commit after the restore");
    expect(await s.lists(c)).toEqual(OWED);
    await d.close();
    expect([s.written(), git(s.worktree, "log", "--format=%s", `${s.at}..`).trim()]).toEqual([OWED.steps, FAILED_STAGE_SUBJECT]);
  });

  it("is shown on the line of a work item whose worktree a person removed, whose step cannot be marked taken, also after a start; once the worktree of a merged one stands again the mark is taken before any pass wrote the step, and the record then holds each block once (S26, S29)", async () => {
    const s = await left("merged");
    rmSync(s.worktree, { recursive: true });
    const first = await s.start();
    expect(await s.lists(first.c)).toEqual(OWED);
    expect(await answerTo(first.c, { type: "markStepTaken", workItemId: s.id, stepId: 4 })).toMatchObject({ type: "error", message: `Nothing was written into the work item, since its folder ${s.worktree} is gone. Once its worktree stands there again on its branch, send again what was not written.` });
    await first.d.close();
    const second = await s.start();
    expect(await s.lists(second.c)).toEqual(OWED);
    expect(git(s.repo, "rev-parse", s.branch).trim()).toBe(s.at);
    git(s.repo, "worktree", "prune");
    git(s.repo, "worktree", "add", "--quiet", s.worktree, s.branch);
    // The passes of this daemon stand a minute apart, so the mark comes before the one the read of the lists takes.
    expect(await answerTo(second.c, { type: "markStepTaken", workItemId: s.id, stepId: 4 })).toMatchObject({ type: "done" });
    const marked = [[4, STEP, "taken"], [5, PORT_STEP, "left"]];
    expect(s.written()).toEqual(marked);
    expect(await s.lists(second.c)).toEqual({ ...OWED, steps: marked, line: "1 step for you" });
    await until(() => (head(s.worktree) === s.at ? undefined : true), "the mark's commit");
    expect(await s.lists(second.c)).toEqual({ ...OWED, steps: marked, line: "1 step for you" });
    await second.d.close();
    expect([s.written(), git(s.worktree, "rev-list", "--count", `${s.at}..`).trim(), git(s.worktree, "status", "--porcelain")]).toEqual([marked, "1", ""]);
  });
});

describe("a question nothing ruled on, of a work item whose worktree and branch are both gone", () => {
  it("is shown from what the daemon last read of the record, and after a start from the kept commit alone, which is all that is left of the record on this machine (S26)", async () => {
    const s = await left(null);
    const first = await s.start();
    expect(await s.lists(first.c)).toEqual(NOTHING_OWED);
    rmSync(s.worktree, { recursive: true });
    git(s.repo, "worktree", "prune");
    git(s.repo, "branch", "--quiet", "-D", s.branch);
    expect(await s.lists(first.c)).toEqual(OWED);
    await first.d.close();
    const second = await s.start();
    expect(await s.lists(second.c)).toEqual({ decisions: ["The name stays."], steps: [[3, PORT_STEP, "left"]], line: "1 step for you" });
  });
});

describe("the commits Owlery makes for a question after the merge", () => {
  it("are not counted among those the branch holds past what merged, beside commits of the person's that are (S10, S17)", async () => {
    const s = await left("merged");
    const { c } = await s.start();
    /** What a client's lists say of the branch once a read of them ended. */
    const since = async () => (await s.lists(c), itemOf(newest(c), s.id)!);
    await since();
    await until(() => (head(s.worktree) === s.at ? undefined : true), "the steps' commit after the merge");
    const told = head(s.worktree);
    const item = await since();
    expect([item.branchHead, item.sinceMerge]).toEqual([told, undefined]);
    commitFile(s.worktree, "more.txt");
    expect((await since()).sinceMerge).toEqual({ commits: 1 });
    const before = head(s.worktree);
    expect(await answerTo(c, { type: "markStepTaken", workItemId: s.id, stepId: 4 })).toMatchObject({ type: "done" });
    await until(() => (head(s.worktree) === before ? undefined : true), "the mark's commit");
    const marked = await since();
    expect([marked.branchHead, marked.sinceMerge]).toEqual([head(s.worktree), { commits: 1 }]);
  });
});

describe("a question of a kept commit that the person ended", () => {
  /** Has every commit of the repository refused. */
  const refuses = (worktree: string): unknown => standIn(join(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim(), "commit-msg"), 'echo "the hook refuses" >&2; exit 1');
  /** What a person does once the work merged: the worktree and the branch go, whatever is loose in the worktree. */
  const cleansUp = (s: Awaited<ReturnType<typeof left>>): void => {
    git(s.repo, "worktree", "remove", "--force", s.worktree);
    git(s.repo, "branch", "--quiet", "-D", s.branch);
  };
  const marks = async (c: Client, id: number, ...steps: number[]): Promise<void> => {
    for (const stepId of steps) expect(await answerTo(c, { type: "markStepTaken", workItemId: id, stepId })).toMatchObject({ type: "done" });
  };
  const waiting = async (s: Awaited<ReturnType<typeof left>>, c: Client): Promise<unknown[]> => ((await s.lists(c)).steps ?? []).filter(([, , state]) => state === "left");

  it.each<[string, boolean]>([
    ["", false],
    [", where a hook refuses each commit of the record too", true],
  ])("stays ended once the worktree and the branch are gone and the daemon started again%s (S19)", async (_what, refused) => {
    const s = await left("merged");
    if (refused) refuses(s.worktree);
    const first = await s.start();
    expect(await s.lists(first.c)).toEqual(OWED);
    await marks(first.c, s.id, 4, 5);
    cleansUp(s);
    expect(await waiting(s, first.c)).toEqual([]);
    await first.d.close();
    const second = await s.start();
    expect([await waiting(s, second.c), (await s.lists(second.c)).line]).toEqual([[], null]);
  });

  it("stays ended once the branch lost the records' directory, as after a merge of a base that a settle removed it from (S19)", async () => {
    const s = await left("merged");
    const { c, d } = await s.start();
    expect(await s.lists(c)).toEqual(OWED);
    await marks(c, s.id, 4, 5);
    await until(() => (git(s.worktree, "show", `HEAD:${DIRECTORY}/${RECORD_FILE}`).match(/state: taken/gu)?.length === 2 ? true : undefined), "the marks' commit");
    git(s.worktree, "rm", "-r", "--quiet", DIRECTORY);
    git(s.worktree, "commit", "--quiet", "-m", "chore: settle the records");
    expect(await s.lists(c)).toEqual(NOTHING_OWED);
    await d.close();
    expect(await s.lists((await s.start()).c)).toEqual(NOTHING_OWED);
  });

  it("stays ended where the person marked a stage's own step before any daemon read the merge, and removed the worktree and the branch before the next one started (S19)", async () => {
    const s = await left(null);
    const text = withStep(s.text, { does: "Publish it.", how: "Press it.", grounds: "It leaves the machine.", by: "crafter" });
    const kept = readKept(s.runDir, s.id);
    if (kept.is !== "kept") throw new Error("no kept commit");
    writeKept(s.runDir, s.id, { ...kept.kept, blocks: addedBlocks(s.text, text) });
    writeFileSync(join(s.worktree, DIRECTORY, RECORD_FILE), text);
    const first = await s.start();
    await marks(first.c, s.id, 2);
    await first.d.close();
    cleansUp(s);
    stores(s.runDir, { pullRequest: pull(s.at, "merged") });
    expect(await waiting(s, (await s.start()).c)).toEqual([]);
  });

  it("is still owed where nobody ended it and a hook refused its commit: the worktree gone with it, the step is shown again and written once the worktree stands (S21, S29)", async () => {
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => void said.mockRestore());
    const s = await left("merged");
    refuses(s.worktree);
    const first = await s.start();
    expect(await s.lists(first.c)).toEqual(OWED);
    await until(() => said.mock.calls.find(([line]) => String(line).includes("left was written into its record after its merge and not committed")), "the refusal in the log");
    expect(s.written()).toEqual(OWED.steps);
    // The act looks whether the branch holds what is kept once more at its next pass.
    expect(await s.lists(first.c)).toEqual(OWED);
    await first.d.close();
    git(s.repo, "worktree", "remove", "--force", s.worktree);
    const second = await s.start();
    expect(await s.lists(second.c)).toEqual(OWED);
    git(s.repo, "worktree", "add", "--quiet", s.worktree, s.branch);
    expect(await s.lists(second.c)).toEqual(OWED);
    await until(() => (s.written().length === 2 ? true : undefined), "the steps in the record of the worktree that is back");
    await second.d.close();
    expect(s.written()).toEqual(OWED.steps);
  });
});

describe("a question nothing ruled on that a settle asks too", () => {
  it.each<[string, string]>([
    ["answer", "The file."],
    ["carry to an issue", "carried to #12"],
  ])("is ended by the person's %s there in the work item's own record too, whose step then reads taken", async (does, answer) => {
    const options: Partial<DaemonOptions> = {};
    const s = await left("merged", options);
    const gh = githubStandIn(s.base, s.repo);
    gh.answer("repo view", { out: JSON.stringify({ url: "https://github.com/owner/project", hasIssuesEnabled: true }) });
    gh.answer("issue view", { out: JSON.stringify({ number: 12, title: "It exists", url: "https://github.com/owner/project/issues/12", state: "OPEN", labels: [], assignees: [], updatedAt: "2026-12-23T00:00:00Z" }) });
    git(s.repo, "remote", "add", "origin", "https://owlery.invalid/person/project.git");
    Object.assign(options, { gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
    rmSync(join(s.runDir, "stage-commits"), { recursive: true });
    git(s.repo, "merge", "--quiet", "--no-ff", "-m", "merge the work", s.branch);
    const { c } = await s.start();
    expect(await answerTo(c, { type: "readLists" })).toMatchObject({ type: "done" });
    await until(() => (head(s.worktree) === s.at ? undefined : true), "the step's commit after the merge");
    expect([s.written(), git(s.worktree, "log", "-1", "--format=%s").trim()]).toEqual([[[2, STEP, "left"]], UNRULED_SUBJECT]);
    c.send({ type: "planSettle", requestId: 40, id: 1 });
    const { plan } = await c.message("settlePlan", (m) => m.requestId === 40);
    const row = plan.keeps.flatMap(({ directory, rows }) => rows.map((each) => [directory, each.ends?.row]));
    expect(row).toEqual([[DIRECTORY, { is: "ask", id: 1 }]]);
    const named = { id: 1, directory: DIRECTORY, branch: "main", commit: plan.commit, row: { is: "ask", id: 1 } };
    if (does === "answer") expect(await answerTo(c, { type: "endSettleRow", ...named, answer })).toMatchObject({ type: "done" });
    else {
      c.send({ type: "carryDecision", requestId: 41, repository: "https://github.com/owner/project", to: { issue: 12 }, ...named } as unknown as Parameters<Client["send"]>[0]);
      expect(await c.message("carried", (m) => m.requestId === 41)).toMatchObject({ issue: 12, unwritten: null });
    }
    await until(() => (s.written()[0]?.[2] === "taken" ? true : undefined), "the answer in the work item's own record");
    await c.message("inbox", (m) => m.workItems.some(({ id, steps }) => id === s.id && steps?.every(({ state }) => state === "taken") === true && steps.length === 1));
    const { questions } = readDecisionRecord(readFileSync(join(s.worktree, DIRECTORY, RECORD_FILE), "utf8"));
    expect(questions.map(({ asks, state }) => [asks, state])).toEqual([[ASKED, { is: "answered", answer }]]);
  });
});
