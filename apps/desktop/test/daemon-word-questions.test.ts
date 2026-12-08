// layer: pty
// The person's answers to a work item's questions (`src/daemon/daemon-word.ts`):
// the questions an earlier build parked a work item with, and the batch of
// a request. Every daemon runs on the fake adapter, on a temporary
// repository, and no case starts an agent. The commit of the person's word
// stands in `daemon-word.test.ts`.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { STAGE_RANGES_FILE } from "../src/daemon/stage-ranges";
import { routeRows, withModels } from "../src/daemon/routing-declaration";
import { withBatchQuestion, withDecision, withQuestion } from "../src/daemon/decision-record-text";
import type { ModelChoice, StageName } from "../src/shared/stage-models";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { branchOf, git } from "./repositories";
import { dayOf, judgedRoutingText, modelQuestions, routeQuestion, routingText } from "../src/daemon/chain/routing";
import { client, withStoredWorkItems, storedWorlds, settled, withDirectory, recordIn, bytesIn, itemOf, parkedByHand, handedOver, listedAfter } from "./daemon-run";
import { ownPath } from "./own-repository";
import { writeAlone } from "./chain-command-run";

/** The work items each case starts from, in a world built once for each list of titles for a run and shared by its files (`worlds.ts#sharedWorld`), with no pane: no case reads one. */
const stored = storedWorlds(["Parked", "Another"], ["Parked", "Never parked", "Answered", "No directory"], ["Archived"], ["Routed", "Asked twice", "Framing"], ["Judged direct"], ["Recommended"]);

describe("the questions an earlier build parked a work item with", () => {
  const BASE = { asks: "Which base does the branch start from?", grounds: "No document names the base of a hotfix.", options: [{ label: "main", implies: "The release's fixes are not in it." }, { label: "release/v0.0.2", implies: "It merges after the release." }], default: "main" };
  const FREE = { asks: "May the session push to the remote?", grounds: "A push needs the person's approval." };
  const ASKING = { by: "inspector", questions: [BASE, FREE] };
  /** The two questions of `ASKING` as the daemon sends them open, numbered from `first`. */
  const open = (since: number, first = 1) => [
    { id: first, ...BASE, by: "inspector", answer: null, since },
    { id: first + 1, ...FREE, by: "inspector", options: [], default: null, answer: null, since },
  ];
  const TYPED = "둘 다 아니고, 세 번째 방법으로";

  it("ends the park at an `answerQuestions`: each open block reads `answered` with its answer as typed, cut as every text is, the answer comes before the inbox that carries it, and the answered blocks stay in the record beside the questions of a later park", async () => {
    let clock = 1000;
    // The daemon reads the branches at the hello and at a `readLists` alone, and at no interval within the case: a commit the answer makes reaches no list among the messages the case counts, as a read at the interval could: the `readLists` of `parkedByHand` leaves the next read of the interval where it stood, so it can come at any step after the helper.
    const { c, url, workItems } = await withStoredWorkItems(stored(["Parked", "Another"]), { now: () => clock, commitPollMs: 60_000 });
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    withDirectory(b);
    await parkedByHand(c, a.id, directory, ASKING);
    const other = await client(url);
    await other.message("ready");
    c.messages.length = 0;
    clock = 2000;
    c.send({ type: "answerQuestions", requestId: 1, workItemId: a.id, answers: [{ questionId: 2, answer: `  ${TYPED}\n` }, { questionId: 1, answer: "main" }] });
    const inbox = await listedAfter(c, 1);
    const answered = [{ ...open(1000)[0]!, answer: "main", since: 2000 }, { ...open(1000)[1]!, answer: TYPED, since: 2000 }];
    expect([itemOf(inbox, a.id)?.questions, itemOf(inbox, b.id)?.questions]).toEqual([answered, []]);
    expect(recordIn(directory)?.questions.map(({ state }) => state)).toEqual([{ is: "answered", answer: "main" }, { is: "answered", answer: TYPED }]);
    // Every client is told, and the one that asked alone is answered.
    expect(itemOf(await other.message("inbox"), a.id)?.questions).toEqual(answered);
    expect(other.messages.map((m) => m.type)).toEqual(["ready", "inbox"]);

    clock = 3000;
    await parkedByHand(c, a.id, directory, { by: "proofer", questions: [{ asks: "And the credential?", grounds: "An approval." }] });
    expect(recordIn(directory)?.questions.at(-1)).toMatchObject({ id: 3, asks: "And the credential?", by: "proofer", state: { is: "open" } });
    // The answered questions need no answer again: the message answers the open one alone.
    clock = 4000;
    c.send({ type: "answerQuestions", requestId: 2, workItemId: a.id, answers: [{ questionId: 3, answer: "가".repeat(2001) }] });
    await c.message("done", (m) => m.requestId === 2);
    expect(recordIn(directory)?.questions.map(({ id, state }) => [id, state])).toEqual([[1, { is: "answered", answer: "main" }], [2, { is: "answered", answer: TYPED }], [3, { is: "answered", answer: "가".repeat(2000) }]]);
  });

  it("refuses an `answerQuestions` that leaves an open question out, answers an id that is no open question of the record or one question twice, gives an empty answer, names a work item with no open question, one with no directory or one it does not keep, or is of another shape, with the file byte for byte as it stood and no inbox after", async () => {
    let clock = 1000;
    // The daemon reads the branches 30 ms apart, so the lists that carry the answer's commit come at once and not up to 3 s after it: the case asserts no interval of that read.
    const { d, c, url, workItems } = await withStoredWorkItems(stored(["Parked", "Never parked", "Answered", "No directory"]), { now: () => clock, commitPollMs: 30 });
    const [a, b, answered, none] = workItems as [(typeof workItems)[0], (typeof workItems)[0], (typeof workItems)[0], (typeof workItems)[0]];
    const directories = [withDirectory(a), withDirectory(b), withDirectory(answered)];
    d.decided(a.id, { kind: "default", says: "Start from main.", grounds: "The default base." });
    await parkedByHand(c, a.id, directories[0]!, ASKING);
    await parkedByHand(c, answered.id, directories[2]!, { by: "proofer", questions: [FREE] });
    c.send({ type: "answerQuestions", requestId: 1, workItemId: answered.id, answers: [{ questionId: 1, answer: "Yes." }] });
    await c.message("inbox", (m) => itemOf(m, answered.id)?.questions[0]?.answer === "Yes.");
    // The answer's commit reaches the lists at the daemon's next read of the branches, so the case waits for those lists before it clears its messages:
    // a run slowed past that read met them among the refusals (#627).
    await c.message("inbox", (m) => itemOf(m, answered.id)?.commits?.some(({ subject }) => subject === "chore: record the person's answers") === true);
    const bytes = directories.map(bytesIn);
    c.messages.length = 0;
    clock = 2000;
    // The decision took the id 1, so the two questions of the park are 2 and 3.
    const both = [{ questionId: 2, answer: "main" }, { questionId: 3, answer: TYPED }];
    const shape = "an answer names a work item and gives an answer to each of its open questions";
    const refusals = [
      [2, { workItemId: a.id, answers: [both[0]] }, "Question 3 has no answer."],
      [3, { workItemId: a.id, answers: [] }, "Question 2 has no answer."],
      [4, { workItemId: a.id, answers: [...both, { questionId: 9, answer: "a third" }] }, `Work item ${a.id} holds no open question 9.`],
      [5, { workItemId: a.id, answers: [...both, { questionId: 1, answer: "a decision's id" }] }, `Work item ${a.id} holds no open question 1.`],
      [6, { workItemId: a.id, answers: [...both, { questionId: 3, answer: "again" }] }, "Question 3 is answered twice."],
      [7, { workItemId: a.id, answers: [both[0], { questionId: 3, answer: " \n\t" }] }, "Give an answer to question 3."],
      [8, { workItemId: b.id, answers: both }, `Work item ${b.id} waits for no answer.`],
      [9, { workItemId: answered.id, answers: [{ questionId: 1, answer: "another" }] }, `Work item ${answered.id} waits for no answer.`],
      [10, { workItemId: none.id, answers: both }, `Work item ${none.id} has no record of decisions.`],
      [11, { workItemId: 99, answers: both }, "no work item 99"],
      [12, { workItemId: String(a.id), answers: both }, shape],
      [13, { workItemId: a.id, answers: { 2: "main", 3: TYPED } }, shape],
      [14, { workItemId: a.id, answers: [both[0], null] }, shape],
      [15, { workItemId: a.id, answers: [both[0], { questionId: "3", answer: TYPED }] }, shape],
      [16, { workItemId: a.id, answers: [both[0], { questionId: 3, answer: 3 }] }, shape],
    ] as const;
    for (const [requestId, fields, message] of refusals) {
      c.send({ type: "answerQuestions", requestId, ...fields });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message });
    }
    await settled(c);
    // Each message but a refusal is named whole, so a failure says what came.
    expect(c.messages.map((m) => (m.type === "error" ? m.type : m))).toEqual(refusals.map(() => "error").concat("error"));
    expect(directories.map(bytesIn)).toEqual(bytes);
    const ready = await (await client(url)).message("ready");
    expect([itemOf(ready, a.id)?.questions, itemOf(ready, b.id)?.questions]).toEqual([open(1000, 2), []]);
    // The message as the refusals above would have it taken, so the case is the one under test.
    c.send({ type: "answerQuestions", requestId: 20, workItemId: a.id, answers: both });
    expect(await c.message("done", (m) => m.requestId === 20)).toEqual({ type: "done", requestId: 20 });
  });

  it("takes an answer for an archived work item, lists it under `archived` with its questions as answered, and reads its record again at its restore, in the inbox that lists it as restored", async () => {
    const { d, c, workItems } = await withStoredWorkItems(stored(["Archived"]), { now: () => 9 });
    const archived = workItems[0]!;
    const directory = withDirectory(archived);
    await parkedByHand(c, archived.id, directory, ASKING);
    c.send({ type: "archiveWorkItem", requestId: 1, id: archived.id, running: { panes: [], headless: [] } });
    expect((await c.message("inbox", (m) => m.archived.length === 1)).archived[0]?.questions).toEqual(open(9));
    c.send({ type: "answerQuestions", requestId: 2, workItemId: archived.id, answers: [{ questionId: 1, answer: "main" }, { questionId: 2, answer: TYPED }] });
    await c.message("done", (m) => m.requestId === 2);
    expect((await c.message("inbox", (m) => m.archived[0]?.questions[0]?.answer === "main")).archived[0]?.questions.map(({ answer }) => answer)).toEqual(["main", TYPED]);
    // A block a stage wrote while the work item was archived, which no pass read.
    const file = join(directory, RECORD_FILE);
    writeFileSync(file, withDecision(readFileSync(file, "utf8"), { kind: "default", decided: "Start from main.", grounds: "The default base." }));
    c.messages.length = 0;
    c.send({ type: "restoreWorkItem", requestId: 3, id: archived.id });
    const restored = await c.message("inbox");
    expect([restored.archived, restored.workItems.map(({ decisions }) => decisions.map(({ id, since }) => [id, since]))]).toEqual([[], [[[3, 9]]]]);
  });
});

describe("the batch of a request", () => {
  const WHOLE = { label: "Whole Owl Chain", implies: "review rounds with their fix passes, the broad gate and the inspection" };
  const ALONE = { label: "Inspection only", implies: "the broad gate and the inspection, with no review round" };
  const ROUTE_QUESTION = { asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", sets: "route" as const, options: [WHOLE, ALONE], default: WHOLE.label };
  const DRAFT = { asks: "Does the screen keep a draft?", grounds: "The issue says nothing of a draft.", by: "framer" };
  const BASE = { asks: "Which base does the work start from?", grounds: "No document names it.", by: "framer", options: [{ label: "main", implies: "" }, { label: "release", implies: "" }], default: "main" };
  const PUSH = { asks: "May the session push?", grounds: "A push needs the person's approval.", by: "inspector" };
  const TYPED = "초안은 남기지 않습니다";
  const CLOCK = Date.UTC(2026, 10, 30, 12);
  /** The record of the first work item: the route question and a question of the framer's, ids 1 and 2. */
  const ROUTED = withBatchQuestion(withBatchQuestion("", ROUTE_QUESTION), DRAFT);
  /** The record of the second: two questions of the batch, ids 1 and 2, and a question that parks it, id 3. */
  const TWICE = withQuestion(withBatchQuestion(withBatchQuestion("", DRAFT), BASE), PUSH);
  const SHAPE = "an answer of a batch names its request, and gives the work item, the question and an answer for each open question of its batch";

  /** Two work items handed over in request 1 with the records given, and a third in request 2 whose record holds no batch yet, each with its directory. */
  const handed = async (first: string, second: string) => {
    const given = await withStoredWorkItems(stored(["Routed", "Asked twice", "Framing"]), { now: () => CLOCK });
    const [a, b, framing] = given.workItems as [WorkItem, WorkItem, WorkItem];
    const directories = [withDirectory(a, "1-routed"), withDirectory(b, "2-asked"), withDirectory(framing, "3-framing")] as const;
    writeFileSync(join(directories[0], RECORD_FILE), first);
    writeFileSync(join(directories[1], RECORD_FILE), second);
    const { d, c, url } = await handedOver(given, [[a.id, b.id], [framing.id]], { now: () => CLOCK });
    /** The bytes of each record and each routing of the two worktrees of request 1. */
    const bytes = (): (string | null)[] => directories.slice(0, 2).flatMap((directory) => [bytesIn(directory), readFileSync(join(directory, "routing.md"), "base64")]);
    return { d, c, url, a, b, framing, directories, bytes };
  };

  it("writes the answers of every work item of a ready request at once, rewrites the routing whose route question was answered with another route, answers `done` before the inbox that carries them, and leaves a question that parks open", async () => {
    const { c, url, a, b, framing, directories } = await handed(ROUTED, TWICE);
    const ready = await (await client(url)).message("ready");
    expect([itemOf(ready, a.id)?.request, itemOf(ready, b.id)?.request, itemOf(ready, framing.id)?.request]).toEqual([1, 1, 2]);
    const untouched = readFileSync(join(directories[1], "routing.md"), "utf8");
    c.send({
      type: "answerBatch",
      requestId: 1,
      request: 1,
      answers: [
        { workItemId: b.id, questionId: 2, answer: "release" },
        { workItemId: a.id, questionId: 1, answer: ALONE.label },
        { workItemId: a.id, questionId: 2, answer: `  ${TYPED}\n` },
        { workItemId: b.id, questionId: 1, answer: "No." },
      ],
    });
    const inbox = await listedAfter(c, 1);
    expect(recordIn(directories[0])?.questions.map(({ id, asked, state }) => [id, asked, state])).toEqual([
      [1, "batch", { is: "answered", answer: ALONE.label }],
      [2, "batch", { is: "answered", answer: TYPED }],
    ]);
    expect(recordIn(directories[1])?.questions.map(({ id, asked, state }) => [id, asked, state])).toEqual([
      [1, "batch", { is: "answered", answer: "No." }],
      [2, "batch", { is: "answered", answer: "release" }],
      [3, "park", { is: "open" }],
    ]);
    const routing = readFileSync(join(directories[0], "routing.md"), "utf8");
    expect(routeRows(routing)).toMatchObject({ review: "straight to the PR", inspection: "the inspector", destination: "open the pull request" });
    expect(routing).toContain(`\n## Why this way\n\nChanged ${dayOf(CLOCK)} by the person, in the batch: Inspection only.\n`);
    // The second work item's route question was none, so its routing is the one it was.
    expect(readFileSync(join(directories[1], "routing.md"), "utf8")).toBe(untouched);
    // A question of the batch says so in the lists, and a question that parks says nothing of it, as an earlier daemon's did.
    expect(itemOf(inbox, a.id)?.questions.map(({ id, asked, sets, answer }) => [id, asked, sets, answer])).toEqual([
      [1, "batch", "route", ALONE.label],
      [2, "batch", null, TYPED],
    ]);
    expect(itemOf(inbox, b.id)?.questions.map((question) => "asked" in question)).toEqual([true, true, false]);
  });

  it("refuses an `answerBatch` that leaves an open question of the batch out, names a question that is none of the batch's of the request, answers one twice, gives an empty answer, answers a route question with no option of it or with a route its routing does not take, names a request that is not ready or that nothing bears, or is of another shape, and one where a worktree of the request cannot take the word, with each record and each routing of the request byte for byte as it stood", async () => {
    const reviewed = withBatchQuestion(withBatchQuestion("", { ...ROUTE_QUESTION, options: [WHOLE, ALONE, { label: "Review only", implies: "review rounds and nothing after them" }] }), DRAFT);
    const { c, a, b, framing, bytes } = await handed(reviewed, TWICE);
    const before = bytes();
    const all = [
      { workItemId: a.id, questionId: 1, answer: ALONE.label },
      { workItemId: a.id, questionId: 2, answer: TYPED },
      { workItemId: b.id, questionId: 1, answer: "No." },
      { workItemId: b.id, questionId: 2, answer: "main" },
    ];
    const [route, ...rest] = all as [(typeof all)[0], ...typeof all];
    const refusals = [
      [2, { request: 1, answers: rest }, `Question 1 of work item ${a.id} has no answer.`],
      [3, { request: 1, answers: [] }, `Question 1 of work item ${a.id} has no answer.`],
      [4, { request: 1, answers: [...all, { workItemId: b.id, questionId: 3, answer: "Yes." }] }, `Work item ${b.id} holds no open question 3 of the batch of request 1.`],
      [5, { request: 1, answers: [...all, { workItemId: framing.id, questionId: 1, answer: "Yes." }] }, `Work item ${framing.id} holds no open question 1 of the batch of request 1.`],
      [6, { request: 1, answers: [...all, route] }, `Question 1 of work item ${a.id} is answered twice.`],
      [7, { request: 1, answers: [{ ...route, answer: " \n\t" }, ...rest] }, `Give an answer to question 1 of work item ${a.id}.`],
      [8, { request: 1, answers: [{ ...route, answer: "inspection only" }, ...rest] }, `Question 1 of work item ${a.id} takes one of its options: Whole Owl Chain, Inspection only or Review only.`],
      [9, { request: 1, answers: [{ ...route, answer: "Review only" }, ...rest] }, "the review alone stops at the branch, and the routing's destination is `open the pull request`"],
      [10, { request: 2, answers: [] }, "The request's batch is not ready: Framing is still being framed."],
      [11, { request: 9, answers: all }, "no request 9"],
      [12, { request: "1", answers: all }, SHAPE],
      [13, { request: 1, answers: { 1: ALONE.label } }, SHAPE],
      [14, { request: 1, answers: [...rest, { ...route, questionId: "1" }] }, SHAPE],
      [15, { request: 1, answers: [...rest, null] }, SHAPE],
    ] as const;
    for (const [requestId, fields, message] of refusals) {
      c.send({ type: "answerBatch", requestId, ...(fields as object) } as never);
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message });
    }
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(refusals.map(() => "error").concat("error"));
    expect(bytes()).toEqual(before);
    // The second work item's worktree cannot take the word, so the first one's answers, which come first, are not written either.
    git(b.worktree, "checkout", "--quiet", "--detach");
    c.send({ type: "answerBatch", requestId: 20, request: 1, answers: all });
    expect((await c.message("error", (m) => m.requestId === 20)).message).toMatch(/^Nothing was written: .+ Send it again once the worktree is on its branch and nothing is under way in it\.$/u);
    expect(bytes()).toEqual(before);
    git(b.worktree, "checkout", "--quiet", branchOf(b));
    // The message as the refusals above would have it taken, so the case is the one under test.
    c.send({ type: "answerBatch", requestId: 21, request: 1, answers: all });
    expect(await c.message("done", (m) => m.requestId === 21)).toEqual({ type: "done", requestId: 21 });
  });

  it("leaves the routing of a judged direct under a destination that opens the pull request as it stands, its `route` block among it, where its route question is answered with its default, so its judgment made with nothing built stands to be made again on a build (scenario 6)", async () => {
    const given = await withStoredWorkItems(stored(["Judged direct"]), { now: () => CLOCK });
    const [a] = given.workItems as [WorkItem];
    const directory = withDirectory(a, "1-judged-direct");
    const left = routingText("1-judged-direct", branchOf(a), dayOf(CLOCK), null, { route: "left", destination: "pull-request", answered: dayOf(CLOCK) });
    const judged = judgedRoutingText(left, { route: "direct", grounds: "One line of the README changes.", look: null }, null, dayOf(CLOCK));
    writeFileSync(join(directory, "routing.md"), judged);
    const asked = routeQuestion(judged);
    if (asked === null) throw new Error("the judged routing asks no route question");
    writeFileSync(join(directory, RECORD_FILE), withBatchQuestion("", asked));
    const { c } = await handedOver(given, [[a.id]], { now: () => CLOCK });
    c.send({ type: "answerBatch", requestId: 1, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: asked.default ?? "" }] });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    // The answer took the judged route, so no line of the routing changed, and its block still holds a judgment that read nothing built.
    const routing = readFileSync(join(directory, "routing.md"), "utf8");
    expect(routing).toBe(judged);
    expect(routeRows(routing)).toMatchObject({ review: "straight to the PR", inspection: "none", destination: "open the pull request", left: { judged: { read: null, by: "orchestrator" } } });
    expect(recordIn(directory)?.questions.map(({ state }) => state)).toEqual([{ is: "answered", answer: "Direct, left to your look" }]);
  });

  it("writes the `Models` row from the answers to the questions of a model, a stage on the answer's model where it differs from its default and none where it is its default, refuses an answer that names none of the options with nothing written, and writes no row where every answer keeps the default (scenario 12)", async () => {
    const recommended = async (answer: string, own: ReadonlyMap<StageName, ModelChoice>, refuses = false, ranges: object | null = null) => {
      const given = await withStoredWorkItems(stored(["Recommended"]), { now: () => CLOCK });
      if (ranges !== null) writeFileSync(join(given.runDir, STAGE_RANGES_FILE), JSON.stringify(ranges));
      const [a] = given.workItems as [WorkItem];
      const directory = withDirectory(a, "1-recommended");
      const left = routingText("1-recommended", branchOf(a), dayOf(CLOCK), null, { route: "left", destination: "pull-request", answered: dayOf(CLOCK) });
      const judged = withModels(judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, dayOf(CLOCK), [{ stage: "round", model: "sonnet", grounds: "The change is small." }]), own);
      writeFileSync(join(directory, "routing.md"), judged);
      const asked = routeQuestion(judged);
      if (asked === null) throw new Error("the judged routing asks no route question");
      writeFileSync(join(directory, RECORD_FILE), [asked, ...modelQuestions(judged)].reduce((text, question) => withBatchQuestion(text, question), ""));
      const { c } = await handedOver(given, [[a.id]], { now: () => CLOCK, bundleDir: ownPath("apps/desktop/role-bundle", __filename) });
      c.send({ type: "answerBatch", requestId: 1, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: asked.default ?? "" }, { workItemId: a.id, questionId: 2, answer }] });
      const said = await c.message(refuses ? "error" : "done", (m) => m.requestId === 1);
      return { id: a.id, said, routing: readFileSync(join(directory, "routing.md"), "utf8"), judged, record: recordIn(directory) };
    };
    const taken = await recommended("Sonnet", new Map([["inspection", "fable"]]));
    expect(taken.said).toEqual({ type: "done", requestId: 1 });
    // The routing's own choice stays beside the answered stage, in the order of the stages.
    expect(routeRows(taken.routing)?.models).toEqual({ reads: true, choice: new Map([["round", "sonnet"], ["inspection", "fable"]]) });
    expect(taken.record?.questions.map(({ state }) => state)).toEqual([{ is: "answered", answer: "Whole Owl Chain" }, { is: "answered", answer: "Sonnet" }]);
    // The Owl Chain's rounds run on Opus, so an answer of Opus leaves the stage out of the row: here it takes the stage the row named out, and the row with it.
    const opus = await recommended("Opus", new Map([["round", "haiku"]]));
    expect(opus.said).toEqual({ type: "done", requestId: 1 });
    expect(opus.judged).toContain("| Models | round: haiku |");
    expect(opus.routing).not.toContain("| Models |");
    // Where every answer keeps the default and the routing holds no row, the routing stands as it was.
    const kept = await recommended("Opus", new Map());
    expect(kept.routing).toBe(kept.judged);
    // The default a person's range brings the stage to is the one an answer keeps: a highest of Sonnet runs the rounds on Sonnet, so an answer of Sonnet writes no row and one of Opus writes it (#699).
    const bounded = await recommended("Sonnet", new Map(), false, { round: { highest: "sonnet" } });
    expect(bounded.routing).toBe(bounded.judged);
    const moved = await recommended("Opus", new Map(), false, { round: { highest: "sonnet" } });
    expect(routeRows(moved.routing)?.models).toEqual({ reads: true, choice: new Map([["round", "opus"]]) });
    const refused = await recommended("sonnet", new Map(), true);
    expect(refused.said).toEqual({ type: "error", requestId: 1, message: `Question 2 of work item ${String(refused.id)} takes one of its options: Fable, Opus, Sonnet or Haiku.` });
    expect(refused.routing).toBe(refused.judged);
    expect(refused.record?.questions.map(({ state }) => state.is)).toEqual(["open", "open"]);
  });

  it("compares the answer to a question of a model with the stage's model in the work item's workflow, read at the worktree's head, so an answer of that model writes no row where the Owl Chain's model would be written, and keeps the routing's `Workflow` row through the orchestrator's judgment and the answers' rewrite (acceptance rows 10 and 12 of #347)", async () => {
    const given = await withStoredWorkItems(stored(["Recommended"]), { now: () => CLOCK });
    const [a] = given.workItems as [WorkItem];
    const bundle = ownPath("apps/desktop/role-bundle", __filename);
    const owlChain = JSON.parse(readFileSync(join(bundle, "workflows", "owl-chain.json"), "utf8")) as Record<string, unknown> & { stages: Record<string, Record<string, unknown>> };
    mkdirSync(join(a.worktree, "agentory", "workflows"), { recursive: true });
    writeFileSync(join(a.worktree, "agentory", "config.json"), JSON.stringify({ Workflow: "mine" }));
    writeFileSync(join(a.worktree, "agentory", "workflows", "mine.json"), JSON.stringify({ ...owlChain, workflow: "mine", stages: { ...owlChain.stages, round: { ...owlChain.stages.round, model: "sonnet" } } }));
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "chore: run the work items under the workflow mine");
    const directory = withDirectory(a, "1-recommended");
    const left = routingText("1-recommended", branchOf(a), dayOf(CLOCK), null, { route: "left", destination: "pull-request", answered: dayOf(CLOCK) }).replace("| Branch |", "| Workflow | mine |\n| Branch |");
    const judged = judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, dayOf(CLOCK), [{ stage: "round", model: "sonnet", grounds: "The change is small." }]);
    expect(routeRows(judged)?.workflow).toEqual(["mine"]);
    writeFileSync(join(directory, "routing.md"), judged);
    const asked = routeQuestion(judged);
    if (asked === null) throw new Error("the judged routing asks no route question");
    writeFileSync(join(directory, RECORD_FILE), [asked, ...modelQuestions(judged)].reduce((text, question) => withBatchQuestion(text, question), ""));
    const { c } = await handedOver(given, [[a.id]], { now: () => CLOCK, bundleDir: bundle });
    c.send({ type: "answerBatch", requestId: 1, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: asked.default ?? "" }, { workItemId: a.id, questionId: 2, answer: "Sonnet" }] });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    const routing = readFileSync(join(directory, "routing.md"), "utf8");
    expect(routing).not.toContain("| Models |");
    expect(routeRows(routing)?.workflow).toEqual(["mine"]);
    expect(recordIn(directory)?.questions.map(({ state }) => state)).toEqual([{ is: "answered", answer: "Whole Owl Chain" }, { is: "answered", answer: "Sonnet" }]);
  });

  it("answers a question of a model for a stage the work item's skeleton does not run, which only a hand writes into a routing under `inspection-alone`, by writing the stage into the `Models` row as an entry that changes no launch, and refuses nothing (acceptance row 7)", async () => {
    const given = await withStoredWorkItems(stored(["Recommended"]), { now: () => CLOCK });
    const [a] = given.workItems as [WorkItem];
    mkdirSync(join(a.worktree, "agentory"), { recursive: true });
    writeFileSync(join(a.worktree, "agentory", "config.json"), "{}");
    writeAlone(a.worktree);
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "chore: run the work items under the workflow alone");
    const directory = withDirectory(a, "1-recommended");
    const left = routingText("1-recommended", branchOf(a), dayOf(CLOCK), null, { route: "left", destination: "pull-request", answered: dayOf(CLOCK) });
    const judged = judgedRoutingText(left, { route: "inspection", grounds: "One heading's words change.", look: null }, null, dayOf(CLOCK), [{ stage: "round", model: "sonnet", grounds: "A hand wrote it." }]);
    writeFileSync(join(directory, "routing.md"), judged);
    const asked = routeQuestion(judged, "inspection-alone");
    if (asked === null) throw new Error("the judged routing asks no route question");
    writeFileSync(join(directory, RECORD_FILE), [asked, ...modelQuestions(judged)].reduce((text, question) => withBatchQuestion(text, question), ""));
    const { c } = await handedOver(given, [[a.id]], { now: () => CLOCK, bundleDir: ownPath("apps/desktop/role-bundle", __filename) });
    c.send({ type: "answerBatch", requestId: 1, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: asked.default ?? "" }, { workItemId: a.id, questionId: 2, answer: "Sonnet" }] });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    expect(routeRows(readFileSync(join(directory, "routing.md"), "utf8"))?.models).toEqual({ reads: true, choice: new Map([["round", "sonnet"]]) });
  });

  it("compares the answer to a question of the inspection's model with the model of the inspector module the work item's workflow names, read at the worktree's head, so an answer of that model writes no row where the Owl Chain's module's model would be written (acceptance row 11 of #348)", async () => {
    const given = await withStoredWorkItems(stored(["Recommended"]), { now: () => CLOCK });
    const [a] = given.workItems as [WorkItem];
    const bundle = ownPath("apps/desktop/role-bundle", __filename);
    const owlChain = JSON.parse(readFileSync(join(bundle, "workflows", "owl-chain.json"), "utf8")) as object;
    const module = { inspector: "m", checks: [{ name: "broad gate", command: { config: "Broad gate" } }], stage: { role: "inspector", agent: "agents/inspector.md", documents: [], provider: "claude", model: "sonnet" }, record: "templates/records/sdd-inspection.md" };
    mkdirSync(join(a.worktree, "agentory", "workflows"), { recursive: true });
    mkdirSync(join(a.worktree, "agentory", "inspectors"), { recursive: true });
    writeFileSync(join(a.worktree, "agentory", "config.json"), JSON.stringify({ Workflow: "mine" }));
    writeFileSync(join(a.worktree, "agentory", "workflows", "mine.json"), JSON.stringify({ ...owlChain, workflow: "mine", inspector: "m" }));
    writeFileSync(join(a.worktree, "agentory", "inspectors", "m.json"), JSON.stringify(module));
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "chore: run the work items under the module m");
    const directory = withDirectory(a, "1-recommended");
    const left = routingText("1-recommended", branchOf(a), dayOf(CLOCK), null, { route: "left", destination: "pull-request", answered: dayOf(CLOCK) });
    const judged = judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, dayOf(CLOCK), [{ stage: "inspection", model: "sonnet", grounds: "The change is small." }]);
    writeFileSync(join(directory, "routing.md"), judged);
    const asked = routeQuestion(judged);
    if (asked === null) throw new Error("the judged routing asks no route question");
    writeFileSync(join(directory, RECORD_FILE), [asked, ...modelQuestions(judged)].reduce((text, question) => withBatchQuestion(text, question), ""));
    const { c } = await handedOver(given, [[a.id]], { now: () => CLOCK, bundleDir: bundle });
    c.send({ type: "answerBatch", requestId: 1, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: asked.default ?? "" }, { workItemId: a.id, questionId: 2, answer: "Sonnet" }] });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    expect(readFileSync(join(directory, "routing.md"), "utf8")).not.toContain("| Models |");
    expect(recordIn(directory)?.questions.map(({ state }) => state)).toEqual([{ is: "answered", answer: "Whole Owl Chain" }, { is: "answered", answer: "Sonnet" }]);
  });

  it("answers the question that parks a work item of a request at an `answerQuestions`, and refuses there a question of the batch, which its request's answer takes", async () => {
    const { c, a, b, directories } = await handed(ROUTED, TWICE);
    const said = `Question 1 is asked in the batch, and is answered with the rest of its request on the question screen.`;
    c.send({ type: "answerQuestions", requestId: 1, workItemId: b.id, answers: [{ questionId: 1, answer: "No." }, { questionId: 3, answer: "Yes." }] });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: said });
    // A work item whose open questions are all the batch's is no work item that waits for no answer.
    c.send({ type: "answerQuestions", requestId: 2, workItemId: a.id, answers: [{ questionId: 1, answer: ALONE.label }] });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: said });
    expect(recordIn(directories[0])?.questions.map(({ state }) => state.is)).toEqual(["open", "open"]);
    c.send({ type: "answerQuestions", requestId: 3, workItemId: b.id, answers: [{ questionId: 3, answer: "Yes." }] });
    expect(await c.message("done", (m) => m.requestId === 3)).toEqual({ type: "done", requestId: 3 });
    expect(recordIn(directories[1])?.questions.map(({ id, state }) => [id, state.is])).toEqual([
      [1, "open"],
      [2, "open"],
      [3, "answered"],
    ]);
  });
});
