// layer: daemon
// A work item that stands in no request, as one made on a picked branch with
// no issue named (#1978): the daemon's chain writes no question of the batch
// for it, whichever commit of a stage would hold one, and a record that holds
// an open one all the same, as a picked branch carries it or a pane's chain
// command wrote it, gives the work item a request of its own, through which
// the question is answered and the chain goes on. A question a stage asked is
// none of these, and the orchestrator rules on it (#1969). Who takes a request is
// decided in `request-hold.test.ts`, what a judgment at the head owes such a
// work item stands in `chain-branch-name.test.ts`, and the questions of a work
// item in a request in `stages-before-build.test.ts`. Every session runs on
// the fake adapter, and `gh` is a stand-in.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { chainCommand } from "../src/daemon/chain-command";
import { ROUTE_SUBJECT } from "../src/daemon/chain/record-names";
import { judgedRoutingText, routeQuestion, routingText } from "../src/daemon/chain/routing";
import { PARKED_SAYS } from "../src/daemon/chain/says";
import { type NewStageQuestion, readDecisionRecord, withBatchQuestion, withStageQuestion } from "../src/daemon/decision-record-text";
import { issueRecordText } from "../src/daemon/issue-record";
import { questionScreen, batchSection } from "../src/renderer/view/questions";
import type { ServerMessage } from "../src/shared/protocol";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { BUNDLE } from "./chain-command-run";
import { asksFold, builds, clean, closesBlock, crafterRouting, foldBlock, givenFix, judges, judgesRoute, noted, phaseOf, planOf, proofs, roles } from "./chain-roles";
import { client, stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, TRAILER, VERSION, commitAll, commitsAfterMain, refuseOnce, status, write } from "./chain-work-item";
import { listensApart } from "./cut-daemon-run";
import { NONE_RUNNING } from "./daemon-run";
import { branchOf, git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` in no request, with its branch's code alone, built once for the file. */
const builtWork = world(() => stageWorld("built"));

const ROUTING = `${DIRECTORY}/routing.md`;
const RECORD = `${DIRECTORY}/decisions.md`;
const ISSUE = { number: 7, url: "https://github.com/owner/project/issues/7", title: "Cleared work", state: "open" as const, labels: [], assignees: [], updatedAt: "", body: "Greet the person.", author: null, createdAt: "2026-11-20T09:00:00Z", comments: [] };
const LEFT = { route: "left", destination: "pull-request", answered: TODAY } as const;
/** A question the crafter's fix pass before any round asked, which the orchestrator rules on. */
const STAGE_ASKS: NewStageQuestion = { asks: "Which store holds the drafts?", grounds: "The frame names none.", by: "crafter", at: { stage: "fix-pass", number: 0 }, options: [], default: null };
/** A pass over the work items' records every 50 ms, so a case waits for no interval. */
const READS = { commitPollMs: 50 } as const;

type Client = Awaited<ReturnType<typeof client>>;
const atHead = (worktree: string, path: string): string => git(worktree, "show", `HEAD:${path}`);
const holds = (worktree: string, path: string): boolean => git(worktree, "ls-tree", "--name-only", "HEAD", "--", path).trim() !== "";

/** Commits what an issue's work item holds before its first stage: its routing, which leaves the route to the orchestrator and names no framer where none is given, and the record of the issue. */
function carries(worktree: string, branch: string, routing = routingText(NAME, branch, TODAY, null, LEFT)): void {
  write(worktree, ROUTING, routing);
  write(worktree, `${DIRECTORY}/issue.md`, issueRecordText(ISSUE, NOW));
  commitAll(worktree, "chore: declare the work item's routing");
}

/** Commits beside them the judgment `inspection` of the route and the question of the batch that asks it, as the work item that made the branch left them. */
function carriesQuestion(worktree: string, branch: string): void {
  const judged = judgedRoutingText(routingText(NAME, branch, TODAY, null, LEFT), { route: "inspection", grounds: "One file's greeting changes.", look: null }, null, TODAY);
  const question = routeQuestion(judged);
  if (question === null) throw new Error("the judged routing asks no question");
  carries(worktree, branch, judged);
  write(worktree, RECORD, withBatchQuestion("", question));
  commitAll(worktree, "chore: record the question");
}

/** Stores the first work item's chain parked, as it rested on the question under a build that gave the work item no request, in the run folder of a daemon that closed. */
function parks(runDir: string): void {
  const file = join(runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { chain: unknown }[] }[] };
  store.repositories[0]!.workItems[0]!.chain = { state: "parked", says: PARKED_SAYS, stages: [], since: 1 };
  writeFileSync(file, JSON.stringify(store));
}

const listed = (c: Client): { workItems: WorkItem[]; archived: WorkItem[] }[] => c.messages.filter((m): m is Extract<ServerMessage, { type: "inbox" | "ready" }> => m.type === "inbox" || m.type === "ready");

/** The request the lists carry of the work item once they carry its question. It fails where a list the client was sent before carried the question with no request, or with another. */
async function asked(c: Client, id: number): Promise<number> {
  const request = await c.until(() => ((c.workItem(id)?.questions.length ?? 0) > 0 ? (c.workItem(id)?.request ?? 0) : undefined));
  const sent = listed(c).flatMap(({ workItems, archived }) => [...workItems, ...archived].filter((item) => item.id === id && item.questions.length > 0));
  expect([request > 0, new Set(sent.map((item) => item.request))]).toEqual([true, new Set([request])]);
  return request;
}

/** Answers the work item's question of the route, whose judgment is `inspection`, with the whole Owl Chain, as the question screen sends it, and waits until the answer and the route it chose stand at the head, in the request the question took. */
async function answers(c: Client, id: number, worktree: string, request: number): Promise<void> {
  expect(atHead(worktree, ROUTING)).not.toContain("| Review | through the review chain |");
  expect(await c.asked({ type: "answerBatch", requestId: 90, request, answers: [{ workItemId: id, questionId: 1, answer: "Whole Owl Chain" }] })).toEqual({ type: "done", requestId: 90 });
  await c.until(() => (atHead(worktree, ROUTING).includes("| Review | through the review chain |") ? true : undefined));
  expect(readDecisionRecord(atHead(worktree, RECORD)).questions.find((question) => question.id === 1)?.state).toEqual({ is: "answered", answer: "Whole Owl Chain" });
  expect(c.workItem(id)?.request).toBe(request);
}

describe("the chain of a work item in no request, whose branch holds an issue's record", () => {
  it("records the orchestrator's judgment of the route with no question of the batch and no model asked, lists it no model, and goes on to the pull request (#1978, N1)", async () => {
    const judges = `${judgesRoute("inspection")("The judgment of the route")}\n\`\`\`iadd\nrecommend: inspection\nmodel: sonnet\ngrounds: One file changes.\n\`\`\`\n`;
    const { adapter, started } = noted(roles({ orchestrator: () => judges }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, ...READS });
    const { id, worktree } = workItems[0]!;
    carries(worktree, branchOf(workItems[0]!));
    expect(await c.startChain(id)).toBe("done");
    await c.until(() => (["rested", "parked"].includes(c.workItem(id)?.chain?.state ?? "") ? true : undefined));
    expect([c.workItem(id)?.chain?.state, c.workItem(id)?.pullRequest?.number]).toEqual(["rested", 1]);
    expect(commitsAfterMain(worktree)[2]).toEqual({ subject: ROUTE_SUBJECT, body: TRAILER, paths: [ROUTING] });
    expect([atHead(worktree, ROUTING).includes("recommends:"), holds(worktree, RECORD), started[0]?.prompt.includes("recommend:")]).toEqual([false, false, false]);
    expect(c.workItem(id)?.request ?? null).toBeNull();
  });

  it("rules first on a question a stage asked that its record holds, is parked on none, takes no request and sends the window no question, and goes on by the route judged (#1969, #1978)", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ orchestrator: judgesRoute("inspection") }), ...READS });
    const { id, worktree } = workItems[0]!;
    carries(worktree, branchOf(workItems[0]!));
    write(worktree, RECORD, withStageQuestion("", STAGE_ASKS));
    commitAll(worktree, "chore: record the questions a stage asked");
    expect(await c.startChain(id)).toBe("done");
    const chain = await c.until(() => {
      const now = c.workItem(id)?.chain;
      return ["rested", "parked", "stopped"].includes(now?.state ?? "") ? now : undefined;
    });
    expect([chain?.state, chain?.stages.map(({ kind }) => kind).slice(0, 2), c.workItem(id)?.pullRequest?.number]).toEqual(["rested", ["ruling", "route"], 1]);
    const record = readDecisionRecord(atHead(worktree, RECORD));
    expect([record.stageQuestions.length, record.questions, record.noBatch, record.decisions[0]?.grounds.startsWith("On question 1: ")]).toEqual([1, [], null, true]);
    const sent = listed(c).flatMap((list) => list.workItems.filter((item) => item.id === id));
    expect(sent.filter((item) => item.questions.length > 0 || (item.request ?? null) !== null)).toEqual([]);
  });

  it("commits a judgment an earlier run left as it stands, and writes no question (#1978, N2)", async () => {
    const { adapter, started } = noted(roles({ orchestrator: judgesRoute("inspection") }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, ...READS });
    const { id, worktree } = workItems[0]!;
    carries(worktree, branchOf(workItems[0]!));
    refuseOnce(worktree, ROUTE_SUBJECT);
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "stopped");
    const left = readFileSync(join(worktree, ROUTING), "utf8");
    expect([left.includes("\nby: orchestrator\n"), existsSync(join(worktree, RECORD))]).toEqual([true, false]);
    expect(await c.startChain(id)).toBe("done");
    await c.until(() => (["rested", "parked"].includes(c.workItem(id)?.chain?.state ?? "") ? true : undefined));
    expect(c.workItem(id)?.chain?.state).toBe("rested");
    expect(commitsAfterMain(worktree)[2]).toEqual({ subject: ROUTE_SUBJECT, body: TRAILER, paths: [ROUTING] });
    expect([atHead(worktree, ROUTING), started.filter(({ role }) => role?.role === "orchestrator").length]).toEqual([left, 1]);
  });

  it("commits the frame, and the reframe after a round, with no question of the batch and no `batch: none`, keeps the framer's row for a person with its default, and goes on (#1978, N3)", async () => {
    const row = "| Q1 | Does the greeting end with a full stop? | a person | (a) It does. (b) It does not. | (a) | open |";
    const framer = (cwd: string, prompt: string): void => {
      const design = join(cwd, DIRECTORY, "frame/design.md");
      if (prompt.startsWith("The reframe after review round 1 ")) return writeFileSync(design, `${readFileSync(design, "utf8")}Reframed 2026-12-01 by framer, after round 1.\n`);
      write(cwd, `${DIRECTORY}/frame/design.md`, "# Design: cleared work\n\nFramed 2026-11-30 by framer, before the build.\n");
      write(cwd, `${DIRECTORY}/frame/plan.md`, planOf([""]));
      write(cwd, `${DIRECTORY}/frame/questions.md`, `# Questions for the planner: cleared work\n\n| # | Question | Who can answer | Options & what each implies | Default until answered | Status |\n|---|---|---|---|---|---|\n${row}\n`);
    };
    const crafter = (cwd: string, prompt: string): string | undefined => {
      if (phaseOf(prompt) !== 0) return builds(cwd, prompt);
      write(cwd, "src/part-1.ts", "export const part = 1;\n// The greeting ends.\n");
      git(cwd, "commit", "--quiet", "-am", "fix: end the greeting");
      const commit = git(cwd, "rev-parse", "HEAD").trim();
      return givenFix(prompt).open.map((finding) => closesBlock(finding, `fixed ${commit}`)).join("\n");
    };
    const roleAdapter = roles({ framer, crafter, proofer: (given) => (given.round > 2 ? clean(given) : proofs(given)).replaceAll("feature.txt", "src/part-1.ts"), orchestrator: (prompt) => (asksFold(prompt) ? foldBlock("yes", [1], "The design names no full stop.") : judges(prompt)) });
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter, ...READS });
    const made = workItems[0]!;
    const { id, worktree } = made;
    git(worktree, "reset", "--quiet", "--hard", made.baseCommit);
    carries(worktree, branchOf(made), crafterRouting(branchOf(made), { route: "review", destination: "stop", answered: TODAY }).replace("| Planning | the session |", "| Planning | framer |"));
    expect(await c.startChain(id)).toBe("done");
    await c.until(() => (["rested", "parked", "stopped"].includes(c.workItem(id)?.chain?.state ?? "") ? true : undefined));
    expect([c.workItem(id)?.chain?.says, c.workItem(id)?.chain?.stages.filter(({ kind }) => kind === "frame").map(({ round }) => round)]).toEqual([expect.stringContaining("round 2"), [0, 1]]);
    const record = readDecisionRecord(atHead(worktree, RECORD));
    expect([record.questions, record.noBatch, atHead(worktree, `${DIRECTORY}/frame/questions.md`).includes(row)]).toEqual([[], null, true]);
    expect(commitsAfterMain(worktree).find(({ subject }) => subject === "chore: record the frame of the work item")?.paths.includes(RECORD)).toBe(false);
  });
});

describe("a work item in no request whose record holds an open question of the batch (#1978, N5 and N6)", () => {
  it("takes a request of its own where a picked branch carries the question, offers the answer in its view and on the question screen, and lets its chain start once it is answered", async () => {
    const { c, made } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }), ...READS });
    git(made.repo, "switch", "--quiet", "--create", "feat/picked");
    write(made.repo, "picked.txt", "A greeting\n");
    carriesQuestion(made.repo, "feat/picked");
    git(made.repo, "switch", "--quiet", "main");
    const created = await c.asked({ type: "createWorkItem", requestId: 80, repo: made.repo, title: "Picked work", branch: "feat/picked", cols: 80, rows: 24 });
    if (created.type !== "workItemCreated") throw new Error(JSON.stringify(created));
    const { id, worktree } = created.workItem;
    expect(await c.startChain(id)).toBe("The work item waits for the answers of its batch, on the question screen.");
    const request = await asked(c, id);
    const lists = listed(c).at(-1)!.workItems;
    expect(batchSection(c.workItem(id)!, lists, null)).toMatchObject({ head: "Waiting for your answers", opens: request });
    expect(questionScreen(lists, NOW).requests.map((each) => [each.request, each.workItems.map((item) => item.id)])).toEqual([[request, [id]]]);
    // No other work item is in the request, and one whose record holds no such question takes none.
    expect(lists.filter((item) => (item.request ?? null) !== null).map((item) => item.id)).toEqual([id]);
    await answers(c, id, worktree, request);
    expect(await c.startChain(id)).toBe("done");
    expect((await c.chain(id, "rested")).stages.map(({ kind }) => kind)).toEqual(["round", "gate", "inspection", "pull-request"]);
  });

  it("takes one from a daemon in a process of its own that starts over a stored work item whose branch carries the question, before the first list that carries it, and its answer starts the parked chain", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles() });
    const { id, worktree } = stood.workItems[0]!;
    await stood.d.close();
    carriesQuestion(worktree, branchOf(stood.workItems[0]!));
    parks(stood.runDir);
    const c = await client(await listensApart(cleanups, stood, "answers"), cleanups);
    await c.message("ready");
    const request = await asked(c, id);
    expect(c.workItem(id)?.chain?.state).toBe("parked");
    await answers(c, id, worktree, request);
    expect((await c.chain(id, "rested")).stages.map(({ kind }) => kind)).toEqual(["round", "gate", "inspection", "pull-request"]);
  });

  it("takes one for that question alone where the record holds a question a stage asked too, whose ruling is the first stage once the person answered (#1969)", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }), ...READS });
    const { id, worktree } = workItems[0]!;
    carriesQuestion(worktree, branchOf(workItems[0]!));
    write(worktree, RECORD, withStageQuestion(readFileSync(join(worktree, RECORD), "utf8"), STAGE_ASKS));
    commitAll(worktree, "chore: record the questions a stage asked");
    const request = await asked(c, id);
    expect(c.workItem(id)?.questions.map((question) => question.id)).toEqual([1]);
    expect(await c.startChain(id)).toBe("The work item waits for the answers of its batch, on the question screen.");
    await answers(c, id, worktree, request);
    expect(await c.startChain(id)).toBe("done");
    expect((await c.chain(id, "rested")).stages.map(({ kind }) => kind)).toEqual(["ruling", "round", "gate", "inspection", "pull-request"]);
  });

  it("takes one while changes of its repository and of another do not end, and its answer starts the parked chain once its own repository's has ended, whatever the other's does (#1981)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    const { id, worktree } = stood.workItems[0]!;
    await stood.d.close();
    carriesQuestion(worktree, branchOf(stood.workItems[0]!));
    parks(stood.runDir);
    const { d, url } = await stood.start();
    const ends: (() => void)[] = [];
    for (const changed of [{ workItem: id }, { checkout: "/work/another" }]) void d["changes"].queue(changed, () => new Promise<void>((resolve) => ends.push(resolve)));
    cleanups.push(() => ends.forEach((end) => end()));
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    await answers(c, id, worktree, await asked(c, id));
    // The request's turn is queued before the answer is given, and waits behind its repository's change.
    expect([c.workItem(id)?.chain?.state, d["parts"].chainStart["turnsQueued"].size, ends.length]).toEqual(["parked", 1, 2]);
    ends[0]!();
    expect((await c.chain(id, "rested")).stages.map(({ kind }) => kind)).toEqual(["round", "gate", "inspection", "pull-request"]);
    expect(d["changes"]["orders"].size).toBe(1);
  });

  it("goes on once both kinds of question its record holds are answered, where the person answers first the one that parks it alone, whose answer tries a start the batch refuses", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    const { id, worktree } = stood.workItems[0]!;
    await stood.d.close();
    carriesQuestion(worktree, branchOf(stood.workItems[0]!));
    write(worktree, RECORD, `${readFileSync(join(worktree, RECORD), "utf8")}\n\`\`\`aicd\nquestion: 2\nasks: Does the greeting end with a full stop?\ngrounds: No document says.\nstate: open\n\`\`\`\n`);
    commitAll(worktree, "chore: record the question an earlier build wrote");
    parks(stood.runDir);
    const { d, url } = await stood.start();
    const placed = vi.spyOn(d["changes"] as unknown as { inOrder: (order: string | null) => Promise<void> }, "inOrder");
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    const request = await asked(c, id);
    expect(await c.asked({ type: "answerQuestions", requestId: 84, workItemId: id, answers: [{ questionId: 2, answer: "It does." }] })).toEqual({ type: "done", requestId: 84 });
    // The start that answer tries has been refused once the chain holds the daemon's own time in place of the stored one.
    const refused = await c.until(() => ((c.workItem(id)?.chain?.since ?? 1) === 1 ? undefined : c.workItem(id)?.chain));
    expect([refused?.state, refused?.says]).toEqual(["parked", PARKED_SAYS]);
    // Each step waited in the order of the work item's repository, the start the answer asked for among them (#1981).
    expect(new Set(placed.mock.calls.map(([order]) => order))).toEqual(new Set(["PROJECT"]));
    await answers(c, id, worktree, request);
    expect((await c.chain(id, "rested")).stages.map(({ kind }) => kind)).toEqual(["round", "gate", "inspection", "pull-request"]);
  });

  it("takes one where a pane's chain command wrote the question, whose answer rewrites the routing", async () => {
    const { c, workItems, runDir, made } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles(), ...READS });
    const { id, worktree } = workItems[0]!;
    carries(worktree, branchOf(workItems[0]!));
    const answer = join(made.base, "route.md");
    writeFileSync(answer, judgesRoute("inspection")("The judgment of the route"));
    const end = await chainCommand(["route", answer], { cwd: worktree, env: { PATH: process.env.PATH, HOME: made.base, OWLERY_RUN_DIR: runDir, OWLERY_BASE: "main" }, bundleDir: BUNDLE, version: VERSION, now: () => NOW, input: () => Promise.resolve(""), say: () => undefined });
    expect([end.err, end.code]).toEqual(["", 0]);
    await answers(c, id, worktree, await asked(c, id));
  });

  it("takes none while it is archived, and one at its restore", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: roles(), ...READS });
    const { id, worktree } = stood.workItems[0]!;
    expect(await stood.c.asked({ type: "archiveWorkItem", requestId: 81, id, running: NONE_RUNNING })).toMatchObject({ type: "done" });
    await stood.d.close();
    carriesQuestion(worktree, branchOf(stood.workItems[0]!));
    const c = await client(await stood.start(), cleanups);
    await c.message("ready");
    expect([c.workItem(id)?.questions.length, c.workItem(id)?.request ?? null]).toEqual([1, null]);
    expect(await c.asked({ type: "restoreWorkItem", requestId: 83, id })).toMatchObject({ type: "done" });
    await c.until(() => ((c.workItem(id)?.archivedAt ?? null) === null ? true : undefined));
    expect(c.workItem(id)?.request ?? 0).toBeGreaterThan(0);
  });
});
