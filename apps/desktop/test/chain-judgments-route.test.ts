// layer: pty
// A work item's chain whose route is left to the orchestrator: the judgment
// of the route as it is written into the records, and the chain that runs
// the route it judged. Every session runs on the fake adapter, on a
// temporary repository, and no case starts an agent.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { lookStep, routeJudgedSays } from "../src/daemon/chain/judgments";
import { judgedRoutingText, routingText } from "../src/daemon/chain/routing";
import { ChainStop, reviewedSays } from "../src/daemon/chain/says";
import { standingOf } from "../src/daemon/chain/standing";
import { stepOwed } from "../src/daemon/chain/step";
import { readDecisionRecord, withAnswer, withDecision, withReversal } from "../src/daemon/decision-record-text";
import { routeRows } from "../src/daemon/routing-declaration";
import { recordRouteJudgment, routeStage } from "../src/daemon/stages-before-build";
import type { Chain } from "../src/shared/protocol-chain";
import { MARKER } from "../src/shared/protocol-repository";
import { OWL_CHAIN_SKELETON } from "../src/shared/protocol-skeletons";
import { judges, noted, roles } from "./chain-roles";
import { stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, TRAILER, commitAll, commitsAfterMain, head, write } from "./chain-work-item";
import { branchOf, git, temporaryRepository } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));

// Each chain is some tens of git commands and three or more sessions, beside the rest of the suite.
describe("a work item's chain", { timeout: 60_000 }, () => {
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
      expect(record.steps).toEqual([{ id: 1, does: "Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs.", how: LOOKED.look, grounds: LOOKED.grounds, by: "orchestrator", state: "left" }]);
      expect(record.steps).toEqual([{ id: 1, ...lookStep(LOOKED), state: "left" }]);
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
  });

  describe("a chain whose route is left to the orchestrator", () => {
    const ROUTING = `${DIRECTORY}/routing.md`;
    const answerOf = (route: string) => (prompt: string): string => (prompt.startsWith("The judgment of the route") ? `I read the issue and the diff.\n\n\`\`\`iadd\nroute: ${route}\ngrounds: One file's greeting changes.\n\`\`\`\n` : judges(prompt));
    /** The work item `Cleared work` on the fake adapter whose orchestrator names the route given, its routing left to the orchestrator and committed, with `before` run on its worktree first. */
    const left = async (route: string, before: (worktree: string) => void = () => undefined) => {
      const noting = noted(roles({ orchestrator: answerOf(route) }));
      const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: noting.adapter });
      const a = stood.workItems[0]!;
      before(a.worktree);
      write(a.worktree, ROUTING, routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }));
      const routed = commitAll(a.worktree, "chore: declare the work item's routing");
      expect(await stood.c.startChain(a.id)).toBe("done");
      return { ...stood, a, routed, started: noting.started };
    };
    const stagesOf = (chain: Chain): [string, number, string][] => chain.stages.map(({ kind, round, state }) => [kind, round, state]);

    it("runs the judgment of the route first on a built branch, and under the inspection alone writes the judged routing, then the broad gate and the inspection with no round, and the chain clears", async () => {
      const { c, a, routed, started } = await left("inspection");
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain)).toEqual([["route", 0, "finished"], ["gate", 0, "finished"], ["inspection", 0, "finished"], ["pull-request", 0, "finished"]]);
      expect(started.map(({ role }) => role?.role)).toEqual(["orchestrator", "inspector"]);
      const prompt = started[0]?.prompt ?? "";
      expect(prompt.split("\n")[0]).toBe(`The judgment of the route of the work item \`${NAME}\`, in its worktree \`${a.worktree}\`. Every path below is from that worktree's top.`);
      expect(prompt).toContain("\n- The issue: the work item names none, so no issue's text is among what you read\n");
      expect(prompt).toContain("\nOwlery holds no cost of this repository's earlier work items.\n");
      expect(prompt).toContain("\nThe branch changed these paths outside the work item's directory against `main`, with the lines each added and removed:\n- `feature.txt`: 1 added, 0 removed\n");
      expect(prompt).toContain("diff --git a/feature.txt b/feature.txt");
      expect(prompt).not.toContain("diff --git a/agentory");
      const subjects = commitsAfterMain(a.worktree).map(({ subject }) => subject);
      expect(subjects).toEqual(["feat: greet", "chore: declare the work item's routing", "chore: record the orchestrator's judgment of the work item's route", "chore: record the broad gate's run", "chore: record the inspector's verdict"]);
      expect(routeRows(git(a.worktree, "show", `HEAD:${ROUTING}`))).toMatchObject({ review: "straight to the PR", left: { judged: { day: TODAY, read: routed, grounds: "One file's greeting changes." } } });
    });

    it("runs round 1 after the judgment of the whole Owl Chain, and stops with the refusal's sentence where the answer names a route outside the four, with the routing as it was", async () => {
      const whole = await left("whole");
      const chain = await whole.c.chain(whole.a.id, "rested");
      expect(stagesOf(chain).slice(0, 2)).toEqual([["route", 0, "finished"], ["round", 1, "finished"]]);
      expect(routeRows(git(whole.a.worktree, "show", `HEAD:${ROUTING}`))?.review).toBe("through the review chain");

      const none = await left("none");
      const stopped = await none.c.chain(none.a.id, "stopped");
      expect(stopped.says).toBe("The orchestrator's judgment of the route failed: the orchestrator chooses the whole Owl Chain, the inspection alone, the review alone or direct, and the answer named `none`.");
      expect(stagesOf(stopped)).toEqual([["route", 0, "failed"]]);
      expect(head(none.a.worktree)).toBe(none.routed);
      expect(routeRows(git(none.a.worktree, "show", `HEAD:${ROUTING}`))?.left).toEqual({ judged: null });
    });

    it("runs the review rounds after the judgment of the review alone, with the person's destination kept, and rests at `reviewed` with no broad gate and no inspection", async () => {
      const { c, a, started } = await left("review");
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain).slice(0, 2)).toEqual([["route", 0, "finished"], ["round", 1, "finished"]]);
      expect(chain.stages.filter(({ kind }) => kind === "gate" || kind === "inspection" || kind === "pull-request")).toEqual([]);
      const last = chain.stages.filter(({ kind }) => kind === "round").at(-1)?.round ?? 0;
      expect(chain.says).toBe(reviewedSays(last));
      expect(started.map(({ role }) => role?.role)).not.toContain("inspector");
      expect(routeRows(git(a.worktree, "show", `HEAD:${ROUTING}`))).toMatchObject({ review: "through the review chain", inspection: "none", destination: "open the pull request", merge: "the person", left: { judged: { grounds: "One file's greeting changes." } } });
    });

    it("leaves the person's look as a step after the judgment of direct on a built branch, in the commit of the judged routing, runs no round, broad gate or inspection, and rests at `reviewed` with no round; with nothing built it writes no step, rests with the route chosen, and judges again once a build is committed", async () => {
      const looked = (route: string) => (prompt: string): string => (prompt.startsWith("The judgment of the route") ? `\`\`\`iadd\nroute: ${route}\ngrounds: Done is the person's eye.\nlook: Open \`feature.txt\` and read the greeting.\n\`\`\`\n` : judges(prompt));
      const record = `${DIRECTORY}/decisions.md`;
      const run = async (before: (worktree: string) => void = () => undefined) => {
        const noting = noted(roles({ orchestrator: looked("direct") }));
        const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: noting.adapter });
        const a = stood.workItems[0]!;
        before(a.worktree);
        write(a.worktree, ROUTING, routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }));
        const routed = commitAll(a.worktree, "chore: declare the work item's routing");
        expect(await stood.c.startChain(a.id)).toBe("done");
        return { ...stood, a, routed, started: noting.started };
      };
      const { c, a, routed, started } = await run();
      const chain = await c.chain(a.id, "rested");
      expect(stagesOf(chain)).toEqual([["route", 0, "finished"]]);
      expect(chain.says).toBe(reviewedSays(0));
      expect(started.map(({ role }) => role?.role)).toEqual(["orchestrator"]);
      const last = commitsAfterMain(a.worktree).at(-1);
      expect(last).toMatchObject({ subject: "chore: record the orchestrator's judgment of the work item's route", paths: [record, ROUTING] });
      expect(routeRows(git(a.worktree, "show", `HEAD:${ROUTING}`))).toMatchObject({ review: "straight to the PR", inspection: "none", destination: "open the pull request", left: { judged: { read: routed, grounds: "Done is the person's eye." } } });
      expect(readDecisionRecord(git(a.worktree, "show", `HEAD:${record}`)).steps).toEqual([{ id: 1, does: "Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs.", how: "Open `feature.txt` and read the greeting.", grounds: "Done is the person's eye.", by: "orchestrator", state: "left" }]);
      // The inbox carries the step once the daemon has read the record again.
      expect(await c.until(() => (c.workItem(a.id)?.steps?.length === 1 ? c.workItem(a.id)?.steps : undefined))).toEqual(readDecisionRecord(git(a.worktree, "show", `HEAD:${record}`)).steps);

      const bare = await run((worktree) => git(worktree, "reset", "--quiet", "--hard", "HEAD~1"));
      const rested = await bare.c.chain(bare.a.id, "rested");
      expect(rested.says).toBe(routeJudgedSays("direct", false, false));
      expect(stagesOf(rested)).toEqual([["route", 0, "finished"]]);
      expect(existsSync(join(bare.a.worktree, record))).toBe(false);
      write(bare.a.worktree, "feature.txt", "A greeting\n");
      const build = commitAll(bare.a.worktree, "feat: greet");
      bare.c.messages.length = 0;
      expect(await bare.c.startChain(bare.a.id)).toBe("done");
      const again = await bare.c.chain(bare.a.id, "rested");
      expect(again.says).toBe(reviewedSays(0));
      expect(bare.started.filter(({ role }) => role?.role === "orchestrator")).toHaveLength(2);
      expect(routeRows(git(bare.a.worktree, "show", `HEAD:${ROUTING}`))?.left?.judged?.read).toBe(build);
      expect(readDecisionRecord(git(bare.a.worktree, "show", `HEAD:${record}`)).steps.map(({ id, state }) => [id, state])).toEqual([[1, "left"]]);
    });

    it("rests once the orchestrator judged a branch that holds the records alone, with the route chosen and that the chain goes on once the work is built, and runs no round on the records", async () => {
      const { c, a, started } = await left("inspection", (worktree) => git(worktree, "reset", "--quiet", "--hard", "HEAD~1"));
      const chain = await c.chain(a.id, "rested");
      expect(chain.says).toBe("The orchestrator judged the route: the inspection alone. The chain goes on once the work is built.");
      expect(stagesOf(chain)).toEqual([["route", 0, "finished"]]);
      expect(started[0]?.prompt).toContain("\nNothing is built yet: the branch changed no path outside the work item's directory against `main`.\n");
      expect(routeRows(git(a.worktree, "show", `HEAD:${ROUTING}`))?.left?.judged?.read).toBeNull();
    });
  });
});
