// layer: process
// The step Owlery's chain owes on a later part of a work item merged in more
// than one pull request, and what its prompts read there
// (`src/daemon/merged-rounds.ts`, `chain/step.ts#readFrom`), over the
// histories of `merged-parts.ts`. Each step is read by the chain command, as a
// pane's session calls it, and by the pull request check on the same head,
// and the two name one step. The check's own refusals over those histories
// stand in `pr-check-merged-parts.test.ts`. No case starts an agent.
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { batchRecordText } from "../src/daemon/comment-batch";
import { failureRecordText, withFailureClose } from "../src/daemon/gate-failure-record";
import { withStageQuestions } from "../src/daemon/chain/stage-questions";
import { stageRulingGrounds } from "../src/daemon/chain/stage-rulings";
import { type NewStageQuestion, withDecision } from "../src/daemon/decision-record-text";
import { CLOSED_SINCE_LINE } from "../src/daemon/memo-unread";
import { mergedRounds } from "../src/daemon/merged-rounds";
import { readRoundRecord } from "../src/daemon/round-record";
import { standingOf } from "../src/daemon/chain/standing";
import { BUNDLE, commandOn, MODULE_M, type Owed } from "./chain-command-run";
import { closesBlock, givenInspection, givenRound, memoOf, roundRecord, runSection } from "./chain-roles";
import { TODAY } from "./chain-work-item";
import { answer, cloned, commit, earlierPart, edited, head, laterPart, merged, NOTES, type Part, ROUND_OWED, roundPath } from "./merged-parts";
import { cleanups, manyLines, runsTheCheck, write } from "./pr-check-cases";
import { DIRECTORY, merge } from "./pr-check-lapses";
import { git } from "./repositories";
import { world } from "./worlds";

runsTheCheck(__filename);

const read = (file: string | undefined): string => readFileSync(file ?? "", "utf8");
/** The file `merged` commits on `main` after the merge, another work item's. */
const OTHERS = "other-feature.txt";

/** The step the check asks for in what it printed: the first of a fix pass, a round, the gate and the inspection it names as owed, and `cleared` where it refuses nothing. */
function asked({ exit, output }: { exit: number | null; output: string }): string {
  if (output.includes("so the finding is open")) return "fix-pass";
  if (output.includes(ROUND_OWED)) return "round";
  if (output.includes(`\n${DIRECTORY}/trail/gate.md:`)) return "gate";
  if (output.includes(`\n${DIRECTORY}/inspection.md`) || output.includes("the inspector's confirmation is owed")) return "inspection";
  expect(exit, output).toBe(0);
  return "cleared";
}

describe("a later part of a work item merged in parts, through the chain command", () => {
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  const unmerged = world(earlierPart);
  const squashed = world(() => {
    const made = earlierPart();
    merged(made.repo, "a squash");
    laterPart(made.repo);
    return made;
  });

  /** The later part's clone, which holds no commit of the earlier part's branch, and in which a case commits. */
  const elsewhere = (made: Part): Part => {
    const clone = cloned(made, "feature-2", "feature");
    git(clone.repo, "config", "user.name", "test");
    git(clone.repo, "config", "user.email", "test@example.com");
    return clone;
  };

  /** The chain command in the part's repository, with `owed` as `step`: the step it names, which the check on the same head names too. */
  async function chain(made: Part) {
    const runDir = join(made.base, "run");
    mkdirSync(runDir, { recursive: true });
    const on = await commandOn(cleanups, { world: { copy: () => Promise.resolve({ base: made.base, repo: made.repo, main: "", built: "", runDir }) } });
    const step = async (named: string): Promise<Owed> => {
      const owed = await on.said(["owed"]);
      expect(owed.step).toBe(named);
      expect(asked(await answer(made))).toBe(named);
      return owed;
    };
    /** Runs the gate, and the inspection after it with the confirmations its prompt names, and gives that prompt. */
    const inspect = async (run: number): Promise<string> => {
      await on.said(["gate"]);
      const prompt = read((await step("inspection")).prompt);
      const given = givenInspection(prompt);
      await on.said(["inspect", on.answer(`inspection-${String(run)}.md`, runSection(given, "cleared", given.owed)), "--inspected-by", `agent-${String(run)}`, "--model", "owl-large"]);
      return prompt;
    };
    return { on, step, inspect };
  }

  it("owes the round, the gate and the inspection the check asks for, to a cleared head, after a squash, with the earlier commits in the repository and without, and the round reads the later part's own changes alone (S1, S2, S8, S10, S11, #1824)", async () => {
    for (const gone of [false, true]) {
      const local = await squashed.copy(cleanups);
      const made = gone ? elsewhere(local) : local;
      const { repo } = made;
      const { on, step, inspect } = await chain(made);
      await step("gate");
      const built = commit(repo, { y: manyLines(90) });
      const shared = head(repo, "main");
      const owed = await step("round");
      expect(owed).toMatchObject({ round: 3, target: `${built}, fixes ${shared}..${built}` });
      const prompt = read(owed.prompt);
      expect(prompt).toContain("- `y`");
      expect(prompt).toContain(`- An earlier part of this work item merged with the record of round 2, and the commits its closes name may stand on that part's branch alone: read each of its fixes in the tree. The commits after that round are the branch's own since \`${shared}\`, which the base holds`);
      expect(prompt).not.toContain(OTHERS);
      const { heading, target } = givenRound(prompt);
      await on.said(["round", on.answer("round-3.md", roundRecord(heading, target, [], ["round-2#1", "round-2#2"]))]);
      await step("gate");
      expect(await inspect(1)).not.toContain("An earlier part of this work item merged");
      await step("cleared");
    }
  });

  it("owes no round for a later part small by count or of the records alone, whose inspection confirms the last round's fix in code, and an inspection again after another small commit, in a repository without the earlier commits (S9, S10, #1824)", async () => {
    for (const files of [{ y: manyLines(10) }, { [NOTES]: manyLines(200) }] as Record<string, string>[]) {
      const made = elsewhere(await squashed.copy(cleanups));
      const { repo } = made;
      const { step, inspect } = await chain(made);
      commit(repo, files);
      const small = head(repo);
      await step("gate");
      const prompt = await inspect(1);
      expect(givenInspection(prompt).owed).toEqual(["round-2#2"]);
      const readsFrom = `Read from \`${head(repo, "main")}\` in place of that record's target commit`;
      expect(prompt).toContain(`which no round read: \`round-2#1\`. ${readsFrom}`);
      expect(prompt.includes(`which no round read: \`${small}\`. ${readsFrom}`)).toBe("y" in files);
      expect(prompt).toContain(`- An earlier part of this work item merged with the record of round 2, and the commits its closes name may stand on that part's branch alone: read each of its fixes in the tree. The commits after that round are the branch's own since \`${head(repo, "main")}\`, which the base holds`);
      await step("cleared");
      if (!("y" in files)) continue;
      commit(repo, { y: manyLines(12) });
      await step("gate");
      expect(givenInspection(await inspect(2)).owed).toEqual(["round-2#2"]);
      await step("cleared");
    }
  });

  it("owes each check of the module on a later part whose tree is the one the earlier part's checks passed on, since the head does not hold those runs' commit (S10, #1824)", async () => {
    const made = await unmerged.copy(cleanups);
    commit(made.repo, {
      "agentory/config.json": `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", "Heavy commands": { lint: "true" }, Workflow: "mine" }, null, 2)}\n`,
      "agentory/workflows/mine.json": JSON.stringify({ ...(JSON.parse(read(join(BUNDLE, "workflows", "owl-chain.json"))) as object), workflow: "mine", inspector: "m" }),
      "agentory/inspectors/m.json": JSON.stringify({ ...MODULE_M, checks: [...MODULE_M.checks, { name: "lint", command: { config: "lint" } }] }),
      "agentory/inspectors/m/guide.md": "# The guide of m\n",
      "agentory/inspectors/m/record.md": "# The record of m\n",
    });
    const ran = head(made.repo);
    const run = `run: ${ran} against ${head(made.repo, "main")}`;
    commit(made.repo, { [`${DIRECTORY}/trail/gate.md`]: ["# Broad gate: 1-x", "", "```aicd", run, "```", "", "```aicd", run, "check: lint", "```", ""].join("\n") });
    expect(await standingOf(made.repo, join(made.repo, DIRECTORY), head(made.repo), "main", "head")).toMatchObject({ gateCommit: ran, beyond: [{ name: "lint", commit: ran, holds: true }] });
    git(made.repo, "checkout", "--quiet", "main");
    git(made.repo, "merge", "--quiet", "--squash", "feature");
    git(made.repo, "commit", "--quiet", "-m", "feat: feature");
    laterPart(made.repo);
    expect(await standingOf(made.repo, join(made.repo, DIRECTORY), head(made.repo), "main", "head")).toMatchObject({ gateCommit: null, beyond: [{ name: "lint", commit: null, holds: false }] });
    const { step } = await chain(made);
    await step("gate");
  });

  it("owes no ruling again on a question a stage of the earlier part asked, holds it once where that stage asks it again, and owes the ruling the earlier part merged without (#1969, #1824)", async () => {
    const made = await unmerged.copy(cleanups);
    const [ruled, unruled] = ["Which store holds the drafts?", "Is the old flag still read?"].map((asks): NewStageQuestion => ({ asks, grounds: "The frame names none.", by: "crafter", at: { stage: "fix-pass", number: 2 }, options: [], default: null })) as [NewStageQuestion, NewStageQuestion];
    const rules = (text: string, id: number): string => withDecision(text, { kind: "chosen", decided: "The kept file.", grounds: stageRulingGrounds(id, "It is there."), by: "orchestrator" });
    const record = rules(withStageQuestions("", [ruled]), 1);
    const path = `${DIRECTORY}/decisions.md`;
    commit(made.repo, { [path]: record });
    merged(made.repo, "a squash");
    laterPart(made.repo);
    await (await chain(elsewhere(made))).step("gate");
    expect(withStageQuestions(record, [ruled])).toBe(record);
    // The base takes a question with no ruling, as a merge made by hand on GitHub's page brings one.
    const { repo } = made;
    const open = withStageQuestions(record, [unruled]);
    git(repo, "checkout", "--quiet", "main");
    commit(repo, { [path]: open });
    laterPart(repo, "feature-3");
    const later = await chain(made);
    expect(await later.on.said(["owed"])).toMatchObject({ step: "ruling" });
    commit(repo, { [path]: rules(open, 3) });
    await later.step("gate");
  });

  it("prompts a round with none of the base's other work after a rebase, and after a merge commit, which leaves the earlier commits on the branch (S3, S4, S11, #1824)", async () => {
    for (const how of ["a rebase", "a merge commit"] as const) {
      const made = await unmerged.copy(cleanups);
      const { repo } = made;
      merged(repo, how);
      laterPart(repo);
      const built = commit(repo, { y: manyLines(90) });
      const { step } = await chain(made);
      const owed = await step("round");
      const from = how === "a rebase" ? head(repo, "main") : (made.targets[1] ?? "");
      expect(owed.target).toBe(`${built}, fixes ${from}..${built}`);
      const prompt = read(owed.prompt);
      expect(prompt).toContain("- `y`");
      expect(prompt).not.toContain(OTHERS);
      expect(prompt.includes("An earlier part of this work item merged")).toBe(how === "a rebase");
      // A close whose commit the head holds is read by that commit, though the base holds the same record.
      const [inRecords] = readRoundRecord(git(repo, "show", `HEAD:${roundPath(2)}`)).findings;
      expect(inRecords !== undefined && (await mergedRounds(repo, built, head(repo, "main")).closes(roundPath(2), inRecords))).toBe(how === "a rebase");
    }
  });

  it("hands and records a fix pass on the last round where the base holds a finding of it open, in a repository without the earlier commits (S10, #1824)", async () => {
    const made = await unmerged.copy(cleanups);
    edited(made.repo, 2, [`\`\`\`aicd\nverdict: fixed ${made.fixes[2] ?? ""}\nanswer: Done.\n\`\`\`\n`, ""]);
    merged(made.repo, "a squash");
    laterPart(made.repo);
    const clone = elsewhere(made);
    const { on, step } = await chain(clone);
    expect(await step("fix-pass")).toMatchObject({ round: 2, open: [2] });
    const fix = commit(clone.repo, { x: manyLines(82) });
    await on.said(["fix-pass", on.answer("fix-pass-2.md", closesBlock(2, `fixed ${fix}`)), "--by", "the session"]);
    await step("gate");
  });

  it("reads the line comments, the failures and the closing memo from the commit the branch and its base last shared, whichever of two such commits holds the earlier part's records (H2, #1824)", async () => {
    for (const two of [false, true]) {
      const made = await unmerged.copy(cleanups);
      const { repo } = made;
      const at = head(repo);
      const batch = batchRecordText({ workItem: "1-x", batch: 1, sent: TODAY, head: at, comments: [{ source: { kind: "branch" }, sides: { from: { commit: head(repo, "main") }, to: "worktree" }, path: "x", side: "new", first: 1, last: 1, lines: [{ kind: "added", text: "line 0" }], text: "Name the lines." }] });
      commit(repo, {
        [`${DIRECTORY}/trail/comments/batch-1.md`]: `${batch.trimEnd()}\n\n\`\`\`aicd\nverdict: fixed ${made.fixes[2] ?? ""}\n\`\`\`\n`,
        [`${DIRECTORY}/trail/gate-failures/failure-1.md`]: withFailureClose(failureRecordText({ workItem: "1-x", number: 1, check: "broad gate", head: at, exit: 1 }), { verdict: "fixed", commit: made.fixes[2] ?? "", cases: ["a case"], answer: "Done." }),
        [`${DIRECTORY}/gaps.md`]: memoOf({ answerer: "the person", closure: "The person ran it." }),
      });
      expect((await (await chain(made)).on.said(["owed"])).step).toBe("round");
      const other = head(repo, "main");
      merged(repo, "a squash");
      const squash = head(repo, "main");
      laterPart(repo);
      if (two) {
        // A branch cut before the merge, which the later part and then the base take, whose commit's id is the first of the two.
        git(repo, "checkout", "--quiet", "-b", "side", other);
        commit(repo, { "side.txt": "side\n" });
        for (let tries = 1; head(repo) > squash; tries += 1) git(repo, "commit", "--quiet", "--amend", "-m", `feat: the side, try ${String(tries)}`);
        git(repo, "checkout", "--quiet", "feature-2");
        merge(repo, "side");
        git(repo, "checkout", "--quiet", "main");
        write(repo, "base.txt", "base\n");
        merge(repo, "side");
        git(repo, "checkout", "--quiet", "feature-2");
        expect(git(repo, "merge-base", "--all", "HEAD", "main").trim().split("\n").sort()).toEqual([head(repo, "side"), squash]);
      }
      expect(await mergedRounds(repo, head(repo), head(repo, "main")).since(roundPath(2), made.targets[1] ?? "")).toBe(squash);
      const { step, inspect } = await chain(elsewhere(made));
      await step("gate");
      expect(await inspect(1)).not.toContain(CLOSED_SINCE_LINE);
    }
  });
});
