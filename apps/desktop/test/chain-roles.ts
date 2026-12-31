// What the fake roles of a chain's cases answer with: the round records a fake proofer writes, the fix a fake crafter makes, the blocks a fake orchestrator answers with, the section a fake inspector answers with, the closing memos a crafter stage leaves and what Owlery says of them, the records of a cleared chain a case commits itself, a work item parked on a question, which a built-app case stores and answers so that the built daemon resumes its chain and launches a stand-in for the CLI, and the fake adapter that acts as the roles given.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { type FakeAdapterOptions, fakeAdapter } from "../src/daemon/adapters/fake";
import { PARKED_SAYS } from "../src/daemon/chain/says";
import { CONFIRMS_OWED_LINE } from "../src/daemon/chain/prompts";
import { type RouteAnswer, routingText } from "../src/daemon/chain/routing";
import type { RoundStanding } from "../src/daemon/chain/step";
import { readRoundRecord } from "../src/daemon/round-record";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { type NewDecision, readDecisionRecord, withDecision, withNoBatch, withQuestion } from "../src/daemon/decision-record-text";
import { RAN_IN_WORKTREE } from "../src/daemon/gate-where";
import { gateText, inspectionText } from "../src/daemon/inspection-records";
import { MEMO_HOLDS } from "../src/daemon/stage-commit";
import type { Chain } from "../src/shared/protocol-chain";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import type { RoleStage } from "../src/shared/protocol-roles";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { TODAY, NAME, DIRECTORY, HEADING, VERSION, write, commitAll } from "./chain-work-item";
import { branchedWorktree, git } from "./repositories";

// ---------------------------------------------------------------------------
// What the fake roles answer with.

/** What a round's prompt gave: the round, the record's heading and its target line's value. */
export function givenRound(prompt: string): { round: number; heading: string; target: string } {
  const [, heading = ""] = /^- Your record's heading: `(.*)`$/mu.exec(prompt) ?? [];
  const [, target = ""] = /^- Your record's target line: `target: (.*)`$/mu.exec(prompt) ?? [];
  return { round: Number(/^# Review round (\d+): /u.exec(heading)?.[1] ?? "0"), heading, target };
}

/** What a fix pass's prompt gave: the round record's path from the worktree's top, and the numbers of its open findings. */
export function givenFix(prompt: string): { record: string; open: number[] } {
  const [, record = ""] = /^- The round record: `(.*)`$/mu.exec(prompt) ?? [];
  const [, open = ""] = /^- Its open findings: (.*)$/mu.exec(prompt) ?? [];
  return { record, open: [...open.matchAll(/\d+/gu)].map(([digits]) => Number(digits)) };
}

/** What an inspection's prompt gave: the run, the section's heading, the verdict's target line's value, and the findings it owes a confirmation, as `round-<N>#<n>`. */
export function givenInspection(prompt: string): { run: number; heading: string; target: string; owed: string[] } {
  const [, heading = ""] = /^- Your section's heading: `(.*)`$/mu.exec(prompt) ?? [];
  const [, target = ""] = /^- Your verdict's target line: `target: (.*)`$/mu.exec(prompt) ?? [];
  const owedLine = prompt.split("\n").find((line) => line.startsWith(`- ${CONFIRMS_OWED_LINE} `)) ?? "";
  return { run: Number(/^## Run (\d+)$/u.exec(heading)?.[1] ?? "0"), heading, target, owed: [...owedLine.matchAll(/`(round-[0-9]+#[0-9]+)`/gu)].map(([, name = ""]) => name) };
}

/** The line a finding's section ends with before its close block. */
const why = (finding: number): string => `Why it matters: finding ${String(finding)} leaves a sentence with no end.`;

/** One finding's section of a round record, with no close block. */
export function findingSection(finding: number): string {
  return [`### ${String(finding)}. The greeting of line ${String(finding)} misses its full stop`, "", "```aicd", "severity: must", `location: \`feature.txt:${String(finding)}\``, `evidence: read \`feature.txt:${String(finding)}\``, "```", "", why(finding), ""].join("\n");
}

/** A round record as `role-bundle/templates/records/sdd-round.md` shapes it: the heading, the round block, the findings numbered as given, and one `confirms:` block for each reference. */
export function roundRecord(heading: string, target: string, findings: number[] = [], confirms: string[] = []): string {
  return [
    heading,
    "",
    "```aicd",
    `target: ${target}`,
    "```",
    "",
    "## Findings",
    "",
    ...findings.map(findingSection),
    ...(confirms.length === 0 ? [] : ["## Confirmations", "", ...confirms.flatMap((reference) => ["```aicd", `confirms: ${reference}`, "```", "What holds: the full stop stands at `feature.txt:1`, read.", ""])]),
  ].join("\n");
}

/** A round record as `roundRecord` shapes it, with lines given beside a finding's own, such as a `reopens:` or a `recurs:` line, and each finding `should` names reading `severity: should`. */
export function linedRecord(heading: string, target: string, findings: number[], more: { lines?: Record<number, string>; should?: number[]; confirms?: string[] } = {}): string {
  let text = roundRecord(heading, target, findings, more.confirms ?? []);
  for (const [finding, line] of Object.entries(more.lines ?? {})) text = text.replace(`evidence: read \`feature.txt:${finding}\``, `evidence: read \`feature.txt:${finding}\`\n${line}`);
  for (const finding of more.should ?? []) text = text.replace(`severity: must\nlocation: \`feature.txt:${String(finding)}\``, `severity: should\nlocation: \`feature.txt:${String(finding)}\``);
  return text;
}

/** A record of round `round` of the work item `Cleared work`, with a close block under each finding given a verdict. */
export function closedRecord(round: number, target: string, findings: Record<number, string | null>, confirms: string[] = []): string {
  let text = roundRecord(HEADING(round), target, Object.keys(findings).map(Number), confirms);
  for (const [finding, verdict] of Object.entries(findings)) {
    const end = `finding ${finding} leaves a sentence with no end.\n`;
    if (verdict !== null) text = text.replace(end, `${end}${closeBlock(verdict)}`);
  }
  return text;
}

/** A round as the order reads it, from a record's text, which the reader refuses no line of. */
export function round(number: number, text: string): RoundStanding {
  const record = readRoundRecord(text);
  if (record.refusals.length > 0) throw new Error(`the reader refuses the record: ${JSON.stringify(record.refusals)}`);
  return { round: number, target: record.target!, findings: record.findings };
}

/** The answer of the proofer that finds nothing: a round record with no finding. */
export function clean(given: { heading: string; target: string }): string {
  return roundRecord(given.heading, given.target);
}

/** A gate record as the daemon writes one: the heading, then for each run, the oldest first, the paragraph of where it ran, `where` as the case gives it, and its run block, which holds its head and the base's commit. */
export function gateRecord(workItem: string, runs: readonly (readonly [head: string, base: string])[], where = RAN_IN_WORKTREE): string {
  return [`# Broad gate: ${workItem}\n`, ...runs.map(([at, base]) => [`${where}\n`, "```aicd", `run: ${at} against ${base}`, "```", ""].join("\n"))].join("\n");
}

/** A run's section of an inspection as `role-bundle/templates/records/sdd-inspection.md` shapes it: the heading, the three tables, the last of which the line `No record note.` stands in place of, and one verdict block of the target line, a `confirms:` line for each finding given, and the verdict, `cleared` where none is given. */
export function runSection(given: { heading: string; target: string }, verdict = "cleared", confirms: readonly string[] = []): string {
  return [
    given.heading,
    "",
    "### Claims checked by reading",
    "",
    "| Claim | Source | Read at | Result |",
    "|---|---|---|---|",
    "| The greeting ends with a full stop | `trail/rounds/round-1.md:9` | `feature.txt:1` | holds |",
    "",
    "### The change against the issue",
    "",
    "| Item of the issue or decision | Read against | Result |",
    "|---|---|---|",
    "| The branch adds a greeting | `feature.txt:1` | holds |",
    "",
    "### Record notes",
    "",
    "No record note.",
    "",
    "```aicd",
    `target: ${given.target}`,
    ...confirms.map((name) => `confirms: ${name}`),
    `Verdict: ${verdict}`,
    "```",
    "",
  ].join("\n");
}

/** A run's section with the daemon's lines in its verdict block, before the closing fence: who built the work, who judged it, the judging model and the rules. */
export function withOwleryLines(section: string, builtBy: string, inspectedBy: string, model = "fake"): string {
  const closer = section.lastIndexOf("```\n");
  return `${section.slice(0, closer)}built-by: ${builtBy}\ninspected-by: ${inspectedBy}\nmodel: ${model}\nrules: owlery ${VERSION}\nworkflow: owl-chain\ninspector: owl-chain\n${section.slice(closer)}`;
}

/** An inspection as the daemon writes one: the heading, then each section given, each below one blank line. */
export function inspectionRecord(workItem: string, sections: readonly string[]): string {
  return [`# Inspection: ${workItem}\n`, ...sections].join("\n");
}

/** The inspection's text with one run more, as the daemon writes it (`inspection-records.ts#inspectionText`): the section an inspector answers with, its verdict `cleared` where none is given, a `confirms:` line for each finding given, and the daemon's lines in its block. */
export function inspectionWith(before: string | null, workItem: string, run: number, target: string, verdict = "cleared", confirms: readonly string[] = []): string {
  return inspectionText(before, workItem, runSection({ heading: `## Run ${String(run)}`, target }, verdict, confirms), { builtBy: ["the session"], inspectedBy: "s-2", model: "fake", version: VERSION, workflow: "owl-chain", inspector: "owl-chain" });
}

/**
 * Commits in a folder checked out on the work item's branch, under a records
 * root that stands, the records of a chain that cleared it, each in a commit
 * of its own as a chain commits them: the routing that names the branch,
 * round 1 with no finding on the commit of that routing, the broad gate's
 * run on the commit of round 1's record against `base`, and an inspection of that
 * commit. Gives the cleared commit. `inspection: false` leaves the inspection out,
 * `verdict` is the verdict's word, `target` the commit the verdict
 * names, the cleared commit where none is given, `against` the word its
 * target line names the base by, "main" where none is given, `round` the word
 * round 1's names it by, "main" where none is given, and `route` the
 * person's answer the routing is written with, none where none is given.
 */
export function commitInspection(folder: string, given: { workItem: string; branch: string; base: string; inspection?: boolean; verdict?: string; target?: string; against?: string; round?: string; route?: RouteAnswer }): string {
  const directory = `agentory/threads/${given.workItem}`;
  write(folder, `${directory}/routing.md`, routingText(given.workItem, given.branch, TODAY, null, given.route ?? null));
  const routed = commitAll(folder, "chore: declare the work item's routing");
  write(folder, `${directory}/trail/rounds/round-1.md`, roundRecord(`# Review round 1: ${given.workItem}`, `${routed} against ${given.round ?? "main"}`));
  const gate = commitAll(folder, "chore: record review round 1");
  write(folder, `${directory}/trail/gate.md`, gateText(null, given.workItem, { head: gate, base: given.base }));
  commitAll(folder, "chore: record the broad gate's run");
  if (given.inspection !== false) {
    write(folder, `${directory}/inspection.md`, inspectionWith(null, given.workItem, 1, `${given.target ?? gate} against ${given.against ?? "main"}`, given.verdict));
    commitAll(folder, "chore: record the inspector's verdict");
  }
  return gate;
}

/**
 * Commits in a worktree on the work item's branch the records of a chain
 * that cleared it after one fix, each in a commit of its own as a chain
 * commits them: the routing, round 1 on the routing's commit with finding 1
 * at `feature.txt:1`, with the symptom given where one is, the commit that
 * fixes it, the fix pass's close of the finding with that commit, round 2 on the commits after round 1's target,
 * which confirms the fix, the broad gate's run on round 2's commit against
 * `base`, and an inspection of that commit. Gives the commit that fixed the
 * finding. `route` is the person's answer the routing is written with, none
 * where none is given.
 */
export function commitClearedAfterAFix(folder: string, given: { workItem: string; branch: string; base: string; symptom?: string; route?: RouteAnswer }): string {
  const directory = `agentory/threads/${given.workItem}`;
  const record = `${directory}/trail/rounds/round-1.md`;
  write(folder, `${directory}/routing.md`, routingText(given.workItem, given.branch, TODAY, null, given.route ?? null));
  const routed = commitAll(folder, "chore: declare the work item's routing");
  const round1 = roundRecord(`# Review round 1: ${given.workItem}`, `${routed} against main`, [1]);
  const heading = "### 1. The greeting of line 1 misses its full stop\n";
  if (!round1.includes(heading)) throw new Error("round 1's record holds no finding 1 to give the symptom");
  write(folder, record, given.symptom === undefined ? round1 : round1.replace(heading, `### 1. ${given.symptom}\n`));
  commitAll(folder, "chore: record review round 1");
  write(folder, "feature.txt", "A greeting.\n");
  const fix = commitAll(folder, "fix: end the greeting");
  closeFinding(folder, record, 1, `fixed ${fix}`);
  const passed = commitAll(folder, "chore: record the fix pass of round 1");
  write(folder, `${directory}/trail/rounds/round-2.md`, roundRecord(`# Review round 2: ${given.workItem}`, `${passed}, fixes ${routed}..${passed}`, [], ["round-1#1"]));
  const gate = commitAll(folder, "chore: record review round 2");
  write(folder, `${directory}/trail/gate.md`, gateText(null, given.workItem, { head: gate, base: given.base }));
  commitAll(folder, "chore: record the broad gate's run");
  write(folder, `${directory}/inspection.md`, inspectionWith(null, given.workItem, 1, `${gate} against main`));
  commitAll(folder, "chore: record the inspector's verdict");
  return fix;
}

/**
 * A work item a built-app case stores in the daemon's run folder before the
 * app starts, parked on one open question: its worktree is made from `main`
 * of a repository whose `main` holds the records root with a broad gate
 * command, on the branch Owlery makes at a first commit (`branchedWorktree`),
 * since a chain resumes only on a branch, and holds the routing that names its branch and a record of one
 * open question, each in a commit of its own. Once a client answers the
 * question (`answerQuestions`), the daemon resumes the chain
 * (`daemon-chain-start.ts#ChainStartSubject.resumeChain`), and the records owe round 1, a proofer's
 * session. Gives the work item as the run folder's `repositories.json`
 * holds one, and the question's id.
 */
export async function parkedOnAQuestion(given: { repo: string; root: string; id: number; title: string; workItem: string; asks: string; at: number }): Promise<{ stored: { id: number; title: string; branch: string; worktree: string; createdAt: number; baseCommit: string | null; baseBranch: string | null; pinned: false; muted: false; groupId: null; archivedAt: null; chain: Chain }; questionId: number }> {
  const at = await branchedWorktree({ folder: given.repo, title: given.title, root: given.root });
  const directory = `agentory/threads/${given.workItem}`;
  write(at.worktree, `${directory}/routing.md`, routingText(given.workItem, at.branch, TODAY));
  commitAll(at.worktree, "chore: declare the work item's routing");
  const record = withQuestion("", { asks: given.asks, grounds: "No document of the repository answers it.", by: "proofer" });
  write(at.worktree, `${directory}/${RECORD_FILE}`, record);
  commitAll(at.worktree, "chore: record the question the chain parks on");
  const questionId = readDecisionRecord(record).questions[0]?.id;
  if (questionId === undefined) throw new Error("the record holds no question");
  const chain: Chain = { state: "parked", says: PARKED_SAYS, since: given.at, stages: [] };
  return { stored: { id: given.id, title: given.title, branch: at.branch, worktree: at.worktree, createdAt: given.at, baseCommit: at.baseCommit, baseBranch: at.baseBranch, pinned: false, muted: false, groupId: null, archivedAt: null, chain }, questionId };
}

/** One entry of the daemon's ledger for a stage of a work item's chain, which reported a converted cost of $0.28 where it is an agent's turn. A built-app case appends such lines to `ledger.jsonl` of the run folder, which the daemon reads at each `readLedger`. */
export function chainEntry(workItem: WorkItem, kind: NonNullable<LedgerEntry["chain"]>["kind"], round: number, at: number): LedgerEntry {
  const turn = kind !== "gate";
  return {
    workItemId: workItem.id,
    repo: workItem.repo,
    branch: workItem.branch,
    stage: kind === "gate" ? { role: null, stage: "gate" } : kind === "fix-pass" ? { role: "crafter", stage: "fix-pass" } : kind === "inspection" ? { role: "inspector", stage: "inspection" } : { role: "proofer", stage: "round" },
    chain: { kind, round },
    startedAt: at,
    endedAt: at + 4 * 60_000,
    state: "finished",
    stopped: null,
    usage: turn ? { costUsd: 0.28, converted: true, models: [{ model: "stand-in", inputTokens: 12_300, outputTokens: 2_100, cacheReadTokens: 48_000, cacheWriteTokens: 9_200, costUsd: 0.28 }] } : null,
  };
}

/** A close block as Owlery places one under a finding from a pass's `closes:` block (`closesBlock`), with the blank line above it. */
export function closeBlock(verdict: string): string {
  return ["", "```aicd", `verdict: ${verdict}`, "answer: The greeting ends with a full stop.", "```", ""].join("\n");
}

/** A pass's `closes:` block, as its answer holds one, of the finding given with the verdict given and the answer `closeBlock` writes: the close Owlery places as `closeBlock` writes it. A verdict may carry a further line, as `\nlocation: \`notes/\``. */
export function closesBlock(finding: number, verdict: string): string {
  return ["```aicd", `closes: ${String(finding)}`, `verdict: ${verdict}`, "answer: The greeting ends with a full stop.", "```", ""].join("\n");
}

/** A pass's `reversal:` block, as its answer holds one, of the decision given with the verdict given, and with the answer where one is given. */
export function reversalBlock(decision: number, verdict: string, answer?: string): string {
  return ["```aicd", `reversal: ${String(decision)}`, `verdict: ${verdict}`, ...(answer === undefined ? [] : [`answer: ${answer}`]), "```", ""].join("\n");
}

/** The ids of the reversed decisions a fix pass's prompt names. */
export function givenReversals(prompt: string): number[] {
  return [...prompt.matchAll(/^ {2}- decision (\d+), .*: the person says "/gmu)].map((named) => Number(named[1]));
}

/** Appends a close block under a finding of the record at a path of the folder, as the record a fix pass committed holds it: a case writes so a record of a chain's past, or a pass that edits the record, which Owlery refuses. */
export function closeFinding(folder: string, record: string, finding: number, verdict: string): void {
  const text = readFileSync(join(folder, record), "utf8");
  if (!text.includes(`${why(finding)}\n`)) throw new Error(`the record holds no finding ${String(finding)}`);
  writeFileSync(join(folder, record), text.replace(`${why(finding)}\n`, `${why(finding)}\n${closeBlock(verdict)}`));
}

/** Commits a fix of `feature.txt` in the folder, that file alone, and gives the commit. */
export function commitFix(folder: string): string {
  writeFileSync(join(folder, "feature.txt"), `${readFileSync(join(folder, "feature.txt"), "utf8").trimEnd()}.\n`);
  git(folder, "add", "feature.txt");
  git(folder, "commit", "--quiet", "-m", "fix: end the greeting");
  return git(folder, "rev-parse", "HEAD").trim();
}

/**
 * Commits in a folder on the work item's branch the records of a chain
 * whose one round found finding 1 at `feature.txt:1` and whose fix pass
 * fixed it, each in a commit of its own as a chain commits them: the
 * routing, round 1 on the routing's commit, the fix of `feature.txt` and
 * the fix pass's close of the finding with it. Gives round 1's target
 * commit, the fix and the fix pass's commit.
 */
export function commitFixPass(folder: string, given: { workItem: string; branch: string }): { routed: string; fix: string; passed: string } {
  const directory = `agentory/threads/${given.workItem}`;
  const record = `${directory}/trail/rounds/round-1.md`;
  write(folder, `${directory}/routing.md`, routingText(given.workItem, given.branch, TODAY));
  const routed = commitAll(folder, "chore: declare the work item's routing");
  write(folder, record, roundRecord(`# Review round 1: ${given.workItem}`, `${routed} against main`, [1]));
  commitAll(folder, "chore: record review round 1");
  const fix = commitFix(folder);
  closeFinding(folder, record, 1, `fixed ${fix}`);
  const passed = commitAll(folder, "chore: record the fix pass of round 1");
  return { routed, fix, passed };
}

/** Commits in a folder on the work item's branch a run of the broad gate on the head against `base`, below the runs `trail/gate.md` holds, and gives the head the run names. */
export function commitGateRun(folder: string, given: { workItem: string; base: string }): string {
  const file = `agentory/threads/${given.workItem}/trail/gate.md`;
  const at = git(folder, "rev-parse", "HEAD").trim();
  const before = git(folder, "ls-files", "--", file).trim() === "" ? null : readFileSync(join(folder, file), "utf8");
  write(folder, file, gateText(before, given.workItem, { head: at, base: given.base }));
  commitAll(folder, "chore: record the broad gate's run");
  return at;
}

/**
 * Commits in a folder on the work item's branch the inspector's next run of
 * the inspection on the commit `at` against `main`, the head where none is given, or against the word `against`, as the daemon writes it, under
 * the verdict's subject: its verdict `cleared` where none is given, and a
 * `confirms:` line for each finding given. Gives the commit the run names.
 */
export function commitVerdict(folder: string, given: { workItem: string; verdict?: string; confirms?: readonly string[]; at?: string; against?: string }): string {
  const file = `agentory/threads/${given.workItem}/inspection.md`;
  const at = given.at ?? git(folder, "rev-parse", "HEAD").trim();
  const before = git(folder, "ls-files", "--", file).trim() === "" ? null : readFileSync(join(folder, file), "utf8");
  const run = (before?.match(/^## Run \d+$/gmu)?.length ?? 0) + 1;
  write(folder, file, inspectionWith(before, given.workItem, run, `${at} against ${given.against ?? "main"}`, given.verdict, given.confirms));
  commitAll(folder, "chore: record the inspector's verdict");
  return at;
}

/** Commits in a folder on the work item's branch the orchestrator's ruling on the inspector's newest question, as a decision of the record of decisions under the ruling's subject, and gives the commit. */
export function commitRuling(folder: string, given: { workItem: string; decision: NewDecision }): string {
  const file = `agentory/threads/${given.workItem}/${RECORD_FILE}`;
  const before = git(folder, "ls-files", "--", file).trim() === "" ? "" : readFileSync(join(folder, file), "utf8");
  write(folder, file, withDecision(before, { by: "orchestrator", ...given.decision }));
  return commitAll(folder, "chore: record the orchestrator's ruling on the inspector's question");
}

/** The fix pass of a crafter that does its part: it commits a fix, and gives its answer, which closes each open finding `fixed` with that commit and says of each reversal that the commit holds it. */
export function fixes(cwd: string, prompt: string): string {
  const commit = commitFix(cwd);
  return [...givenFix(prompt).open.map((finding) => closesBlock(finding, `fixed ${commit}`)), ...givenReversals(prompt).map((decision) => reversalBlock(decision, `applied ${commit}`))].join("\n");
}

/** A plan whose Phases table holds one row for each Status cell given. */
export function planOf(statuses: readonly string[]): string {
  return ["# Implementation Plan: cleared work", "", "## Phases", "", "| Phase | Delivers | Verified by | Status |", "|---|---|---|---|", ...statuses.map((status, index) => `| ${String(index + 1)} | The greeting's part ${String(index + 1)} | \`node --test\` | ${status} |`), ""].join("\n");
}

/** The review alone, which ends at the branch: round 1 follows a build, and no gate or inspection runs. */
export const REVIEW_ALONE: RouteAnswer = { route: "review", destination: "stop", answered: TODAY };

/** The whole Owl Chain, which ends at the branch: the inspector's verdict is its last stage, and no pull request opens. */
export const WHOLE_TO_BRANCH: RouteAnswer = { route: "whole", destination: "stop", answered: TODAY };

/** The routing of the route given with `Implementation` `crafter`, as a handover to the daemon's chain writes it. */
export function crafterRouting(branch: string, answer: RouteAnswer = REVIEW_ALONE): string {
  return routingText(NAME, branch, TODAY, null, answer).replace("| Implementation | the session |", "| Implementation | crafter |");
}

/** The files of a frame of the plan given, from the work item's directory, with a record of decisions whose batch holds no question. */
export function framedFiles(plan: string): Record<string, string> {
  return { "frame/design.md": "# Design: cleared work\n\nFramed 2026-11-30 by framer, before the build.\n", "frame/plan.md": plan, "frame/questions.md": "# Questions for the planner: cleared work\n", "decisions.md": withNoBatch("", "The framer left no question for the person.") };
}

/** The work item at its base again, with its routing naming a crafter on the route given, a frame of the plan given and a record whose batch holds no question, committed: the branch as a framed handover leaves it. It gives the commit. */
export function framedForBuild(a: { worktree: string; baseCommit?: string | null; branch?: string | null }, plan = planOf(["", ""]), answer: RouteAnswer = REVIEW_ALONE): string {
  git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
  write(a.worktree, `${DIRECTORY}/routing.md`, crafterRouting(a.branch ?? "", answer));
  for (const [file, text] of Object.entries(framedFiles(plan))) write(a.worktree, `${DIRECTORY}/${file}`, text);
  return commitAll(a.worktree, "chore: record the frame of the work item");
}

/** The phase a build stage's prompt names, and 0 for any other prompt. */
export function phaseOf(prompt: string): number {
  return Number(/^The build of phase (\d+) /u.exec(prompt)?.[1] ?? "0");
}

/** The record of a phase, from the worktree's top. */
export function phaseRecord(phase: number): string {
  return `${DIRECTORY}/trail/phases/phase-${String(phase)}.md`;
}

/** A work item's closing memo, from the worktree's top. */
export const MEMO = `${DIRECTORY}/gaps.md`;

/** A closing memo whose rows are those given, their ids counted from 1, each open where it is given no `closure`. The block of row 1 opens at line 5. */
export const memoOf = (...rows: readonly { answerer: string; closure?: string }[]): string =>
  ["# Closing memo", "", "## Not verified", "", ...rows.flatMap(({ answerer, closure }, index) => ["```aicd", `unverified: ${String(index + 1)}`, "item: The run on the real path.", `answerer: ${answerer}`, ...(closure === undefined ? ["state: open"] : ["state: closed", `closure: ${closure}`]), "```", ""])].join("\n");

/** A closing memo of one open row, in the form the settle reads (`closing-memo.ts`), which a crafter stage's record commit lets through. */
export const READING_MEMO = memoOf({ answerer: "the person" });

/** A closing memo in the form before this one, whose table's head stands at line 5, which a crafter stage's record commit refuses. */
export const OLD_FORM_MEMO = ["# Closing memo", "", "## Not verified", "", "| Item | Who must answer |", "|---|---|", "| The run on the real path. | the orchestrator |", ""].join("\n");

/** Why `OLD_FORM_MEMO` at `memo`, a path from the worktree's top, stops a crafter stage's record commit (`stage-commit.ts#memoStops`), as a stage's prompt names it. */
export const oldFormSays = (memo: string): string => `the closing memo ${memo} does not read: gaps.md is in the closing memo's form before this one, whose table's head \`| Item | Who must answer |\` stands at line 5: each row is rewritten as an \`aicd\` block of the closing memo's form`;

/** `oldFormSays` of the memo of `DIRECTORY`. */
export const OLD_FORM_SAYS = oldFormSays(MEMO);

/** The sentence a crafter stage's record commit stops with over `OLD_FORM_MEMO` (`stage-commit.ts#commitRecords`). */
export const OLD_FORM_STOPS = `${OLD_FORM_SAYS}. ${MEMO_HOLDS}`;

/** The line of a crafter stage's prompt that names why its memo would stop its record commit (`chain/prompts.ts#memoLine`). */
export const memoSaid = (says: string, until = "the memo reads"): string => `\n- Owlery would not commit this stage's record as the worktree stands: ${says}. It commits the record only once ${until}, so mend the memo in this stage.\n`;

/** A crafter's build of the phase its prompt names: it commits one file of code and writes the phase's record in the directory the prompt names; a fix pass's prompt it answers as `fixes` does, with the answer it gives. */
export function builds(cwd: string, prompt: string): string | undefined {
  const phase = phaseOf(prompt);
  if (phase === 0) return fixes(cwd, prompt);
  write(cwd, `src/part-${String(phase)}.ts`, `export const part = ${String(phase)};\n`);
  git(cwd, "add", "--", `src/part-${String(phase)}.ts`);
  git(cwd, "commit", "--quiet", "-m", `feat: build part ${String(phase)}`);
  const directory = /^- The work item's directory: `(.+)`$/mu.exec(prompt)?.[1] ?? DIRECTORY;
  write(cwd, `${directory}/trail/phases/phase-${String(phase)}.md`, `# Phase ${String(phase)}: ${NAME}\n\n## What this phase found\n\nNothing the plan does not say.\n`);
}

/** What each fake role of a chain does: the proofer's answer for a round, the crafter's work in the worktree and its answer, and the orchestrator's answer. */
export interface Roles {
  /** The proofer's answer to a round's prompt. Absent, round 1 holds finding 1 and each later round confirms the findings of the round before it. */
  proofer?: (given: { round: number; heading: string; target: string }, prompt: string) => string;
  /** The crafter's work in the worktree, which may give the crafter's answer. Absent, it commits a fix, and its answer closes each open finding (`fixes`). */
  crafter?: CrafterWork;
  /** The framer's work in the worktree, which may give what its answer ends with. Absent, it writes nothing. */
  framer?: CrafterWork;
  /** What the crafter's answer opens with, before what its work gave, such as a question. Absent, that the pass is done. */
  crafterSays?: (prompt: string) => string;
  /** The orchestrator's answer to a judgment's prompt. Absent, the rounds are converging, each open `should` a weighing names is weighed `fix`, each open finding a settlement names is left to fix, or deferred where nothing else is offered, and each question is answered from the tree (`judges`). */
  orchestrator?: (prompt: string) => string;
  /** The inspector's answer to an inspection's prompt. Absent, it is its run's section with the verdict `cleared`, which confirms each finding the prompt owes a confirmation. */
  inspector?: (given: { run: number; heading: string; target: string; owed: string[] }, prompt: string) => string;
}

/** An `asks:` block as a stage's answer holds one. */
export function askBlock(ask: { asks: string; grounds: string; options?: [label: string, implies: string][]; default?: string }): string {
  return ["```aicd", `asks: ${ask.asks}`, `grounds: ${ask.grounds}`, ...(ask.options ?? []).map(([label, implies]) => `option: \`${label}\`${implies === "" ? "" : ` ${implies}`}`), ...(ask.default === undefined ? [] : [`default: \`${ask.default}\``]), "```", ""].join("\n");
}

/** The orchestrator's judgment of convergence, as its answer holds one. */
export function convergenceBlock(converging: "yes" | "no", grounds = "Round 2 confirms the fix of round 1, and its one finding is new."): string {
  return ["```aicd", `converging: ${converging}`, `grounds: ${grounds}`, "```", ""].join("\n");
}

/** The orchestrator's fold before a fix pass, as its answer holds one: `yes` with the findings it folds into the frame, or `no` with none. */
export function foldBlock(fold: "yes" | "no", findings: readonly number[] = [], grounds = "Round 1's findings are fixes in the code."): string {
  return ["```aicd", `fold: ${fold}`, ...(findings.length === 0 ? [] : [`findings: ${findings.join(", ")}`]), `grounds: ${grounds}`, "```", ""].join("\n");
}

/** Whether a judgment's prompt asks the fold before a fix pass (`chain/judgments.ts#foldPrompt`), by the line of the block its answer holds. */
export function asksFold(prompt: string): boolean {
  return /^fold: <yes or no>$/mu.test(prompt);
}

/** The orchestrator's ruling on one question, as its answer holds one: a park where nothing was decided. */
export function rulingBlock(question: number, ruling: "default" | "scope" | "answered" | "chosen" | "step", decided: string | null, grounds: string, more: { heavy?: string; does?: string; how?: string } = {}): string {
  const lines = [...(decided === null ? [] : [`decided: ${decided}`]), ...(more.does === undefined ? [] : [`does: ${more.does}`]), ...(more.how === undefined ? [] : [`how: ${more.how}`]), ...(more.heavy === undefined ? [] : [`heavy: ${more.heavy}`])];
  return ["```aicd", `rules: ${String(question)} ${ruling}`, ...lines, `grounds: ${grounds}`, "```", ""].join("\n");
}

/** The orchestrator's ruling that carries one question to the person, as its answer holds one. */
export function deferBlock(question: number, grounds: string): string {
  return ["```aicd", `rules: ${String(question)} defer`, `grounds: ${grounds}`, "```", ""].join("\n");
}

/** A stage's answer's block of an action that leaves the machine, which the daemon leaves as a step for the person. */
export function leavesBlock(leaves: string, how: string, grounds: string): string {
  return ["```aicd", `leaves: ${leaves}`, `how: ${how}`, `grounds: ${grounds}`, "```", ""].join("\n");
}

/** A stage's answer's block of what it met outside its work item, which the daemon keeps as a step. */
export function metBlock(met: string, costs: string, more: { how?: string; where?: string; shown?: string } = {}): string {
  return ["```aicd", `met: ${met}`, `costs: ${costs}`, `how: ${more.how ?? "Archive a work item while its pane still writes."}`, `where: ${more.where ?? "`src/archive.ts:12-20`"}`, `shown: ${more.shown ?? "read"}`, "```", ""].join("\n");
}

/** How many questions a judgment's prompt gives, and none for the judgment of convergence. */
export function givenQuestions(prompt: string): number {
  return [...prompt.matchAll(/^\d+\. /gmu)].length;
}

/** What a settlement's prompt gave (`chain/settlement.ts#settlementPrompt`): the round, the open findings of its record it asks the orchestrator to settle and the values it offers, or null for another prompt. */
export function givenSettlement(prompt: string): { round: number; open: number[]; offered: string[] } | null {
  const [, round = ""] = /^The settlement after review round (\d+) /mu.exec(prompt) ?? [];
  if (round === "") return null;
  const [, open = ""] = /^- The round's record: `.*`, whose open findings? you settle (?:is|are) (.*)$/mu.exec(prompt) ?? [];
  const [, offered = ""] = /^settles: <the finding's number> <(.*)>$/mu.exec(prompt) ?? [];
  return { round: Number(round), open: [...open.matchAll(/\d+/gu)].map(([digits]) => Number(digits)), offered: offered.split(/, | or /u) };
}

/** What a weighing's prompt gave (`chain/should-weighing.ts#weighingPrompt`): the round, the open `should` findings it asks the orchestrator to weigh and the round's other open findings, or null for another prompt. */
export function givenWeighing(prompt: string): { round: number; asked: number[]; others: number[] } | null {
  const [, round = ""] = /^The weighing after review round (\d+) /mu.exec(prompt) ?? [];
  if (round === "") return null;
  const numbers = (line: RegExp): number[] => [...(line.exec(prompt)?.[1] ?? "").matchAll(/\d+/gu)].map(([digits]) => Number(digits));
  return { round: Number(round), asked: numbers(/^- The round's record: `.*`, whose open `should` findings? you weigh (?:is|are) (.*)$/mu), others: numbers(/^- Its other open findings?, which the fix pass takes whatever you answer: (.*)$/mu) };
}

/** What a prompt that asks for the cost alone gave (`chain/put-off-costs.ts#costsPrompt`): the round and the findings Owlery put off, or null for another prompt. */
export function givenCosts(prompt: string): { round: number; putOff: number[] } | null {
  const [, round = ""] = /^The cost of what Owlery put off after review round (\d+) /mu.exec(prompt) ?? [];
  if (round === "") return null;
  const [, putOff = ""] = /^- The round's record: `.*`, whose open `should` findings? Owlery put off (?:is|are) (.*)$/mu.exec(prompt) ?? [];
  return { round: Number(round), putOff: [...putOff.matchAll(/\d+/gu)].map(([digits]) => Number(digits)) };
}

/** The orchestrator's settlement of one open finding, or its weighing of one, as its answer holds one, with what the finding costs a person where `costs` is given. */
export function settlementBlock(finding: number, settles: string, grounds = `Finding ${String(finding)}'s settlement stands on \`frame/design.md\`.`, costs?: string): string {
  return ["```aicd", `settles: ${String(finding)} ${settles}`, `grounds: ${grounds}`, ...(costs === undefined ? [] : [`costs: ${costs}`]), "```", ""].join("\n");
}

/** The answer of the orchestrator that sees the rounds converge, weighs each open `should` it is asked `fix`, settles each open finding `fix`, or `defer` where the settlement offers nothing else, and says no cost of a `should` Owlery put off beside them, says of each finding Owlery put off alone that it stops a run, finds that no open finding changes the design, and finds each question answered in the tree. */
export function judges(prompt: string): string {
  const weighing = givenWeighing(prompt);
  if (weighing !== null) return weighing.asked.map((finding) => settlementBlock(finding, "fix", `Finding ${String(finding)}'s fix is one line, which a case holds.`)).join("\n");
  const settlement = givenSettlement(prompt);
  if (settlement !== null) return settlement.open.map((finding) => settlementBlock(finding, settlement.offered.includes("fix") ? "fix" : "defer")).join("\n");
  const costs = givenCosts(prompt);
  if (costs !== null) return costs.putOff.map((finding) => settlementBlock(finding, "follow-up", `Finding ${String(finding)} ends the run it is met in.`, "stops")).join("\n");
  if (asksFold(prompt)) return `I read the round and the frame.\n\n${foldBlock("no")}`;
  const questions = givenQuestions(prompt);
  if (questions === 0) return `I read the records.\n\n${convergenceBlock("yes")}`;
  return Array.from({ length: questions }, (_, index) => rulingBlock(index + 1, "answered", `The frame answers question ${String(index + 1)}.`, "Read in `frame/design.md`.")).join("\n");
}

/** An orchestrator that judges a route left to it as `route`, with how to look at the change where that is `direct`, and answers every other prompt as `judges` does. */
export const judgesRoute = (route: "whole" | "inspection" | "review" | "direct") => (prompt: string): string => (prompt.startsWith("The judgment of the route") ? `I read the issue and the diff.\n\n\`\`\`iadd\nroute: ${route}\ngrounds: One file's greeting changes.\n${route === "direct" ? "look: Open `feature.txt` and read the greeting.\n" : ""}\`\`\`\n` : judges(prompt));

/** The answer of the proofer that does its part: round 1 holds finding 1, and each later round confirms finding 1 of the round before it. */
export function proofs(given: { round: number; heading: string; target: string }): string {
  return given.round === 1 ? roundRecord(given.heading, given.target, [1]) : roundRecord(given.heading, given.target, [], [`round-${String(given.round - 1)}#1`]);
}

/** What a case's crafter does in the worktree, which may give its answer: a pass's `closes:` blocks among it. */
export type CrafterWork = (cwd: string, prompt: string) => string | undefined | void | Promise<string | undefined | void>;

/** Roles whose round 1 holds the `must` findings 1 and 2 and the `should` finding 3, whose round 2 confirms the rejection of 2 and finds nothing, and whose orchestrator defers 1 and rejects 2 where a settlement of them is asked, and answers any other prompt as `judges` does. Under a ceiling of one round the chain settles round 1 whole, Owlery's `follow-up` of finding 3 among it, and owes no fix pass. */
export function settlesRoundOne(): Roles {
  return {
    proofer: (given) => (given.round === 1 ? linedRecord(given.heading, given.target, [1, 2, 3], { should: [3] }) : roundRecord(given.heading, given.target, [], given.round === 2 ? ["round-1#2"] : [])),
    orchestrator: (prompt) => (givenSettlement(prompt) === null ? judges(prompt) : `${settlementBlock(1, "defer", "No policy settles it.")}\n${settlementBlock(2, "reject", "The line ends as it should.")}`),
  };
}

/** Roles whose round 1 finds nothing and whose answer leaves one step for the person, above the record. */
export function leavesInRoundOne(): Roles {
  return { proofer: (given) => `${given.round === 1 ? `${leavesBlock("Publish the page.", "`pnpm run deploy` after the merge.", "A publication leaves the machine.")}\n` : ""}${clean(given)}` };
}

/** Roles whose round 1 finds nothing and whose answer asks one question, above the record. */
export function asksInRoundOne(): Roles {
  return { proofer: (given) => `${given.round === 1 ? `${askBlock({ asks: "Does the greeting end with a full stop?", grounds: "The frame does not say." })}\n` : ""}${clean(given)}` };
}

/** Roles whose round 1 answers with the question of `asksInRoundOne` alone and no record, so the round fails. */
export function asksWithNoRecord(): Roles {
  return { proofer: () => askBlock({ asks: "Does the greeting end with a full stop?", grounds: "The frame does not say." }) };
}

/** A crafter's answer: what it opens with, then, after a blank line, what its work gave, where it gave anything. */
export function answered(opens: string, worked: string | null): string {
  return worked === null ? opens : `${opens}\n\n${worked}`;
}

/** The answers a case's crafters gave from their work, by prompt, which names the worktree: `keep` takes what a work gave, and `said` gives it back once the fake adapter asks the answer after the work, or null where the work gave none. */
export function workedAnswers(): { keep: (prompt: string, said: string | undefined | void) => void; said: (prompt: string) => string | null } {
  const worked = new Map<string, string>();
  return {
    keep: (prompt, said) => {
      if (typeof said === "string") worked.set(prompt, said);
      else worked.delete(prompt);
    },
    said: (prompt) => worked.get(prompt) ?? null,
  };
}

/** A fake adapter whose framer, proofer, crafter, orchestrator and inspector act as the roles given, with every other option of the fake adapter. */
export function roles(given: Roles = {}, options: FakeAdapterOptions = {}): RoleAdapter {
  const answers = workedAnswers();
  return fakeAdapter({
    pieces: (prompt, role) => {
      if (role?.role === "proofer") return [(given.proofer ?? proofs)(givenRound(prompt), prompt)];
      if (role?.role === "orchestrator") return [(given.orchestrator ?? judges)(prompt)];
      if (role?.role === "inspector") return [given.inspector?.(givenInspection(prompt), prompt) ?? runSection(givenInspection(prompt), "cleared", givenInspection(prompt).owed)];
      return [answered(given.crafterSays?.(prompt) ?? "The fix pass is done.", answers.said(prompt))];
    },
    work: async (cwd, prompt, role) => {
      if (role?.role === "crafter") answers.keep(prompt, await (given.crafter ?? fixes)(cwd, prompt));
      else if (role?.role === "framer") answers.keep(prompt, await given.framer?.(cwd, prompt));
    },
    ...options,
  });
}

/** An adapter that notes each start, each stop and each exit of the runs of another, in the order they happen, each with its role. */
export function noted(inner: RoleAdapter): { adapter: RoleAdapter; events: string[]; started: { prompt: string; cwd: string; role?: RoleStage; scratch?: string }[] } {
  const events: string[] = [];
  const started: { prompt: string; cwd: string; role?: RoleStage; scratch?: string }[] = [];
  const adapter: RoleAdapter = {
    name: inner.name,
    features: inner.features,
    notice: inner.notice,
    start: async (options, listener) => {
      const who = `${options.role?.role ?? "none"} ${String(started.length + 1)}`;
      started.push(options);
      events.push(`start ${who}`);
      let exited = false;
      const exit = (): void => {
        if (!exited) events.push(`exit ${who}`);
        exited = true;
      };
      const run = await inner.start(options, (event) => {
        if (event.type === "exit") exit();
        listener(event);
      });
      return {
        ...run,
        stop: async () => {
          if (!exited) events.push(`stop ${who}`);
          await run.stop();
          exit();
        },
      };
    },
  };
  return { adapter, events, started };
}
