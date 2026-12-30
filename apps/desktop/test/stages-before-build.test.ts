// layer: process
// The units of `src/daemon/stages-before-build.ts` that read a repository:
// the directory a chain's first start declares (`declaredDirectory`),
// the orchestrator's judgment of a route left to it as it is written into
// the records (`recordRouteJudgment`, `routeStage`) and as an earlier run
// left it there (`commitLeftRoute`) or took it to the head without what it
// owes the record of decisions (`commitRouteOwes`), and the frame's
// commit, prompt and reframe (`recordFrame`, `frameStage`, `reframeStage`).
// Each case calls the unit on a repository of its own or on a copy of the
// file's world, and starts no daemon. The chain the daemon runs on these
// stages stands in `chain-judgments-route.test.ts`, `chain-route-left.test.ts`, `chain-branch-name.test.ts` and `chain-frame.test.ts`,
// and the units that read text alone in `frame-batch.test.ts`.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { lookStep } from "../src/daemon/chain/judgments";
import { judgedRoutingText, routingText } from "../src/daemon/chain/routing";
import { reframePrompt } from "../src/daemon/chain/prompts";
import { isRecordSubject, reframeSubject } from "../src/daemon/chain/record-names";
import { ChainStop } from "../src/daemon/chain/says";
import { standingOf } from "../src/daemon/chain/standing";
import { type Standing, stepOwed } from "../src/daemon/chain/step";
import { readDecisionRecord, withAnswer, withDecision, withReversal, withStageQuestion, withStepTaken } from "../src/daemon/decision-record-text";
import { routeRows } from "../src/daemon/routing-declaration";
import { commitLeftRoute, commitRouteOwes, declaredDirectory, leftRoute, recordFrame, recordRouteJudgment, reframeStage, routeStage } from "../src/daemon/stages-before-build";
import { issueRecordText } from "../src/daemon/issue-record";
import { judgmentWaitsFile } from "../src/daemon/judgment-waits";
import { MARKER } from "../src/shared/protocol-repository";
import { OWL_CHAIN_SKELETON } from "../src/shared/protocol-skeletons";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, TRAILER, commitAll, commitsAfterMain, head, refuseOnce, status, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";
import { adds, library, put } from "./submodule-worktrees";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

describe("the directory a chain's first start declares", () => {
  const BRANCH = "owlery/cleared-work";
  /** A repository whose `main` holds the records root, on the work item's branch, whose commit after `main` holds the routing of each directory `routings` names, by its name and the branch it names. */
  const declared = (routings: [string, string][]) => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    write(made.repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
    commitAll(made.repo, "chore: add the place for work records");
    git(made.repo, "checkout", "--quiet", "-b", BRANCH);
    for (const [name, branch] of routings) write(made.repo, `agentory/threads/${name}/routing.md`, routingText(name, branch, TODAY));
    return { repo: made.repo, at: commitAll(made.repo, "chore: declare the routing") };
  };

  it("declares none, and writes nothing, where two directories of the worktree's records name the branch, and where the directory of its name stands already under another branch's routing", async () => {
    const twice = declared([[NAME, BRANCH], ["2-second", BRANCH]]);
    await expect(declaredDirectory(twice.repo, BRANCH, NOW)).rejects.toThrow(new ChainStop(`two directories of the worktree's records name the branch ${BRANCH}`));
    expect([head(twice.repo), status(twice.repo)]).toEqual([twice.at, []]);
    const taken = declared([[NAME, "owlery/another-branch"]]);
    const other = readFileSync(join(taken.repo, DIRECTORY, "routing.md"), "utf8");
    await expect(declaredDirectory(taken.repo, BRANCH, NOW)).rejects.toThrow(new ChainStop(`${DIRECTORY} stands already, and its routing names another branch`));
    expect([readFileSync(join(taken.repo, DIRECTORY, "routing.md"), "utf8"), head(taken.repo), status(taken.repo)]).toEqual([other, taken.at, []]);
  });
});

describe("the orchestrator's judgment of a route left to it", () => {
  const BRANCH = "owlery/cleared-work";
  const ROUTING = `${DIRECTORY}/routing.md`;
  const LEFT = { route: "left" as const, destination: "pull-request" as const, answered: "2026-11-29" };
  const SMALL = { route: "inspection" as const, grounds: "One heading's words change.", look: null, models: [] };
  /** A repository whose `main` holds the records root, on the work item's branch, whose one commit after `main` declares the routing the answer gives. */
  const routed = (answer: typeof LEFT | null = LEFT) => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    write(made.repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
    commitAll(made.repo, "chore: add the place for work records");
    git(made.repo, "checkout", "--quiet", "-b", BRANCH);
    write(made.repo, ROUTING, routingText(NAME, BRANCH, TODAY, null, answer));
    commitAll(made.repo, "chore: declare the work item's routing");
    const place = { worktree: made.repo, branch: BRANCH, directory: join(made.repo, DIRECTORY) };
    const read = () => standingOf(made.repo, place.directory, head(made.repo), "main", "worktree");
    return { repo: made.repo, place, read };
  };
  const judgedAt = (repo: string) => routeRows(git(repo, "show", `HEAD:${ROUTING}`));
  const RECORD = `${DIRECTORY}/decisions.md`;
  const LOOKED = { route: "direct" as const, grounds: "Done is the person's eye: the greeting's words change, and nothing another program reads.", look: "Open `feature.txt` and read the greeting.", models: [] };
  /** Commits a build on the branch, a file outside the work item's directory, and gives the commit. */
  const built = (repo: string): string => {
    write(repo, "feature.txt", "A greeting\n");
    git(repo, "add", "feature.txt");
    git(repo, "commit", "--quiet", "-m", "feat: greet");
    return head(repo);
  };

  it("leaves the person's look as a step `left` in the record, in the commit of the judged routing, where it judges direct on a built branch, and writes no step where nothing is built until a build follows", async () => {
    const { repo, place, read } = routed();
    await recordRouteJudgment(place, await read(), OWL_CHAIN_SKELETON, LOOKED, NOW);
    expect(commitsAfterMain(repo).at(-1)).toEqual({ subject: "chore: record the orchestrator's judgment of the work item's route", body: TRAILER, paths: [ROUTING] });
    expect(judgedAt(repo)).toMatchObject({ review: "straight to the PR", inspection: "none", left: { judged: { read: null } } });
    expect(existsSync(join(repo, RECORD))).toBe(false);

    const build = built(repo);
    const again = await read();
    expect(stepOwed(again)).toEqual({ is: "route", built: true });
    await recordRouteJudgment(place, again, OWL_CHAIN_SKELETON, LOOKED, NOW);
    expect(commitsAfterMain(repo).at(-1)).toEqual({ subject: "chore: record the orchestrator's judgment of the work item's route", body: TRAILER, paths: [RECORD, ROUTING] });
    expect(judgedAt(repo)).toMatchObject({ review: "straight to the PR", inspection: "none", left: { judged: { read: build, grounds: LOOKED.grounds } } });
    const record = readDecisionRecord(git(repo, "show", `HEAD:${RECORD}`));
    expect(record.refusals).toEqual([]);
    expect(record.steps).toMatchObject([{ id: 1, does: "Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs.", how: LOOKED.look, grounds: LOOKED.grounds, by: "orchestrator", state: "left" }]);
    expect(record.steps).toMatchObject([{ id: 1, ...lookStep(LOOKED), state: "left" }]);
    expect(stepOwed(await read())).toEqual({ is: "reviewed", round: 0 });
    expect(git(repo, "status", "--porcelain").trim()).toBe("");
  });

  it("builds the step of a judgment of direct on the record as the worktree holds it, so a word of the person's that no commit holds yet stands under it and the commit carries both", async () => {
    const { repo, place, read } = routed();
    write(repo, RECORD, withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base.", by: "orchestrator" }));
    commitAll(repo, "chore: record a decision");
    built(repo);
    const reversed = withReversal(readFileSync(join(repo, RECORD), "utf8"), 1, "Start from the release branch.");
    write(repo, RECORD, reversed);
    await recordRouteJudgment(place, await read(), OWL_CHAIN_SKELETON, LOOKED, NOW);
    expect(commitsAfterMain(repo).at(-1)?.paths).toEqual([RECORD, ROUTING]);
    const record = readDecisionRecord(git(repo, "show", `HEAD:${RECORD}`));
    expect(record.decisions.map(({ id, state }) => [id, state])).toEqual([[1, { is: "reversed", message: "Start from the release branch." }]]);
    expect(record.steps.map(({ id, state }) => [id, state])).toEqual([[2, "left"]]);
    expect(git(repo, "show", `HEAD:${RECORD}`).startsWith(reversed)).toBe(true);
    expect(git(repo, "status", "--porcelain").trim()).toBe("");
  });

  it("is written into the routing and committed with the records alone, naming nothing built on a branch of records, and the head once a build follows a judgment of the inspection alone, which the order then owes again", async () => {
    const { repo, place, read } = routed();
    // A change of the person's outside the directory is no part of the judgment's commit.
    write(repo, "draft.txt", "Not committed.\n");
    const first = await read();
    expect(stepOwed(first)).toEqual({ is: "route", built: false });
    // A base that names no commit leaves the build unknown, which reads as built.
    expect((await standingOf(repo, place.directory, head(repo), "gone", "worktree")).built).toBe(true);
    await recordRouteJudgment(place, first, OWL_CHAIN_SKELETON, SMALL, NOW);
    expect(commitsAfterMain(repo).slice(1)).toEqual([{ subject: "chore: record the orchestrator's judgment of the work item's route", body: TRAILER, paths: [ROUTING] }]);
    expect(judgedAt(repo)).toMatchObject({ review: "straight to the PR", inspection: "the inspector", left: { judged: { day: TODAY, read: null, by: "orchestrator", grounds: SMALL.grounds } } });
    expect(stepOwed(await read())).toEqual({ is: "gate", round: 0, head: head(repo), check: "broad gate" });

    write(repo, "feature.txt", "A greeting\n");
    git(repo, "add", "feature.txt");
    git(repo, "commit", "--quiet", "-m", "feat: greet");
    const build = head(repo);
    const again = await read();
    expect(stepOwed(again)).toEqual({ is: "route", built: true });
    await recordRouteJudgment(place, again, OWL_CHAIN_SKELETON, { route: "whole", grounds: "The greeting reaches the protocol.", look: null, models: [] }, NOW);
    expect(judgedAt(repo)).toMatchObject({ review: "through the review chain", left: { judged: { read: build, grounds: "The greeting reaches the protocol." } } });
    expect(stepOwed(await read())).toMatchObject({ is: "round", round: 1 });
    expect(git(repo, "status", "--porcelain").trim()).toBe("?? draft.txt");
  });

  it("writes the route question of the batch into the judgment's one commit for a work item made from an issue, its default the judged route and its grounds the judgment's, and none where the head holds no issue's record, where the routing names a framer, where the record holds its batch, and on the judgment made again on a built diff (scenario 3)", async () => {
    const RECORD = `${DIRECTORY}/decisions.md`;
    const issued = (more: (repo: string) => void = () => undefined) => {
      const made = routed();
      write(made.repo, `${DIRECTORY}/issue.md`, "# Issue #7: start from an issue\n");
      more(made.repo);
      commitAll(made.repo, "chore: record the issue");
      return made;
    };
    const { repo, place, read } = issued();
    // It says that its commit holds the question, so its caller says that the route is asked in the batch.
    expect(await recordRouteJudgment(place, await read(), OWL_CHAIN_SKELETON, SMALL, NOW)).toBe(true);
    expect(commitsAfterMain(repo).at(-1)).toEqual({ subject: "chore: record the orchestrator's judgment of the work item's route", body: TRAILER, paths: [RECORD, ROUTING] });
    const record = readDecisionRecord(git(repo, "show", `HEAD:${RECORD}`));
    expect(record.refusals).toEqual([]);
    expect(record.questions.map(({ id, asks, grounds, by, asked, sets, options, default: taken, state }) => ({ id, asks, grounds, by, asked, sets, labels: options.map(({ label }) => label), default: taken, state }))).toEqual([
      { id: 1, asks: "Which route does this work item take?", grounds: SMALL.grounds, by: "orchestrator", asked: "batch", sets: "route", labels: ["Whole Owl Chain", "Inspection only"], default: "Inspection only", state: { is: "open" } },
    ]);
    // The question is open, so the order owes the park before any later step.
    expect(stepOwed(await read())).toEqual({ is: "parked" });

    // The judgment made again on a built diff finds the question answered and asks none again.
    write(repo, RECORD, git(repo, "show", `HEAD:${RECORD}`).replace("state: open", "state: answered\nanswer: Inspection only"));
    commitAll(repo, "chore: record the person's answers");
    write(repo, "feature.txt", "A greeting\n");
    commitAll(repo, "feat: greet");
    const again = await read();
    expect(stepOwed(again)).toEqual({ is: "route", built: true });
    expect(await recordRouteJudgment(place, again, OWL_CHAIN_SKELETON, { route: "whole", grounds: "The greeting reaches the protocol.", look: null, models: [] }, NOW)).toBe(false);
    expect(commitsAfterMain(repo).at(-1)?.paths).toEqual([ROUTING]);
    expect(readDecisionRecord(git(repo, "show", `HEAD:${RECORD}`)).questions.map(({ id, state }) => [id, state.is])).toEqual([[1, "answered"]]);

    for (const [name, more] of [
      ["no issue", null],
      ["a framer", (at: string) => write(at, ROUTING, git(at, "show", `HEAD:${ROUTING}`).replace("| Planning | the session |", "| Planning | framer |"))],
      ["a batch", (at: string) => write(at, RECORD, "```iadd\nbatch: none\ngrounds: Written before.\n```\n")],
      // A routing judged before any batch was written, as by a build before this one, on a branch built since.
      [
        "a judgment before",
        (at: string) => {
          write(at, ROUTING, judgedRoutingText(git(at, "show", `HEAD:${ROUTING}`), SMALL, null, TODAY));
          write(at, "feature.txt", "A greeting\n");
        },
      ],
    ] as const) {
      const other = more === null ? routed() : issued(more);
      const before = existsSync(join(other.repo, RECORD)) ? readFileSync(join(other.repo, RECORD), "utf8") : null;
      const standing = await other.read();
      expect(stepOwed(standing), name).toMatchObject({ is: "route" });
      expect(await recordRouteJudgment(other.place, standing, OWL_CHAIN_SKELETON, SMALL, NOW), name).toBe(false);
      expect(existsSync(join(other.repo, RECORD)) ? readFileSync(join(other.repo, RECORD), "utf8") : null, name).toBe(before);
      expect(commitsAfterMain(other.repo).at(-1)?.paths, name).toEqual([ROUTING]);
    }
  });

  const RECOMMENDED = { ...SMALL, models: [{ stage: "round" as const, model: "sonnet" as const, grounds: "One heading's words change, and the rounds of 2 work items ran on Sonnet.", range: null }] };
  const IN_FORCE = { stages: [{ role: "proofer" as const, stage: "round" as const, model: "opus", from: "workflow" as const }], open: [{ stage: "round" as const, range: null }], record: [], unnamed: 0 };
  /** A work item made from an issue, its routing naming the planning given, with the issue's record committed. */
  const fromIssue = (planning = "the session") => {
    const made = routed();
    write(made.repo, `${DIRECTORY}/issue.md`, "# Issue #7: start from an issue\n");
    write(made.repo, ROUTING, git(made.repo, "show", `HEAD:${ROUTING}`).replace("| Planning | the session |", `| Planning | ${planning} |`));
    commitAll(made.repo, "chore: record the issue");
    return made;
  };

  it("writes under the skeleton inspection-alone the route question of the batch with the routes it holds alone, so the judged inspection alone is its one option (acceptance row 5)", async () => {
    const made = routed();
    write(made.repo, `${DIRECTORY}/issue.md`, "# Issue #7: start from an issue\n");
    commitAll(made.repo, "chore: record the issue");
    const { repo, place, read } = made;
    expect(await recordRouteJudgment(place, await read(), "inspection-alone", SMALL, NOW)).toBe(true);
    const record = readDecisionRecord(git(repo, "show", `HEAD:${DIRECTORY}/decisions.md`));
    expect(record.questions.map(({ options, default: taken }) => ({ labels: options.map(({ label }) => label), default: taken }))).toEqual([{ labels: ["Inspection only"], default: "Inspection only" }]);
  });

  it("asks the judgment for the models, and keeps each recommendation in the judged block with a question of a model after the route question in its one commit, for a work item made from an issue whose record holds no batch; a framer's work item keeps the line for its frame's batch, and the judgment of a work item that names no issue writes none (scenarios 12 and 15)", async () => {
    const { repo, place, read } = fromIssue();
    const base = { named: "main", commit: null, reads: "main", branch: null };
    const listed = await routeStage(place, await read(), base, null, IN_FORCE);
    expect(listed.shown).toContain("\n- `round`, the proofer's: `opus`, the workflow's; it has no range, so the batch asks your choice\n");
    // The stages the prompt listed travel with it to the reading of the answer, and a prompt that lists none gives none (#699, scenario 14).
    expect(listed.open).toEqual(IN_FORCE.open);
    expect(await recordRouteJudgment(place, await read(), OWL_CHAIN_SKELETON, RECOMMENDED, NOW)).toBe(true);
    expect(git(repo, "show", `HEAD:${ROUTING}`)).toContain(`\nrecommends: round sonnet: ${RECOMMENDED.models[0]?.grounds ?? ""}\n`);
    const record = readDecisionRecord(git(repo, "show", `HEAD:${RECORD}`));
    expect(record.refusals).toEqual([]);
    expect(record.questions.map(({ id, asks, grounds, sets, options, default: taken }) => ({ id, asks, grounds, sets, labels: options.map(({ label }) => label), default: taken }))).toEqual([
      { id: 1, asks: "Which route does this work item take?", grounds: SMALL.grounds, sets: "route", labels: ["Whole Owl Chain", "Inspection only"], default: "Inspection only" },
      { id: 2, asks: 'Which model does "Review rounds" run on?', grounds: RECOMMENDED.models[0]?.grounds, sets: "model round", labels: ["Fable", "Opus", "Sonnet", "Haiku"], default: "Sonnet" },
    ]);
    // Once the batch stands, the prompt lists no model.
    const unlisted = await routeStage(place, await read(), base, null, IN_FORCE);
    expect([unlisted.shown.includes("recommend:"), unlisted.open]).toEqual([false, null]);

    const framed = fromIssue("framer");
    await recordRouteJudgment(framed.place, await framed.read(), OWL_CHAIN_SKELETON, RECOMMENDED, NOW);
    expect(git(framed.repo, "show", `HEAD:${ROUTING}`)).toContain("\nrecommends: round sonnet: ");
    expect(existsSync(join(framed.repo, RECORD))).toBe(false);

    const plain = routed();
    expect((await routeStage(plain.place, await plain.read(), base, null, IN_FORCE)).shown).not.toContain("recommend:");
    await recordRouteJudgment(plain.place, await plain.read(), OWL_CHAIN_SKELETON, RECOMMENDED, NOW);
    expect(git(plain.repo, "show", `HEAD:${ROUTING}`)).not.toContain("recommends:");
  });

  it("keeps the model a `Models` row already names for a stage, with neither an `applies:` line nor a question for it, and keeps the `applies:` lines and the `Models` row of a judgment made before the build when it is made again on the built diff (scenarios 12 and 13 of #699)", async () => {
    const RANGED = { ...SMALL, models: [{ stage: "round" as const, model: "fable" as const, grounds: "The rounds weigh a contract.", range: { lowest: "sonnet" as const, highest: "opus" as const } }] };
    const named = fromIssue();
    write(named.repo, ROUTING, git(named.repo, "show", `HEAD:${ROUTING}`).replace("| Branch |", "| Models | round: haiku |\n| Branch |"));
    commitAll(named.repo, "chore: name the round's model");
    await recordRouteJudgment(named.place, await named.read(), OWL_CHAIN_SKELETON, RANGED, NOW);
    const stands = git(named.repo, "show", `HEAD:${ROUTING}`);
    expect([stands.includes("\n| Models | round: haiku |\n"), stands.includes("applies:"), git(named.repo, "show", `HEAD:${RECORD}`).includes("sets: model round")]).toEqual([true, false, false]);

    const { repo, place, read } = fromIssue();
    await recordRouteJudgment(place, await read(), OWL_CHAIN_SKELETON, RANGED, NOW);
    const before = git(repo, "show", `HEAD:${ROUTING}`);
    expect(before).toContain("\n| Models | round: opus |\n");
    expect(before).toContain("\napplies: round opus in place of fable: The rounds weigh a contract.\n");
    write(repo, RECORD, withAnswer(git(repo, "show", `HEAD:${RECORD}`), 1, "Inspection only"));
    commitAll(repo, "chore: answer the batch");
    built(repo);
    expect(stepOwed(await read())).toEqual({ is: "route", built: true });
    await recordRouteJudgment(place, await read(), OWL_CHAIN_SKELETON, SMALL, NOW);
    const again = git(repo, "show", `HEAD:${ROUTING}`);
    expect(again).toContain("\n| Models | round: opus |\n");
    expect(again).toContain("\napplies: round opus in place of fable: The rounds weigh a contract.\n");
    expect(judgedAt(repo)?.left?.judged?.read).not.toBeNull();
  });

  it("lists in the judgment's prompt the earlier work items that hold a `must` finding, read from the commit the standing names", async () => {
    const { repo, place, read } = routed();
    const F = "```";
    const round = ["# Review round 1: an earlier work item", "", `${F}iadd`, "target: 0123abc against main", F, "", "## Findings", "", "### 1. A symptom", "", `${F}iadd`, "severity: must", "location: `pr-check/chain_check.py:40`", "evidence: read `pr-check/chain_check.py:40`", F, ""].join("\n");
    write(repo, "agentory/threads/1700000100-earlier/trail/rounds/round-1.md", round);
    commitAll(repo, "chore: earlier records");
    const prompt = await routeStage(place, await read(), { named: "main", commit: null, reads: "main", branch: null }, null, IN_FORCE);
    expect(prompt.shown).toContain("\nThe earlier work items whose round records hold a `must` finding, each with the files that its `must` findings and their close blocks name:\n- `agentory/threads/1700000100-earlier`: `pr-check/chain_check.py`\n\n");
  });

  it("tells the judgment's prompt whether the commits from the base to the head are small by the count of `Small change` as the head holds the key, with each path it counted outside the tests and the directory and their lines, or why no count stands, and names no count where nothing is built (S8, S9, H5)", async () => {
    const { repo, place, read } = routed();
    const base = { named: "main", commit: null, reads: "main", branch: null };
    const none = { stages: [], open: [], record: [], unnamed: 0 };
    const by = "By the count of `Small change`, as the pull request check makes it, the commits from `main` to the head are";
    expect((await routeStage(place, await read(), base, null, none)).shown).not.toContain("By the count");
    built(repo);
    // A test the key's default globs name is no counted path.
    write(repo, "test/feature.test.ts", "it greets\nand says so\n");
    commitAll(repo, "test: greet");
    expect((await routeStage(place, await read(), base, null, none)).shown).toContain(`\n${by} small: outside the tests and the work item's directory they change \`feature.txt\`, 1 line in all, fewer than the key's bound of 50.\n`);
    write(repo, "other.txt", "Another greeting\n");
    commitAll(repo, "feat: greet twice");
    expect((await routeStage(place, await read(), base, null, none)).shown).toContain(`\n${by} not small: outside the tests and the work item's directory they change \`feature.txt\` and \`other.txt\`, 2 lines in all, where a small change holds one such path or none and fewer lines than the key's bound of 50.\n`);
    write(repo, "agentory/config.json", `${JSON.stringify({ "Small change": { lines: 0 } })}\n`);
    commitAll(repo, "chore: set the bound");
    expect((await routeStage(place, await read(), base, null, none)).shown).toContain(`\n${by} not small: \`Small change\` will not read, so no line is counted: \`lines\` is not a whole number of 1 or more.\n`);
  });

  it("gives the judgment's prompt the order's reading of the build, so a base that names no commit reads as a build in the prompt as in the `read:` line the judgment records", async () => {
    const { repo, place } = routed();
    const standing = await standingOf(repo, place.directory, head(repo), "gone", "worktree");
    expect(standing.built).toBe(true);
    const prompt = await routeStage(place, standing, { named: "gone", commit: null, reads: "main", branch: null }, null, { stages: [], open: [], record: [], unnamed: 0 });
    expect(prompt.shown).toContain("\nThe branch holds a build, and Owlery read no path it changed outside the work item's directory against `gone`: read its commits.\n");
  });

  it("reads a branch whose commits outside the directory set each other back as holding no build, as the prompt reads it, so the judgment of the inspection alone records nothing built and is made again once a build lands", async () => {
    const { repo, place, read } = routed();
    write(repo, "feature.txt", "A greeting\n");
    git(repo, "add", "feature.txt");
    git(repo, "commit", "--quiet", "-m", "feat: greet");
    git(repo, "rm", "--quiet", "feature.txt");
    git(repo, "commit", "--quiet", "-m", "revert: greet");
    const first = await read();
    expect(stepOwed(first)).toEqual({ is: "route", built: false });
    await recordRouteJudgment(place, first, OWL_CHAIN_SKELETON, SMALL, NOW);
    expect(judgedAt(repo)?.left?.judged?.read).toBeNull();
    write(repo, "feature.txt", "A greeting, built\n");
    git(repo, "add", "feature.txt");
    git(repo, "commit", "--quiet", "-m", "feat: greet again");
    expect(stepOwed(await read())).toEqual({ is: "route", built: true });
  });

  it("is refused, with nothing written, where the worktree's head moved after the records were read, as for a second judgment that raced the first, and where the records owe another step", async () => {
    const { repo, place, read } = routed();
    const stale = await read();
    await recordRouteJudgment(place, stale, OWL_CHAIN_SKELETON, SMALL, NOW);
    const at = head(repo);
    await expect(recordRouteJudgment(place, stale, OWL_CHAIN_SKELETON, { route: "whole", grounds: "Raced.", look: null, models: [] }, NOW)).rejects.toThrow(new ChainStop(`the worktree's head moved during the judgment of the route, from ${stale.head.slice(0, 7)} to ${at.slice(0, 7)}, so the judgment read another tree than the one it would be written on`));
    await expect(recordRouteJudgment(place, await read(), OWL_CHAIN_SKELETON, { route: "whole", grounds: "Again.", look: null, models: [] }, NOW)).rejects.toThrow(new ChainStop("the records owe another step than the orchestrator's judgment of the route, so its answer is not written"));
    expect(head(repo)).toBe(at);
    expect(judgedAt(repo)?.left?.judged?.grounds).toBe(SMALL.grounds);

    const person = routed(null);
    expect(await person.read()).toMatchObject({ left: null, built: false });
    await expect(recordRouteJudgment(person.place, await person.read(), OWL_CHAIN_SKELETON, SMALL, NOW)).rejects.toThrow(new ChainStop("the records owe another step than the orchestrator's judgment of the route, so its answer is not written"));
    expect(git(person.repo, "status", "--porcelain").trim()).toBe("");
  });

  it("is refused, with the routing as the person left it, where the worktree's routing holds an edit no commit holds: the person steps in by such an edit", async () => {
    const { repo, place, read } = routed();
    const stepped = git(repo, "show", `HEAD:${ROUTING}`).replace("| Review | through the review chain |", "| Review | straight to the PR |");
    write(repo, ROUTING, stepped);
    const at = head(repo);
    await expect(recordRouteJudgment(place, await read(), OWL_CHAIN_SKELETON, SMALL, NOW)).rejects.toThrow(new ChainStop(`${ROUTING} holds a change no commit holds, so the orchestrator's judgment is not written over it`));
    expect(head(repo)).toBe(at);
    expect(readFileSync(join(repo, ROUTING), "utf8")).toBe(stepped);
    // An edit saved while the commit waits for the worktree's turn is read again in that turn, and is neither written over nor committed (round 1, finding 4).
    const late = routed();
    const waited = late.place.worktree;
    const before = head(waited);
    const saved = git(waited, "show", `HEAD:${ROUTING}`).replace("| Review | through the review chain |", "| Review | straight to the PR |");
    const turn = <T,>(act: () => Promise<T>): Promise<T> => {
      write(waited, ROUTING, saved);
      return act();
    };
    await expect(recordRouteJudgment(late.place, await late.read(), OWL_CHAIN_SKELETON, SMALL, NOW, undefined, turn)).rejects.toThrow(new ChainStop(`${ROUTING} holds a change no commit holds, so the orchestrator's judgment is not written over it`));
    expect(head(waited)).toBe(before);
    expect(readFileSync(join(waited, ROUTING), "utf8")).toBe(saved);
  });

  describe("one an earlier run left in the worktree", () => {
    const SUBJECT = "chore: record the orchestrator's judgment of the work item's route";
    type Made = ReturnType<typeof routed>;
    /** Has a signing program refuse the commit of the judgment given, so it stands written, and gives the two files as the worktree then holds them. */
    const leaves = async (made: Made, judged: Parameters<typeof recordRouteJudgment>[3]) => {
      refuseOnce(made.repo, SUBJECT);
      await expect(recordRouteJudgment(made.place, await made.read(), OWL_CHAIN_SKELETON, judged, NOW)).rejects.toThrow("was written and not committed: error: the signer refuses");
      const text = (path: string): string | null => (existsSync(join(made.repo, path)) ? readFileSync(join(made.repo, path), "utf8") : null);
      return { routing: text(ROUTING), record: text(RECORD) };
    };
    /** Takes the record of decisions back out of the worktree, as an end between the writes of the two files leaves it. */
    const cutsRecord = ({ repo }: Made): void => rmSync(join(repo, RECORD));
    const recordAt = (repo: string) => readDecisionRecord(git(repo, "show", `HEAD:${RECORD}`));
    /** Commits the worktree's `routing.md` alone, as a person or a branch's new name does. */
    const taken = ({ repo }: Made): void => void git(repo, "commit", "--quiet", "-m", "chore: another commit", "--", ROUTING);
    const OWES = "chore: record what the judgment of the work item's route asks the person";
    /** What the judgment at the head still owes the record of a work item in a request, or in none, committed or found owed nothing. */
    const owes = async (made: Made, requested = true): Promise<boolean> => commitRouteOwes(made.place, await made.read(), OWL_CHAIN_SKELETON, requested);

    it("is committed as it stands, once and with no second question or step, and none is found after it or where none was left (#1941 S1)", async () => {
      const issue = fromIssue();
      expect(await commitLeftRoute(issue.place, await issue.read(), OWL_CHAIN_SKELETON)).toBeNull();
      const asked = await leaves(issue, RECOMMENDED);
      // The order reads the question in the worktree and parks, so the commit is asked at the standing the judgment was asked at.
      const at = { ...(await issue.read()), openQuestion: false };
      expect(await commitLeftRoute(issue.place, at, OWL_CHAIN_SKELETON)).toEqual({ route: "inspection", asked: false });
      expect(commitsAfterMain(issue.repo).at(-1)).toEqual({ subject: SUBJECT, body: TRAILER, paths: [RECORD, ROUTING] });
      expect([git(issue.repo, "show", `HEAD:${ROUTING}`), git(issue.repo, "show", `HEAD:${RECORD}`), status(issue.repo)]).toEqual([asked.routing, asked.record, []]);
      expect(await commitLeftRoute(issue.place, { ...at, head: head(issue.repo) }, OWL_CHAIN_SKELETON)).toBeNull();

      const looks = routed();
      built(looks.repo);
      const step = await leaves(looks, LOOKED);
      expect(await commitLeftRoute(looks.place, await looks.read(), OWL_CHAIN_SKELETON)).toEqual({ route: "direct", asked: false });
      expect([git(looks.repo, "show", `HEAD:${ROUTING}`), git(looks.repo, "show", `HEAD:${RECORD}`)]).toEqual([step.routing, step.record]);
    });

    it("is committed with the questions of the batch where the end came before they were written, after which the order parks (#1941 S7)", async () => {
      const made = fromIssue();
      const { record } = await leaves(made, RECOMMENDED);
      cutsRecord(made);
      expect(await commitLeftRoute(made.place, await made.read(), OWL_CHAIN_SKELETON)).toEqual({ route: "inspection", asked: true });
      expect(commitsAfterMain(made.repo).at(-1)?.paths).toEqual([RECORD, ROUTING]);
      expect(git(made.repo, "show", `HEAD:${RECORD}`)).toBe(record);
      expect(recordAt(made.repo).questions).toHaveLength(2);
      expect(stepOwed(await made.read())).toEqual({ is: "parked" });
      // A framer's work item owes no question, since its frame writes the batch.
      const framed = fromIssue("framer");
      await leaves(framed, RECOMMENDED);
      expect(await commitLeftRoute(framed.place, await framed.read(), OWL_CHAIN_SKELETON)).toEqual({ route: "inspection", asked: false });
      expect(commitsAfterMain(framed.repo).at(-1)?.paths).toEqual([ROUTING]);
    });

    it("is committed with a step to look at the change, on the judgment's grounds, where a judgment of direct on a built branch lost its own (#1941 S7)", async () => {
      const made = routed();
      built(made.repo);
      await leaves(made, LOOKED);
      cutsRecord(made);
      expect(await commitLeftRoute(made.place, await made.read(), OWL_CHAIN_SKELETON)).toEqual({ route: "direct", asked: false });
      expect(recordAt(made.repo).steps).toMatchObject([{ id: 1, ...lookStep(LOOKED), how: expect.stringContaining("Read what the branch changes against its base") as string, state: "left" }]);
      expect([stepOwed(await made.read()), status(made.repo)]).toEqual([{ is: "reviewed", round: 0 }, []]);
    });

    it("is committed where it was made with nothing built and the branch holds a build since, and the order then owes the judgment on the built diff (#1941 S9)", async () => {
      const made = routed();
      const { routing } = await leaves(made, LOOKED);
      built(made.repo);
      expect(await commitLeftRoute(made.place, await made.read(), OWL_CHAIN_SKELETON)).toEqual({ route: "direct", asked: false });
      expect([git(made.repo, "show", `HEAD:${ROUTING}`), existsSync(join(made.repo, RECORD))]).toEqual([routing, false]);
      expect(stepOwed(await made.read())).toEqual({ is: "route", built: true });
    });

    it("is neither committed nor written over where a person edited it, before the chain looks or while its commit waits for the worktree's turn (#1941 S4, S5)", async () => {
      const says = `${ROUTING} holds a change no commit holds, so the orchestrator's judgment is not written over it`;
      const early = routed();
      const at = head(early.repo);
      const byHand = ((await leaves(early, SMALL)).routing ?? "").replace("| Merge | the person |", "| Merge | Owlery |");
      write(early.repo, ROUTING, byHand);
      await expect(commitLeftRoute(early.place, await early.read(), OWL_CHAIN_SKELETON)).rejects.toThrow(new ChainStop(says));
      expect([head(early.repo), readFileSync(join(early.repo, ROUTING), "utf8")]).toEqual([at, byHand]);

      const late = routed();
      built(late.repo);
      const before = head(late.repo);
      await leaves(late, LOOKED);
      cutsRecord(late);
      const turn = <T,>(act: () => Promise<T>): Promise<T> => {
        write(late.repo, ROUTING, byHand);
        return act();
      };
      await expect(commitLeftRoute(late.place, await late.read(), OWL_CHAIN_SKELETON, turn)).rejects.toThrow(new ChainStop(says));
      expect([head(late.repo), readFileSync(join(late.repo, ROUTING), "utf8"), existsSync(join(late.repo, RECORD))]).toEqual([before, byHand, false]);
    });

    it("is somebody else's where Owlery holds nothing of it, and Owlery holds one from before the routing is written until its commit stands (#2037 S17)", async () => {
      const says = `${ROUTING} holds a change no commit holds, so the orchestrator's judgment is not written over it`;
      const made = routed();
      const held = await judgmentWaitsFile(made.repo);
      const { routing } = await leaves(made, SMALL);
      const kept = readFileSync(held, "utf8");
      expect([kept.includes(SMALL.grounds), kept.includes("# Routing"), status(made.repo)]).toEqual([true, false, [` M ${ROUTING}`]]);
      const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
      cleanups.push(() => log.mockRestore());
      for (const none of [null, "{", JSON.stringify({ ...(JSON.parse(kept) as object), form: 2 }), "null"]) {
        if (none === null) rmSync(held);
        else writeFileSync(held, none);
        await expect(leftRoute(made.place, await made.read()), String(none)).rejects.toThrow(new ChainStop(says));
      }
      expect(log).toHaveBeenCalledTimes(3);
      expect(log.mock.calls.every(([said]) => String(said).startsWith(`what ${made.repo} holds of a judgment of the route was not read: `))).toBe(true);
      writeFileSync(held, kept);
      expect(await commitLeftRoute(made.place, await made.read(), OWL_CHAIN_SKELETON)).toEqual({ route: "inspection", asked: false });
      expect([existsSync(held), git(made.repo, "show", `HEAD:${ROUTING}`)]).toEqual([false, routing]);

      // A judgment whose first commit stands leaves nothing held, and neither does one another commit took: the same words over the head of then are somebody else's.
      const stood = routed();
      await recordRouteJudgment(stood.place, await stood.read(), OWL_CHAIN_SKELETON, SMALL, NOW);
      expect(existsSync(await judgmentWaitsFile(stood.repo))).toBe(false);
      const other = routed();
      await leaves(other, SMALL);
      taken(other);
      const again = routingText(NAME, BRANCH, "2026-12-01", null, { ...LEFT, answered: "2026-12-01" });
      write(other.repo, ROUTING, again);
      commitAll(other.repo, "chore: leave the route to the orchestrator again");
      write(other.repo, ROUTING, judgedRoutingText(again, SMALL, null, TODAY));
      await expect(leftRoute(other.place, await other.read())).rejects.toThrow(new ChainStop(says));
    });

    it("has its questions of the batch written and committed once another commit took it to the head without them, after which the order parks, and none where the record holds a batch, a framer writes it or no issue made the work item (#1959, J2)", async () => {
      const made = fromIssue();
      const { record } = await leaves(made, RECOMMENDED);
      cutsRecord(made);
      // Nothing is owed of the head while no commit holds the judgment.
      expect(await owes(made)).toBe(false);
      taken(made);
      expect(await owes(made)).toBe(true);
      expect(commitsAfterMain(made.repo).at(-1)).toEqual({ subject: OWES, body: TRAILER, paths: [RECORD] });
      expect(isRecordSubject(OWES)).toBe(true);
      expect(git(made.repo, "show", `HEAD:${RECORD}`)).toBe(record);
      expect(stepOwed(await made.read())).toEqual({ is: "parked" });
      const answered = commitsAfterMain(made.repo).length;
      write(made.repo, RECORD, withAnswer(withAnswer(record ?? "", 1, "Inspection only"), 2, "Sonnet"));
      expect([(await made.read()).openQuestion, await owes(made), commitsAfterMain(made.repo).length]).toEqual([false, false, answered]);

      const framed = fromIssue("framer");
      const alone = routed();
      const batched = fromIssue();
      for (const each of [framed, alone, batched]) {
        await leaves(each, SMALL);
        if (each === batched) write(each.repo, RECORD, "```iadd\nbatch: none\ngrounds: Written before.\n```\n");
        taken(each);
        expect(await owes(each)).toBe(false);
      }
    });

    it("has its step to look at the change committed once another commit took it to the head without the step, written where the worktree's record lacks it and as it stands where only a commit does, and none where the head holds one, taken or not, or nothing was built (#1959, J3)", async () => {
      const made = routed();
      built(made.repo);
      await leaves(made, LOOKED);
      cutsRecord(made);
      taken(made);
      expect(await owes(made)).toBe(true);
      expect(commitsAfterMain(made.repo).at(-1)).toEqual({ subject: OWES, body: TRAILER, paths: [RECORD] });
      expect(recordAt(made.repo).steps).toMatchObject([{ id: 1, ...lookStep(LOOKED), how: expect.stringContaining("Read what the branch changes against its base") as string, state: "left" }]);
      expect([await owes(made), stepOwed(await made.read())]).toEqual([false, { is: "reviewed", round: 0 }]);
      write(made.repo, RECORD, withStepTaken(readFileSync(join(made.repo, RECORD), "utf8"), 1));
      commitAll(made.repo, "chore: record that the person took step 1");
      expect(await owes(made)).toBe(false);

      const written = routed();
      built(written.repo);
      const { record } = await leaves(written, LOOKED);
      taken(written);
      expect(await owes(written)).toBe(true);
      expect([git(written.repo, "show", `HEAD:${RECORD}`), status(written.repo)]).toEqual([record, []]);

      const unbuilt = routed();
      await leaves(unbuilt, LOOKED);
      taken(unbuilt);
      expect(await owes(unbuilt)).toBe(false);
    });

    it("is committed where the head owes the ruling on a stage's question too, and still waits for the judgment on the built diff that is owed after that ruling (#1969)", async () => {
      const asks = ({ repo }: Made): void => {
        write(repo, RECORD, withStageQuestion("", { asks: "Which store holds the drafts?", grounds: "The frame names none.", by: "crafter", at: { stage: "build", number: 1 }, options: [], default: null }));
        commitAll(repo, "chore: record a question of a stage");
      };
      for (const again of [false, true]) {
        const made = again ? fromIssue() : routed();
        if (!again) built(made.repo);
        await leaves(made, again ? RECOMMENDED : LOOKED);
        cutsRecord(made);
        taken(made);
        if (again) built(made.repo);
        asks(made);
        const standing = await made.read();
        expect([stepOwed(standing).is, stepOwed({ ...standing, unruledQuestions: [] }).is], String(again)).toEqual(["ruling", again ? "route" : "reviewed"]);
        expect(await owes(made), String(again)).toBe(!again);
        const { questions, steps } = recordAt(made.repo);
        expect([questions.length, steps.length], String(again)).toEqual([0, again ? 0 : 1]);
      }
    });

    it("has no question written for a work item in no request, whose questions no screen shows, and still has its step to look at the change (#1959, round 1 finding 1)", async () => {
      const made = fromIssue();
      built(made.repo);
      await leaves(made, LOOKED);
      cutsRecord(made);
      taken(made);
      expect(await owes(made, false)).toBe(true);
      expect([recordAt(made.repo).questions, recordAt(made.repo).steps.length, status(made.repo)]).toEqual([[], 1, []]);
      expect(await owes(made, false)).toBe(false);
    });

    it("has both committed together for a judgment of direct of a work item made from an issue, the questions alone where the record holds the step, and nothing at the step `route`, whose judgment comes first (#1959, J3)", async () => {
      const both = fromIssue();
      built(both.repo);
      await leaves(both, LOOKED);
      cutsRecord(both);
      taken(both);
      expect(await owes(both)).toBe(true);
      expect([recordAt(both.repo).questions.length, recordAt(both.repo).steps.length, status(both.repo)]).toEqual([1, 1, []]);

      const again = fromIssue();
      await leaves(again, SMALL);
      cutsRecord(again);
      built(again.repo);
      taken(again);
      expect([stepOwed(await again.read()), await owes(again)]).toEqual([{ is: "route", built: true }, false]);
    });
  });
});

describe("the frame's commit, its prompt and the reframe (#52, #55)", () => {
  const HEAD = "c".repeat(40);
  const NOTHING: Standing = { rounds: [], openQuestion: false, unruledQuestions: [], reversals: [], head: HEAD, base: "main", baseHead: null, partHead: null, changed: [], resolved: [], recordsOnly: [], count: null, directory: DIRECTORY, checks: [{ name: "broad gate", command: { config: "Broad gate" } }], beyond: [], gateCommit: null, sinceGate: [], droppedSinceGate: [], testRunner: null, testRunnerUnread: null, inspected: null, gateInputUnread: null, verdicts: [], clearedCommit: null, verdictCommit: null, sinceCleared: null, review: "through the review chain", inspection: "the inspector", left: null, planning: null, implementation: null, phases: null, framed: false, folds: [], reframed: [], converged: [], unconverged: [], settlements: [], shoulds: [], weighings: [], atThird: [], unruled: false, carried: [], built: false, comments: null, batchesAfter: [], failures: [], failuresAfter: [] };
  /** The routing a first start writes, with `Planning` `framer`, as the handover to the daemon's chain writes it. */
  const framerRouting = (branch: string): string => routingText(NAME, branch, TODAY).replace("| Planning | the session |", "| Planning | framer |");
  /** The design a framer writes, with its mark as its last line unless `mark` gives another. */
  const design = (mark = "Framed 2026-11-29 by framer, before the build."): string => `# Design: cleared work\n\n## Rule changes\n\n- nothing\n  why: the work changes no rule.\n\n${mark}\n`;
  const FRAME = { "design.md": design(), "plan.md": "# Implementation Plan: cleared work\n", "questions.md": "# Questions for the planner: cleared work\n" };
  /** A repository on `main` whose one commit after its first holds the routing given and the record of the issue #52 it was picked from, as a handover leaves a work item that names a framer, with the frame's files given written and not committed. It gives the stage's place, the standing it reads and the commit. */
  const handedOver = (routing: string, frame: Record<string, string>, issue = "# Issue #52: a role session frames the work\n") => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const worktree = made.repo;
    write(worktree, `${DIRECTORY}/routing.md`, routing);
    write(worktree, `${DIRECTORY}/issue.md`, issue);
    const at = commitAll(worktree, "chore: declare the routing of the work item made from issue #52, and record the issue");
    for (const [file, text] of Object.entries(frame)) write(worktree, `${DIRECTORY}/frame/${file}`, text);
    return { worktree, at, place: { worktree, branch: "main", directory: join(worktree, DIRECTORY) }, given: { ...NOTHING, head: at, planning: "framer" as const } };
  };

  it("commits with the frame of a work item made from an issue its batch, a question for each open row of frame/questions.md a person answers; a row that does not read refuses the frame with its line, and the files stay as the next stage's draft (scenario 3)", async () => {
    const table = (row: string): string => `# Questions for the planner: cleared work\n\n| # | Question | Who can answer | Options & what each implies | Default until answered | Status |\n|---|---|---|---|---|---|\n${row}\n`;
    const asked = handedOver(framerRouting("main"), { ...FRAME, "questions.md": table("| Q1 | Does the screen keep a draft? | a person | (a) No. (b) Yes. | (a) | open |") });
    await recordFrame(asked.place, asked.given);
    expect(git(asked.worktree, "show", "--name-only", "--format=%s%n%b", "HEAD").trim().split("\n").filter(Boolean)).toEqual(["chore: record the frame of the work item", TRAILER, `${DIRECTORY}/decisions.md`, `${DIRECTORY}/frame/design.md`, `${DIRECTORY}/frame/plan.md`, `${DIRECTORY}/frame/questions.md`]);
    expect(git(asked.worktree, "show", `HEAD:${DIRECTORY}/decisions.md`)).toContain(["question: 1", "asks: Does the screen keep a draft?", "grounds: (a) No. (b) Yes.", "by: framer", "asked: batch", "option: `Default` (a)", "default: `Default`", "state: open"].join("\n"));
    expect(status(asked.worktree)).toEqual([]);

    const torn = handedOver(framerRouting("main"), { ...FRAME, "questions.md": table("| Q1 | Does the screen keep a draft? | a person | (a) | open |") });
    await expect(recordFrame(torn.place, torn.given)).rejects.toThrow(`${DIRECTORY}/frame/questions.md does not give the batch its questions: line 5 holds 5 cells, and the table's head 6`);
    expect(head(torn.worktree)).toBe(torn.at);
    expect(status(torn.worktree)).toEqual(["design.md", "plan.md", "questions.md"].map((file) => `?? ${DIRECTORY}/frame/${file}`));
  });

  it("refuses, with nothing committed and the files left as the next stage's draft, a frame whose plan holds a block of prerequisites that does not read, one that names work where the plan's reader passes it by (#2059 S11), a second block, or a block that names the issue of the head's issue record, each with the plan's path and the line; and commits a plan whose block names other issues, or that quotes a block (P1 of #917)", async () => {
    const record = issueRecordText({ number: 52, url: "https://github.com/owner/repo/issues/52", title: "A role session frames the work", state: "open", labels: [], assignees: [], updatedAt: "", body: "", author: null, createdAt: "2026-11-29T10:00:00Z", comments: [] }, NOW);
    const plan = (...lines: string[]): string => ["# Implementation Plan: cleared work", "", "## Overlap with the release", "", ...lines, ""].join("\n");
    const refused = async (text: string): Promise<string> => {
      const { worktree, at, place, given } = handedOver(framerRouting("main"), { ...FRAME, "plan.md": text }, record);
      try {
        await recordFrame(place, given);
      } catch (error) {
        expect([head(worktree), status(worktree)]).toEqual([at, ["design.md", "plan.md", "questions.md"].map((file) => `?? ${DIRECTORY}/frame/${file}`)]);
        return `${error instanceof ChainStop ? "ChainStop" : "Error"}: ${error instanceof Error ? error.message : String(error)}`;
      }
      return "committed";
    };
    const says = (line: number, why: string): string => `ChainStop: ${DIRECTORY}/frame/plan.md does not name the work its build waits for: line ${String(line)}: ${why}`;
    expect(await refused(plan("```iadd", "build-after: 12", "```"))).toBe(says(6, "`build-after: 12` does not read whole as `build-after: <value>`: it is `none`, or one issue or more, each written `#<N>` with `<N>` a whole number from 1 with no leading zero and at most 15 digits, separated by single spaces"));
    expect(await refused(plan("```iadd", "build-after: #12", "```", "", "```iadd", "build-after: #3", "```"))).toBe(says(9, "a second `build-after:` block, where the plan holds one and the first stands at line 5"));
    expect(await refused(plan("```iadd", "build-after: #12 #52", "```"))).toBe(says(6, "the block names #52, the work item's own issue, and a work item is not built after itself"));
    expect(await refused(plan("- It waits:", "", "  ```aicd", "  build-after: #12", "  ```"))).toMatch(new RegExp(`^${says(7, "the block that names it stands where Owlery does not read it, and the build would start without that work: ")}`, "u"));
    expect(await refused(plan("```iadd", "build-after: #12 #3", "```"))).toBe("committed");
    expect(await refused(plan("````markdown", "```aicd", "build-after: #12", "```", "````"))).toBe("committed");
  });

  it("refuses the frame of a work item whose judged routing holds a `recommends:` line a hand wrote that names no stage after the batch, with a sentence that names the routing and its line, and commits nothing (#129, round 1 finding 4)", async () => {
    // The route was left to the orchestrator, which judged it and recommended a model for the rounds; a hand then moved the recommendation to the frame.
    const left = routingText(NAME, "main", TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }).replace("| Planning | the session |", "| Planning | framer |");
    const judged = judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, TODAY, [{ stage: "round", model: "sonnet", grounds: "Small." }]).replace("recommends: round sonnet", "recommends: frame opus");
    const { worktree, at, place, given } = handedOver(judged, FRAME);
    const line = judged.split("\n").findIndex((each) => each.startsWith("recommends:")) + 1;
    await expect(recordFrame(place, given)).rejects.toThrow(new ChainStop(`${DIRECTORY}/routing.md does not give the batch its questions of a model: line ${String(line)} of the routing recommends a model for \`frame\`, and the orchestrator recommends one for a stage of build, round, fix-pass, inspection or judgment`));
    expect(head(worktree)).toBe(at);
    expect(status(worktree)).toEqual(["design.md", "plan.md", "questions.md"].map((file) => `?? ${DIRECTORY}/frame/${file}`));
  });

  it("refuses, with nothing committed, a frame whose mark names another party, one with no mark under its Reframed lines, one that lacks frame/plan.md, one beside a change outside the frame/ folder, and one whose head moved, each with the sentence that names which; and commits a frame whose mark stands above its Reframed lines, with the record of decisions beside it (scenario 5)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const worktree = made.repo;
    write(worktree, `${DIRECTORY}/routing.md`, framerRouting("main"));
    const at = commitAll(worktree, "chore: declare the routing");
    const place = { worktree, branch: "main", directory: join(worktree, DIRECTORY) };
    const given: Standing = { ...NOTHING, head: at, planning: "framer" };
    const frame = (more: Record<string, string> = {}): void => {
      for (const [file, text] of Object.entries({ ...FRAME, ...more })) write(worktree, `${DIRECTORY}/frame/${file}`, text);
    };
    const refusal = async (): Promise<string> => {
      try {
        await recordFrame(place, given);
        return "committed";
      } catch (error) {
        return `${error instanceof ChainStop ? "ChainStop" : "Error"}: ${error instanceof Error ? error.message : String(error)}`;
      }
    };
    frame({ "design.md": design("Framed 2026-11-29 by the session, before the build.") });
    expect(await refusal()).toBe(`ChainStop: ${DIRECTORY}/frame/design.md's mark names the session, and the routing names the framer as the work item's planner`);
    frame({ "design.md": `${design("Reframed 2026-11-30 by framer, after round 1.")}` });
    expect(await refusal()).toBe(`ChainStop: ${DIRECTORY}/frame/design.md does not end with the framer's mark, \`Framed <date> by framer, before the build.\``);
    frame();
    rmSync(join(worktree, DIRECTORY, "frame", "plan.md"));
    expect(await refusal()).toBe(`ChainStop: the frame stage left no ${DIRECTORY}/frame/plan.md`);
    frame();
    write(worktree, "src/a.ts", "export {};\n");
    expect(await refusal()).toBe("ChainStop: the worktree holds a change no commit holds outside the frame/ folder, at src/a.ts");
    rmSync(join(worktree, "src"), { recursive: true });
    // No refusal so far committed anything.
    expect(head(worktree)).toBe(at);
    write(worktree, "notes.txt", "moved\n");
    git(worktree, "add", "notes.txt");
    git(worktree, "commit", "--quiet", "-m", "chore: move the head");
    expect(await refusal()).toBe(`ChainStop: the worktree's head moved during the frame stage, from ${at.slice(0, 7)} to ${head(worktree).slice(0, 7)}, so the frame stands on another tree than the one its prompt named`);
    git(worktree, "reset", "--quiet", "--hard", at);
    frame({ "design.md": `${design()}\nReframed 2026-11-30 by framer, after round 1.\n` });
    write(worktree, `${DIRECTORY}/decisions.md`, "# Decisions\n");
    expect(await refusal()).toBe("committed");
    // The head holds no issue's record, so the work item was handed over in no request, and its frame writes no batch.
    expect(git(worktree, "show", `HEAD:${DIRECTORY}/decisions.md`)).toBe("# Decisions\n");
    expect(git(worktree, "show", "--name-only", "--format=%s%n%b", "HEAD").trim().split("\n").filter(Boolean)).toEqual(["chore: record the frame of the work item", TRAILER, `${DIRECTORY}/decisions.md`, `${DIRECTORY}/frame/design.md`, `${DIRECTORY}/frame/plan.md`, `${DIRECTORY}/frame/questions.md`]);
    expect(status(worktree)).toEqual([]);
  });

  it("commits a reframe after a round only where the design holds a `Reframed` line by the framer after that round under its mark, with a subject of its own (#55, Scope item 7)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const worktree = made.repo;
    write(worktree, `${DIRECTORY}/routing.md`, framerRouting("main"));
    for (const [file, text] of Object.entries(FRAME)) write(worktree, `${DIRECTORY}/frame/${file}`, text);
    const at = commitAll(worktree, "chore: declare the routing and frame the work item");
    const place = { worktree, branch: "main", directory: join(worktree, DIRECTORY) };
    const given: Standing = { ...NOTHING, head: at, planning: "framer", framed: true };
    const reframe = async (foot: string): Promise<string> => {
      write(worktree, `${DIRECTORY}/frame/design.md`, `${design()}${foot}`);
      try {
        await recordFrame(place, given, undefined, undefined, 1);
        return "committed";
      } catch (error) {
        return `${error instanceof ChainStop ? "ChainStop" : "Error"}: ${error instanceof Error ? error.message : String(error)}`;
      }
    };
    const missing = `ChainStop: ${DIRECTORY}/frame/design.md holds no \`Reframed <date> by framer, after round 1.\` line under the framer's mark, so the reframe after round 1 is not committed`;
    expect(await reframe("")).toBe(missing);
    expect(await reframe("Reframed 2026-12-01 by framer, after round 2.\n")).toBe(missing);
    expect(await reframe("Reframed 2026-12-01 by the session, after round 1.\n")).toBe(missing);
    expect(head(worktree)).toBe(at);
    expect(await reframe("Reframed 2026-12-01 by framer, after round 1.\n")).toBe("committed");
    expect(git(worktree, "show", "--name-only", "--format=%s%n%b", "HEAD").trim().split("\n").filter(Boolean)).toEqual([reframeSubject(1), TRAILER, `${DIRECTORY}/frame/design.md`]);
    expect([reframeSubject(1), isRecordSubject(reframeSubject(3))]).toEqual(["chore: record the reframe after round 1", true]);
  });

  it("gives the reframe its prompt for the fold, and starts no framer where the worktree holds a change no commit holds outside the frame/ folder that the reframe's commit would refuse (#55, Scope item 7)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const worktree = made.repo;
    write(worktree, `${DIRECTORY}/routing.md`, framerRouting("main"));
    const at = commitAll(worktree, "chore: declare the routing");
    const place = { worktree, branch: "main", directory: join(worktree, DIRECTORY) };
    const given: Standing = { ...NOTHING, head: at, planning: "framer", framed: true };
    const fold = { round: 2, findings: [1], grounds: "Finding 1 needs a record the frame does not hold." };
    expect((await reframeStage(place, given, fold)).shown).toBe(reframePrompt({ round: 2, worktree, directory: DIRECTORY, findings: [1], grounds: fold.grounds }).shown);
    write(worktree, "src/a.ts", "export {};\n");
    await expect(reframeStage(place, given, fold)).rejects.toThrow("the worktree holds a change no commit holds outside the frame/ folder, at src/a.ts");
    // Of a new file in a submodule the sentence gives the command that has the chain pass over it (C1 of #2066).
    rmSync(join(worktree, "src"), { recursive: true });
    adds(worktree, library(cleanups));
    put(worktree, "sub/x.o");
    await expect(reframeStage(place, given, fold)).rejects.toThrow("outside the frame/ folder, at sub/x.o. It stands in the submodule sub: commit it there. Or run `git config submodule.sub.ignore untracked`, and ");
  });
});
