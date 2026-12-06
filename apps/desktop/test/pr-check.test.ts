// layer: pty
// The pull request check: the scripts under `pr-check/` at the top of the
// repository, which the workflow of a connected repository fetches and runs
// on GitHub. Each case runs the check as that workflow does, with `python3`
// in a temporary repository and a pull request's payload in
// `GITHUB_EVENT_PATH`.
//
// This file holds the check's reading of a work item's records: the routing
// and its trailer, the rounds, the frame, the gate's record and the
// inspection, the base's list of accepted inspectors the inspection's module
// is judged against, and what it says where one is missing or not cleared;
// and the folder `pr-check/` itself.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { planRecords, setUpRecords } from "../src/daemon/records-place";
import { recordFrame } from "../src/daemon/stages-before-build";
import { acceptedInspectors } from "../src/daemon/accepted-inspectors";
import { migrateRecords, planMigration } from "../src/daemon/records-migration";
import { givenInspection, roles, runSection } from "./chain-roles";
import { standing } from "./chain-run";
import { commandOn, inspectThrough, moduleOnMain, writeAlone } from "./chain-command-run";
import { ownPath } from "./own-repository";
import { git } from "./repositories";
import { world } from "./worlds";
import { bare, bytecode, check, cleanups, clearedBuild, commitAll, configOnMain, DAEMONS_LINES, declaredBuild, fixPassBuild, type FixPass, gated, inspected, manyLines, MARKER, moduleLines, REFUSED_CALLS, reviewedBuild, rootedBuild, routing, run, runsTheCheck, section, write } from "./pr-check-cases";
import { configWith, LIST_INPUTS, type ListUnread } from "./accepted-inspectors-cases";

const PR_CHECK = ownPath("pr-check", __filename);
runsTheCheck(__filename);

/** A `decisions.md` holding a reversed decision and an open question, each as an `iadd` block. */
const DECISIONS = [
  "# Decisions and questions: 1-x",
  "",
  "```iadd",
  "decision: 1 route",
  "decided: The work item runs through the review chain, with no framer.",
  "grounds: `docs/roadmap.md` *Milestones* row 2 puts every pull request of a work item under the check.",
  "by: orchestrator",
  "state: reversed",
  "reversal: Frame it first: the change reaches the protocol.",
  "```",
  "",
  "```iadd",
  "question: 2",
  "asks: May the run push the branch to `origin`?",
  "grounds: No document of the repository grants it, and a session cannot grant itself a push.",
  "by: inspector",
  "option: `yes` The branch is pushed and the pull request opens.",
  "option: `no` The work item stays on this machine.",
  "default: `yes`",
  "state: open",
  "```",
  "",
].join("\n");

// Each run of the check starts Python and its git, which takes seconds while the rest of the suite runs beside it.
describe("the pull request check", { timeout: 30_000 }, () => {
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  // The worlds of the file's cases, each built once (`worlds.ts#world`). A case takes a copy of the one it starts from, removed when it ends.
  const bareWork = world(bare);
  const rootedWork = world(rootedBuild);
  const declaredWork = world(() => declaredBuild());
  const reviewedWork = world(() => reviewedBuild());
  const clearedWork = world(() => clearedBuild());

  /** A copy of a temporary repository with one commit on `main`. */
  const repository = (): Promise<{ base: string; repo: string }> => bareWork.copy(cleanups);

  /** A copy of the repository `repository` gives, with the records root committed on `main`. */
  const rootedRepository = (): Promise<{ base: string; repo: string }> => rootedWork.copy(cleanups);

  /** A copy of the branch `declaredBuild` builds. */
  const declared = (): Promise<{ base: string; repo: string }> => declaredWork.copy(cleanups);

  /** A copy of the branch `reviewedBuild` builds. */
  const reviewed = (): Promise<{ base: string; repo: string; gate: string }> => reviewedWork.copy(cleanups);

  /** A copy of the branch `clearedBuild` builds. */
  const clearedBranch = (): Promise<{ base: string; repo: string; gate: string; block: string[] }> => clearedWork.copy(cleanups);

  it("reads the routing trailer of the pull request's own commits in both spellings: `IADD-Routing:`, and `Seal-Routing:`, which a commit written before the rename carries and no commit can rewrite, each refused where it names a work item no declaration names and passed where it names the declared one", async () => {
    const made = await reviewed();
    for (const [key, item] of [["IADD-Routing", "9-gone"], ["Seal-Routing", "8-gone"], ["Seal-Routing", "1-x"]] as const) {
      write(made.repo, `${item}-${key}.txt`, "x\n");
      git(made.repo, "add", "--all");
      git(made.repo, "commit", "--quiet", "-m", `chore: a commit of ${item}`, "-m", `${key}: ${item}`);
    }
    const said = check(made, "draft").output;
    expect(said).toContain("carries `IADD-Routing: 9-gone`, and no routing declaration this pull request judges names that work item");
    expect(said).toContain("carries `Seal-Routing: 8-gone`, and no routing declaration this pull request judges names that work item");
    expect(said).not.toContain("1-x`, and no routing declaration");
  });

  it("passes a ready pull request that declares no work item, and says that it examined nothing, in a repository with the records root and in one with none", async () => {
    const examinedNothing = "this pull request declared neither way, so the review-chain check examined nothing";

    const withRoot = await rootedRepository();
    git(withRoot.repo, "checkout", "--quiet", "-b", "outside");
    write(withRoot.repo, "x", "x\n");
    commitAll(withRoot.repo, "an outside contributor's change");
    const rooted = check(withRoot, "ready");
    expect(rooted.output).toContain(examinedNothing);
    expect(rooted.exit).toBe(0);

    const noRoot = await repository();
    git(noRoot.repo, "checkout", "--quiet", "-b", "outside");
    write(noRoot.repo, "x", "x\n");
    commitAll(noRoot.repo, "an outside contributor's change");
    const rootless = check(noRoot, "ready");
    expect(rootless.output).toContain(examinedNothing);
    expect(rootless.exit).toBe(0);
  });

  it("fails a ready pull request whose branch declares a work item through the review chain and holds no round record, names its routing.md, and passes the same pull request as a draft", async () => {
    const made = await declared();
    const ready = check(made, "ready");
    expect(ready.output).toContain("agentory/threads/1-x/routing.md:0  declares `through the review chain` and agentory/threads/1-x/trail/rounds/ holds no `round-N.md`");
    expect(ready.exit).toBe(1);
    // The root names both languages, so no refusal is about the root's `config.json`.
    expect(ready.output).not.toContain("config.json");
    expect(check(made, "draft").exit).toBe(0);
  });

  it("reads the root a setup of the records place wrote: a branch that declares a work item with no round record fails as a ready pull request, and no refusal names a key of config.json", async () => {
    const made = await repository();
    const plan = await planRecords(made.repo, "true", "1.2.3");
    await setUpRecords(made.repo, "true", "1.2.3", plan.stamp);
    expect(existsSync(join(made.repo, "agentory", "config.json"))).toBe(true);
    git(made.repo, "checkout", "--quiet", "-b", "feature");
    write(made.repo, "agentory/threads/1-x/routing.md", routing("1-x", "feature"));
    write(made.repo, "x", "x\n");
    commitAll(made.repo, "feat: x", "1-x");
    const ready = check(made, "ready");
    // The check tells the written root by its marker, so it judges the branch its `routing.md` names.
    expect(ready.output).toContain("agentory/threads/1-x/routing.md:0  declares `through the review chain` and agentory/threads/1-x/trail/rounds/ holds no `round-N.md`");
    expect(ready.exit).toBe(1);
    // The written `config.json` names both languages, so the check refuses nothing of it.
    expect(ready.output).not.toContain("config.json");
    expect(ready.output).not.toContain("language");
  });

  it("reads the root the move from the earlier form wrote: a work item cleared on a branch of the moved commit passes, and one whose branch the earlier form cleared before it moved its records lapses, with a new inspection owed", async () => {
    /** A repository whose `main` holds a root in the earlier form, committed. */
    const earlier = async (): Promise<{ base: string; repo: string }> => {
      const made = await repository();
      write(made.repo, "seal/README.md", "# What AgenticSeal maintains in seal/\n");
      write(made.repo, "seal/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true" }, null, 2)}\n`);
      write(made.repo, ".github/workflows/owlery-seal.yml", "name: seal\n");
      commitAll(made.repo, "chore: the plugin's records");
      return made;
    };
    /** Records a round with no finding, the gate's run and a cleared verdict on the branch, under `root`, with the fence `fence` and the verdict's words of that form; gives the gate's commit. */
    const cleared = (made: { repo: string }, root: string, fence: string, verdict: string[]): string => {
      write(made.repo, `${root}/threads/1-x/routing.md`, routing("1-x", "feature"));
      write(made.repo, "x", "x\n");
      commitAll(made.repo, "feat: x", "1-x");
      const target = git(made.repo, "rev-parse", "HEAD").trim();
      write(made.repo, `${root}/threads/1-x/trail/rounds/round-1.md`, ["# Review round 1: 1-x", "", fence, `target: ${target} against main`, "```", "", "## Findings", "", "## Confirmations", ""].join("\n"));
      commitAll(made.repo, "chore: record review round 1", "1-x");
      const gate = git(made.repo, "rev-parse", "HEAD").trim();
      write(made.repo, `${root}/threads/1-x/trail/gate.md`, ["# Broad gate: 1-x", "", fence, `run: ${gate} against ${git(made.repo, "rev-parse", "main").trim()}`, "```", ""].join("\n"));
      write(made.repo, `${root}/threads/1-x/${fence === "```iadd" ? "inspection" : "guarantee"}.md`, [`# ${fence === "```iadd" ? "Inspection" : "Guarantee"}: 1-x`, "", "## Run 1", "", fence, `target: ${gate} against main`, ...verdict, "```", ""].join("\n"));
      commitAll(made.repo, "chore: record the broad gate's run and the verdict", "1-x");
      return gate;
    };

    const after = await earlier();
    await migrateRecords(after.repo, "1.2.3", (await planMigration(after.repo, "1.2.3")).stamp);
    git(after.repo, "checkout", "--quiet", "-b", "feature");
    const gate = cleared(after, "agentory", "```iadd", ["Verdict: cleared", ...DAEMONS_LINES]);
    const passed = check(after, "ready");
    expect(passed.exit, passed.output).toBe(0);
    expect(passed.output).not.toContain(gate.slice(0, 7));

    // The branch was cleared in the earlier form, and its own move lands after the cleared commit, outside the closing records.
    const before = await earlier();
    git(before.repo, "checkout", "--quiet", "-b", "feature");
    const earlierGate = cleared(before, "seal", "```seal", ["Verdict: sealed", "built-by: the session, s-1", "judged-by: s-2", "model: owl-large", "rules: owlery 0.1.0"]);
    await migrateRecords(before.repo, "1.2.3", (await planMigration(before.repo, "1.2.3")).stamp);
    const lapsed = check(before, "ready");
    expect(lapsed.output).toContain(`agentory/threads/1-x/inspection.md:0  the inspection lapsed: \``);
    expect(lapsed.output).toContain(`\` changed after the cleared commit \`${earlierGate.slice(0, 7)}\`, outside the closing records; a new inspection is owed at HEAD`);
    expect(lapsed.exit).toBe(1);
  });

  it("passes the records a cleared chain of one round and one small fix pass left, as a ready pull request with no body: no round 2, the gate's record, and the inspection whose verdict block confirms the fix pass's close and names the fix pass's session among the builders and another as the judge, in a commit that also carries the row of the write the inspector was refused, its command allowed, and, before the verdict, owes the inspector's confirmation (#127, #579, S11)", async () => {
    // The first start stops at the inspection: its inspector answers with no section until the case lets it.
    let inspects = false;
    // The inspector asks to write a file and to run a command: its grant refuses the write, which is a row of `trail/refusals.md` in the commit that carries the inspection, and allows the command, which the sandbox bounds.
    const asks = (_prompt: string, role?: { role: string }) => (role?.role === "inspector" ? [{ tool: "Write", action: "write" as const, path: "notes.md", text: "notes.md" }, { tool: "Bash", action: "run" as const, path: null, text: "pnpm -r run check" }] : []);
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { bound: null, roleAdapter: roles({ inspector: (given) => (inspects ? runSection(given, "cleared", given.owed) : "No section.") }, { asks }) });
    const a = workItems[0]!;
    const worktree = { base: join(a.worktree, ".."), repo: a.worktree };
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "stopped");
    // The fix pass is one small commit, so the chain ran the gate after it and no round 2, and the check owes the inspector's confirmation in place of that round (#579): the run of the broad gate prints it, and a run with no inspection written fails on it.
    expect(existsSync(join(a.worktree, "agentory/threads/1795388700-cleared-work/trail/rounds/round-2.md"))).toBe(false);
    const owed = check(worktree, "ready", true);
    expect(owed.output).toContain("so no verifying round is owed: the inspector's confirmation is owed");
    expect(owed.exit, owed.output).toBe(0);
    const unconfirmed = check(worktree, "ready");
    expect(unconfirmed.output).toContain("the inspector's confirmation is owed");
    expect(unconfirmed.exit).toBe(1);

    inspects = true;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    // The daemon's own records, read by the check's Python: the round, the run block and the verdict block with the inspector's confirmation and the daemon's lines.
    const cleared = check(worktree, "ready", false, false);
    expect(cleared.exit, cleared.output).toBe(0);
    for (const file of ["round-", "gate.md", "inspection.md:"]) expect(cleared.output, file).not.toContain(file);
    expect(readFileSync(join(a.worktree, "agentory/threads/1795388700-cleared-work/inspection.md"), "utf8")).toContain("\nconfirms: round-1#1\nVerdict: cleared\nbuilt-by: ");
    expect(git(a.worktree, "show", "--name-only", "--format=%s", "HEAD").trim().split("\n")).toEqual(["chore: record the inspector's verdict", "", "agentory/threads/1795388700-cleared-work/inspection.md", "agentory/threads/1795388700-cleared-work/trail/refusals.md"]);
    expect(readFileSync(join(a.worktree, "agentory/threads/1795388700-cleared-work/trail/refusals.md"), "utf8")).toMatch(/\n\| inspection 1 \| inspector \| Write \| writes a file \| no-write \|\n$/u);
    expect(readFileSync(join(a.worktree, "agentory/threads/1795388700-cleared-work/inspection.md"), "utf8")).toMatch(/\nbuilt-by: the session, fake-\d+\ninspected-by: fake-\d+\nmodel: fake\nrules: owlery 0\.0\.2\nworkflow: owl-chain\ninspector: owl-chain\n```\n/u);
    // A body with no inspection section has its section named as not read, and the same records pass with it.
    const ready = check(worktree, "ready");
    expect(ready.exit, ready.output).toBe(0);
    expect(ready.output).toContain("not read: an inspection section in the pull request's body, since it holds no `<!-- owlery:inspection -->` line and no `<!-- /owlery:inspection -->` line");
  });

  it("passes the records a cleared chain left after a fix pass over the bound of `Small change`, which round 2 read, with no confirms line (S11)", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { roleAdapter: roles() });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(existsSync(join(a.worktree, "agentory/threads/1795388700-cleared-work/trail/rounds/round-2.md"))).toBe(true);
    expect(readFileSync(join(a.worktree, "agentory/threads/1795388700-cleared-work/inspection.md"), "utf8")).not.toContain("confirms:");
    const cleared = check({ base: join(a.worktree, ".."), repo: a.worktree }, "ready", false, false);
    expect(cleared.exit, cleared.output).toBe(0);
  });

  it("reads a frame Owlery's frame stage committed as its arms `frame` and `rule changes` read one: a routing that names a framer, and the stage's one commit of the three files whose design ends with the framer's mark and holds a block of rule changes, leave neither arm a problem, where the routing alone leaves the frame arm one (scenario 4 of #52)", async () => {
    const made = await rootedRepository();
    git(made.repo, "checkout", "--quiet", "-b", "feature");
    write(made.repo, "agentory/threads/1-x/routing.md", routing("1-x", "feature", "framer", "crafter"));
    commitAll(made.repo, "chore: declare the routing of the work item", "1-x");
    const unframed = check(made, "draft");
    expect(unframed.output).toContain("declares `Planning | framer` and git carries no agentory/threads/1-x/frame/design.md");
    const design = ["# Design: x (#1)", "", "## Scope", "", "1. **x holds one line.**", "", "## Rule changes", "", "- change", "  file: docs/x.md", "  section: X", "  from: x holds no line.", "  to: **x holds one line.** Its reader reads one.", "", "## Removes", "", "| Removes | Coordinate | Where it lands, or why it can go |", "|---|---|---|", "| nothing | | |", "", "Framed 2026-11-29 by framer, before the build.", ""].join("\n");
    for (const [file, text] of [["design.md", design], ["plan.md", "# Implementation Plan: x (#1)\n"], ["questions.md", "# Questions for the planner: x (#1)\n"]] as const) write(made.repo, `agentory/threads/1-x/frame/${file}`, text);
    const at = git(made.repo, "rev-parse", "HEAD").trim();
    await recordFrame({ worktree: made.repo, branch: "feature", directory: join(made.repo, "agentory/threads/1-x") }, { rounds: [], openQuestion: false, reversals: [], head: at, base: "main", changed: [], resolved: [], recordsOnly: [], count: null, directory: "agentory/threads/1-x", checks: [{ name: "broad gate", command: { config: "Broad gate" } }], beyond: [], gateCommit: null, sinceGate: [], droppedSinceGate: [], inspected: null, gateInputUnread: null, verdicts: [], clearedCommit: null, verdictCommit: null, sinceCleared: null, review: "through the review chain", inspection: "the inspector", left: null, planning: "framer", implementation: null, phases: null, framed: false, folds: [], reframed: [], converged: [], unconverged: [], settlements: [], atThird: [], unruled: false, carried: [], built: false, comments: null, batchesAfter: [] });
    expect(git(made.repo, "log", "-1", "--format=%s%n%b").trim()).toBe("chore: record the frame of the work item\nIADD-Routing: 1-x");
    const framed = check(made, "draft");
    for (const line of framed.output.split("\n").filter((said) => said.includes("frame/") || /rule changes|Rule changes/u.test(said))) expect(line).toBe("");
    expect(framed.output).not.toContain("declares `Planning | framer`");
  });

  it("reads a reframe Owlery committed after round 1 as its arm `frame` reads one: the design's `Reframed … by framer, after round 1.` line under the mark leaves the arm no problem, where such a line by another party leaves it one (#55, Scope item 7)", async () => {
    const made = await rootedRepository();
    git(made.repo, "checkout", "--quiet", "-b", "feature");
    write(made.repo, "agentory/threads/1-x/routing.md", routing("1-x", "feature", "framer", "crafter"));
    const design = ["# Design: x (#1)", "", "## Scope", "", "1. **x holds one line.**", "", "## Rule changes", "", "- nothing", "  why: The work states no rule.", "", "## Removes", "", "| Removes | Coordinate | Where it lands, or why it can go |", "|---|---|---|", "| nothing | | |", "", "Framed 2026-11-29 by framer, before the build.", ""].join("\n");
    for (const [file, text] of [["design.md", design], ["plan.md", "# Implementation Plan: x (#1)\n"], ["questions.md", "# Questions for the planner: x (#1)\n"]] as const) write(made.repo, `agentory/threads/1-x/frame/${file}`, text);
    commitAll(made.repo, "chore: record the frame of the work item", "1-x");
    write(made.repo, "agentory/threads/1-x/frame/design.md", `${design.replace("1. **x holds one line.**", "1. **x holds one line, which ends with a full stop.**")}Reframed 2026-12-01 by framer, after round 1.\n`);
    const at = git(made.repo, "rev-parse", "HEAD").trim();
    await recordFrame({ worktree: made.repo, branch: "feature", directory: join(made.repo, "agentory/threads/1-x") }, { rounds: [], openQuestion: false, reversals: [], head: at, base: "main", changed: [], resolved: [], recordsOnly: [], count: null, directory: "agentory/threads/1-x", checks: [{ name: "broad gate", command: { config: "Broad gate" } }], beyond: [], gateCommit: null, sinceGate: [], droppedSinceGate: [], inspected: null, gateInputUnread: null, verdicts: [], clearedCommit: null, verdictCommit: null, sinceCleared: null, review: "through the review chain", inspection: "the inspector", left: null, planning: "framer", implementation: null, phases: null, framed: true, folds: [], reframed: [], converged: [], unconverged: [], settlements: [], atThird: [], unruled: false, carried: [], built: false, comments: null, batchesAfter: [] }, undefined, undefined, 1);
    expect(git(made.repo, "log", "-1", "--format=%s%n%b").trim()).toBe("chore: record the reframe after round 1\nIADD-Routing: 1-x");
    const reframed = check(made, "draft");
    for (const line of reframed.output.split("\n").filter((said) => said.includes("frame/"))) expect(line).toBe("");
    write(made.repo, "agentory/threads/1-x/frame/design.md", `${design}Reframed 2026-12-01 by the session, after round 1.\n`);
    commitAll(made.repo, "docs: reframe by hand", "1-x");
    expect(check(made, "draft").output).toContain("agentory/threads/1-x/routing.md says `Planning | framer` and agentory/threads/1-x/frame/design.md's foot says `Reframed 2026-12-01 by the session, after round 1.`");
  });

  it("starts no git command twice in one run, on a cleared branch and on one whose inspection a later commit lapsed, where several arms read the same records and the same commits: a read the run made before is given its first answer", async () => {
    /** The arguments of each git process a run started, from the events git wrote in `trace`, one file a process. */
    const started = (trace: string): string[] =>
      readdirSync(trace).flatMap((file) => {
        const events = readFileSync(join(trace, file), "utf8").split("\n").filter((line) => line !== "").map((line) => JSON.parse(line) as { event: string; argv?: string[] });
        return events.filter(({ event }) => event === "start").map(({ argv }) => (argv ?? []).slice(1).join(" "));
      });
    const cleared = await clearedBranch();
    const lapsed = await clearedBranch();
    write(lapsed.repo, "x", "x, changed\n");
    commitAll(lapsed.repo, "fix: x", "1-x");
    for (const [name, made, exit] of [["cleared", cleared, 0], ["lapsed", lapsed, 1]] as const) {
      const trace = join(made.base, "trace");
      mkdirSync(trace);
      const answer = await run(made, { body: null, env: { GIT_TRACE2_EVENT: trace } });
      expect(answer.exit, answer.output).toBe(exit);
      const asked = started(trace);
      // `chain_check.py#originals_of`, `#inspection` and `#newest_verdict` each read the inspection at HEAD.
      expect(asked.filter((args) => args.endsWith(" show HEAD:agentory/threads/1-x/inspection.md")), name).toHaveLength(1);
      expect(asked.filter((args, index) => asked.indexOf(args) !== index), name).toEqual([]);
    }
  });

  /**
   * A copy of the branch `declaredBuild` builds, after two rounds that each
   * found one finding the work item deferred, then the gate's record and a
   * cleared inspection: `first` and `second` are the lines of each round's
   * finding block, and `confirmations` the blocks of round 2's
   * `## Confirmations`, each as its lines.
   */
  const deferredTwice = async (first: string[], second: string[], confirmations: string[][] = []): Promise<{ base: string; repo: string }> => {
    const made = await declared();
    for (const [round, lines, below] of [
      [1, first, []],
      [2, second, confirmations],
    ] as const) {
      const target = git(made.repo, "rev-parse", "HEAD").trim();
      const confirmed = below.flatMap((block) => ["```iadd", ...block, "```", ""]);
      const text = [`# Review round ${round}: 1-x`, "", "```iadd", `target: ${target} against main`, "```", "", "## Findings", "", "### 1. A symptom", "", "```iadd", ...lines, "```", "", "```iadd", `verdict: deferred #4${round}`, "```", "", "## Confirmations", "", ...confirmed];
      write(made.repo, `agentory/threads/1-x/trail/rounds/round-${round}.md`, text.join("\n"));
      commitAll(made.repo, `chore: record review round ${round}`, "1-x");
    }
    const gate = git(made.repo, "rev-parse", "HEAD").trim();
    gated({ repo: made.repo, gate });
    inspected(made, section(1, gate, ...DAEMONS_LINES));
    return made;
  };

  it("passes, as a ready pull request, the records of a chain whose findings name their kind and, in the later round, the earlier finding whose unit it stands in, as an AgenticSeal 0.45.0 session writes them (#546)", async () => {
    const made = await deferredTwice(
      ["severity: should", "kind: unforeseen defect", "location: `x`", "evidence: read `x`"],
      ["severity: should", "kind: frame gap", "location: `x`", "recurs: round-1#1"],
    );
    const said = check(made, "ready", false, false);
    expect(said.exit, said.output).toBe(0);
    expect(said.output).not.toContain("round-");
  });

  it("passes, as a ready pull request, the records of the same chain whose findings hold neither line, and whose later round confirms none, as a record of an earlier release does (#546)", async () => {
    const made = await deferredTwice(["severity: should", "location: `x`", "evidence: read `x`"], ["severity: should", "location: `x`"], [["confirms: none"]]);
    const said = check(made, "ready", false, false);
    expect(said.exit, said.output).toBe(0);
    expect(said.output).not.toContain("round-");
  });

  // The last fix pass of a work item that the inspection confirms in place of a verifying round (#579). Each case writes the records a session would and runs the check on a ready pull request with no body.
  const small = { commits: [{ x: manyLines(3) }], findings: [{ at: "x", close: "fixed" as const }] };
  const OWED = "the inspector's confirmation is owed";

  it("passes a ready pull request whose last fix pass changes one file by fewer than 50 lines outside the records and the tests, where the newest verdict block confirms its finding and the commits after the record add a test file, and a path of the work item's own records, of any size (S5, #579)", async () => {
    const made = await declared();
    const round = fixPassBuild(made, { ...small, tail: [{ "apps/desktop/test/x.test.ts": manyLines(200), "agentory/threads/1-x/notes.md": manyLines(200) }], confirms: ["round-1#1"] });
    const said = check(made, "ready", false, false);
    expect(said.exit, said.output).toBe(0);
    expect(round).toBe(1);
    expect(said.output).not.toContain("round-");
  });

  it("owes the confirmation, at the finding's line, where the newest verdict block holds no `confirms:` line; the run of the broad gate prints the refusal and fails nothing, and a line that names the finding passes (S6, #579)", async () => {
    const made = await declared();
    fixPassBuild(made, small);
    const owed = check(made, "ready", false, false);
    expect(owed.exit, owed.output).toBe(1);
    expect(owed.output).toContain("agentory/threads/1-x/trail/rounds/round-1.md:");
    expect(owed.output).toContain(`and the commits after it are small by count, so no verifying round is owed: ${OWED}, a \`confirms: round-1#1\` line in the newest verdict block of \`inspection.md\``);
    expect(owed.output).not.toContain("a verifying round is owed;");
    const inspecting = check(made, "ready", true, false);
    expect(inspecting.exit, inspecting.output).toBe(0);
    expect(inspecting.output).toContain("--inspecting");
    expect(inspecting.output).toContain(OWED);
  });

  it("refuses at its line a `confirms:` line that names a finding of an earlier record, or a `rejected` or `deferred` finding of the last, and owes the verifying round for a `rejected` finding of the last record whatever the size of the commits after it (S6, #579)", async () => {
    const earlier = await declared();
    const number = fixPassBuild(earlier, { ...small, earlier: true, confirms: ["round-1#1", "round-2#1"] });
    expect(number).toBe(2);
    const named = check(earlier, "ready", false, false);
    expect(named.exit, named.output).toBe(1);
    expect(named.output).toContain("inspection.md:7  `confirms: round-1#1` names no finding of the last round record, agentory/threads/1-x/trail/rounds/round-2.md, that reads `verdict: fixed <commit>`");
    expect(named.output).not.toContain("`confirms: round-2#1` names no finding");

    for (const close of ["rejected", "deferred"] as const) {
      const made = await declared();
      fixPassBuild(made, { commits: [{ x: manyLines(3) }], findings: [{ at: "x", close: "fixed" }, { at: "x", close }], confirms: ["round-1#1", "round-1#2"] });
      const said = check(made, "ready", false, false);
      expect(said.exit, said.output).toBe(1);
      expect(said.output, close).toContain("`confirms: round-1#2` names no finding of the last round record");
      if (close === "rejected") expect(said.output).toContain("in the last record, and no round after it read it: a verifying round is owed");
      else expect(said.output).not.toContain("a verifying round is owed");
    }
  });

  it("owes only the code fix a `confirms:` line where the last record also holds a records-only fix, and reads a line that names the records-only one too (S8, #579)", async () => {
    const notes = "agentory/threads/1-x/notes.md";
    const both: FixPass = { commits: [{ x: manyLines(3) }, { [notes]: "a note\n" }], findings: [{ at: "x", close: "fixed", by: 0 }, { at: notes, close: "fixed", by: 1 }] };
    for (const confirms of [["round-1#1"], ["round-1#1", "round-1#2"]]) {
      const made = await declared();
      fixPassBuild(made, { ...both, confirms });
      const said = check(made, "ready", false, false);
      expect(said.exit, said.output).toBe(0);
    }
    const none = await declared();
    fixPassBuild(none, both);
    const owed = check(none, "ready", false, false);
    expect(owed.exit, owed.output).toBe(1);
    expect(owed.output.match(/the inspector's confirmation is owed/gu)).toHaveLength(1);
    expect(owed.output).toContain("`confirms: round-1#1` line");
  });

  it("passes a small commit after a record none of whose findings is `fixed`, which the inspector reads and the check counts alone, and refuses the same commit where it is large (S10, #579)", async () => {
    const made = await declared();
    fixPassBuild(made, { commits: [], findings: [{ at: "x", close: "deferred" }], tail: [{ x: manyLines(3) }] });
    const said = check(made, "ready", false, false);
    expect(said.exit, said.output).toBe(0);
    const large = await declared();
    fixPassBuild(large, { commits: [], findings: [{ at: "x", close: "deferred" }], tail: [{ x: manyLines(80) }] });
    const refused = check(large, "ready", false, false);
    expect(refused.exit, refused.output).toBe(1);
    expect(refused.output).toContain("the last round's `target:` is behind HEAD");
    expect(refused.output).toContain("a verifying round is owed; the commits after it change 1 file outside the work item's records and its tests, with 81 lines added and deleted");
  });

  it("passes the gate's record and the inspection as the daemon writes them: a run block that names the head, then a verdict block with the lines on who built and who judged that targets the same commit, in a commit that also carries trail/refusals.md, and fails where that commit carries another file of the work item", async () => {
    const made = await reviewed();
    gated(made);
    write(made.repo, "agentory/threads/1-x/trail/refusals.md", REFUSED_CALLS);
    inspected(made, section(1, made.gate, ...DAEMONS_LINES));
    const cleared = check(made, "ready", false, false);
    expect(cleared.exit, cleared.output).toBe(0);
    expect(cleared.output).not.toContain("inspection.md:");

    // Only the closing records follow the cleared commit: a decision committed after it lapses the inspection.
    write(made.repo, "agentory/threads/1-x/decisions.md", DECISIONS);
    commitAll(made.repo, "chore: record a decision and a question", "1-x");
    const behind = check(made, "ready", false, false);
    expect(behind.output).toContain(`agentory/threads/1-x/inspection.md:0  the inspection lapsed: \`agentory/threads/1-x/decisions.md\` changed after the cleared commit \`${made.gate.slice(0, 7)}\`, outside the closing records; a new inspection is owed at HEAD\n`);
    expect(behind.exit).toBe(1);
  });

  it("refuses a verdict block whose judge is one of its builders, at the inspected-by line, and reads the newest block alone: a judge that built none of the work passes, and so does a block that names no builder", async () => {
    const made = await reviewed();
    gated(made);
    inspected(made, section(1, made.gate, "built-by: the session, s-1", "inspected-by: s-1", "model: owl-large", "rules: owlery 0.0.2"));
    const same = check(made, "ready", false, false);
    // The file's heading, a blank line, the run's heading and a blank line stand above the block, whose fourth line names the judge.
    expect(same.output).toContain(
      "agentory/threads/1-x/inspection.md:9  `inspected-by: s-1` names a session that the block's `built-by:` line names too: the session that inspects a work item built none of it, so this verdict block clears nothing",
    );
    expect(same.exit).toBe(1);

    // The judge is found wherever the line names it, before `the session` too.
    inspected(made, section(1, made.gate, "built-by: s-1, the session", "inspected-by: s-1"));
    const first = check(made, "ready", false, false);
    expect(first.output).toContain("agentory/threads/1-x/inspection.md:9  `inspected-by: s-1` names a session");
    expect(first.exit).toBe(1);

    // A second run by another session: the first block still stands above it, and only the newest is read for its judge.
    inspected(made, section(1, made.gate, "built-by: the session, s-1", "inspected-by: s-1", "model: owl-large", "rules: owlery 0.0.2"), section(2, made.gate, "built-by: the session, s-1", "inspected-by: s-2", "model: owl-large", "rules: owlery 0.0.2"));
    const other = check(made, "ready", false, false);
    expect(other.output).not.toContain("inspected-by");
    expect(other.exit, other.output).toBe(0);

    // A block written before the daemon wrote its lines names no builder and no judge, and one that names a judge alone has nothing to compare.
    inspected(made, section(1, made.gate), section(2, made.gate, "inspected-by: s-1"));
    expect(check(made, "ready", false, false).exit).toBe(0);
    // `the session` is a builder's name and no id: a judge's id that is a part of a builder's is another session.
    inspected(made, section(1, made.gate, "built-by: the session, s-10", "inspected-by: s-1"));
    expect(check(made, "ready", false, false).exit).toBe(0);
  });

  it("passes, as a ready pull request, a branch a pane's session cleared through the chain command, with the body the command composes and with none", async () => {
    const on = await commandOn(cleanups);
    await inspectThrough(on);
    const made = { base: on.folder, repo: on.repo };
    const { body } = await on.said<{ body: string }>(["body"]);
    const composed = await run(made, { body: readFileSync(body, "utf8") });
    expect(composed.output).not.toContain("inspection.md:");
    expect(composed.exit, composed.output).toBe(0);
    expect((await run(made, { body: null })).exit).toBe(0);
    // The same branch with its verdict taken off is refused, so the pass above read the command's records.
    git(on.repo, "reset", "--quiet", "--hard", "HEAD~1");
    expect((await run(made, { body: null })).exit).toBe(1);
  });

  it("passes, as a ready pull request, a branch a pane's session cleared through the chain command under a workflow of the skeleton `inspection-alone`, whose routing reads `straight to the PR`, and reads no workflow (acceptance row 14)", async () => {
    const on = await commandOn(cleanups, { env: { OWLERY_ROUTE: '{"route":"inspection","destination":"pull-request","answered":"2026-11-29"}' } });
    writeAlone(on.repo);
    commitAll(on.repo, "feat: run the workflow alone");
    await on.said(["start"]);
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    await on.said(["inspect", on.answer("inspection-1.md", runSection(givenInspection(readFileSync(inspection.prompt ?? "", "utf8")))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    expect(await on.said(["owed"])).toMatchObject({ step: "cleared", round: 0 });
    const made = { base: on.folder, repo: on.repo };
    const passed = await run(made, { body: null });
    expect(passed.exit, passed.output).toBe(0);
    // The same branch with its verdict taken off is refused, so the pass above read the command's records.
    git(on.repo, "reset", "--quiet", "--hard", "HEAD~1");
    expect((await run(made, { body: null })).exit).toBe(1);
  });

  it("passes, as a ready pull request, a branch a pane's session cleared through the chain command under a workflow that names a repository's own inspector module, whose verdict block names the module on its `inspector:` line (acceptance row 10 of #348)", async () => {
    const on = await commandOn(cleanups);
    moduleOnMain(on);
    await inspectThrough(on);
    expect(readFileSync(join(on.repo, "agentory/threads/1795388700-greet/inspection.md"), "utf8")).toContain("\nworkflow: mine\ninspector: m\n");
    const checked = await run({ base: on.folder, repo: on.repo }, { body: null });
    expect(checked.exit, checked.output).toBe(0);
  });

  describe("the repository's list of accepted inspectors (#352)", () => {
    const KEY = "Accepted inspectors";
    /** The refusal of a verdict block whose `inspector:` line, the 13th line of `inspection.md` as `inspected` writes it, names a module the base's list leaves out. */
    const leftOut = (module: string, accepts: string): string => `agentory/threads/1-x/inspection.md:13  \`inspector: ${module}\` names an inspector module that \`${KEY}\` of \`agentory/config.json\` at \`main\` leaves out, so this verdict block clears nothing. The base accepts ${accepts}\n`;
    /** What each case of a list that does not read says, in the check's words. */
    const UNREAD_SAYS: Record<ListUnread, string> = {
      parse: "`config.json` does not parse as JSON (",
      object: "`config.json` holds a JSON array where the config is one object of keys, so `Accepted inspectors` cannot be read",
      twice: "`Accepted inspectors` appears 2 times — one value",
      array: ", and its value is an array of module names",
      member: " among its members, and each member is a module's name",
      name: "which is no module's name: a name is lowercase letters and digits, in parts joined by `-`",
    };
    // The branches of row 7, whose work item's commit writes a list of the branch's own.
    const addedWork = world(() => reviewedBuild({ "agentory/config.json": configWith({ [KEY]: ["owl-chain", "m"] }) }));
    const writtenWork = world(() => reviewedBuild({ "agentory/config.json": configWith({ [KEY]: ["owl-chain"] }) }));

    it("reads each input of the list as the daemon's reader reads it: no list, the names in their order each once, an empty array, and each case of a list that does not read, by its sentence, which names the JSON type the daemon's names (rows 1, 2, 6 and 14)", () => {
      /** The JSON type a sentence of a list that does not read names, as `holds a JSON <type>`, or null where it names none. */
      const typeNamed = (says: string): string | null => /holds a JSON (\w+)/u.exec(says)?.[1] ?? null;
      const script = ["import json, sys", "sys.path.insert(0, sys.argv[1])", "import config", "out = []", "for text in json.loads(sys.stdin.buffer.read().decode('utf-8')):", "    names, unread = config.accepted_inspectors(text)", "    out.append({'names': None if names is None else list(names), 'unread': unread})", "json.dump(out, sys.stdout)"].join("\n");
      const read = spawnSync("python3", ["-B", "-I", "-c", script, join(PR_CHECK, "lib")], { input: JSON.stringify(LIST_INPUTS.map((input) => input.text)), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
      expect(read.status, read.stderr).toBe(0);
      const answers = JSON.parse(read.stdout) as { names: string[] | null; unread: string | null }[];
      LIST_INPUTS.forEach((input, index) => {
        const answer = answers[index];
        expect(answer?.names, input.is).toEqual(input.names);
        if (input.unread === null) expect(answer?.unread, input.is).toBeNull();
        else {
          expect(answer?.unread, input.is).toContain(UNREAD_SAYS[input.unread]);
          expect(answer?.unread, input.is).toContain(`\`${KEY}\``);
          const daemons = acceptedInspectors(input.text);
          expect(typeNamed(answer?.unread ?? ""), input.is).toBe(daemons.is === "unread" ? typeNamed(daemons.says) : "the daemon's reader reads it");
        }
      });
      // A constant Python's `json` takes and JSON does not is named in the sentence of a text that does not parse.
      expect(answers[LIST_INPUTS.findIndex((input) => input.is === "-Infinity beside the list")]?.unread).toContain("(-Infinity is no JSON value)");
    });

    it("passes a cleared block whose module the base's list names, fails one whose module it leaves out at its `inspector:` line, the Owl Chain's among them, and passes it as a draft, and passes every module where the base holds no list (rows 1 to 4)", async () => {
      const made = await reviewed();
      gated(made);
      inspected(made, section(1, made.gate, ...moduleLines("m")));
      const none = check(made, "ready", false, false);
      expect(none.exit, none.output).toBe(0);
      expect(none.output).not.toContain(KEY);

      configOnMain(made.repo, configWith({ [KEY]: ["owl-chain", "m"] }));
      const listed = check(made, "ready", false, false);
      expect(listed.exit, listed.output).toBe(0);

      configOnMain(made.repo, configWith({ [KEY]: ["owl-chain"] }));
      const off = check(made, "ready", false, false);
      expect(off.output).toContain(leftOut("m", "`owl-chain`"));
      expect(off.exit).toBe(1);
      const draft = check(made, "draft", false, false);
      expect(draft.output).toContain(leftOut("m", "`owl-chain`"));
      expect(draft.exit).toBe(0);

      configOnMain(made.repo, configWith({ [KEY]: ["m"] }));
      inspected(made, section(1, made.gate, ...DAEMONS_LINES));
      const owlChain = check(made, "ready", false, false);
      expect(owlChain.output).toContain(leftOut("owl-chain", "`m`"));
      expect(owlChain.exit).toBe(1);

      // An empty array accepts no module.
      configOnMain(made.repo, configWith({ [KEY]: [] }));
      expect(check(made, "ready", false, false).output).toContain(leftOut("owl-chain", "no module"));
    });

    it("leaves out, where a list stands, a newest block that names no module, at the block's opening line, and passes it where none stands (row 5)", async () => {
      const made = await reviewed();
      gated(made);
      inspected(made, section(1, made.gate, ...moduleLines("m")), section(2, made.gate, ...moduleLines(null)));
      expect(check(made, "ready", false, false).exit).toBe(0);
      configOnMain(made.repo, configWith({ [KEY]: ["owl-chain", "m"] }));
      const named = check(made, "ready", false, false);
      // The second run's block opens at the 18th line, below the first run's block and its heading.
      expect(named.output).toContain(`agentory/threads/1-x/inspection.md:18  the verdict block names no inspector module on an \`inspector:\` line, and \`${KEY}\` of \`agentory/config.json\` at \`main\` names the modules the repository accepts, so this verdict block clears nothing. The base accepts \`owl-chain\`, \`m\`\n`);
      expect(named.exit).toBe(1);
    });

    it("refuses a base's list that does not read, naming the file, the key and why, never reads it as absent, reads it only where a newest verdict block is judged, and under --inspecting prints it and fails nothing (row 6, H2)", async () => {
      const made = await clearedBranch();
      configOnMain(made.repo, `{ "${KEY}": ["owl-chain"], "${KEY}": ["owl-chain"] }\n`);
      const twice = check(made, "ready", false, false);
      expect(twice.output).toContain(`agentory/config.json:0  the repository's list of accepted inspectors does not read: \`${KEY}\` appears 2 times — one value, in \`agentory/config.json\` at \`main\`. A list that does not read is refused and never read as absent, so no verdict block clears until the base's list reads\n`);
      expect(twice.exit).toBe(1);
      const inspecting = check(made, "ready", true, false);
      expect(inspecting.output).toContain(": the repository's list of accepted inspectors does not read: ");
      expect(inspecting.exit, inspecting.output).toBe(0);

      configOnMain(made.repo, "{ not json\n");
      const unparsed = check(made, "ready", false, false);
      expect(unparsed.output).toContain("agentory/config.json:0  the repository's list of accepted inspectors does not read: `config.json` does not parse as JSON (");
      expect(unparsed.exit).toBe(1);

      // A branch whose inspection holds no verdict block judges no module, so the base's list is not read.
      const uninspected = await reviewed();
      configOnMain(uninspected.repo, "{ not json\n");
      const unjudged = check(uninspected, "ready", false, false);
      expect(unjudged.output).toContain("git carries no inspection file");
      expect(unjudged.output).not.toContain("accepted inspectors");
    });

    it("reads the list as the base holds it, never as the branch's own commits do: a branch that adds its module to the list is still refused, and a branch that writes a list leaving its module out passes where the base holds none (row 7)", async () => {
      const added = await addedWork.copy(cleanups);
      gated(added);
      inspected(added, section(1, added.gate, ...moduleLines("m")));
      configOnMain(added.repo, configWith({ [KEY]: ["owl-chain"] }));
      const refused = check(added, "ready", false, false);
      expect(refused.output).toContain(leftOut("m", "`owl-chain`"));
      expect(refused.exit).toBe(1);

      const written = await writtenWork.copy(cleanups);
      gated(written);
      inspected(written, section(1, written.gate, ...moduleLines("m")));
      const passed = check(written, "ready", false, false);
      expect(passed.output).not.toContain(KEY);
      expect(passed.exit, passed.output).toBe(0);
    });
  });

  it("says of a verdict that is not cleared what Owlery does next, at the verdict's line: the person fixes what a withheld reason names and the chain is started again, in the pane's session or by the daemon, an undecided question is decided by the pane's session or by the orchestrator agent, or answered by the person, and the gate and the inspector's stage then append their blocks", async () => {
    const next =
      ": a ready pull request needs `cleared`. Where the reason of a `withheld` verdict names something to fix, fix it and start the chain again, in the pane's session or by Owlery's daemon. The question of an `undecided` verdict is decided by the pane's session or by Owlery's orchestrator agent, or answered by the person. The chain then runs the broad gate and the inspector's stage on the new head, and each appends its block";
    const made = await reviewed();
    gated(made);
    inspected(made, section(1, made.gate, ...DAEMONS_LINES).replace("Verdict: cleared", "Verdict: withheld reason: the changelog names `gone.ts`, which the tree does not hold"));
    const withheld = check(made, "ready", false, false);
    expect(withheld.output).toContain(`agentory/threads/1-x/inspection.md:7  the inspector's verdict reads \`Verdict: withheld reason: the changelog names \`gone.ts\`, which the tree does not hold\`${next}\n`);
    expect(withheld.exit).toBe(1);

    inspected(made, section(1, made.gate, ...DAEMONS_LINES).replace("Verdict: cleared", "Verdict: undecided question: does item 4 cover a renamed branch?"));
    const undecided = check(made, "ready", false, false);
    expect(undecided.output).toContain(`agentory/threads/1-x/inspection.md:7  the inspector's verdict reads \`Verdict: undecided question: does item 4 cover a renamed branch?\`${next}\n`);
    expect(undecided.exit).toBe(1);
    for (const said of [withheld.output, undecided.output]) for (const word of ["below the newest block", "seal gate", "templates/", "new HEAD"]) expect(said, word).not.toContain(word);
  });

  it("says of a missing gate record, of one with no run, of a missing `inspection.md` and of one with no verdict what Owlery's daemon writes, and names no command and no template of AgenticSeal", async () => {
    const made = await reviewed();
    const none = check(made, "ready", false, false);
    expect(none.exit).toBe(1);
    expect(none.output).toContain(
      "agentory/threads/1-x/trail/gate.md:0  git carries no gate record: once the review rounds settle, Owlery's daemon runs the repository's broad gate on the branch's head and commits this record where the run passes",
    );
    expect(none.output).toContain("agentory/threads/1-x/inspection.md:0  git carries no inspection file: the inspector's stage of Owlery's daemon writes it once the broad gate's newest run holds at the branch's head");

    write(made.repo, "agentory/threads/1-x/trail/gate.md", "# Broad gate: 1-x\n\nThe run passed.\n");
    write(made.repo, "agentory/threads/1-x/inspection.md", "# Inspection: 1-x\n\nVerdict: cleared\n");
    commitAll(made.repo, "chore: write both records with no block", "1-x");
    const empty = check(made, "ready", false, false);
    expect(empty.exit).toBe(1);
    expect(empty.output).toContain(
      "agentory/threads/1-x/trail/gate.md:0  no run block of the broad gate: a passed run of the broad gate stands in an `iadd` block holding `run: <tree> against <base commit>` and no `check:` line, which Owlery's daemon appends below the text already there",
    );
    expect(empty.output).toContain(
      "agentory/threads/1-x/inspection.md:0  no verdict block: the inspector's verdict stands in an `iadd` block holding `target: <sha> against <base>`, the `original:` line where one is owed and `Verdict:`, which the inspector's stage of Owlery's daemon appends below the text already there once the broad gate's newest run holds at the branch's head",
    );
    for (const said of [none.output, empty.output]) for (const word of ["seal gate", "orchestrator", "templates/", "#1198"]) expect(said, word).not.toContain(word);
  });

  it("does not read decisions.md: a reversed decision and an open question in the work item's directory change neither its exit nor its output", async () => {
    const made = await declared();
    const before = check(made, "ready");
    expect(before.exit).toBe(1);
    write(made.repo, "agentory/threads/1-x/decisions.md", DECISIONS);
    commitAll(made.repo, "chore: record a decision and a question", "1-x");
    const after = check(made, "ready");
    expect(after.output).not.toContain("decisions.md");
    expect(after).toEqual(before);
  });
});

describe("the pr-check folder", () => {
  const read = (path: string): string => readFileSync(join(PR_CHECK, path), "utf8");

  it("holds every script chain_check.py loads, each at the path the check reaches it by, and not the body's composer or the two readers only it loaded", () => {
    const scripts = [
      ...["sibling", "lines", "blocks", "fields", "gitcmd", "optin", "console", "config", "gate", "routing", "tables", "items", "small_change"].map((name) => `lib/${name}.py`),
      "skills/code-review/scripts/chain_check.py",
      "skills/settle/scripts/rule_changes.py",
      "skills/settle/scripts/passages.py",
      ".github/scripts/rules.py",
    ];
    expect(scripts.filter((script) => !existsSync(join(PR_CHECK, script)))).toEqual([]);
    const gone = ["skills/code-review/scripts/pr_body.py", ".github/scripts/close_issues_on_release.py", "lib/gaps.py"];
    expect(gone.filter((script) => existsSync(join(PR_CHECK, script)))).toEqual([]);
    // The marker the cases above write is the one the taken check tells a records root by.
    expect(read("lib/optin.py")).toContain(`\nMARKER = ${JSON.stringify(MARKER)}\n`);
  });

  it("keeps AgenticSeal's licence text beside the scripts, and its notice names where they started, the release and the licence", () => {
    const licence = read("LICENSE");
    expect(licence.startsWith("MIT License\n")).toBe(true);
    expect(licence).toContain("\nCopyright (c) 2026 AgenticSeal contributors\n");
    expect(licence).toContain("The above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.");
    const notice = read("README.md");
    for (const named of ["AgenticSeal", "https://github.com/MichaelYcJo/AgenticSeal", "0.38.4", "MIT License", "`LICENSE`"]) expect(notice, named).toContain(named);
  });

  it("reads each example block of the role bundle's form of `## Rule changes` with the reader the check parses a design's section with, and refuses none: the framer writes the section from that form (scenario 12 of #52)", () => {
    const form = readFileSync(ownPath("apps/desktop/role-bundle/docs/forms/the-rule-changes.md", __filename), "utf8");
    const section = form.slice(form.indexOf("\n## Rule changes\n"));
    const blocks = [...section.matchAll(/^```\n([\s\S]*?)^```$/gmu)].map(([, block = ""]) => block);
    // The form's blocks: the change its opening paragraph shows, an add and a remove, and the no-change block.
    expect(blocks.map((block) => block.split("\n")[0])).toEqual(["- change", "- add", "- nothing"]);
    const script = [
      "import json, sys",
      "sys.path.insert(0, sys.argv[1])",
      "sys.path.insert(0, sys.argv[2])",
      "import rule_changes",
      "out = []",
      "for block in json.load(sys.stdin):",
      "    parsed = rule_changes.parse('# Design\\n\\n## Rule changes\\n\\n' + block, 'docs')",
      "    out.append({'ops': [[op.kind, op.file, op.section] for op in parsed.ops or []], 'errors': parsed.errors, 'unread': parsed.unread})",
      "sys.stdout.write(json.dumps(out))",
    ].join("\n");
    const run = spawnSync("python3", ["-c", script, join(PR_CHECK, "lib"), join(PR_CHECK, "skills", "settle", "scripts")], { input: JSON.stringify(blocks), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin", PYTHONPYCACHEPREFIX: bytecode } });
    if (run.error) throw run.error;
    expect(run.status, run.stderr).toBe(0);
    expect(JSON.parse(run.stdout)).toEqual([
      { ops: [["change", "docs/forms/the-round-record.md", "The round record"]], errors: [], unread: [] },
      {
        ops: [
          ["add", "docs/architecture.md", "Code runs the order, the orchestrator judges"],
          ["remove", "docs/roadmap.md", "Releases and the tracker"],
        ],
        errors: [],
        unread: [],
      },
      { ops: [], errors: [], unread: [] },
    ]);
  });
});
