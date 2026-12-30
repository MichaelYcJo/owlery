// layer: daemon
// The commits a daemon makes for the person where the work item's
// `routing.md` holds a change Owlery did not write, as a pane's session, its
// agent or a person's hand leaves one (`src/daemon/own-routing.ts`): a word
// that changes nothing there is committed without the file, an answer that
// would change it is refused before anything is written, and a change of the
// route in the view, a branch's new name and an answer already written wait,
// saying which file they wait for, until that change is committed or taken
// back. Which texts are Owlery's own stands in `own-routing.test.ts` and
// `own-routing-stands.test.ts`, and a build that starts over such a file in
// `chain-word-during-build.test.ts`. Every daemon runs on the fake adapter, on
// a temporary repository, and no case starts an agent.
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { changedInView, judgedRoutingText, routingText } from "../src/daemon/chain/routing";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withBatchQuestion, withDecision } from "../src/daemon/decision-record-text";
import { routeRows, withBranch } from "../src/daemon/routing-declaration";
import { RENAMED_ROUTING_SUBJECT } from "../src/daemon/word-commit";
import type { RouteChoice } from "../src/shared/protocol-route";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { bytesIn, handedOver, storedWorlds, withDirectory, withStoredWorkItems } from "./daemon-run";
import { CHANGED, DAY, change, declared, onOwlChain, routeRests, storedItems } from "./daemon-route-commit-cases";
import { QUICK, commitsIn, newest, rests, reversal } from "./daemon-word-cases";
import { branchOf, git } from "./repositories";
import { standIn } from "./stand-ins";

/** The work items a case starts from, in a world this file builds once for each list of titles. */
const stored = storedWorlds(["Reversed"], ["Answered", "Beside"], ["Edited meanwhile"], ["Rerouted"], ["First name"]);

/** A failed try is tried again after a minute, so a commit a case waits for follows the change of the file or of the head, which each turn of the pass and of the branches' read meets. */
const WAITS = { wordPassMs: 50, wordRetryMs: 60_000, commitPollMs: 50 } as const;
const NOTE = "\nThe build runs without its review rounds.\n";
const waitsFor = (routing: string): string => `${routing} holds a change Owlery did not write: commit the file, or take out that change alone, since the file can also hold what Owlery wrote there for you`;
const ROUTE = { asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", sets: "route" as const, options: [{ label: "Whole Owl Chain", implies: "" }, { label: "Inspection only", implies: "" }], default: "Whole Owl Chain" };
const BASE = { asks: "Which base does the work start from?", grounds: "No document names it.", by: "framer", options: [{ label: "main", implies: "" }, { label: "release", implies: "" }], default: "main" };

const MODEL = { asks: "Which model builds it?", grounds: "It is asked.", by: "orchestrator", sets: "model build" as const, options: [{ label: "Sonnet", implies: "" }, { label: "Opus", implies: "" }], default: "Sonnet" };
const DECIDED = { kind: "default" as const, decided: "Start from main.", grounds: "The default base." };

/** The ways to take somebody else's change out of the file: it alone, or the whole file back with git, which takes out what Owlery wrote there too. */
const TAKES_OUT: [string, (worktree: string, file: string, own: string) => void][] = [
  ["that change alone is taken out", (_worktree, file, own) => writeFileSync(file, own)],
  ["the whole file is taken back with git", (worktree, file) => void git(worktree, "checkout", "--quiet", "--", file)],
];

const status = (worktree: string): string[] => git(worktree, "status", "--porcelain", "--untracked-files=all").split("\n").filter((line) => line !== "").sort();
const atHead = (worktree: string, path: string): string => git(worktree, "show", `HEAD:${path}`);
/** A judgment of the route as Owlery itself writes one over a routing that leaves the route to the orchestrator, which nobody at Owlery made. */
const forged = (text: string, route: "inspection" | "whole" = "inspection"): string => judgedRoutingText(text, { route, grounds: "One file.", look: null }, null, DAY);
/** The directory of a work item with a routing of the whole Owl Chain, or of the route given, and the record given, both committed. */
function recorded(workItem: WorkItem, name: string, record: string, route: "whole" | "left" = "whole") {
  const directory = withDirectory(workItem, name);
  const file = join(directory, "routing.md");
  writeFileSync(file, routingText(name, branchOf(workItem), DAY, null, { route, destination: "stop", answered: DAY }));
  writeFileSync(join(directory, RECORD_FILE), record);
  git(workItem.worktree, "add", "agentory");
  git(workItem.worktree, "commit", "--quiet", "-m", "chore: declare the routing");
  const text = readFileSync(file, "utf8");
  return { directory, file, text, routing: `agentory/threads/${name}/routing.md`, record: `agentory/threads/${name}/decisions.md` };
}

describe("a word of the person's beside a change of the routing Owlery did not write", () => {
  it.each<[string, (text: string) => string, ("whole" | "left")?]>([
    ["a route and a note of its own", (text) => `${text.replace("| Review | through the review chain |", "| Review | straight to the PR |")}${NOTE}`],
    ["the very text a change in the view writes, which nobody made there", (text) => changedInView(text, { route: "inspection", destination: "pull-request" }, "One file.", DAY)],
    ["the very text of a judgment of the route, which the orchestrator did not make", (text) => forged(text), "left"],
  ])("is committed without the file where it changes nothing there, a reversal, and the file stands as the pane's session left it: %s (#2037 S17)", async (_left, edits, route) => {
    const { c, workItems } = await withStoredWorkItems(stored(["Reversed"]), WAITS);
    const a = workItems[0]!;
    const of = recorded(a, "1-reversed", withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base." }), route);
    writeFileSync(of.file, edits(of.text));
    const left = readFileSync(of.file, "utf8");
    const before = commitsIn(a.worktree);
    await reversal(c, 1, a.id, 1);
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree)).toMatchObject({ subject: "chore: record the person's reversal of decision 1", paths: [of.record] });
    await rests(c, a.id, null);
    expect([atHead(a.worktree, of.routing), readFileSync(of.file, "utf8"), status(a.worktree)]).toEqual([of.text, left, [` M ${of.routing}`]]);
  });

  it("is refused where it is an answer that would change a file that holds a judgment of the route the orchestrator did not make, with nothing written (#2037 S18)", async () => {
    const given = await withStoredWorkItems(stored(["Answered", "Beside"]), WAITS);
    const a = given.workItems[1]!;
    const of = recorded(a, "1-answered", withBatchQuestion("", ROUTE), "left");
    // The route is judged and its question asked in the batch, and the file holds another judgment since.
    writeFileSync(of.file, forged(of.text, "whole"));
    git(a.worktree, "commit", "--quiet", "--all", "-m", "chore: record the judgment");
    const { c } = await handedOver(given, [[a.id]], WAITS);
    writeFileSync(of.file, forged(readFileSync(of.file, "utf8")));
    const [bytes, before] = [bytesIn(of.directory), commitsIn(a.worktree)];
    c.send({ type: "answerBatch", requestId: 1, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: "Whole Owl Chain" }] });
    expect(await c.message("error", (m) => m.requestId === 1)).toMatchObject({ message: `Nothing was written: your answer changes ${of.routing}, which holds a change Owlery did not write. Commit the file, or take out that change alone, and answer again.` });
    expect([bytesIn(of.directory), commitsIn(a.worktree)]).toEqual([bytes, before]);
  });

  it("is refused where it is an answer that would change the file, with nothing written in any work item of the request, and taken once the change is committed; an answer that changes nothing there is taken beside it (#2037 S18)", async () => {
    const given = await withStoredWorkItems(stored(["Answered", "Beside"]), WAITS);
    const [b, a] = given.workItems as [WorkItem, WorkItem];
    const of = recorded(a, "1-answered", withBatchQuestion(withBatchQuestion("", BASE), ROUTE));
    const beside = recorded(b, "2-beside", withBatchQuestion("", BASE));
    const { c } = await handedOver(given, [[a.id, b.id]], WAITS);
    writeFileSync(of.file, `${of.text}${NOTE}`);
    const bytes = [bytesIn(of.directory), bytesIn(beside.directory)];
    const answers = (route: string) => [{ workItemId: b.id, questionId: 1, answer: "main" }, { workItemId: a.id, questionId: 1, answer: "release" }, { workItemId: a.id, questionId: 2, answer: route }];
    c.send({ type: "answerBatch", requestId: 1, request: 1, answers: answers("Inspection only") });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: `Nothing was written: your answer changes ${of.routing}, which holds a change Owlery did not write. Commit the file, or take out that change alone, and answer again.` });
    expect([bytesIn(of.directory), bytesIn(beside.directory), readFileSync(of.file, "utf8"), readFileSync(beside.file, "utf8")]).toEqual([...bytes, `${of.text}${NOTE}`, beside.text]);

    git(a.worktree, "commit", "--quiet", "--all", "-m", "the person's note");
    const before = commitsIn(a.worktree);
    c.send({ type: "answerBatch", requestId: 2, request: 1, answers: answers("Inspection only") });
    expect(await c.message("done", (m) => m.requestId === 2)).toEqual({ type: "done", requestId: 2 });
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree).paths).toEqual([of.record, of.routing]);
    expect(routeRows(atHead(a.worktree, of.routing))?.review).toBe("straight to the PR");
    await rests(c, a.id, null);
    expect(status(a.worktree)).toEqual([]);
  });

  it.each(TAKES_OUT)("waits where the file it rewrote was changed between the answer and its commit, saying which file, and is committed with the routing it wrote once %s (#2037 S18)", async (_how, takesOut) => {
    const given = await withStoredWorkItems(stored(["Edited meanwhile"]), QUICK);
    const a = given.workItems[0]!;
    const of = recorded(a, "1-edited", withBatchQuestion("", ROUTE));
    const refusing = join(given.made.repo, ".git", "hooks", "pre-commit");
    standIn(refusing, "echo 'the hook says no.' >&2\nexit 1");
    const { c } = await handedOver(given, [[a.id]], WAITS);
    const before = commitsIn(a.worktree);
    c.send({ type: "answerBatch", requestId: 1, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: "Inspection only" }] });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    await rests(c, a.id, { waits: "retry", why: "the hook says no" });
    rmSync(refusing);
    const own = readFileSync(of.file, "utf8");
    // The next try follows the file's new text and not the minute of the retry.
    writeFileSync(of.file, `${own}${NOTE}`);
    await rests(c, a.id, { waits: "retry", why: waitsFor(of.routing) });
    expect([commitsIn(a.worktree), readFileSync(of.file, "utf8")]).toEqual([before, `${own}${NOTE}`]);

    takesOut(a.worktree, of.file, own);
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect([newest(a.worktree).paths, atHead(a.worktree, of.routing)]).toEqual([[of.record, of.routing], own]);
    await rests(c, a.id, null);
  });

  /** A work item whose answer chose "Inspection only" while a hook refused its commit, the hook that refuses, what the file then held, and the act that puts somebody else's change into it and waits until the view names the file. */
  async function answeredBeside(waits: { wordPassMs: number; wordRetryMs: number; commitPollMs?: number } = WAITS) {
    const given = await withStoredWorkItems(stored(["Edited meanwhile"]), QUICK);
    const a = given.workItems[0]!;
    onOwlChain(given.made, [a.worktree]);
    const of = recorded(a, "1-edited", withDecision(withDecision(withBatchQuestion("", ROUTE), DECIDED), DECIDED));
    const refusing = join(given.made.repo, ".git", "hooks", "pre-commit");
    standIn(refusing, "echo 'the hook says no.' >&2\nexit 1");
    const { c } = await handedOver(given, [[a.id]], waits);
    const before = commitsIn(a.worktree);
    const answers = async (requestId: number, questionId: number, answer: string): Promise<void> => {
      c.send({ type: "answerBatch", requestId, request: 1, answers: [{ workItemId: a.id, questionId, answer }] });
      expect(await c.message("done", (m) => m.requestId === requestId)).toEqual({ type: "done", requestId });
    };
    await answers(1, 1, "Inspection only");
    await rests(c, a.id, { waits: "retry", why: "the hook says no" });
    const own = readFileSync(of.file, "utf8");
    const edited = async (text = `${own}${NOTE}`): Promise<void> => {
      writeFileSync(of.file, text);
      rmSync(refusing);
      await rests(c, a.id, { waits: "retry", why: waitsFor(of.routing) });
    };
    const takesBack = (): string => git(a.worktree, "checkout", "--quiet", "--", of.file);
    /** What the review row read at each commit since, the oldest first. */
    const reviews = (): (string | undefined)[] => git(a.worktree, "log", "--reverse", "--format=%H", `-${String(commitsIn(a.worktree) - before)}`).trim().split("\n").map((commit) => routeRows(git(a.worktree, "show", `${commit}:${of.routing}`))?.review);
    return { a, of, c, before, own, refusing, answers, edited, takesBack, reviews };
  }

  it("is committed without the route it chose where the person took the file back while it held Owlery's own change alone, which was the route itself (#2037 S18)", async () => {
    const { a, of, c, before, refusing, takesBack, reviews } = await answeredBeside();
    // The next try follows the file's new text, by when no hook refuses it.
    rmSync(refusing);
    takesBack();
    await c.until(() => (commitsIn(a.worktree) > before ? true : undefined));
    await rests(c, a.id, null);
    expect([newest(a.worktree).paths, reviews(), status(a.worktree)]).toEqual([[of.record], ["through the review chain"], []]);
    // Nor does a word bring it in once a later line of somebody else's is taken back in the same way.
    writeFileSync(of.file, `${of.text}${NOTE}`);
    await reversal(c, 2, a.id, 2);
    await c.until(() => (commitsIn(a.worktree) === before + 2 ? true : undefined));
    await rests(c, a.id, null);
    takesBack();
    await reversal(c, 3, a.id, 3);
    await c.until(() => (commitsIn(a.worktree) === before + 3 ? true : undefined));
    expect(new Set(reviews())).toEqual(new Set(["through the review chain"]));
  });

  it("is committed without the route it chose where the person took the file back once more after Owlery had written the route there again (#2037 S18)", async () => {
    // A try that wrote the route again was made over the file as it was taken back, so the next one is the retry's.
    const { a, of, c, before, own, refusing, edited, takesBack, reviews } = await answeredBeside(QUICK);
    await edited();
    standIn(refusing, "echo 'the hook says no.' >&2\nexit 1");
    takesBack();
    await rests(c, a.id, { waits: "retry", why: "the hook says no" });
    expect([commitsIn(a.worktree), readFileSync(of.file, "utf8")]).toEqual([before, own]);
    takesBack();
    rmSync(refusing);
    await c.until(() => (commitsIn(a.worktree) > before ? true : undefined));
    await rests(c, a.id, null);
    expect([reviews(), status(a.worktree)]).toEqual([["through the review chain"], []]);
  });

  it.each<[string, (on: Awaited<ReturnType<typeof answeredBeside>>) => Promise<void>]>([
    ["a stage's commit took the record alone and the person took the file back", async ({ a, of, c, takesBack }) => {
      git(a.worktree, "commit", "--quiet", "-m", "docs: record the stage", "--", of.record);
      takesBack();
      await rests(c, a.id, null);
    }],
    ["the person put the old file back in a commit of their own over the commit of the answer", async ({ a, of, c, takesBack }) => {
      takesBack();
      await rests(c, a.id, null);
      expect(routeRows(atHead(a.worktree, of.routing))?.review).toBe("straight to the PR");
      writeFileSync(of.file, of.text);
      git(a.worktree, "commit", "--quiet", "--all", "-m", "the person's own route");
    }],
  ])("writes the route it chose into no later word's commit, and leaves the view to take that very route, once %s (#2037 S18)", async (_when, then) => {
    const on = await answeredBeside();
    const { a, of, c, edited } = on;
    await edited();
    await then(on);
    const since = commitsIn(a.worktree);
    await reversal(c, 2, a.id, 2);
    await c.until(() => (commitsIn(a.worktree) === since + 1 ? true : undefined));
    expect([newest(a.worktree).paths, routeRows(atHead(a.worktree, of.routing))?.review]).toEqual([[of.record], "through the review chain"]);
    await rests(c, a.id, null);
    await change(c, 3, a.id, { route: "inspection", destination: "stop" }, "The answer's route.");
    await c.until(() => (commitsIn(a.worktree) === since + 2 ? true : undefined));
    expect([newest(a.worktree).subject, routeRows(atHead(a.worktree, of.routing))?.review, status(a.worktree)]).toEqual([CHANGED, "straight to the PR", []]);
  });

  it.each([["", false], [" and the branch's new name", true]])("leaves the route to a change of it in the view since, which is committed over what the answer wrote%s, and the answer's route stands at no commit (#2037 S18)", async (_name, renamed) => {
    const { a, of, c, edited, takesBack, reviews } = await answeredBeside();
    if (renamed) {
      c.send({ type: "renameWorkItem", requestId: 4, id: a.id, title: "Second name", branch: true });
      expect(await c.message("done", (m) => m.requestId === 4)).toEqual({ type: "done", requestId: 4 });
    }
    await edited(`${readFileSync(of.file, "utf8")}${NOTE}`);
    await change(c, 2, a.id, { route: "whole", destination: "pull-request" }, "The change grew.");
    await routeRests(c, a.id, { waits: "retry", why: waitsFor(of.routing) });
    takesBack();
    await routeRests(c, a.id, null);
    await rests(c, a.id, null);
    expect([new Set(reviews()), status(a.worktree)]).toEqual([new Set(["through the review chain"]), []]);
    expect(atHead(a.worktree, of.routing)).toMatch(/in the batch: Inspection only\.[^]*in the work item's view: .*Grounds: The change grew\./u);
    expect(routeRows(atHead(a.worktree, of.routing))?.branch).toBe(renamed ? "owlery/second-name" : branchOf(a));
  });

  it.each<[string, boolean, RouteChoice, string]>([
    ["", false, { route: "whole", destination: "stop" }, "through the review chain"],
    [" over another change of it that waits", true, { route: "inspection", destination: "stop" }, "straight to the PR"],
  ])("leaves the route to the one the person chooses in the view between the take-back and the next try%s (#2037 S18)", async (_over, waits, chosen, review) => {
    // The pass comes once a minute, so the tries are those the person's acts make.
    const { a, of, c, own, refusing, answers, takesBack } = await answeredBeside({ wordPassMs: 60_000, wordRetryMs: 60_000, commitPollMs: 50 });
    writeFileSync(of.file, `${own}${NOTE}`);
    rmSync(refusing);
    const record = join(of.directory, RECORD_FILE);
    writeFileSync(record, withBatchQuestion(readFileSync(record, "utf8"), BASE));
    await answers(2, 4, "main");
    await rests(c, a.id, { waits: "retry", why: waitsFor(of.routing) });
    if (waits) {
      await change(c, 3, a.id, { route: "whole", destination: "pull-request" }, "The change grew.");
      await routeRests(c, a.id, { waits: "retry", why: waitsFor(of.routing) });
    }
    takesBack();
    await change(c, 4, a.id, chosen, "My last word.");
    await c.until(() => (newest(a.worktree).subject === CHANGED ? true : undefined));
    const text = atHead(a.worktree, of.routing);
    expect([routeRows(text)?.review, text.includes("My last word."), text.includes("The change grew.")]).toEqual([review, true, false]);
  });

  it("leaves the route to a change of it in the view since where the branch's new name went with the file too, and the name alone is written again before that change is committed (#2037 S18)", async () => {
    const { a, of, c, refusing, edited, takesBack, reviews } = await answeredBeside(QUICK);
    c.send({ type: "renameWorkItem", requestId: 2, id: a.id, title: "Second name", branch: true });
    expect(await c.message("done", (m) => m.requestId === 2)).toEqual({ type: "done", requestId: 2 });
    await edited(`${readFileSync(of.file, "utf8")}${NOTE}`);
    await change(c, 3, a.id, { route: "whole", destination: "pull-request" }, "The change grew.");
    await routeRests(c, a.id, { waits: "retry", why: waitsFor(of.routing) });
    standIn(refusing, "echo 'the hook says no.' >&2\nexit 1");
    takesBack();
    await routeRests(c, a.id, { waits: "retry", why: "the hook says no" });
    await rests(c, a.id, { waits: "retry", why: "the hook says no" });
    expect(readFileSync(of.file, "utf8")).toBe(withBranch(of.text, "owlery/second-name"));
    rmSync(refusing);
    await routeRests(c, a.id, null);
    await rests(c, a.id, null);
    expect([new Set(reviews()), routeRows(atHead(a.worktree, of.routing))?.branch, status(a.worktree)]).toEqual([new Set(["through the review chain"]), "owlery/second-name", []]);
  });

  it("is written into no file of a worktree that takes no commit, and leaves the view to take that very route once it takes one again (#2037 S18)", async () => {
    // A worktree that takes commits again changes no text, so the next try is the retry's.
    const { a, of, c, edited, takesBack } = await answeredBeside(QUICK);
    await edited();
    git(a.worktree, "switch", "--quiet", "--detach");
    takesBack();
    await rests(c, a.id, { waits: "retry", why: `the worktree is not on the branch ${branchOf(a)}` });
    expect(readFileSync(of.file, "utf8")).toBe(of.text);
    git(a.worktree, "switch", "--quiet", branchOf(a));
    await rests(c, a.id, null);
    expect(routeRows(atHead(a.worktree, of.routing))?.review).toBe("through the review chain");
    await change(c, 2, a.id, { route: "inspection", destination: "stop" }, "The answer's route.");
    await c.until(() => (newest(a.worktree).subject === CHANGED ? true : undefined));
    expect([routeRows(atHead(a.worktree, of.routing))?.review, status(a.worktree)]).toEqual(["straight to the PR", []]);
  });

  it("is committed with the route and the model the answers chose (#2037 S18)", async () => {
    const { a, of, c, answers, edited, takesBack } = await answeredBeside();
    const record = join(of.directory, RECORD_FILE);
    writeFileSync(record, withBatchQuestion(readFileSync(record, "utf8"), MODEL));
    await answers(2, 4, "Opus");
    const own = readFileSync(of.file, "utf8");
    await edited(`${own}${NOTE}`);
    takesBack();
    await rests(c, a.id, null);
    expect([atHead(a.worktree, of.routing), /\| Models \| .*opus/u.test(own), status(a.worktree)]).toEqual([own, true, []]);
  });

  it("is committed with the route it chose after a second answer that changes no routing was given beside the other change (#2037 S18)", async () => {
    const { a, of, c, own, answers, edited, takesBack } = await answeredBeside();
    await edited();
    const record = join(of.directory, RECORD_FILE);
    writeFileSync(record, withBatchQuestion(readFileSync(record, "utf8"), BASE));
    await answers(2, 4, "main");
    await rests(c, a.id, { waits: "retry", why: waitsFor(of.routing) });
    takesBack();
    await rests(c, a.id, null);
    expect([atHead(a.worktree, of.routing), status(a.worktree)]).toEqual([own, []]);
  });

  it("is committed with the route it chose and the branch's new name, once the whole file was taken back after both were written there (#2037 S18)", async () => {
    const given = await withStoredWorkItems(stored(["Edited meanwhile"]), QUICK);
    const a = given.workItems[0]!;
    const of = recorded(a, "1-edited", withBatchQuestion("", ROUTE));
    const refusing = join(given.made.repo, ".git", "hooks", "pre-commit");
    standIn(refusing, "echo 'the hook says no.' >&2\nexit 1");
    const { c } = await handedOver(given, [[a.id]], WAITS);
    const before = commitsIn(a.worktree);
    c.send({ type: "answerBatch", requestId: 1, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: "Inspection only" }] });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    c.send({ type: "renameWorkItem", requestId: 2, id: a.id, title: "Second name", branch: true });
    expect(await c.message("done", (m) => m.requestId === 2)).toEqual({ type: "done", requestId: 2 });
    await rests(c, a.id, { waits: "retry", why: "the hook says no" });
    const own = readFileSync(of.file, "utf8");
    expect([routeRows(own)?.review, routeRows(own)?.branch]).toEqual(["straight to the PR", "owlery/second-name"]);
    writeFileSync(of.file, `${own}${NOTE}`);
    rmSync(refusing);
    await rests(c, a.id, { waits: "retry", why: waitsFor(of.routing) });
    git(a.worktree, "checkout", "--quiet", "--", of.file);
    await c.until(() => (commitsIn(a.worktree) > before ? true : undefined));
    expect([newest(a.worktree).paths, atHead(a.worktree, of.routing)]).toEqual([[of.record, of.routing], own]);
    await rests(c, a.id, null);
  });
});

describe("a change Owlery writes into a routing that holds another", () => {
  it("waits where it is a change of the route in the view over a judgment of the route the orchestrator did not make, which stands as it stood (#2037 S18)", async () => {
    const { c, workItems, made } = await withStoredWorkItems(stored(["Rerouted"]), WAITS);
    const a = workItems[0]!;
    onOwlChain(made, [a.worktree]);
    const of = recorded(a, "1-rerouted", "# Decisions\n", "left");
    writeFileSync(of.file, forged(of.text));
    const before = commitsIn(a.worktree);
    await change(c, 1, a.id, { route: "review", destination: "stop" }, "Two files.");
    await routeRests(c, a.id, { waits: "retry", why: waitsFor(of.routing) });
    expect([commitsIn(a.worktree), readFileSync(of.file, "utf8")]).toEqual([before, forged(of.text)]);
  });

  it("waits where it is a change of the route in the view, saying which file and leaving it as it stood, and is committed once the change is committed (#2037 S18)", async () => {
    const { c, made, runDir, workItems } = await withStoredWorkItems(stored(["Rerouted"]), WAITS);
    const a = workItems[0]!;
    const { place, routing } = declared(made, a);
    const edited = `${readFileSync(routing, "utf8")}${NOTE}`;
    writeFileSync(routing, edited);
    const before = commitsIn(a.worktree);
    await change(c, 1, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await routeRests(c, a.id, { waits: "retry", why: waitsFor(`${place}/routing.md`) });
    expect([commitsIn(a.worktree), readFileSync(routing, "utf8")]).toEqual([before, edited]);
    // The store keeps why, so the next daemon's lists say it before its first try.
    expect(storedItems(runDir)[0]?.routeChange).toMatchObject({ refused: waitsFor(`${place}/routing.md`) });

    git(a.worktree, "commit", "--quiet", "--all", "-m", "the person's note");
    await c.until(() => (commitsIn(a.worktree) === before + 2 ? true : undefined));
    expect(newest(a.worktree)).toMatchObject({ subject: CHANGED, paths: [`${place}/routing.md`] });
    const text = atHead(a.worktree, `${place}/routing.md`);
    expect([text.includes(NOTE), routeRows(text)?.review, status(a.worktree)]).toEqual([true, "straight to the PR", []]);
    await routeRests(c, a.id, null);
  });

  it.each(TAKES_OUT)("waits where it is a branch's new name, which the file holds beside the other change, and is committed alone once %s (#2037 S18)", async (_how, takesOut) => {
    const { c, workItems } = await withStoredWorkItems(stored(["First name"]), WAITS);
    const a = workItems[0]!;
    const of = recorded(a, "1-renamed", "");
    writeFileSync(of.file, `${of.text}${NOTE}`);
    const before = commitsIn(a.worktree);
    c.send({ type: "renameWorkItem", requestId: 1, id: a.id, title: "Second name", branch: true });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    await rests(c, a.id, { waits: "retry", why: waitsFor(of.routing), of: "branch" });
    const named = withBranch(of.text, "owlery/second-name");
    expect([commitsIn(a.worktree), readFileSync(of.file, "utf8")]).toEqual([before, `${named}${NOTE}`]);

    takesOut(a.worktree, of.file, named);
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree)).toMatchObject({ subject: RENAMED_ROUTING_SUBJECT, paths: [of.routing] });
    expect(atHead(a.worktree, of.routing)).toBe(named);
    await rests(c, a.id, null);
  });

  it("waits where it is a branch's new name with a change of the route in the view beside it, and both are committed in the directory the work item has once the whole file is taken back with git (#2037 S18)", async () => {
    const { c, made, workItems } = await withStoredWorkItems(stored(["First name"]), WAITS);
    const a = workItems[0]!;
    onOwlChain(made, [a.worktree]);
    const of = recorded(a, "1-renamed", "");
    writeFileSync(of.file, `${of.text}${NOTE}`);
    c.send({ type: "renameWorkItem", requestId: 1, id: a.id, title: "Second name", branch: true });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    await change(c, 2, a.id, { route: "inspection", destination: "stop" }, "One file.");
    await routeRests(c, a.id, { waits: "retry", why: waitsFor(of.routing) });
    await rests(c, a.id, { waits: "retry", why: waitsFor(of.routing), of: "branch" });
    git(a.worktree, "checkout", "--quiet", "--", of.file);
    await routeRests(c, a.id, null);
    await rests(c, a.id, null);
    const rows = routeRows(atHead(a.worktree, of.routing));
    expect([rows?.branch, rows?.review, readdirSync(join(a.worktree, "agentory", "threads")), status(a.worktree)]).toEqual(["owlery/second-name", "straight to the PR", ["1-renamed"], []]);
  });

  it("writes a branch's new name into no file of a worktree that takes no commit, once the whole file was taken back there, and says why (#2037 S18)", async () => {
    const { c, workItems } = await withStoredWorkItems(stored(["First name"]), WAITS);
    const a = workItems[0]!;
    const of = recorded(a, "1-renamed", "");
    writeFileSync(of.file, `${of.text}${NOTE}`);
    c.send({ type: "renameWorkItem", requestId: 1, id: a.id, title: "Second name", branch: true });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    await rests(c, a.id, { waits: "retry", why: waitsFor(of.routing), of: "branch" });
    git(a.worktree, "switch", "--quiet", "--detach");
    git(a.worktree, "checkout", "--quiet", "--", of.file);
    await rests(c, a.id, { waits: "retry", why: "the worktree is not on the branch owlery/second-name", of: "branch" });
    expect([readFileSync(of.file, "utf8"), status(a.worktree)]).toEqual([of.text, []]);
  });
});
