// layer: process
// The chain command's subcommands that set a work item up
// (`src/daemon/chain-command-setup.ts`): `choose-route`, which asks or keeps
// the work item's route through the daemon, `start`, with the routing it
// writes and what it refuses, and `models`, with how `owed` reads the
// routing `start` wrote. Each case calls the subcommands in a temporary
// repository, in the case's own process, and reads the commits they made.
// No case starts an agent or reaches a remote.
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { routeQuestions, routingText } from "../src/daemon/chain/routing";
import { USAGE } from "../src/daemon/chain-command-here";
import { NO_DAEMON_ROUTE_SAYS } from "../src/daemon/chain-command-setup";
import { DIRECT_SAYS } from "../src/daemon/pane-chain";
import type { DestinationChoice, RouteName } from "../src/shared/protocol-route";
import { inside } from "../src/daemon/hooks";
import { NO_ROUTES_SAYS, type StageLine, TURN_SOCKET } from "../src/daemon/turn-socket";
import { routeRows, routingAnswer } from "../src/daemon/routing-declaration";
import { STAGE_MODELS_FILE } from "../src/daemon/stage-models";
import { STAGE_RANGES_FILE } from "../src/daemon/stage-ranges";
import { clean, givenRound, proofs } from "./chain-roles";
import { TODAY, commitAll, commitsAfterMain, head, status } from "./chain-work-item";
import { BRANCH, commandOn, commandWorld, writeAlone } from "./chain-command-run";
import { changed, cleanups, DIRECTORY, read, routesKept, stagesTold } from "./chain-command-cases";
import { world } from "./worlds";
import { git } from "./repositories";
import { pause } from "./waits";

/** The repository on `BRANCH` every case starts from, built once, whose broad gate is `true`. A case that names a gate of its own builds its repository. */
const greetWork = world(() => commandWorld());
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The `--answer` options of `choose-route` for the labels a person chose. */
const answers = (...labels: string[]): string[] => ["choose-route", ...labels.flatMap((label) => ["--answer", label])];

describe("the chain command", () => {
  /** The sentence a `Models` row that does not read is refused with, naming the part. */
  const modelsRefused = (part: string): string => `The routing's row \`Models\` does not read: ${part}. It names each stage as \`<stage>: <model>\`, joined by \`, \`, with a stage of frame, build, round, fix-pass, inspection or judgment and a model of fable, opus, sonnet or haiku.`;

  it("writes the `Models` row `start --models` names before the `Branch` row, and hands each stage on the work item's choice over the person's default, with the rung each came from (scenarios 6 and 8)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    writeFileSync(join(on.runDir, STAGE_MODELS_FILE), JSON.stringify({ "fix-pass": "sonnet", round: "haiku" }));
    expect(await on.said(["start", "--models", "round: fable"])).toMatchObject({ step: "start", directory: DIRECTORY, declared: true });
    const routing = read(join(on.repo, DIRECTORY, "routing.md"));
    expect(routing).toBe(routingText("1795388700-greet", BRANCH, TODAY, null, null, null, new Map([["round", "fable"]])));
    expect(routing).toContain("| Implementation | the session |\n| Models | round: fable |\n| Branch | feat/greet |\n");
    expect(git(on.repo, "show", `HEAD:${DIRECTORY}/routing.md`)).toBe(routing);
    const first = await on.said(["owed"]);
    expect(first).toMatchObject({ step: "round", round: 1, agent: "owlery:proofer", model: "fable", from: "routing" });
    await on.said(["round", on.answer("round-1.md", proofs(givenRound(read(first.prompt))))]);
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass", round: 1, agent: "owlery:crafter", model: "sonnet", from: "person" });
    // A start on a routing that stands passes the choice it holds, and is refused another.
    expect(await on.said(["start", "--models", "round: fable"])).toMatchObject({ declared: false });
    expect(await on.run(["start", "--models", "round: opus"])).toEqual({ code: 1, out: "", err: `${DIRECTORY}/routing.md stands and chooses \`round: fable\` in its \`Models\` row, and \`start\` writes a routing only where none names the branch. Change the row in that file and commit it.\n` });
    expect(status(on.repo)).toEqual([]);
  });

  it("refuses a `start --models` whose value does not read, with the row's sentence and the usage, and writes nothing (scenario 8)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    expect(await on.run(["start", "--models", "round: gpt"])).toEqual({ code: 1, out: "", err: `${modelsRefused("`round: gpt`")}\n${USAGE}` });
    expect(await on.run(["start", "--models", ""])).toEqual({ code: 1, out: "", err: `${modelsRefused("it holds no stage")}\n${USAGE}` });
    expect(existsSync(join(on.repo, "agentory/threads"))).toBe(false);
    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet"]);
  });

  it("refuses to hand a stage where the committed `Models` row does not read, with the row's sentence and no prompt written, and reads the row the head holds and not one edited and not committed (scenario 7)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const file = join(on.repo, DIRECTORY, "routing.md");
    const routed = read(file);
    writeFileSync(file, routed.replace("| Branch |", "| Models | round: gpt |\n| Branch |"));
    // The row is not committed, so the head's routing chooses nothing.
    expect(await on.said(["owed"])).toMatchObject({ step: "round", model: "opus", from: "workflow" });
    commitAll(on.repo, "chore: choose a model for the rounds");
    const folder = join(on.runDir, "chain", "1795388700-greet");
    rmSync(folder, { recursive: true, force: true });
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: `${modelsRefused("`round: gpt`")}\n` });
    expect(existsSync(join(folder, "round-1.prompt.md"))).toBe(false);
    expect(await on.run(["models"])).toEqual({ code: 1, out: "", err: `${modelsRefused("`round: gpt`")}\n` });
  });

  it("prints with `models` each stage's model in force with its rung, and the record of the repository's ledger: a line for each stage and model, and how many entries named no model (scenario 9)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    writeFileSync(join(on.runDir, STAGE_MODELS_FILE), JSON.stringify({ "fix-pass": "sonnet" }));
    const top = git(on.repo, "rev-parse", "--show-toplevel").trim();
    const entry = (workItemId: number, stage: { role: string; stage: string }, round: number, model: string | undefined, costUsd: number | null, more: Record<string, unknown> = {}) => ({
      workItemId,
      repo: top,
      branch: BRANCH,
      stage,
      chain: { kind: stage.stage, round },
      startedAt: 1000,
      endedAt: 2000,
      state: "finished",
      stopped: null,
      usage: costUsd === null ? null : { costUsd, converted: true, models: [] },
      account: null,
      ...(model === undefined ? {} : { model }),
      ...more,
    });
    const PROOFER = { role: "proofer", stage: "round" };
    const lines = [
      entry(1, PROOFER, 1, "opus", 0.5),
      entry(1, PROOFER, 2, "opus", 0.7),
      entry(2, PROOFER, 1, "sonnet", 0.1),
      entry(3, { role: "crafter", stage: "fix-pass" }, 1, "opus", null, { state: "failed", stopped: "limit" }),
      // A line an earlier build wrote names no model.
      entry(3, PROOFER, 1, undefined, 0.2),
      // Another repository's entry is not this one's record.
      entry(4, PROOFER, 1, "opus", 9, { repo: "/elsewhere" }),
    ];
    writeFileSync(join(on.runDir, "ledger.jsonl"), `${lines.map((line) => JSON.stringify(line)).join("\n")}\n`);
    const record = [
      { stage: "round", model: "opus", runs: 2, stopped: 0, meanCostUsd: 0.6, converted: true, guessed: false, workItems: 1, meanRounds: 2 },
      { stage: "round", model: "sonnet", runs: 1, stopped: 0, meanCostUsd: 0.1, converted: true, guessed: false, workItems: 1, meanRounds: 1 },
      { stage: "fix-pass", model: "opus", runs: 1, stopped: 1, meanCostUsd: null, converted: false, guessed: false },
    ];
    const stages = (round: { model: string; from: string }) => [
      { role: "framer", stage: "frame", model: "opus", from: "workflow" },
      { role: "crafter", stage: "build", model: "opus", from: "workflow" },
      { role: "proofer", stage: "round", ...round },
      { role: "crafter", stage: "fix-pass", model: "sonnet", from: "person" },
      { role: "inspector", stage: "inspection", model: "sonnet", from: "range" },
      { role: "orchestrator", stage: "judgment", model: "opus", from: "workflow" },
    ];
    // The person's range of the inspection brings the workflow's model to its highest, and the round's range moves no model the routing chooses.
    writeFileSync(join(on.runDir, STAGE_RANGES_FILE), JSON.stringify({ inspection: { highest: "sonnet" }, round: { lowest: "opus" } }));
    // Before `start` no routing chooses, so the stages stand on the person's defaults and ranges and the workflow's models.
    expect(await on.said(["models"])).toEqual({ stages: stages({ model: "opus", from: "workflow" }), record, unnamed: 1 });
    await on.said(["start", "--models", "round: haiku"]);
    expect(await on.said(["models"])).toEqual({ stages: stages({ model: "haiku", from: "routing" }), record, unnamed: 1 });
    expect(await on.run(["models", "--base", "main"])).toEqual({ code: 1, out: "", err: `The subcommand takes no option --base.\n${USAGE}` });
  });

  it("refuses a start the daemon's chain refuses, each with the daemon's sentence and with no directory made: a records root that names no broad gate, a change no commit holds, a branch with no commit after its base, and a worktree whose HEAD names no branch yet, with what makes one", async () => {
    const gateless = await commandOn(cleanups, { gate: " " });
    expect(await gateless.run(["start"])).toEqual({ code: 1, out: "", err: 'agentory/config.json of the worktree names no command under "Broad gate", so no broad gate can run on this branch and no inspection can be given. Name the repository\'s check there, and commit it.\n' });
    const on = await commandOn(cleanups, { world: greetWork });
    writeFileSync(join(on.repo, "loose.txt"), "loose\n");
    expect(await on.run(["start"])).toEqual({ code: 1, out: "", err: "The worktree holds a change no commit holds, at loose.txt. A round reads a committed tree: commit the change or remove it first.\n" });
    git(on.repo, "clean", "--quiet", "-f");
    expect(await on.run(["start", "--base", BRANCH])).toEqual({ code: 1, out: "", err: "The branch holds no commit after its base, so a round has nothing to read.\n" });
    const detached = await commandOn(cleanups, { world: greetWork });
    git(detached.repo, "checkout", "--quiet", "--detach");
    expect(await detached.run(["start"])).toEqual({ code: 1, out: "", err: "The worktree's HEAD names no branch yet. Owlery makes the work item's branch at its first commit, within a few seconds while Owlery's window is open; run the command again once it has.\n" });
    for (const { repo } of [gateless, on, detached]) expect(existsSync(join(repo, "agentory/threads"))).toBe(false);
  });

  it("writes the routing's `Automation` row with the answer `start` is given and none where it is given none, and refuses an answer other than `yes` and `no` and an answer a standing routing does not hold", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    expect(await on.run(["start", "--automation", "maybe"])).toEqual({ code: 1, out: "", err: "`start` takes `--automation` with `yes` or `no`: whether the run goes on without stopping for a question.\n" });
    expect(existsSync(join(on.repo, "agentory/threads"))).toBe(false);
    expect(await on.said(["start", "--automation", "yes"])).toMatchObject({ step: "start", directory: DIRECTORY, declared: true });
    const routing = read(join(on.repo, DIRECTORY, "routing.md"));
    expect(routing).toContain("| Implementation | the session |\n| Automation | yes |\n| Branch | feat/greet |\n");
    expect(routing).toContain("The session that started the chain gave the answer on `Automation`.");
    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet", "chore: declare the work item's routing"]);
    // A routing that stands is written by no start: the answer it holds passes, and another is refused.
    const before = head(on.repo);
    expect(await on.said(["start", "--automation", "yes"])).toMatchObject({ declared: false });
    expect(await on.run(["start", "--automation", "no"])).toEqual({ code: 1, out: "", err: `${DIRECTORY}/routing.md stands and answers \`Automation\` \`yes\`, and \`start\` writes a routing only where none names the branch. Change the row in that file and commit it.\n` });

    const plain = await commandOn(cleanups, { world: greetWork });
    await plain.said(["start"]);
    expect(routingAnswer(read(join(plain.repo, DIRECTORY, "routing.md")), "Automation")).toBeNull();
    expect(read(join(plain.repo, DIRECTORY, "routing.md"))).not.toContain("Automation");
    expect(await plain.run(["start", "--automation", "yes"])).toEqual({ code: 1, out: "", err: `${DIRECTORY}/routing.md stands and holds no \`Automation\` row, and \`start\` writes a routing only where none names the branch. Change the row in that file and commit it.\n` });
    const no = await commandOn(cleanups, { world: greetWork });
    await no.said(["start", "--automation", "no"]);
    expect(routingAnswer(read(join(no.repo, DIRECTORY, "routing.md")), "Automation")).toBe("no");
    expect(head(on.repo)).toBe(before);
    for (const { repo } of [on, plain, no]) expect(status(repo)).toEqual([]);
  });

  it("writes the route `OWLERY_ROUTE` names, with the person's answer and its day, and `owed` follows it: under the review alone it prints `reviewed` once the rounds hold and tells the daemon the stage ended, and `gate` is refused there", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: '{"route":"review","destination":"stop","answered":"2026-11-29"}' } });
    const { told, count } = await stagesTold(on);
    expect(await on.said(["start"])).toMatchObject({ step: "start", directory: DIRECTORY, declared: true });
    const routing = read(join(on.repo, DIRECTORY, "routing.md"));
    expect(routing).toBe(routingText("1795388700-greet", BRANCH, TODAY, null, { route: "review", destination: "stop", answered: "2026-11-29" }));
    expect(routing).toContain("| Inspection | none |");
    expect(routing).toContain('Answered 2026-11-29 by the person, in the "New work item" form of Owlery\'s window.');
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    // With no pane named, `owed` tells no stage it hands: the one line so far is the end `round` told.
    const ended: StageLine = { is: "stage-ended", folder: on.repo };
    expect(await count(1)).toEqual([ended]);
    expect(await on.said(["owed"])).toEqual({ step: "reviewed", round: 1, destination: "stop" });
    expect(await count(2)).toEqual([ended, ended]);
    // A wait that measures time on purpose: a stage line an `owed` told with no pane named would have come within it.
    await pause(200, "no stage line with no pane named");
    expect(told).toEqual([ended, ended]);
    expect(await on.run(["gate"])).toEqual({ code: 1, out: "", err: "The records owe nothing more: the work item's route takes no inspection, and `gate` records a check of the inspector module. Ask `owed` for the step.\n" });
    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet", "chore: declare the work item's routing", "chore: record review round 1"]);
    expect(status(on.repo)).toEqual([]);
  });

  it("refuses a start under the direct route, under a value of `OWLERY_ROUTE` that does not read, naming it, and under `--automation no` where the person left the route to the orchestrator, each with nothing written, and writes today's routing where the environment names no route", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const direct = '{"route":"direct","destination":null,"answered":"2026-11-29"}';
    expect(await on.run(["start"], { OWLERY_ROUTE: direct })).toEqual({ code: 1, out: "", err: "This work item's route makes no AICD records, so no chain runs for it.\n" });
    const unread = '{"route":"review","destination":"pull-request","answered":"2026-11-29"}';
    expect(await on.run(["start"], { OWLERY_ROUTE: unread })).toEqual({ code: 1, out: "", err: `OWLERY_ROUTE holds ${unread}, which names no route of a work item, so \`start\` writes no routing. A pane Owlery opens for a work item names the route the person chose there.\n` });
    const left = '{"route":"left","destination":"pull-request","answered":"2026-11-29"}';
    expect(await on.run(["start", "--automation", "no"], { OWLERY_ROUTE: left })).toEqual({ code: 1, out: "", err: "The person left this work item's route to the orchestrator, whose run goes on without stopping for a question, so `start` takes no `--automation no`.\n" });
    expect(existsSync(join(on.repo, "agentory/threads"))).toBe(false);
    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet"]);
    // Where the environment holds the variable empty, the start is today's.
    await on.said(["start"], { OWLERY_ROUTE: "" });
    expect(read(join(on.repo, DIRECTORY, "routing.md"))).toBe(routingText("1795388700-greet", BRANCH, TODAY));
    // A routing that stands is written by no start, whatever route the environment names.
    const at = head(on.repo);
    expect(await on.said(["start"], { OWLERY_ROUTE: '{"route":"review","destination":"stop","answered":"2026-11-29"}' })).toMatchObject({ declared: false });
    expect(head(on.repo)).toBe(at);
    expect(read(join(on.repo, DIRECTORY, "routing.md"))).toBe(routingText("1795388700-greet", BRANCH, TODAY));
  });

  it("prints the pane's question where no route stands, no routing, no `OWLERY_ROUTE` and a daemon that stores none, in a worktree on its branch and in one whose HEAD names no branch, and refuses where no daemon answers, before any question (scenario 2)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    expect(await on.run(["choose-route"])).toEqual({ code: 1, out: "", err: `${NO_DAEMON_ROUTE_SAYS}\n` });
    await routesKept(on);
    const question = { step: "choose-route", stands: null, ...routeQuestions() };
    expect(await on.said(["choose-route"])).toEqual(question);
    git(on.repo, "checkout", "--quiet", "--detach");
    expect(await on.said(["choose-route"])).toEqual(question);
    expect(await on.run(["choose-route", "--answer"])).toEqual({ code: 1, out: "", err: `The option --answer names nothing.\n${USAGE}` });
    expect(await on.run(["choose-route", "--automation", "yes"])).toEqual({ code: 1, out: "", err: `The subcommand takes no option --automation.\n${USAGE}` });
    expect(USAGE).toContain("\n  choose-route [--answer <label>]...  ");
  });

  it("offers under a workflow of the skeleton `inspection-alone` the inspection alone and direct and no other route, keeps one of them, and refuses the label of the whole Owl Chain, of a route left to the orchestrator and of the group of the two routes outside AICD as labels it did not print (acceptance row 5)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    writeAlone(on.repo);
    commitAll(on.repo, "chore: run the repository's work under the workflow alone");
    const { kept } = await routesKept(on);
    const question = await on.said<{ ask: { questions: { options: { label: string }[] }[] }; apart?: unknown }>(["choose-route"]);
    expect(question).toEqual({ step: "choose-route", stands: null, ...routeQuestions("inspection-alone") });
    expect(question.apart).toBeUndefined();
    expect(question.ask.questions.map(({ options }) => options.map(({ label }) => label))).toEqual([["Inspection only", "Direct, no records"], ["Open the pull request", "Stop at the branch"]]);
    const printed = '"Inspection only", "Direct, no records", "Open the pull request", "Stop at the branch"';
    for (const label of ["Whole Owl Chain", "Leave it to the orchestrator", "Review only", "Review only, or direct"]) {
      expect(await on.run(answers(label)), label).toEqual({ code: 1, out: "", err: `"${label}" is none of the labels \`choose-route\` printed: ${printed}. Pass the label the person chose, as it was printed.\n` });
    }
    expect(kept).toEqual([]);
    expect(await on.said(answers("Inspection only", "Stop at the branch"))).toEqual({ step: "choose-route", stands: { route: "inspection", destination: "stop", from: "pane" } });
    expect(kept).toHaveLength(1);
  });

  it("writes under a workflow of the skeleton `inspection-alone`, where no daemon answers and no route is named, the routing of the inspection alone, which the step then owes the broad gate under, and under the Owl Chain's workflow the routing it wrote before (acceptance row 5)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    writeAlone(on.repo);
    commitAll(on.repo, "chore: run the repository's work under the workflow alone");
    expect(await on.said(["start"])).toMatchObject({ step: "start", directory: DIRECTORY, declared: true });
    const routing = read(join(on.repo, DIRECTORY, "routing.md"));
    expect(routing).toBe(routingText("1795388700-greet", BRANCH, TODAY, null, null, null, new Map(), null, false, "inspection-alone"));
    expect(routeRows(routing)).toMatchObject({ review: "straight to the PR", inspection: "the inspector" });
    expect(await on.said(["owed"])).toEqual({ step: "gate", round: 0, head: head(on.repo), check: "broad gate" });
    const owlChain = await commandOn(cleanups, { world: greetWork });
    await owlChain.said(["start"]);
    expect(read(join(owlChain.repo, DIRECTORY, "routing.md"))).toBe(routingText("1795388700-greet", BRANCH, TODAY));
  });

  it("prints the route that stands and asks nothing: the route the daemon stores with where it was answered, the route `OWLERY_ROUTE` names where it stores none, and the routing that names the branch over both, a judged direct as direct by its judged words (scenario 3)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const { keeper } = await routesKept(on, { route: "review", destination: "stop", answered: "2026-11-29", in: "pane" });
    expect(await on.said(["choose-route"])).toEqual({ step: "choose-route", stands: { route: "review", destination: "stop", from: "pane" } });
    keeper.stored = { route: "direct", destination: null, answered: "2026-11-29", in: "form" };
    expect(await on.said(["choose-route"])).toEqual({ step: "choose-route", stands: { route: "direct", destination: null, from: "form" } });
    keeper.stored = null;
    expect(await on.said(["choose-route"], { OWLERY_ROUTE: '{"route":"inspection","destination":"pull-request","answered":"2026-11-29"}' })).toEqual({ step: "choose-route", stands: { route: "inspection", destination: "pull-request", from: "form" } });
    expect(await on.said(["choose-route"], { OWLERY_ROUTE: '{"route":"left","destination":"stop","answered":"2026-11-29","in":"pane"}' })).toEqual({ step: "choose-route", stands: { route: "left", destination: "stop", from: "pane" } });
    await on.said(["start"], { OWLERY_ROUTE: '{"route":"inspection","destination":"stop","answered":"2026-11-29"}' });
    expect(await on.said(["choose-route"], { OWLERY_ROUTE: '{"route":"whole","destination":"pull-request","answered":"2026-11-29"}' })).toEqual({ step: "choose-route", stands: { route: "inspection", destination: "stop", from: "routing" } });
    const left = await commandOn(cleanups, { world: greetWork });
    const leftRoute = '{"route":"left","destination":"pull-request","answered":"2026-11-29","in":"pane"}';
    await left.said(["start"], { OWLERY_ROUTE: leftRoute });
    // A routing whose `route` block holds no judgment yet stands as the route the person left, as `routeAt` sends `left` for it.
    expect(await left.said(["choose-route"], { OWLERY_ROUTE: leftRoute })).toEqual({ step: "choose-route", stands: { route: "left", destination: "pull-request", from: "routing" } });
    expect(await left.run(["choose-route", "--answer", "Inspection only"], { OWLERY_ROUTE: leftRoute })).toEqual({ code: 1, out: "", err: 'The work item\'s route stands: "Leave it to the orchestrator". The person changes it with "Route…" in the work item\'s menu.\n' });
    // Once the orchestrator has judged it, the routing stands as the route judged.
    await left.said(["owed"], { OWLERY_ROUTE: leftRoute });
    await left.said(["route", left.answer("route.md", "```aicd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n")], { OWLERY_ROUTE: leftRoute });
    expect(await left.said(["choose-route"], { OWLERY_ROUTE: leftRoute })).toEqual({ step: "choose-route", stands: { route: "inspection", destination: "pull-request", from: "routing" } });
    // A judged direct stands as direct with the routing's destination, the person's, and is named by its judged words, never as the inspection alone or the direct route the person chooses.
    const direct = await commandOn(cleanups, { world: greetWork, env: { OWLERY_ROUTE: leftRoute } });
    await direct.said(["start"]);
    await direct.said(["route", direct.answer("route.md", "```aicd\nroute: direct\ngrounds: Done is the person's eye.\nlook: Read the greeting in `feature.txt`.\n```\n")]);
    expect(await direct.said(["choose-route"])).toEqual({ step: "choose-route", stands: { route: "direct", destination: "pull-request", from: "routing" } });
    expect(await direct.run(["choose-route", "--answer", "Inspection only"])).toEqual({ code: 1, out: "", err: 'The work item\'s route stands: "Direct, left to your look". The person changes it with "Route…" in the work item\'s menu.\n' });
    // The person steps in by an edit that removes the block and keeps the rows: the routing still keeps the records, so it is not named as the direct route the person chooses.
    const routing = join(direct.repo, DIRECTORY, "routing.md");
    writeFileSync(routing, read(routing).replace(/\n```aicd\nroute: left to the orchestrator\n[\s\S]*?```\n/u, "\n"));
    expect(routeRows(read(routing))).toMatchObject({ left: null, review: "straight to the PR", inspection: "none" });
    expect(await direct.run(["choose-route", "--answer", "Inspection only"])).toEqual({ code: 1, out: "", err: 'The work item\'s route stands: "Direct, left to your look". The person changes it with "Route…" in the work item\'s menu.\n' });
  });

  it("reads the route the daemon stores over the one the pane was opened with, so a route the person changed before the first record is the one `choose-route`, `ask` and `start` go by, with the change named as made in the view while it waits for its commit; and the pane's own where no daemon answers, where it stores none and where it refuses (issue #2200, S18)", async () => {
    const opened = { OWLERY_ROUTE: '{"route":"whole","destination":"pull-request","answered":"2026-11-28"}' };
    const on = await commandOn(cleanups, { world: greetWork, env: opened });
    const standing = { step: "choose-route", stands: { route: "whole", destination: "pull-request", from: "form" } };
    expect(await on.said(["choose-route"])).toEqual(standing);
    const { keeper } = await routesKept(on);
    expect(await on.said(["choose-route"])).toEqual(standing);
    keeper.refuses = "The daemon's own sentence.";
    expect(await on.said(["choose-route"])).toEqual(standing);
    keeper.refuses = null;
    changed(keeper, "left", "stop", "The orchestrator reads the diff.");
    expect(await on.said(["choose-route"])).toEqual({ step: "choose-route", stands: { route: "left", destination: "stop", from: "form" } });
    const question = JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "AskUserQuestion", tool_input: { questions: [{ question: "Which file?", header: "Choice", options: [{ label: "One", description: "The first." }, { label: "Other", description: "The second." }], multiSelect: false }] } });
    expect(await on.run(["ask"], {}, question)).toMatchObject({ code: 2 });
    await on.said(["start"]);
    const routing = read(join(on.repo, DIRECTORY, "routing.md"));
    expect(routing).toBe(routingText("1795388700-greet", BRANCH, TODAY, null, { route: "left", destination: "stop", answered: TODAY, in: "view" }));
    expect(routing).not.toContain("New work item");
  });

  it("keeps the labels the person chose as the work item's route through the daemon and prints the route kept: a route and where its run ends in either order, the form's default where none is chosen, the branch under the review alone, and the direct route with the direct head's sentence (scenario 4)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const { kept, keeper } = await routesKept(on);
    const cases: [string[], { route: RouteName; destination: DestinationChoice | null }][] = [
      [["Inspection only", "Stop at the branch"], { route: "inspection", destination: "stop" }],
      [["Stop at the branch", "Whole Owl Chain"], { route: "whole", destination: "stop" }],
      [["Leave it to the orchestrator"], { route: "left", destination: "pull-request" }],
      [["Review only"], { route: "review", destination: "stop" }],
      [["Review only", "Open the pull request"], { route: "review", destination: "stop" }],
      [["Direct, no records"], { route: "direct", destination: null }],
      [["Open the pull request", "Direct, no records"], { route: "direct", destination: null }],
      // The person who chose the option of the two routes outside AICD then chose one of `apart`'s, and the session passes every label chosen.
      [["Review only, or direct", "Stop at the branch", "Review only"], { route: "review", destination: "stop" }],
      [["Direct, no records", "Review only, or direct"], { route: "direct", destination: null }],
    ];
    for (const [labels, choice] of cases) {
      keeper.stored = null;
      kept.splice(0);
      expect(await on.said(answers(...labels)), labels.join(" ")).toEqual({ step: "choose-route", stands: { ...choice, from: "pane" }, ...(choice.route === "direct" ? { direct: DIRECT_SAYS } : {}) });
      expect(kept, labels.join(" ")).toEqual([{ is: "keep-route", folder: on.repo, ...choice }]);
    }
  });

  it("refuses an answer with its sentence and keeps nothing: the label of the two routes outside AICD, a label `choose-route` did not print, two routes' labels, two destinations', no route's, a route that stands, a value of `OWLERY_ROUTE` that does not read, no daemon, and the daemon's own refusal, which it passes on unchanged (scenario 4)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    expect(await on.run(answers("Inspection only"))).toEqual({ code: 1, out: "", err: `${NO_DAEMON_ROUTE_SAYS}\n` });
    const { kept, keeper } = await routesKept(on);
    const refused = (err: string) => ({ code: 1, out: "", err: `${err}\n` });
    expect(await on.run(answers("Review only, or direct"))).toEqual(refused('"Review only, or direct" names two routes. Put the call `apart` names, and pass the label the person chose there.'));
    // Beside a destination's label and no label of `apart`, the group's label is refused the same way.
    expect(await on.run(answers("Review only, or direct", "Stop at the branch"))).toEqual(refused('"Review only, or direct" names two routes. Put the call `apart` names, and pass the label the person chose there.'));
    expect(await on.run(answers("Merge into main"))).toEqual(refused('"Merge into main" is none of the labels `choose-route` printed: "Whole Owl Chain", "Leave it to the orchestrator", "Inspection only", "Review only, or direct", "Open the pull request", "Stop at the branch", "Review only", "Direct, no records". Pass the label the person chose, as it was printed.'));
    expect(await on.run(answers("Whole Owl Chain", "Review only"))).toEqual(refused('`choose-route --answer` takes one route\'s label and at most one label of where the run ends, as `choose-route` printed them, and was given "Whole Owl Chain", "Review only".'));
    expect(await on.run(answers("Inspection only", "Stop at the branch", "Open the pull request"))).toEqual(refused('`choose-route --answer` takes one route\'s label and at most one label of where the run ends, as `choose-route` printed them, and was given "Inspection only", "Stop at the branch", "Open the pull request".'));
    expect(await on.run(answers("Stop at the branch"))).toEqual(refused('`choose-route --answer` takes one route\'s label and at most one label of where the run ends, as `choose-route` printed them, and was given "Stop at the branch".'));
    expect(await on.run(answers("Inspection only"), { OWLERY_ROUTE: '{"route":"review","destination":"merge","answered":"2026-11-29"}' })).toEqual(refused('OWLERY_ROUTE holds {"route":"review","destination":"merge","answered":"2026-11-29"}, which names no route of a work item. A pane Owlery opens for a work item names the route the person chose there.'));
    expect(await on.run(answers("Inspection only"), { OWLERY_ROUTE: '{"route":"whole","destination":"merge","answered":"2026-11-29"}' })).toEqual(refused('The work item\'s route stands: "Whole Owl Chain". The person changes it with "Route…" in the work item\'s menu.'));
    // A route stored in Owlery's window, by the form or by the work item's view, which the daemon answers as the form's, stands, and the refusal names the menu's "Route…" (#393 scenarios 7 and 31).
    keeper.stored = { route: "review", destination: "stop", answered: "2026-11-29", in: "form" };
    expect(await on.run(answers("Inspection only"))).toEqual(refused('The work item\'s route stands: "Review only". The person changes it with "Route…" in the work item\'s menu.'));
    expect(kept).toEqual([]);
    keeper.stored = null;
    keeper.refuses = "The daemon's own sentence.";
    expect(await on.run(["choose-route"])).toEqual(refused("The daemon's own sentence."));
    expect(await on.run(answers("Inspection only"))).toEqual(refused("The daemon's own sentence."));
    expect(kept).toEqual([{ is: "keep-route", folder: on.repo, route: "inspection", destination: "pull-request" }]);
    expect(commitsAfterMain(on.repo).map(({ subject }) => subject)).toEqual(["feat: greet"]);
    expect(status(on.repo)).toEqual([]);
  });

  it("passes on the refusal of a daemon that keeps no route on its socket", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await stagesTold(on);
    expect(await on.run(["choose-route"])).toEqual({ code: 1, out: "", err: `${NO_ROUTES_SAYS}\n` });
  });

  it("reads as no daemon a socket that closes with no answer, as a daemon of an earlier build does, and an answer that does not read, and `start` then writes today's routing (scenario 2)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const socketPath = join(on.runDir, TURN_SOCKET);
    const answered = { reply: "" };
    const server = createServer((socket) => (answered.reply === "" ? socket.destroy() : socket.end(answered.reply)));
    await new Promise<void>((resolve) => inside(dirname(socketPath), () => server.listen(basename(socketPath), resolve)));
    cleanups.push(() => {
      server.close();
    });
    for (const reply of ["", '{"is":"route","stands":{"route":"whole","destination":"stop","answered":"2026-11-29","in":"window"}}\n', '{"is":"route","stands":{"route":"review","destination":"pull-request","answered":"2026-11-29","in":"pane"}}\n', '{"is":"refused","why":""}\n']) {
      answered.reply = reply;
      expect(await on.run(["choose-route"]), reply).toEqual({ code: 1, out: "", err: `${NO_DAEMON_ROUTE_SAYS}\n` });
      expect(await on.run(answers("Inspection only")), reply).toEqual({ code: 1, out: "", err: `${NO_DAEMON_ROUTE_SAYS}\n` });
    }
    answered.reply = "";
    await on.said(["start"]);
    expect(read(join(on.repo, DIRECTORY, "routing.md"))).toBe(routingText("1795388700-greet", BRANCH, TODAY));
  });

  it("writes the route the daemon stores from a pane where `OWLERY_ROUTE` names none, with the pane's answered line and *Why this way*, `Automation` `yes` under a route left to the orchestrator, and refuses the direct route stored (scenario 6)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await routesKept(on, { route: "inspection", destination: "stop", answered: "2026-11-29", in: "pane" });
    expect(await on.said(["start"])).toMatchObject({ step: "start", directory: DIRECTORY, declared: true });
    const routing = read(join(on.repo, DIRECTORY, "routing.md"));
    expect(routing).toBe(routingText("1795388700-greet", BRANCH, TODAY, null, { route: "inspection", destination: "stop", answered: "2026-11-29", in: "pane" }));
    expect(routing).toContain("\nAnswered 2026-11-29 by the person, in a Claude Code pane of Owlery.\n");
    const left = await commandOn(cleanups, { world: greetWork });
    await routesKept(left, { route: "left", destination: "pull-request", answered: "2026-11-29", in: "pane" });
    await left.said(["start"]);
    const leftRouting = read(join(left.repo, DIRECTORY, "routing.md"));
    expect(routingAnswer(leftRouting, "Automation")).toBe("yes");
    expect(leftRouting).toContain("\nAnswered 2026-11-29 by the person, who left the route to the orchestrator in a Claude Code pane of Owlery.\n");
    const direct = await commandOn(cleanups, { world: greetWork });
    await routesKept(direct, { route: "direct", destination: null, answered: "2026-11-29", in: "pane" });
    expect(await direct.run(["start"])).toEqual({ code: 1, out: "", err: "This work item's route makes no AICD records, so no chain runs for it.\n" });
    expect(commitsAfterMain(direct.repo).map(({ subject }) => subject)).toEqual(["feat: greet"]);
  });

  it("runs each route a pane answered as the form's: `start` writes its rows and `owed` follows it, a round first under the whole Owl Chain, the orchestrator's judgment first under a route left to it, the gate at round 0 under the inspection alone, and `reviewed` after round 1 under the review alone (scenario 7)", async () => {
    for (const [label, first] of [["Whole Owl Chain", "round"], ["Leave it to the orchestrator", "route"], ["Inspection only", "gate"], ["Review only", "round"]] as const) {
      const on = await commandOn(cleanups, { world: greetWork });
      await routesKept(on);
      await on.said(answers(label));
      await on.said(["start"]);
      expect(read(join(on.repo, DIRECTORY, "routing.md")), label).toContain(label === "Leave it to the orchestrator" ? "who left the route to the orchestrator in a Claude Code pane of Owlery." : `The person chose the route "${label}"`);
      const owed = await on.said(["owed"]);
      expect(owed.step, label).toBe(first);
      if (first === "gate") expect(owed.round, label).toBe(0);
      if (label !== "Review only") continue;
      await on.said(["round", on.answer("round-1.md", clean(givenRound(read(owed.prompt))))]);
      expect(await on.said(["owed"])).toEqual({ step: "reviewed", round: 1, destination: "stop" });
    }
  });
});
