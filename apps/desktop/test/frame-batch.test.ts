// layer: logic
// The units of `src/daemon/stages-before-build.ts` that read text alone, or
// reads handed to them: the
// framer's mark at a design's foot (`frameMarkOf`, which reads the foot as
// `chain/record-names.ts#frameFoot` does) and the batch a frame leaves in the
// record of decisions (`batchAtFrame`), with the framer's questions it asks
// as `src/daemon/frame-questions.ts` reads them from `frame/questions.md`;
// and the work items the frame stage's prompt names beside a work item
// (`workItemsBeside`), whose reads of the store, the directories and git
// each case hands it as functions and notes. Each case calls the unit with
// what it is given, and starts no process.
// The units of the module that read a repository stand in
// `stages-before-build.test.ts`, the frame stage the daemon runs in
// `chain-frame.test.ts`, and the batch's reading of a table in the older form,
// with its refusals, in `decision-record-text.test.ts`.
import { describe, expect, it } from "vitest";
import { frameFoot } from "../src/daemon/chain/record-names";
import { judgedRoutingText, routingText } from "../src/daemon/chain/routing";
import { readDecisionRecord, withDecision, withNoBatch } from "../src/daemon/decision-record-text";
import { type BesideItem, type BesideReads, batchAtFrame, frameMarkOf, workItemsBeside } from "../src/daemon/stages-before-build";
import { NAME, TODAY } from "./chain-work-item";

/** The design a framer writes, with its mark as its last line unless `mark` gives another. */
const design = (mark = "Framed 2026-11-29 by framer, before the build."): string => `# Design: cleared work\n\n## Rule changes\n\n- nothing\n  why: the work changes no rule.\n\n${mark}\n`;

describe("the framer's mark and the foot of a design", () => {
  it("reads the framer's mark as the pull request check reads it: the last line that is not empty and no Reframed line", () => {
    expect(frameMarkOf(design())).toEqual({ when: "2026-11-29", who: "framer" });
    expect(frameMarkOf(`${design()}\r\nReframed 2026-11-30 by framer, after round 2.\r\n\r\n`)).toEqual({ when: "2026-11-29", who: "framer" });
    expect(frameMarkOf("  Framed 2026-11-29   by   framer,   before the build.  ")).toEqual({ when: "2026-11-29", who: "framer" });
    for (const text of ["", "\n\n", design("Framed 2026-11-29 by framer."), design("Framed by framer, before the build."), `${design()}\nA line after the mark.\n`]) expect(frameMarkOf(text), JSON.stringify(text)).toBeNull();
  });

  it("reads the foot of a design as the pull request check does: the framer's mark, and each `Reframed` line under it with its round, the first first, and none above the mark (#55, Scope item 7)", () => {
    const design = ["# Design", "", "Reframed 2026-11-01 by framer, after round 9.", "", "Framed 2026-11-30 by framer, before the build.", "Reframed 2026-12-01 by framer, after round 1.", "", "Reframed 2026-12-02 by framer, after round 3.", ""].join("\n");
    expect(frameFoot(design)).toEqual({
      mark: { when: "2026-11-30", who: "framer" },
      reframes: [
        { when: "2026-12-01", who: "framer", round: "1" },
        { when: "2026-12-02", who: "framer", round: "3" },
      ],
    });
    expect(frameFoot("# Design\n\nReframed 2026-12-01 by framer, after round 1.\n")).toEqual({ mark: null, reframes: [{ when: "2026-12-01", who: "framer", round: "1" }] });
  });
});

describe("the batch a frame leaves", () => {
  it("writes under a workflow of the skeleton inspection-alone the frame's batch with the route question of the routes the skeleton holds alone (acceptance row 5)", () => {
    // The routing of a work item made from issue #52 whose route was left to the orchestrator, which judged the inspection alone.
    const left = routingText(NAME, "owlery/cleared-work", TODAY, null, { route: "left", destination: "stop", answered: TODAY }, 52).replace("| Planning | the session |", "| Planning | framer |");
    const routing = judgedRoutingText(left, { route: "inspection", grounds: "One file's greeting changes.", look: null }, null, TODAY);
    const questions = "# Questions for the planner: cleared work\n";
    const labels = (skeleton?: "inspection-alone"): string[][] => readDecisionRecord(batchAtFrame("", questions, routing, skeleton) ?? "").questions.map(({ options }) => options.map(({ label }) => label));
    expect(labels("inspection-alone")).toEqual([["Inspection only"]]);
    // The Owl Chain's skeleton offers more routes than the inspection alone, so the skeleton is what the question's options stand on.
    expect(labels()).not.toEqual([["Inspection only"]]);
  });

  it("asks the route a second time in no batch of a frame that runs again, and adds nothing to a batch where no frame or another stage was taken back, to one of no question and for a reframe (S9 of #1940)", () => {
    const left = routingText(NAME, "owlery/cleared-work", TODAY, null, { route: "left", destination: "stop", answered: TODAY }, 52).replace("| Planning | the session |", "| Planning | framer |");
    const routing = judgedRoutingText(left, { route: "inspection", grounds: "One file's greeting changes.", look: null }, null, TODAY);
    const asks = (question: string): string => `# Questions for the planner: cleared work\n\n| # | Question | Who can answer | Options & what each implies | Default until answered | Status |\n|---|---|---|---|---|---|\n| Q1 | ${question} | a person | (a) Yes. | (a) | open |\n`;
    const first = batchAtFrame("", asks("Does it end?"), routing) ?? "";
    const again = { kind: "local", decided: "The frame stage runs again whole, since its first answer was not committed.", grounds: "It was refused again.", by: "owlery" } as const;
    const taken = withDecision(first, again);
    expect(readDecisionRecord(batchAtFrame(taken, asks("Is it blue?"), routing) ?? "").questions.map(({ asks: each, sets }) => sets ?? each)).toEqual(["Does it end?", "route", "Is it blue?"]);
    expect([batchAtFrame(taken, asks("Does it end?"), routing), batchAtFrame(first, asks("Is it blue?"), routing), batchAtFrame(taken, asks("Is it blue?"), routing, undefined, 1), batchAtFrame(withDecision(withNoBatch("", "None."), again), asks("Is it blue?"), routing), batchAtFrame(withDecision(first, { ...again, decided: "The build of phase 1 runs again whole, since its first answer was not committed." }), asks("Is it blue?"), routing)]).toEqual([null, null, null, null, null]);
  });
});

describe("the framer's questions the batch asks", () => {
  /** The head of the table of `frame/questions.md` the role bundle's template gives, with its `Summary` column. */
  const HEAD = "| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |";
  /** The head of the table in the older form, with no `Summary` column. */
  const OLDER_HEAD = "| # | Question | Who can answer | Options & what each implies | Default until answered | Status |";
  /** A table of the head given with the rows given, its delimiter line holding one cell for each of the head's. */
  const table = (head: string, ...rows: string[]): string => [head, `|${"---|".repeat(head.split("|").length - 2)}`, ...rows].join("\n");
  /** A `frame/questions.md` that holds the tables given, an empty line after each. */
  const file = (...tables: string[]): string => ["# Questions for the planner: b", "", ...tables.flatMap((each) => [each, ""])].join("\n");
  /** The questions the batch a frame writes into an empty record asks, with what a person reads of each; the record reads with no refusal. */
  const asked = (questions: string): { asks: string; grounds: string; by: string | null; options: { label: string; implies: string }[]; default: string | null }[] => {
    const read = readDecisionRecord(batchAtFrame("", questions, "") ?? "");
    expect(read.refusals).toEqual([]);
    return read.questions.map(({ asks, grounds, by, options, default: taken }) => ({ asks, grounds, by, options, default: taken }));
  };
  /** The question of a row whose options are not named: its question, the options cell as its grounds, and one option, `Default`, that implies the default cell. */
  const older = (question: string, options: string, fallback: string) => ({ asks: question, grounds: options, by: "framer", options: [{ label: "Default", implies: fallback }], default: "Default" });

  it("asks a row by its summary, with its question as the grounds, one option for each name in bold with the text after it, and the option the default cell names as the default (S8)", () => {
    const row = "| Q1 | Real-login run | Do the roles act on the texts? | a person | Two ways stand. **Run before the merge**: the owner runs the roles. **Leave unrun** the cases hold the texts | **Leave unrun**: an issue is filed in the milestone. | open |";
    expect(asked(file(table(HEAD, row)))).toEqual([
      {
        asks: "Real-login run",
        grounds: "Do the roles act on the texts? Two ways stand.",
        by: "framer",
        options: [
          { label: "Run before the merge", implies: "the owner runs the roles." },
          { label: "Leave unrun", implies: "the cases hold the texts an issue is filed in the milestone." },
        ],
        default: "Leave unrun",
      },
    ]);
  });

  const OPTIONS = "**Fast**: one pass. **Slow**: two passes.";
  it.each([
    ["a name that is empty", "**Fast**: one pass. ** **: two passes.", "**Fast**"],
    ["a name that holds a backtick", "**`Fast`**: one pass. **Slow**: two passes.", "**Slow**"],
    ["two names that are the same", "**Fast**: one pass. **Fast**: two passes.", "**Fast**"],
    ["a default cell that holds no name", OPTIONS, "Fast, as the work goes on."],
    ["a default cell that opens with a name that is none of the options", OPTIONS, "**Quick**, or else **Fast**"],
    ["a default cell that holds words before its name", OPTIONS, "We go with **Slow** for now"],
  ])("asks a row whose names cannot be options, for %s, as a row in the older form, and refuses nothing (S10)", (_, options, fallback) => {
    const row = `| Q1 | Which pass? | How many passes does the check take? | a person | ${options} | ${fallback} | open |`;
    expect(asked(file(table(HEAD, row)))).toEqual([older("How many passes does the check take?", options, fallback)]);
  });

  it("asks a row whose `Summary` cell is empty by its question, with its options read by the options cell, named or not (S11)", () => {
    const named = `| Q1 | | How many passes? | a person | ${OPTIONS} | **Slow** | open |`;
    const unnamed = "| Q2 | | Which theme? | a person | (a) Dark. (b) Light. | (a) | open |";
    expect(asked(file(table(HEAD, named, unnamed)))).toEqual([
      {
        asks: "How many passes?",
        grounds: OPTIONS,
        by: "framer",
        options: [
          { label: "Fast", implies: "one pass." },
          { label: "Slow", implies: "two passes." },
        ],
        default: "Slow",
      },
      older("Which theme?", "(a) Dark. (b) Light.", "(a)"),
    ]);
  });

  it("asks a row whose `Question` cell is empty by its `Summary` cell, named or in the older form, and refuses a row that holds a question in neither cell, naming its line (S11)", () => {
    const named = `| Q1 | Which pass? | | a person | ${OPTIONS} | **Slow** | open |`;
    const unnamed = "| Q2 | Which theme? | | a person | (a) Dark. (b) Light. | (a) | open |";
    const bare = "| Q3 | Which colour? | | a person | | (a) | open |";
    expect(asked(file(table(HEAD, named, unnamed, bare)))).toEqual([
      {
        asks: "Which pass?",
        grounds: OPTIONS,
        by: "framer",
        options: [
          { label: "Fast", implies: "one pass." },
          { label: "Slow", implies: "two passes." },
        ],
        default: "Slow",
      },
      older("Which theme?", "(a) Dark. (b) Light.", "(a)"),
      older("Which colour?", "Which colour?", "(a)"),
    ]);
    const neither = "| Q1 | | | a person | **Fast**: one pass. | **Fast** | open |";
    expect(() => batchAtFrame("", file(table(HEAD, neither)), "")).toThrow("line 5 holds no question");
    const closed = "| Q0 | | | the work | | | answered |";
    expect(asked(file(table(HEAD, closed)))).toEqual([]);
    expect(() => batchAtFrame("", file(table(OLDER_HEAD, "| Q1 | | a person | (a) Dark. | (a) | open |")), "")).toThrow("line 5 holds no question");
  });

  it("reads each table of a file by its own head, one in the older form and one with a `Summary` column (S13)", () => {
    const before = table(OLDER_HEAD, "| Q1 | Which theme? | a person | (a) Dark. (b) Light. | (a) | open |");
    const after = table(HEAD, `| Q2 | Which pass? | How many passes? | a person | ${OPTIONS} | **Fast** | open |`);
    expect(asked(file(before, after))).toEqual([
      older("Which theme?", "(a) Dark. (b) Light.", "(a)"),
      {
        asks: "Which pass?",
        grounds: "How many passes?",
        by: "framer",
        options: [
          { label: "Fast", implies: "one pass." },
          { label: "Slow", implies: "two passes." },
        ],
        default: "Fast",
      },
    ]);
  });
});

describe("the work items the frame stage's prompt names beside a work item", () => {
  const REPO = "/repo";
  const OWN = "/worktrees/framing";
  const ITEM = { id: 1, worktree: OWN, baseBranch: "main" };
  /** A stored work item of the repository given, beside the one framed unless `given` says otherwise. */
  const other = (id: number, given: Partial<BesideItem> = {}, folder = REPO): { item: BesideItem; repository: { folder: string } } => ({ item: { id, worktree: `/worktrees/${String(id)}`, branch: `owlery/${String(id)}`, baseBranch: "main", archivedAt: null, ...given }, repository: { folder } });
  /** The directory of a work item's records, as the store's worktree holds it. */
  const directoryOf = (id: number): string => `/worktrees/${String(id)}/agentory/threads/179538880${String(id)}-other`;

  /** What the choice reads, with each read noted in `read`: the store gives `held`, `directories` the directory of each worktree, `files` the paths each branch holds, and `texts` the text of a path at a branch, as `<branch>:<path>`, where it is not `text`. */
  const besideReads = (read: string[], held: ReturnType<typeof other>[], directories: Record<string, string>, files: Record<string, string[]>, texts: Record<string, string> = {}): BesideReads => ({
    workItems: () => (read.push("workItems"), held),
    directory: (worktree, branch) => (read.push(`directory ${worktree} ${branch}`), directories[worktree] ?? null),
    fileAt: (worktree, commit, path) => (read.push(`fileAt ${worktree} ${commit} ${path}`), Promise.resolve(files[commit]?.includes(path) === true ? (texts[`${commit}:${path}`] ?? "text") : null)),
  });

  it("names none for a work item with no base branch, before it reads the store", async () => {
    const read: string[] = [];
    expect(await workItemsBeside({ ...ITEM, baseBranch: null }, REPO, besideReads(read, [other(2, { baseBranch: null })], {}, {}))).toEqual([]);
    expect(read).toEqual([]);
  });

  it("passes over the work item itself, another repository's, an archived one, one of another base branch and one with no branch, each with no read of its own", async () => {
    const read: string[] = [];
    const held = [other(1, { worktree: OWN, branch: "owlery/framing" }), other(3, {}, "/elsewhere"), other(4, { archivedAt: 5 }), other(5, { baseBranch: "release" }), other(6, { branch: null })];
    expect(await workItemsBeside(ITEM, REPO, besideReads(read, held, {}, {}))).toEqual([]);
    expect(read).toEqual(["workItems"]);
  });

  it("names each other work item of the repository and base branch in the store's order, with its directory from its worktree's top where its branch holds the routing, whether its branch holds the design, and the issue its branch's issue record names where the reader reads one, read in the framed work item's worktree (P2 of #917)", async () => {
    const read: string[] = [];
    const folder = (id: number): string => `agentory/threads/179538880${String(id)}-other`;
    const held = [other(7), other(2), other(8), other(9)];
    const directories = { "/worktrees/2": directoryOf(2), "/worktrees/7": directoryOf(7), "/worktrees/8": directoryOf(8), "/worktrees/9": directoryOf(9) };
    const files = { "owlery/7": [`${folder(7)}/routing.md`, `${folder(7)}/frame/design.md`, `${folder(7)}/issue.md`], "owlery/2": [`${folder(2)}/routing.md`], "owlery/8": [`${folder(8)}/frame/design.md`, `${folder(8)}/issue.md`], "owlery/9": [`${folder(9)}/routing.md`, `${folder(9)}/issue.md`] };
    const record = ["# Issue #12: Read the plan", "", "```iadd", "issue: 12", "url: https://github.com/owner/repo/issues/12", "title: Read the plan", "state: open", "picked: 2026-12-14T10:00:00Z", "```", ""].join("\n");
    // The record of #9's branch holds no block the reader reads, so it names no issue.
    expect(await workItemsBeside(ITEM, REPO, besideReads(read, held, directories, files, { [`owlery/7:${folder(7)}/issue.md`]: record }))).toEqual([
      { branch: "owlery/7", directory: folder(7), framed: true, issue: 12 },
      { branch: "owlery/2", directory: folder(2), framed: false, issue: null },
      { branch: "owlery/8", directory: null, framed: false, issue: null },
      { branch: "owlery/9", directory: folder(9), framed: false, issue: null },
    ]);
    expect(read).toEqual([
      "workItems",
      `directory /worktrees/7 owlery/7`,
      `fileAt ${OWN} owlery/7 ${folder(7)}/routing.md`,
      `fileAt ${OWN} owlery/7 ${folder(7)}/frame/design.md`,
      `fileAt ${OWN} owlery/7 ${folder(7)}/issue.md`,
      `directory /worktrees/2 owlery/2`,
      `fileAt ${OWN} owlery/2 ${folder(2)}/routing.md`,
      `fileAt ${OWN} owlery/2 ${folder(2)}/frame/design.md`,
      `fileAt ${OWN} owlery/2 ${folder(2)}/issue.md`,
      `directory /worktrees/8 owlery/8`,
      `fileAt ${OWN} owlery/8 ${folder(8)}/routing.md`,
      `directory /worktrees/9 owlery/9`,
      `fileAt ${OWN} owlery/9 ${folder(9)}/routing.md`,
      `fileAt ${OWN} owlery/9 ${folder(9)}/frame/design.md`,
      `fileAt ${OWN} owlery/9 ${folder(9)}/issue.md`,
    ]);
  });

  it("names a work item whose worktree's records name its branch in no one directory with no directory, and reads no file at its branch", async () => {
    const read: string[] = [];
    expect(await workItemsBeside(ITEM, REPO, besideReads(read, [other(2)], {}, { "owlery/2": [`agentory/threads/1795388802-other/frame/design.md`] }))).toEqual([{ branch: "owlery/2", directory: null, framed: false, issue: null }]);
    expect(read).toEqual(["workItems", "directory /worktrees/2 owlery/2"]);
  });
});
