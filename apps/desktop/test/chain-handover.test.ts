// layer: pty
// A hand-over (#55): a work item made from an issue in the "New work item"
// form with "Nothing: Owlery builds it", whose chain the daemon starts once
// the creation's records are committed, with no person's word. Each case
// starts a daemon on a copy of a world that holds the records root and one
// other work item, and hands over an issue a stand-in for `gh` reads; every
// stage runs on the fake adapter, whose framer writes a frame of one phase
// and whose crafter builds it, so no case starts an agent or reaches GitHub.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { PARKED_SAYS, reviewedSays, type RouteAnswer } from "../src/daemon/chain";
import type { MachineReader } from "../src/daemon/machine";
import type { Chain } from "../src/shared/protocol";
import { builds, type Cleanups, clean, client, givenInspection, givenRound, judges, noted, planOf, runSection, standing, standingWorld, write } from "./chain-run";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A world with the records root, a broad gate that passes, and one work item, which a case's pane runs in. */
const otherWork = world(() => standingWorld(["Other work"]));

/** The issue the cases hand over, as `gh issue view` prints it. Its title names the directory the daemon makes, `1795388700-cleared-work` at the cases' clock. */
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

/**
 * A stand-in for the person's `gh` in a folder under `base`, which notes
 * each call's arguments, answers `issue view` with `ISSUE`, `pr list` with
 * no pull request and `repo view` with `main` as the default branch, and
 * exits 97 for every other call, which `others` then names.
 */
function issueGh(base: string): { gh: [string]; others: () => string[] } {
  const folder = join(base, "gh-handover");
  mkdirSync(folder);
  write(folder, "issue.json", JSON.stringify(ISSUE));
  standIn(
    join(folder, "gh"),
    [
      `d='${folder}'`,
      'printf \'%s\\n\' "$*" >> "$d/calls"',
      'case "$1 $2" in',
      '  "issue view") cat "$d/issue.json" ;;',
      '  "pr list") echo "[]" ;;',
      `  "repo view") echo '{"defaultBranchRef":{"name":"main"},"viewerDefaultMergeMethod":"SQUASH"}' ;;`,
      '  *) echo "$*" >> "$d/others"; exit 97 ;;',
      "esac",
    ].join("\n"),
  );
  const others = join(folder, "others");
  return { gh: [join(folder, "gh")], others: () => (existsSync(others) ? readFileSync(others, "utf8").split("\n").filter((line) => line !== "") : []) };
}

/** A framer that writes a frame of one phase into the `frame/` folder of the directory its prompt names, with the mark at the design's foot and no question for the person. */
function frames(cwd: string, prompt: string): void {
  const directory = /^- The work item's directory: `(.+)`$/mu.exec(prompt)?.[1] ?? "";
  write(cwd, `${directory}/frame/design.md`, "# Design: cleared work\n\n## Rule changes\n\n- nothing\n  why: the work changes no rule.\n\nFramed 2026-11-30 by framer, before the build.\n");
  write(cwd, `${directory}/frame/plan.md`, planOf([""]));
  write(cwd, `${directory}/frame/questions.md`, "# Questions for the planner: cleared work\n");
}

/** A fake adapter whose framer frames, whose crafter builds each phase, whose proofer finds nothing, whose inspector clears and whose orchestrator answers as `orchestrator` gives, or as `judges` does. */
function handed(orchestrator: (prompt: string) => string = judges): RoleAdapter {
  return fakeAdapter({
    pieces: (prompt, role) => {
      if (role?.role === "framer") return ["The frame is written."];
      if (role?.role === "proofer") return [clean(givenRound(prompt))];
      if (role?.role === "orchestrator") return [orchestrator(prompt)];
      if (role?.role === "inspector") return [runSection(givenInspection(prompt))];
      return ["The phase is built."];
    },
    work: (cwd, prompt, role) => {
      if (role?.role === "framer") frames(cwd, prompt);
      else if (role?.role === "crafter") builds(cwd, prompt);
    },
  });
}

/** The stages of a chain, each by its kind. */
const kinds = (chain: Chain): string[] => chain.stages.map(({ kind }) => kind);

/**
 * A daemon on a copy of `otherWork` that runs `adapter`, with the stand-in
 * for `gh` that reads `ISSUE`, and `hand`, which hands the issue over on the
 * route given, as the form sends it with "Nothing: Owlery builds it", and
 * gives the work item's id once the daemon answers `done`. The stand-in
 * stands in the world's copy, so the daemon `standing` started is closed
 * and another starts on the same run folder with it. A case's cleanup
 * fails where the stand-in was called for anything but its three answers.
 */
async function handing(adapter: RoleAdapter, more: Partial<Parameters<typeof standing>[2]> = {}) {
  const stood = await standing(cleanups, ["Other work"], { world: otherWork, roleAdapter: adapter });
  const gh = issueGh(stood.made.base);
  cleanups.push(() => expect(gh.others()).toEqual([]));
  await stood.d.close();
  const started = await stood.start({ roleAdapter: adapter, gh: gh.gh, ...more });
  const c = await client(started, cleanups);
  await c.message("ready");
  let requestId = 100;
  const hand = async (route: RouteAnswer["route"], destination: RouteAnswer["destination"] = "stop"): Promise<number> => {
    requestId += 1;
    const id = requestId;
    c.send({ type: "createWorkItem", requestId: id, repo: stood.made.repo, title: "", kind: "shell", cols: 80, rows: 24, issues: [ISSUE.number], handOver: true, route: { route, destination } });
    await c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === id));
    const answer = c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === id);
    if (answer?.type === "error") throw new Error(answer.message);
    const made = await c.until(() => c.workItem(2));
    return made.id;
  };
  return { ...stood, c, d: started.d, gh, hand };
}

describe("a hand-over runs the route its rows say (#55, Scope items 3 and 5, scenario 2)", () => {
  it("runs the frame, the build of its one phase, the broad gate and the inspection under the inspection alone, with no round, and rests cleared at the branch", async () => {
    const { adapter, started } = noted(handed());
    const { c, hand } = await handing(adapter);
    const id = await hand("inspection");
    const chain = await c.chain(id, "rested");
    expect([kinds(chain), chain.atEnd]).toEqual([["frame", "build", "gate", "inspection"], true]);
    expect(started.map(({ role }) => role?.role)).toEqual(["framer", "crafter", "inspector"]);
  });

  it("runs the frame, the build of its one phase and round 1 under the review alone, and rests at reviewed with no gate and no inspection", async () => {
    const { adapter, started } = noted(handed());
    const { c, hand } = await handing(adapter);
    const id = await hand("review");
    const chain = await c.chain(id, "rested");
    expect([kinds(chain), chain.says, chain.atEnd]).toEqual([["frame", "build", "round"], reviewedSays(1), true]);
    expect(started.map(({ role }) => role?.role)).toEqual(["framer", "crafter", "proofer"]);
  });

  it("runs the judgment of a route left to the orchestrator and the frame with no rest between them; the frame's batch asks the route judged, and once it is answered and the chain started, it builds, judges the route again on the build and clears with no round", async () => {
    const judgment = (prompt: string): string => (prompt.startsWith("The judgment of the route") ? "```iadd\nroute: inspection\ngrounds: One file's greeting changes.\n```\n" : judges(prompt));
    const { adapter, started } = noted(handed(judgment));
    const { c, hand } = await handing(adapter);
    const id = await hand("left", "stop");
    const parked = await c.chain(id, "parked");
    expect([kinds(parked), parked.says]).toEqual([["route", "frame"], PARKED_SAYS]);
    const request = c.workItem(id)?.request ?? 0;
    expect(await c.asked({ type: "answerBatch", requestId: 1, request, answers: [{ workItemId: id, questionId: 1, answer: "Inspection only" }] })).toMatchObject({ type: "done" });
    // The batch's answer starts the chain in phase 2 (`startRequest`); here the case starts it, as a person's word does.
    expect(await c.startChain(id)).toBe("done");
    const chain = await c.chain(id, "rested");
    expect([kinds(chain), chain.atEnd]).toEqual([["route", "frame", "build", "route", "gate", "inspection"], true]);
    expect(started.map(({ role }) => role?.role)).toEqual(["orchestrator", "framer", "crafter", "orchestrator", "inspector"]);
  });
});

describe("a hand-over waits for the machine (#55, scenario 4)", () => {
  it("queues the first stage with its place on the line where a pane that counts holds the one place under the cap on agents, and starts it once the pane ends", async () => {
    const machine: MachineReader = { read: () => ({ memoryBytes: 36 * 1024 ** 3, cores: 12, performanceCores: 6, load: 0, disk: null }), sizeOf: () => Promise.resolve(null), memoryOf: () => Promise.resolve(new Map()) };
    const { adapter, started } = noted(handed());
    const { c, hand, workItems } = await handing(adapter, { machine });
    expect(await c.asked({ type: "setCaps", requestId: 1, agents: 1 })).toMatchObject({ type: "done" });
    // A Claude Code pane of the other work item takes the one place.
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: workItems[0]!.id });
    const pane = await c.message("started", (m) => m.requestId === 2);
    await c.message("machine", (m) => m.machine.agents.running === 1);
    const id = await hand("inspection");
    const queued = await c.until(() => {
      const newest = c.messages.findLast((m) => m.type === "machine");
      return newest?.type === "machine" && newest.machine.agents.queue.length === 1 ? newest.machine.agents.queue : undefined;
    });
    const waiting = c.messages.flatMap((m) => (m.type === "headless" && m.headless.id === queued[0] ? [m.headless] : [])).at(-1);
    expect([waiting?.workItemId, waiting?.role, waiting?.state]).toEqual([id, { role: "framer", stage: "frame" }, "queued"]);
    expect(started).toEqual([]);
    c.send({ type: "close", id: pane.session.id });
    const chain = await c.chain(id, "rested");
    expect(kinds(chain)).toEqual(["frame", "build", "gate", "inspection"]);
    expect(started[0]?.role).toEqual({ role: "framer", stage: "frame" });
  });
});
