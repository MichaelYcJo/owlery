// layer: pty
// The models the judgment of a route chooses for a hand-over (#699, Scope
// item 5): applied inside the person's range of a stage with no question,
// brought to the range's nearest end, asked in the batch for a stage with no
// range, and the stages launched on them. The case starts a daemon on a copy
// of a world that holds the records root and one other work item, with the
// person's defaults and ranges in its run folder, and hands over an issue a
// stand-in for `gh` reads. Every stage runs on the fake adapter, so no case
// starts an agent or reaches GitHub. The other cases of a hand-over stand in
// `chain-handover.test.ts`.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { STAGE_MODELS_FILE } from "../src/daemon/stage-models";
import { STAGE_RANGES_FILE } from "../src/daemon/stage-ranges";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { builds, clean, givenInspection, givenRound, judges, noted, planOf, runSection } from "./chain-roles";
import { client, standing, standingWorld } from "./chain-run";
import { type Cleanups, write } from "./chain-work-item";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A world with the records root, a broad gate that passes, and one work item. */
const otherWork = world(() => standingWorld(["Other work"]));

/** The issue the case hands over, as `gh issue view` prints it. Its title names the directory the daemon makes, `1795388700-cleared-work` at the cases' clock. */
const ISSUE = {
  number: 7,
  title: "Cleared work",
  url: "https://github.com/owner/project/issues/7",
  state: "OPEN",
  labels: [],
  assignees: [],
  updatedAt: "2026-11-28T00:00:00Z",
  author: { login: "owner" },
  createdAt: "2026-11-20T09:00:00Z",
  body: "Greet the person.",
  comments: [],
};

const ROUTING = "agentory/threads/1795388700-cleared-work/routing.md";
const RECORD = "agentory/threads/1795388700-cleared-work/decisions.md";

/** A stand-in for the person's `gh` in a folder under `base`, which answers `issue view` of `ISSUE` from its file and hands every other call to `rest`. */
function issueGh(base: string, rest: string): [string] {
  const folder = join(base, "gh-handover");
  mkdirSync(folder);
  write(folder, `issue-${String(ISSUE.number)}.json`, JSON.stringify(ISSUE));
  standIn(join(folder, "gh"), [`d='${folder}'`, 'if [ "$1 $2" = "issue view" ]; then cat "$d/issue-$3.json"; exit $?; fi', `exec '${rest}' "$@"`].join("\n"));
  return [join(folder, "gh")];
}

/** The directory a stage's prompt names, from the worktree's top. */
const directoryOf = (prompt: string): string => /^- The work item's directory: `(.+)`$/mu.exec(prompt)?.[1] ?? "";

/** A fake adapter whose framer writes a frame of one phase with no question, whose crafter builds it, whose proofer finds nothing, whose inspector clears, and whose orchestrator answers the judgment of the route with `route` and as `judges` does otherwise; `during` runs in the judgment's session before it answers. */
function handed(route: string, during: () => Promise<void>): RoleAdapter {
  return fakeAdapter({
    pieces: (prompt, role) => {
      if (role?.role === "framer") return ["The frame is written."];
      if (role?.role === "proofer") return [clean(givenRound(prompt))];
      if (role?.role === "orchestrator") return [prompt.startsWith("The judgment of the route") ? route : judges(prompt)];
      if (role?.role === "inspector") return [runSection(givenInspection(prompt))];
      return ["The phase is built."];
    },
    work: async (cwd, prompt, role) => {
      if (role?.role === "orchestrator" && prompt.startsWith("The judgment of the route")) await during();
      if (role?.role === "framer") {
        const directory = directoryOf(prompt);
        write(cwd, `${directory}/frame/design.md`, "# Design: cleared work\n\n## Rule changes\n\n- nothing\n  why: the work changes no rule.\n\nFramed 2026-11-30 by framer, before the build.\n");
        write(cwd, `${directory}/frame/plan.md`, planOf([""]));
        write(cwd, `${directory}/frame/questions.md`, "# Questions for the planner: cleared work\n");
      } else if (role?.role === "crafter") builds(cwd, prompt);
    },
  });
}

/** A block of the orchestrator's answer that chooses `model` for `stage`. */
const recommend = (stage: string, model: string, grounds: string): string => `\`\`\`iadd\nrecommend: ${stage}\nmodel: ${model}\ngrounds: ${grounds}\n\`\`\`\n`;

describe("the judgment of a hand-over's route chooses the stages' models inside the person's ranges (#699, Scope item 5)", () => {
  it("applies with no question a choice inside a stage's range and one brought to the range's nearest end, by the ranges its prompt listed and not those the person set during it, writes them into the `Models` row with an `applies:` line each in the judgment's commit, asks the choice for a stage with no range in the batch, whose answer writes the row, and launches the frame, the build and the round on the models applied (scenarios 7 to 10 and 14)", { timeout: 60_000 }, async () => {
    let during = (): Promise<void> => Promise.resolve();
    const answer = [
      "```iadd\nroute: review\ngrounds: The issue names a change of the greeting.\n```\n",
      recommend("frame", "fable", "The frame weighs a protocol."),
      recommend("build", "opus", "The build changes one file's contract."),
      recommend("round", "sonnet", "The rounds read one heading."),
      recommend("inspection", "fable", "The inspection reads a contract."),
    ].join("\n");
    const { adapter, started } = noted(handed(answer, () => during()));
    const stood = await standing(cleanups, ["Other work"], { world: otherWork, roleAdapter: adapter });
    await stood.d.close();
    writeFileSync(join(stood.runDir, STAGE_MODELS_FILE), JSON.stringify({ frame: "sonnet", build: "haiku", round: "opus" }));
    writeFileSync(join(stood.runDir, STAGE_RANGES_FILE), JSON.stringify({ frame: { lowest: "sonnet", highest: "fable" }, build: { lowest: "haiku", highest: "sonnet" }, round: { lowest: "sonnet", highest: "opus" } }));
    const c = await client(await stood.start({ roleAdapter: adapter, gh: issueGh(stood.made.base, stood.gh.gh[0]) }), cleanups);
    await c.message("ready");
    // The person drops the round's range while the orchestrator answers.
    during = async () => {
      expect(await c.asked({ type: "setStageModel", requestId: 2, stage: "round", model: "opus", lowest: null, highest: null })).toMatchObject({ type: "done" });
    };
    const lists = (): WorkItem[] => c.messages.flatMap((m) => (m.type === "inbox" || m.type === "ready" ? [...m.workItems, ...m.archived] : []));
    c.send({ type: "createWorkItem", requestId: 1, repo: stood.made.repo, title: "", kind: "shell", cols: 80, rows: 24, issues: [ISSUE.number], handOver: true, route: { route: "left", destination: "stop" } });
    const id = await c.until(() => lists().find((item) => item.issue?.number === ISSUE.number)?.id);
    await c.chain(id, "parked");
    const worktree = c.workItem(id)?.worktree ?? "";
    const judged = git(worktree, "log", "--format=%H", "--grep=judgment of the work item's route", "-1").trim();
    const routing = git(worktree, "show", `${judged}:${ROUTING}`);
    expect(routing).toContain("\n| Models | frame: fable, build: sonnet, round: sonnet |\n");
    expect(routing).toContain("\nrecommends: inspection fable: The inspection reads a contract.\napplies: frame fable: The frame weighs a protocol.\napplies: build sonnet in place of opus: The build changes one file's contract.\napplies: round sonnet: The rounds read one heading.\n");
    const asked = readDecisionRecord(readFileSync(join(worktree, RECORD), "utf8")).questions;
    expect(asked.map(({ asks }) => asks)).toEqual(["Which route does this work item take?", 'Which model does "Inspection" run on?']);
    const answers = [
      { workItemId: id, questionId: asked[0]?.id ?? 0, answer: "Review only" },
      { workItemId: id, questionId: asked[1]?.id ?? 0, answer: "Haiku" },
    ];
    expect(await c.asked({ type: "answerBatch", requestId: 3, request: c.workItem(id)?.request ?? 0, answers })).toMatchObject({ type: "done" });
    await c.chain(id, "rested");
    expect(readFileSync(join(worktree, ROUTING), "utf8")).toContain("\n| Models | frame: fable, build: sonnet, round: sonnet, inspection: haiku |\n");
    const launched = (role: string): unknown[] => started.filter((each) => each.role?.role === role).map((each) => (each as { model?: string }).model);
    expect([launched("framer"), launched("crafter"), launched("proofer")]).toEqual([["fable"], ["sonnet"], ["sonnet"]]);
  });

  it("takes the applied models out of the `Models` row with their lines where the person answers the batch's route question with another route, keeps the model the person's own answer writes, and launches each stage after the batch on the person's default inside its range, the frame having run before the answer on the model applied (scenario 18)", { timeout: 60_000 }, async () => {
    const answer = [
      "```iadd\nroute: review\ngrounds: The issue names a change of the greeting.\n```\n",
      recommend("frame", "fable", "The frame weighs a protocol."),
      recommend("build", "opus", "The build changes one file's contract."),
      recommend("round", "sonnet", "The rounds read one heading."),
      recommend("inspection", "fable", "The inspection reads a contract."),
    ].join("\n");
    const { adapter, started } = noted(handed(answer, () => Promise.resolve()));
    const stood = await standing(cleanups, ["Other work"], { world: otherWork, roleAdapter: adapter });
    await stood.d.close();
    writeFileSync(join(stood.runDir, STAGE_MODELS_FILE), JSON.stringify({ frame: "sonnet", build: "haiku", round: "opus" }));
    writeFileSync(join(stood.runDir, STAGE_RANGES_FILE), JSON.stringify({ frame: { lowest: "sonnet", highest: "fable" }, build: { lowest: "haiku", highest: "sonnet" }, round: { lowest: "sonnet", highest: "opus" } }));
    const c = await client(await stood.start({ roleAdapter: adapter, gh: issueGh(stood.made.base, stood.gh.gh[0]) }), cleanups);
    await c.message("ready");
    const lists = (): WorkItem[] => c.messages.flatMap((m) => (m.type === "inbox" || m.type === "ready" ? [...m.workItems, ...m.archived] : []));
    c.send({ type: "createWorkItem", requestId: 1, repo: stood.made.repo, title: "", kind: "shell", cols: 80, rows: 24, issues: [ISSUE.number], handOver: true, route: { route: "left", destination: "stop" } });
    const id = await c.until(() => lists().find((item) => item.issue?.number === ISSUE.number)?.id);
    await c.chain(id, "parked");
    const worktree = c.workItem(id)?.worktree ?? "";
    expect(readFileSync(join(worktree, ROUTING), "utf8")).toContain("\n| Models | frame: fable, build: sonnet, round: sonnet |\n");
    const asked = readDecisionRecord(readFileSync(join(worktree, RECORD), "utf8")).questions;
    const answers = [
      { workItemId: id, questionId: asked[0]?.id ?? 0, answer: "Whole Owl Chain" },
      { workItemId: id, questionId: asked[1]?.id ?? 0, answer: "Haiku" },
    ];
    expect(await c.asked({ type: "answerBatch", requestId: 3, request: c.workItem(id)?.request ?? 0, answers })).toMatchObject({ type: "done" });
    await c.chain(id, "rested");
    const routing = readFileSync(join(worktree, ROUTING), "utf8");
    expect([routing.includes("applies:"), routing.includes("```iadd"), routing.includes("\n| Models | inspection: haiku |\n")]).toEqual([false, false, true]);
    expect(await c.until(() => c.workItem(id)?.route?.models?.every((each) => each.applied === null) ? c.workItem(id)?.route?.models : undefined)).toEqual([{ stage: "inspection", model: "haiku", applied: null }]);
    const launched = (role: string): unknown[] => started.filter((each) => each.role?.role === role).map((each) => (each as { model?: string }).model);
    expect([launched("framer"), launched("crafter"), launched("proofer"), launched("inspector")]).toEqual([["fable"], ["haiku"], ["opus"], ["haiku"]]);
  });
});
