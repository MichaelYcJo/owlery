// layer: daemon
// The person's answers to a work item's questions (`src/daemon/daemon-word.ts`):
// the questions an earlier build parked a work item with, and the batch of
// a request. Every daemon runs on the fake adapter, on a temporary
// repository, and no case starts an agent. What the answers decide from the
// message, the record, the routing and the stages' models is a call of
// `src/daemon/word-taken.ts`, whose cases stand in `word-taken.test.ts`; the
// cases here keep what needs the running daemon: each answer taken and one
// refused end to end, the reads of the store, the worktree and git, and the
// order of the writes. The commit of the person's word stands in
// `daemon-word.test.ts`.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { STAGE_MODELS_FILE } from "../src/daemon/stage-models";
import { STAGE_RANGES_FILE } from "../src/daemon/stage-ranges";
import { routeRows } from "../src/daemon/routing-declaration";
import { readDecisionRecord, withBatchQuestion, withDecision, withQuestion } from "../src/daemon/decision-record-text";
import { batchAtFrame } from "../src/daemon/stages-before-build";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { branchOf, git } from "./repositories";
import { dayOf, judgedRoutingText, modelQuestions, routeQuestion, routingText } from "../src/daemon/chain/routing";
import { status } from "./chain-work-item";
import { cleanups, client, withStoredWorkItems, storedWorlds, settled, withDirectory, recordIn, bytesIn, itemOf, parkedByHand, handedOver, listedAfter, commitsEnded } from "./daemon-run";
import { bareRemote, heldGit } from "./chain-run";
import { standIn } from "./stand-ins";
import { ownPath } from "./own-repository";
import { pause } from "./waits";

/** The work items each case starts from, in a world this file builds once for each list of titles, with no pane: no case reads one. */
const stored = storedWorlds(["Parked", "Another"], ["Parked", "No directory"], ["Archived"], ["Routed", "Asked twice", "Framing"], ["Recommended"]);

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

  it("refuses an `answerQuestions` that leaves an open question out, names a work item with no directory or one it does not keep, or is of another shape, with the file byte for byte as it stood and no inbox after", async () => {
    let clock = 1000;
    // The daemon reads the branches at the hello and at a `readLists` alone, and at no interval within the case: no list among the messages the case counts comes from a read of the interval.
    const { c, url, workItems } = await withStoredWorkItems(stored(["Parked", "No directory"]), { now: () => clock, commitPollMs: 60_000 });
    const [a, none] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    await parkedByHand(c, a.id, directory, ASKING);
    const bytes = bytesIn(directory);
    c.messages.length = 0;
    clock = 2000;
    const both = [{ questionId: 1, answer: "main" }, { questionId: 2, answer: TYPED }];
    // Each refusal of the record's text is a call of `word-taken.ts#parkAnswered`, and each of the message's shape one of `word-taken.ts#parkGiven`; one of each stays here, beside the refusals the subject reads from the store and the worktree.
    const refusals = [
      [2, { workItemId: a.id, answers: [both[0]] }, "Question 2 has no answer."],
      [3, { workItemId: none.id, answers: both }, `Work item ${none.id} has no record of decisions.`],
      [4, { workItemId: 99, answers: both }, "no work item 99"],
      [5, { workItemId: String(a.id), answers: both }, "an answer names a work item and gives an answer to each of its open questions"],
    ] as const;
    for (const [requestId, fields, message] of refusals) {
      c.send({ type: "answerQuestions", requestId, ...fields });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message });
    }
    await settled(c);
    // Each message but a refusal is named whole, so a failure says what came.
    expect(c.messages.map((m) => (m.type === "error" ? m.type : m))).toEqual(refusals.map(() => "error").concat("error"));
    expect(bytesIn(directory)).toEqual(bytes);
    const ready = await (await client(url)).message("ready");
    expect(itemOf(ready, a.id)?.questions).toEqual(open(1000));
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
    return { d, c, url, a, b, framing, directories, bytes, base: given.made.base };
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

  it("refuses an `answerBatch` that leaves an open question of the batch out, answers a route question with a route its routing does not take, or is of another shape, and one where a worktree of the request cannot take the word, with each record and each routing of the request byte for byte as it stood", async () => {
    const reviewed = withBatchQuestion(withBatchQuestion("", { ...ROUTE_QUESTION, options: [WHOLE, ALONE, { label: "Review only", implies: "review rounds and nothing after them" }] }), DRAFT);
    const { c, a, b, bytes } = await handed(reviewed, TWICE);
    const before = bytes();
    const all = [
      { workItemId: a.id, questionId: 1, answer: ALONE.label },
      { workItemId: a.id, questionId: 2, answer: TYPED },
      { workItemId: b.id, questionId: 1, answer: "No." },
      { workItemId: b.id, questionId: 2, answer: "main" },
    ];
    const [route, ...rest] = all as [(typeof all)[0], ...typeof all];
    // Each refusal of the message's shape, the request and each answer is a call of `word-taken.ts#batchGiven` and `word-taken.ts#batchTaken`, and a route the routing does not take one of `word-taken.ts#routeRewrite`; one of each stays here.
    const refusals = [
      [2, { request: 1, answers: rest }, `Question 1 of work item ${a.id} has no answer.`],
      [3, { request: 1, answers: [{ ...route, answer: "Review only" }, ...rest] }, "the review alone stops at the branch, and the routing's destination is `open the pull request`"],
      [4, { request: "1", answers: all }, SHAPE],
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

  it("compares the answer to a question of a model with the model the stage runs on without a row, as the running daemon reads it: the stage's model in the work item's workflow at the worktree's head, and the person's default and range from the run folder, so an answer of that model writes no row where the Owl Chain's model would be written, and an answer of another writes its row (acceptance rows 10 and 12 of #347, #699)", async () => {
    const given = await withStoredWorkItems(stored(["Recommended"]), { now: () => CLOCK });
    // The person's fix passes run on Sonnet, and their inspection on Sonnet at the most.
    writeFileSync(join(given.runDir, STAGE_MODELS_FILE), JSON.stringify({ "fix-pass": "sonnet" }));
    writeFileSync(join(given.runDir, STAGE_RANGES_FILE), JSON.stringify({ inspection: { highest: "sonnet" } }));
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
    const judged = judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, dayOf(CLOCK), [
      { stage: "round", model: "sonnet", grounds: "The change is small." },
      { stage: "fix-pass", model: "sonnet", grounds: "The fixes are small." },
      { stage: "inspection", model: "opus", grounds: "It changes the protocol." },
    ]);
    writeFileSync(join(directory, "routing.md"), judged);
    const asked = routeQuestion(judged);
    if (asked === null) throw new Error("the judged routing asks no route question");
    writeFileSync(join(directory, RECORD_FILE), [asked, ...modelQuestions(judged)].reduce((text, question) => withBatchQuestion(text, question), ""));
    const { c } = await handedOver(given, [[a.id]], { now: () => CLOCK, bundleDir: bundle });
    const answers: Record<string, string> = { "model round": "Sonnet", "model fix-pass": "Sonnet", "model inspection": "Opus" };
    const models = modelQuestions(judged).map(({ sets }, index) => ({ workItemId: a.id, questionId: index + 2, answer: answers[sets ?? ""] ?? "" }));
    c.send({ type: "answerBatch", requestId: 1, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: asked.default ?? "" }, ...models] });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    // The rounds of `mine` run on Sonnet and the person's fix passes on Sonnet, so the answers keep them; the person's range brings the inspection to Sonnet, so an answer of Opus moves it into the row.
    expect(routeRows(readFileSync(join(directory, "routing.md"), "utf8"))?.models).toEqual({ reads: true, choice: new Map([["inspection", "opus"]]) });
    expect(recordIn(directory)?.questions.map(({ state }) => state)).toEqual([{ is: "answered", answer: "Whole Owl Chain" }, ...models.map(({ answer }) => ({ is: "answered", answer }))]);
  });

  it("writes each answer of a framer's question into its row of the frame's `questions.md` in the commit the daemon makes of the answer, so `decisions.md` and the row name the same answer, whether the person chose an option or typed their own words (#1034, S1, S11)", async () => {
    const head = "| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |";
    const rows = ["| Q1 | Base | Which base does the work start from? | a person | **main**: the default. **release**: later. | **main** | open |", "| Q2 | Draft | Does the screen keep a draft? | a person | **Keep**: it does. **Drop**: it does not. | **Drop** | open |"];
    const questions = ["# Questions for the planner: b", "", head, "|---|---|---|---|---|---|---|", ...rows, ""].join("\n");
    const { d, c, a, b, directories } = await handed(batchAtFrame("", questions, "") ?? "", TWICE);
    const frame = "agentory/threads/1-routed/frame/questions.md";
    mkdirSync(join(directories[0], "frame"));
    writeFileSync(join(directories[0], "frame", "questions.md"), questions);
    git(a.worktree, "add", frame);
    git(a.worktree, "commit", "--quiet", "-m", "docs: frame the work item");
    c.send({
      type: "answerBatch",
      requestId: 1,
      request: 1,
      answers: [
        { workItemId: a.id, questionId: 1, answer: "release" },
        { workItemId: a.id, questionId: 2, answer: `  ${TYPED}\n` },
        { workItemId: b.id, questionId: 1, answer: "No." },
        { workItemId: b.id, questionId: 2, answer: "main" },
      ],
    });
    await listedAfter(c, 1);
    const recordPath = "agentory/threads/1-routed/decisions.md";
    await c.until(() => (git(a.worktree, "log", "-1", "--format=%s", "--", recordPath).trim() === "" ? undefined : true));
    const committed = git(a.worktree, "show", `HEAD:${frame}`).split("\n");
    // Each row's `Status` names what `decisions.md` holds at the same commit, and no other line is any other than it was.
    const answers = readDecisionRecord(git(a.worktree, "show", `HEAD:${recordPath}`)).questions.map(({ state }) => (state.is === "answered" ? state.answer : ""));
    expect(answers).toEqual(["release", TYPED]);
    const day = dayOf(CLOCK);
    expect(committed).toEqual(questions.split("\n").map((line, at) => (at === 4 ? line.replace("| open |", `| answered ${day} by the person: **release** |`) : at === 5 ? line.replace("| **Drop** | open |", `| **Drop** | answered ${day} by the person: **${TYPED}** |`).replace("**Drop**: it does not.", `**Drop**: it does not. **${TYPED}**: the person's own words in the batch`) : line)));
    await commitsEnded(d, a.worktree);
    expect(status(a.worktree)).not.toContain(` M ${frame}`);
    expect(git(a.worktree, "show", "--name-only", "--format=", "HEAD").trim().split("\n")).toEqual([recordPath, frame]);
  });

  it("writes an answer of the batch only once a commit under way in the worktree that stages the record has ended, so that commit, which wrote the rows before the answer came, does not carry the answer without its row (#1034)", async () => {
    const row = "| Q1 | Base | Which base does the work start from? | a person | **main**: the default. **release**: later. | **main** | open |";
    const questions = ["# Questions for the planner: b", "", "| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |", "|---|---|---|---|---|---|---|", row, ""].join("\n");
    // The framer's question of the batch is question 1, and a question that parks the work item is question 2.
    const { d, c, a, b, directories, base } = await handed(withQuestion(batchAtFrame("", questions, "") ?? "", PUSH), TWICE);
    const frame = "agentory/threads/1-routed/frame/questions.md";
    const recordPath = "agentory/threads/1-routed/decisions.md";
    mkdirSync(join(directories[0], "frame"));
    writeFileSync(join(directories[0], "frame", "questions.md"), questions);
    git(a.worktree, "add", frame);
    git(a.worktree, "commit", "--quiet", "-m", "docs: frame the work item");
    // The commit of the answer to the park is held at its `git add`, after it wrote the rows its record owed, which were none.
    const held = heldGit(cleanups, base, '[ "$1" = add ]');
    c.send({ type: "answerQuestions", requestId: 1, workItemId: a.id, answers: [{ questionId: 2, answer: "Yes." }] });
    await c.message("done", (m) => m.requestId === 1);
    await c.until(() => (held.waiting() ? true : undefined));
    c.send({
      type: "answerBatch",
      requestId: 2,
      request: 1,
      answers: [
        { workItemId: a.id, questionId: 1, answer: "release" },
        { workItemId: b.id, questionId: 1, answer: "No." },
        { workItemId: b.id, questionId: 2, answer: "main" },
      ],
    });
    // A wait that measures time on purpose: an answer written without waiting for the commit under way is written within it, and that commit then stages it.
    await pause(300, "an answer written while a commit under way holds its `git add`");
    held.release();
    await c.message("done", (m) => m.requestId === 2);
    // The answer reaches HEAD in some commit of the worktree's, which the case then reads.
    await c.until(() => (git(a.worktree, "ls-tree", "HEAD", "--", recordPath).trim() !== "" && readDecisionRecord(git(a.worktree, "show", `HEAD:${recordPath}`)).questions[0]?.state.is === "answered" ? true : undefined));
    // The commit that carries the answer holds its row answered, and the worktree holds no row that no commit holds.
    expect(git(a.worktree, "show", `HEAD:${frame}`)).toBe(questions.replace("| open |", `| answered ${dayOf(CLOCK)} by the person: **release** |`));
    await commitsEnded(d, a.worktree);
    expect(status(a.worktree)).not.toContain(` M ${frame}`);
  });

  it("answers the batch while a push of the Changes tab is under way in a worktree of the request: a word waits only for a commit that stages the work item's record, so `done` comes while the push is still held (#1034)", async () => {
    const { c, a, b, base } = await handed(ROUTED, TWICE);
    bareRemote(base, a.worktree);
    // The person's push runs the repository's `pre-push` hook, which holds it until the case lets it go.
    const [arrived, released] = [join(base, "push-arrived"), join(base, "push-released")];
    standIn(join(resolve(a.worktree, git(a.worktree, "rev-parse", "--git-path", "hooks").trim()), "pre-push"), `touch '${arrived}'\nwhile [ ! -e '${released}' ] && [ -e "$0" ]; do sleep 0.02; done`);
    cleanups.push(() => writeFileSync(released, ""));
    c.send({ type: "pushWorkItem", requestId: 1, workItemId: a.id });
    await c.until(() => (existsSync(arrived) ? true : undefined));
    c.send({
      type: "answerBatch",
      requestId: 2,
      request: 1,
      answers: [
        { workItemId: a.id, questionId: 1, answer: WHOLE.label },
        { workItemId: a.id, questionId: 2, answer: "No." },
        { workItemId: b.id, questionId: 1, answer: "No." },
        { workItemId: b.id, questionId: 2, answer: "main" },
      ],
    });
    await c.message("done", (m) => m.requestId === 2);
    expect(c.messages.some((m) => "requestId" in m && m.requestId === 1)).toBe(false);
    writeFileSync(released, "");
    expect(await c.message("pushed", (m) => m.requestId === 1)).toMatchObject({ workItemId: a.id, upToDate: false });
  });

  it("checks the answers against the record as it stands at the write: of two `answerQuestions` for the same park sent together, and of two `answerBatch` for the same request sent together, one is answered `done` and the other refused in the sentence of that check, and each question is answered once", async () => {
    const { c, a, b, directories } = await handed(ROUTED, TWICE);
    c.send({ type: "answerQuestions", requestId: 1, workItemId: b.id, answers: [{ questionId: 3, answer: "Yes." }] });
    c.send({ type: "answerQuestions", requestId: 2, workItemId: b.id, answers: [{ questionId: 3, answer: "No." }] });
    // The words of one worktree are written in the order they came, so the second meets the record the first wrote.
    expect([await c.message("done", (m) => m.requestId === 1), await c.message("error", (m) => m.requestId === 2)]).toEqual([
      { type: "done", requestId: 1 },
      { type: "error", requestId: 2, message: `Work item ${b.id} waits for no answer.` },
    ]);
    const all = [
      { workItemId: a.id, questionId: 1, answer: ALONE.label },
      { workItemId: a.id, questionId: 2, answer: TYPED },
      { workItemId: b.id, questionId: 1, answer: "No." },
      { workItemId: b.id, questionId: 2, answer: "main" },
    ];
    c.send({ type: "answerBatch", requestId: 3, request: 1, answers: all });
    c.send({ type: "answerBatch", requestId: 4, request: 1, answers: all });
    // Both are checked against the records as they stood at the message; git answers each in its own time, so either may be written first, and the other meets its answers at the write.
    const answered = (requestId: number) => c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === requestId));
    const pair = [await answered(3), await answered(4)];
    expect(pair.map(({ type }) => type).sort()).toEqual(["done", "error"]);
    expect(pair.find(({ type }) => type === "error")).toMatchObject({ message: `Work item ${a.id} holds no open question 1 of the batch of request 1.` });
    expect(recordIn(directories[0])?.questions.map(({ id, state }) => [id, state])).toEqual([
      [1, { is: "answered", answer: ALONE.label }],
      [2, { is: "answered", answer: TYPED }],
    ]);
    expect(recordIn(directories[1])?.questions.map(({ id, state }) => [id, state])).toEqual([
      [1, { is: "answered", answer: "No." }],
      [2, { is: "answered", answer: "main" }],
      [3, { is: "answered", answer: "Yes." }],
    ]);
    // The routing was rewritten once, by the answer that was written.
    expect(readFileSync(join(directories[0], "routing.md"), "utf8").split("by the person, in the batch: Inspection only.").length).toBe(2);
  });
});
