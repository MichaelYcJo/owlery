// layer: daemon
// The pass of a batch of the person's line comments as the daemon's chain
// runs it from `Daemon#startChain` (`src/daemon/comment-stages.ts`): one
// crafter's session handed every open comment of the batch in one prompt, the
// record its answer's closes make committed with the pass's subject and its session's
// trailer, a pass that leaves a comment open stopped with nothing
// committed, and a pass that waits while another work item of its request
// holds an open question. Every session runs on the fake adapter, on a temporary
// repository whose branch holds a batch the case committed, and no case
// starts an agent. Starting a `Daemon` needs this layer.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { reviewedSays } from "../src/daemon/chain/says";
import { type BatchComment, batchRecordText, readBatchRecord } from "../src/daemon/comment-batch";
import { commentsLeftOpen } from "../src/daemon/comment-stages";
import { shellQuote } from "../src/daemon/hooks";
import { withBatchQuestion } from "../src/daemon/decision-record-text";
import type { ChainStage } from "../src/shared/protocol-chain";
import { REVIEW_ALONE, clean, commitFix, noted, roles } from "./chain-roles";
import { client, stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, TRAILER, commitAll, commitsAfterMain, head, refuseOnce, status, write } from "./chain-work-item";
import { keepsNoCommit } from "./cut-stages";
import { branchOf, git, writeStore } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));
/** The work items `Cleared work` and `Asked`, built once for the file. */
const pairWork = world(() => stageWorld("built", ["Cleared work", "Asked"]));

const RECORD = `${DIRECTORY}/trail/comments/batch-1.md`;

/** Three comments on two files of the branch, the third's words in Korean. */
function threeComments(at: string): BatchComment[] {
  const branch = { source: { kind: "branch" as const }, sides: { from: { commit: at }, to: "worktree" as const } };
  return [
    { ...branch, path: "feature.txt", side: "new", first: 1, last: 1, lines: [{ kind: "added", text: "A greeting" }], text: "End the greeting with a full stop." },
    { ...branch, path: "docs/notes.md", side: "new", first: 1, last: 2, lines: [{ kind: "added", text: "# Notes" }, { kind: "added", text: "The greeting greets." }], text: "Say who the greeting greets." },
    { ...branch, path: "docs/notes.md", side: "new", first: 2, last: 2, lines: [{ kind: "added", text: "The greeting greets." }], text: "이 문장은 그대로 두어도 됩니다.\n고치지 않는다면 이유를 적어 주세요." },
  ];
}

/** Commits a second file to the branch, then the routing of the review alone, then batch 1 of `threeComments` as the person's send commits it, and gives the batch's record. */
function sentBatch(worktree: string, branch: string): string {
  write(worktree, "docs/notes.md", "# Notes\nThe greeting greets.\n");
  commitAll(worktree, "docs: note the greeting");
  write(worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branch, TODAY, null, REVIEW_ALONE));
  commitAll(worktree, "chore: declare the work item's routing");
  const text = batchRecordText({ workItem: NAME, batch: 1, sent: TODAY, head: head(worktree), comments: threeComments(git(worktree, "merge-base", "HEAD", "main").trim()) });
  write(worktree, RECORD, text);
  git(worktree, "add", "--all");
  git(worktree, "commit", "--quiet", "-m", "chore: record the person's line comments, batch 1", "-m", TRAILER);
  return text;
}

/** The lines of a close as a pass hands one back under its `closes:` line: its verdict and, where given, its answer. */
const close = (verdict: string, answer?: string): string[] => [`verdict: ${verdict}`, ...(answer === undefined ? [] : [`answer: ${answer}`])];

/** A crafter that commits a fix of `feature.txt` and hands back in its answer the closes `closesOf` gives for that commit, each a `closes:` block of the comment's number. */
function crafter(closesOf: (commit: string) => Record<number, string[]>) {
  return (cwd: string): string => {
    const commit = commitFix(cwd);
    return Object.entries(closesOf(commit))
      .map(([number, lines]) => ["```iadd", `closes: ${number}`, ...lines, "```", ""].join("\n"))
      .join("\n");
  };
}

/** Each comment of a batch's record with its close's verdict, commit and answer, none where it is open. */
const closesIn = (text: string): unknown[] => readBatchRecord(text).comments.map(({ number, close: closed }) => [number, closed?.verdict ?? null, closed?.commit ?? null, closed?.answer ?? null]);

const ended = (kind: ChainStage["kind"], round: number, headlessId: number): ChainStage => ({ kind, round, state: "finished", failure: null, startedAt: NOW, endedAt: NOW, headlessId, refusals: 0, gate: null });

describe("the pass of a batch of line comments in the daemon's chain", () => {
  it("hands one crafter every open comment of the batch in one prompt that names the command of `Tests reading paths`, which the daemon does not start, commits the record its answer's closes make with the pass's subject and its session's trailer after the crafter's fix, enters the pass in the stages and the ledger as the fix pass of round 0, and goes on to round 1 (acceptance rows 6 and 14, design H5, H6, H7 and H9)", async () => {
    const closes = (commit: string): Record<number, string[]> => ({ 1: close(`fixed ${commit}`), 2: close(`fixed ${commit}`), 3: close("rejected", "The sentence stands as the person allowed.") });
    const { adapter, started } = noted(roles({ proofer: clean, crafter: crafter(closes) }));
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    // What the command of `Tests reading paths` would leave where the daemon started it for the pass (S13 of #314).
    const mark = join(made.base, "ran");
    const lister = `touch ${shellQuote(mark)};`;
    write(a.worktree, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", "Tests reading paths": lister }, null, 2)}\n`);
    const sent = sentBatch(a.worktree, branchOf(a));

    expect(await c.startChain(a.id)).toBe("done");
    expect(await c.chain(a.id, "rested")).toEqual({ state: "rested", says: reviewedSays(1), since: NOW, stages: [ended("fix-pass", 0, 1), ended("round", 1, 2)], atEnd: true });

    const crafters = started.filter(({ role }) => role?.role === "crafter");
    expect(crafters).toHaveLength(1);
    const prompt = crafters[0]?.prompt ?? "";
    expect(prompt).toContain(`\`${RECORD}\``);
    expect(prompt).toContain(`\`${lister}\`, the command \`Tests reading paths\` of \`agentory/config.json\` names, lists them, and you run it.`);
    expect(existsSync(mark)).toBe(false);
    expect(prompt).toContain("- Its open comments: 1, 2 and 3");
    for (const comment of readBatchRecord(sent).comments) {
      expect(prompt, String(comment.number)).toContain(comment.heading);
      expect(prompt, String(comment.number)).toContain(comment.body);
    }
    // The Korean words reach the crafter character for character.
    expect(prompt).toContain("이 문장은 그대로 두어도 됩니다.\n고치지 않는다면 이유를 적어 주세요.");

    const commits = commitsAfterMain(a.worktree);
    const fix = git(a.worktree, "rev-parse", "HEAD~2").trim();
    expect(commits.slice(-4)).toEqual([
      { subject: "chore: record the person's line comments, batch 1", body: TRAILER, paths: [RECORD] },
      { subject: "fix: end the greeting", body: "", paths: ["feature.txt"] },
      { subject: "chore: record the fix pass of line comments, batch 1", body: `${TRAILER}\nAICD-Built-By: fake-1`, paths: [RECORD] },
      { subject: "chore: record review round 1", body: TRAILER, paths: [`${DIRECTORY}/trail/rounds/round-1.md`] },
    ]);
    expect(closesIn(git(a.worktree, "show", `HEAD~1:${RECORD}`))).toEqual([
      [1, "fixed", fix, null],
      [2, "fixed", fix, null],
      [3, "rejected", null, "The sentence stands as the person allowed."],
    ]);
    expect(closesIn(sent)).toEqual([1, 2, 3].map((number) => [number, null, null, null]));
    expect(status(a.worktree)).toEqual([]);
    const ledger = await c.asked({ type: "readLedger", requestId: 3, workItemId: a.id });
    expect(ledger.type === "ledger" ? ledger.entries.map(({ stage, chain }) => [stage, chain]) : ledger).toEqual([
      [{ role: "crafter", stage: "fix-pass" }, { kind: "fix-pass", round: 0 }],
      [{ role: "proofer", stage: "round" }, { kind: "round", round: 1 }],
    ]);
  });

  it("commits with the batch's record the shot of the work item's `screenshots/` folder the pass took again (#1281)", async () => {
    const closes = (commit: string): Record<number, string[]> => ({ 1: close(`fixed ${commit}`), 2: close(`fixed ${commit}`), 3: close("rejected", "The sentence stands as the person allowed.") });
    const { adapter } = noted(roles({ proofer: clean, crafter: (cwd) => { write(cwd, `${DIRECTORY}/screenshots/view-dark.png`, "a shot taken again\n"); return crafter(closes)(cwd); } }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    sentBatch(a.worktree, branchOf(a));

    expect(await c.startChain(a.id)).toBe("done");
    expect(await c.chain(a.id, "rested")).toMatchObject({ state: "rested" });
    expect(commitsAfterMain(a.worktree).find(({ subject }) => subject === "chore: record the fix pass of line comments, batch 1")?.paths).toEqual([`${DIRECTORY}/screenshots/view-dark.png`, RECORD]);
    expect(status(a.worktree)).toEqual([]);
  });

  it("stops where the pass leaves a comment with no close block, with the sentence that names the batch and the comment, and commits no record, and names that sentence to the pass the chain's next start runs (acceptance row 10, #869 S10)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean, crafter: crafter((commit) => ({ 1: close(`fixed ${commit}`), 3: close(`fixed ${commit}`) })) }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    const sent = sentBatch(a.worktree, branchOf(a));

    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    expect(stopped.says).toBe(`The fix pass of round 0 failed: ${commentsLeftOpen(1, [2])}.`);
    expect(stopped.stages.map(({ kind, round, state }) => [kind, round, state])).toEqual([["fix-pass", 0, "failed"]]);
    expect(commitsAfterMain(a.worktree).at(-1)?.subject).toBe("fix: end the greeting");
    expect(git(a.worktree, "show", `HEAD:${RECORD}`)).toBe(sent);
    // The pass wrote nothing of the record, and Owlery wrote nothing of a record it refused.
    expect(status(a.worktree)).toEqual([]);
    expect(started.filter(({ role }) => role?.role === "crafter").map(({ prompt }) => prompt.includes("last pass stopped"))).toEqual([false]);

    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (c.workItem(a.id)?.chain?.stages.length === 2 && c.workItem(a.id)?.chain?.state === "stopped" ? true : undefined));
    const again = started.filter(({ role }) => role?.role === "crafter");
    expect(again).toHaveLength(2);
    expect(again[1]?.prompt).toContain(`- The chain's last pass stopped: ${commentsLeftOpen(1, [2])}. Read why before you hand back your answer.\n`);
  });

  it("writes the batch's record back as committed where the record's commit does not land and the run folder took no file to keep it by, and stops with the sentence that says so; writes it back again before the pass the chain's next start runs where the worktree then holds lines of it no commit does, and records the closes that pass hands back (#869 S13, S15)", async () => {
    const closes = (commit: string): Record<number, string[]> => ({ 1: close(`fixed ${commit}`), 2: close(`fixed ${commit}`), 3: close("rejected", "The sentence stands as the person allowed.") });
    const { adapter, started } = noted(roles({ proofer: clean, crafter: crafter(closes) }));
    const { c, workItems, runDir } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    const sent = sentBatch(a.worktree, branchOf(a));
    refuseOnce(a.worktree, "chore: record the fix pass of line comments, batch 1");
    keepsNoCommit(runDir);

    expect(await c.startChain(a.id)).toBe("done");
    const stopped = await c.chain(a.id, "stopped");
    const sentence = `${RECORD} was written and not committed: error: the signer refuses; the batch's record at ${RECORD} stands as committed again, and the pass hands back its closes again: in the daemon's chain the next pass does, and in a pane the same call with the answer's file does once the cause is mended`;
    expect(stopped.says).toBe(`The fix pass of round 0 failed: ${sentence}.`);
    const first = started.filter(({ role }) => role?.role === "crafter")[0]?.prompt ?? "";
    expect(first).not.toContain("so Owlery wrote it back before the pass");
    expect(commitsAfterMain(a.worktree).at(-1)?.subject).toBe("fix: end the greeting");
    expect(status(a.worktree)).toEqual([]);

    // A close block of the pass that failed, which no commit holds, and which the index holds too, as a cut between the `git add` of a record and its commit leaves it: the start over it is refused while what the run folder keeps does not read, and is not once it keeps nothing, since the pass that failed left the record (#2054, L4).
    writeFileSync(join(a.worktree, RECORD), `${sent}\n\`\`\`iadd\nverdict: rejected\nanswer: Appended by hand.\n\`\`\`\n`);
    git(a.worktree, "add", "--", RECORD);
    expect(await c.startChain(a.id)).toContain(`No commit holds the record ${RECORD} as the worktree has it`);
    rmSync(join(runDir, "stage-commits"));

    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    const again = started.filter(({ role }) => role?.role === "crafter");
    expect(again[1]?.prompt).toContain(`- The chain's last pass stopped: ${sentence}. Read why before you hand back your answer.\n`);
    expect(again[1]?.prompt).toContain("\n- The worktree did not hold the batch's record as the branch commits it, so Owlery wrote it back before the pass: any close block the worktree's text held was never committed, and you hand back one for each comment you answer.\n");
    expect(again[1]?.prompt).not.toContain("These paths held a change no commit holds");
    // The crafter's own commit carries none of the record's text the index held.
    expect(commitsAfterMain(a.worktree).filter(({ subject }) => subject === "fix: end the greeting").map(({ paths }) => paths)).toEqual([["feature.txt"], ["feature.txt"]]);
    expect(readBatchRecord(git(a.worktree, "show", `HEAD~1:${RECORD}`)).comments.map(({ number, close: closed }) => [number, closed?.verdict])).toEqual([[1, "fixed"], [2, "fixed"], [3, "rejected"]]);
  });

  it("rests on the hold of its request, with the hold's sentence and no pass started, where another work item of the request holds an open question of its batch (design H5)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean, crafter: crafter((commit) => ({ 1: close(`fixed ${commit}`), 2: close(`fixed ${commit}`), 3: close(`fixed ${commit}`) })) }));
    const stood = await standing(cleanups, ["Cleared work", "Asked"], { world: pairWork, roleAdapter: adapter });
    const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
    sentBatch(a.worktree, branchOf(a));
    // The other work item holds an open question of the request's batch, written and not committed, as a creation's daemon leaves it until the commit of its turn.
    const asked = "1795388701-asked";
    write(b.worktree, `agentory/threads/${asked}/routing.md`, routingText(asked, branchOf(b), TODAY));
    commitAll(b.worktree, "chore: declare the routing by hand");
    const route = { asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", sets: "route" as const, options: [{ label: "Whole Owl Chain", implies: "" }, { label: "Inspection only", implies: "" }], default: "Whole Owl Chain" };
    write(b.worktree, `agentory/threads/${asked}/decisions.md`, withBatchQuestion("", route));
    // The run folder as a creation of the two from one request leaves it, read by a second daemon.
    await stood.d.close();
    writeStore(stood.runDir, stood.made.repo, stood.workItems.map(({ id, title, createdAt, worktree, baseCommit, baseBranch, branch }) => ({ id, title, createdAt, worktree, baseCommit, baseBranch, branch, ownsBranch: true, request: 1 })));
    const c = await client(await stood.start(), cleanups);
    await c.message("ready");

    expect(await c.startChain(a.id)).toBe("done");
    const rested = await c.chain(a.id, "rested");
    expect([rested.says, rested.waits, rested.stages]).toEqual(["The work item waits for its request's answers: Asked.", "request", []]);
    expect(started.filter(({ role }) => role?.role === "crafter")).toEqual([]);
    expect(git(a.worktree, "show", `HEAD:${RECORD}`)).not.toContain("verdict:");
  });
});
