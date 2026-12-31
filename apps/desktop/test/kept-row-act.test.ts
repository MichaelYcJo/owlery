// layer: process
// A person's press on a row that keeps a directory at a settle, in a
// repository's main checkout (`src/daemon/kept-row-act.ts`, issue #2023): the
// one commit that marks a step taken, writes the person's answer to a
// question, a stage's question or a row of the closing memo, or writes the
// issue such a row or the plan's open phases were carried to, and the plan read
// after it, the draft of that carry, each state it is refused in with nothing written, and what it puts
// back, and leaves, where the commit is not made. Each case runs in a copy of one temporary repository, never in
// Owlery's own. The daemon's handling of the message stands in
// `daemon-settle.test.ts` and `daemon-carry.test.ts`, the draft's words in
// `kept-row-draft.test.ts`, and the dialog's in `view-settle.test.ts`.
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ROW_MOVED_SAYS, checkRowCarry, endKeptRow, readRowDraft, writeRowCarried } from "../src/daemon/kept-row-act";
import { withCarried } from "../src/daemon/decision-record-text";
import { NO_ANSWER_SAYS, ROW_DIFFERS_SAYS, ROW_GONE_SAYS } from "../src/daemon/kept-row-ends";
import { NO_IDENTITY_SAYS, editedSays } from "../src/daemon/record-in-checkout";
import { NO_BRANCH_SAYS, SETTLE_CHANGED_SAYS, planSettle, settleRecords } from "../src/daemon/settle-removal";
import { FILES_OUTSIDE_OPENS } from "../src/shared/finding-step";
import { MARKER } from "../src/shared/protocol-repository";
import type { CarriedRow, EndedRow } from "../src/shared/protocol-settle";
import { planOf } from "./part-records";
import { git, runs, temporaryRepository } from "./repositories";
import { ENDED, RETURNED, RETURNED_ROW } from "./returned-record";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { world } from "./worlds";

const F = "```";
const T = "agentory/threads";
/** The directory whose record holds two steps that file an issue, and the one whose record holds one. */
const TWO = `${T}/3-y`;
const ONE = `${T}/4-z`;
const pathOf = (directory: string): string => `${directory}/decisions.md`;
const step = (id: number, state = "left", does = `${FILES_OUTSIDE_OPENS}Finding ${String(id)} loses a line.`): string[] => [`${F}iadd`, `step: ${String(id)}`, `does: ${does}`, "how: File it on GitHub.  ", "grounds: Owlery sorted it to an issue.", "by: proofer", `state: ${state}`, F, ""];
const QUESTION = [`${F}iadd`, "question: 5", "asks: May the run push?", "grounds: No document grants it.", "state: open", F, ""];
/** A directory whose record holds an open question and a stage's question, and whose closing memo holds an open row of a run, one of a later part of the work and one closed. */
const ASKED = `${T}/5-w`;
const MEMO = `${ASKED}/gaps.md`;
const ASK = [`${F}aicd`, "ask: 6", "asks: Which store holds the drafts?", "grounds: The frame names none.", "by: crafter", "at: build 2", "option: `The kept file` It stands already.", "option: `A new table`", "default: `The kept file`", F, ""];
const memoRow = (id: number, item: string, answerer: string, ...state: string[]): string[] => [`${F}aicd`, `unverified: ${String(id)}`, `item: ${item}`, `answerer: ${answerer}`, ...state, F, ""];
const MEMO_TEXT = ["# Closing memo: w", "", "## Not verified", "", ...memoRow(1, "The run on Windows.", "the person", "state: open"), ...memoRow(2, "The export to CSV.", "a later part", "state: open"), ...memoRow(3, "The suite.", "the broad gate", "state: closed", "closure: ran `pnpm test` at `0123abc`: it passed.")].join("\n");
/** An answer whose text Markdown, the block reader and git each read otherwise, and the line the record holds of it. */
const TYPED = "  Yes, `git push` | not **now**\r\n```aicd\nstep: 9\n```\n<!-- a\u0000b\t\ud800 ";
const LINE = "Yes, `git push` | not **now** ```aicd step: 9 ``` <!-- a b\t\ufffd";
const recordOf = (...blocks: string[][]): string => ["# Decisions", "", "Prose — a line of it.", "", ...blocks.flat(), "The end, with no line end"].join("\n");
const TWO_STEPS = recordOf(step(1), step(2));
const ONE_STEP = recordOf(step(1), step(2, "taken"), step(3, "left", "Publish the page."));

/** The `routing.md` of a work item built on that branch. */
const routing = (branch: string): string => ["# Routing: x", "", "| Axis | Answer |", "|---|---|", "| Review | through the review chain |", "| Destination | open the pull request |", "| Implementation | crafter |", `| Branch | ${branch} |`, ""].join("\n");

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

function write(repo: string, path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

const head = (repo: string): string => git(repo, "rev-parse", "HEAD").trim();
const status = (repo: string): string => git(repo, "status", "--porcelain=v1", "--untracked-files=all");
const read = (repo: string, directory: string): string | null => (existsSync(join(repo, pathOf(directory))) ? readFileSync(join(repo, pathOf(directory)), "utf8") : null);

function commitAll(repo: string, subject: string): string {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject);
  return head(repo);
}

const made = world(() => {
  const { base, repo } = temporaryRepository();
  write(repo, "agentory/README.md", `${MARKER}\n`);
  write(repo, pathOf(TWO), TWO_STEPS);
  write(repo, pathOf(ONE), ONE_STEP);
  commitAll(repo, "docs: the release's records");
  return { base, repo };
});

/** A copy of the repository, and what a press on the row of `ONE`'s step sends of the plan read there. */
async function repository() {
  const { base, repo } = await made.copy(cleanups);
  return { base, repo, press: { directory: ONE, branch: "main", commit: head(repo), row: { is: "step", id: 1 } as EndedRow } };
}

describe("the mark of a step taken from the row that keeps its directory", () => {
  it("is offered on each row of a step left that files an issue, stands in one commit of the one record on the checkout's branch, and lets the settle remove the directory once no other row keeps it (S1)", async () => {
    const { base, repo, press } = await repository();
    const origin = join(base, "origin.git");
    git(base, "clone", "--quiet", "--bare", repo, origin);
    git(repo, "remote", "add", "origin", origin);
    const mark = join(base, "hook-ran");
    standIn(join(repo, ".git/hooks/pre-commit"), `echo ran >> '${mark}'`);
    chmodSync(join(repo, pathOf(ONE)), 0o644);
    write(repo, "other.txt", "staged by the person\n");
    git(repo, "add", "other.txt");
    const plan = await planSettle(repo);
    expect([plan.removes, plan.keeps.map(({ directory, rows }) => [directory, rows.map((row) => row.ends)])]).toEqual([
      [],
      [
        [TWO, [1, 2].map((id) => ({ row: { is: "step", id }, does: ["take"] }))],
        [ONE, [{ row: { is: "step", id: 1 }, does: ["take"] }]],
      ],
    ]);
    await endKeptRow(repo, press);
    expect(git(repo, "rev-parse", "HEAD~1").trim()).toBe(press.commit);
    expect(git(repo, "rev-parse", "--abbrev-ref", "HEAD").trim()).toBe("main");
    expect(git(repo, "diff", "--name-status", press.commit, "HEAD")).toBe(`M\t${pathOf(ONE)}\n`);
    const after = ONE_STEP.replace("state: left", "state: taken");
    expect([read(repo, ONE), git(repo, "show", `HEAD:${pathOf(ONE)}`), status(repo)]).toEqual([after, after, "A  other.txt\n"]);
    expect(statSync(join(repo, pathOf(ONE))).mode & 0o777).toBe(0o644);
    // The commit's message holds no word of the step (S16).
    expect(git(repo, "log", "-1", "--format=%B")).toBe("chore: record at a settle that the person took step 1\n\nAICD-Routing: no work item\n\n");
    expect(git(repo, "log", "-1", "--format=%an <%ae>").trim()).toBe(`${git(repo, "config", "user.name").trim()} <${git(repo, "config", "user.email").trim()}>`);
    expect([readFileSync(mark, "utf8"), git(origin, "rev-parse", "main").trim()]).toEqual(["ran\n", press.commit]);

    // The directory another row keeps stays kept, until that row is ended too, and the settle then removes both.
    expect((await planSettle(repo)).removes).toEqual([ONE]);
    await endKeptRow(repo, { ...press, directory: TWO, commit: head(repo) });
    expect((await planSettle(repo)).keeps.map(({ directory, rows }) => [directory, rows.map((row) => row.ends?.row)])).toEqual([[TWO, [{ is: "step", id: 2 }]]]);
    await endKeptRow(repo, { ...press, directory: TWO, commit: head(repo), row: { is: "step", id: 2 } });
    const last = await planSettle(repo);
    expect([last.removes, last.keeps, existsSync(join(repo, TWO))]).toEqual([[TWO, ONE], [], true]);
    await settleRecords(repo, last.stamp);
    expect([existsSync(join(repo, TWO)), existsSync(join(repo, ONE)), status(repo)]).toEqual([false, false, "A  other.txt\n"]);
  });

  it("ends the row of a decision whose reversal the fix pass did not carry out, whose step it marks, with the decision as it stood, and is refused where the row or the step is gone, the decision carried among it (#2048 S9, S10)", async () => {
    const { repo, press } = await repository();
    const directory = `${T}/6-r`;
    write(repo, pathOf(directory), RETURNED);
    commitAll(repo, "docs: a pass's word");
    const plan = await planSettle(repo);
    expect(plan.keeps.find((kept) => kept.directory === directory)?.rows).toEqual([{ line: 1, ...RETURNED_ROW }]);
    const row = RETURNED_ROW.ends.row as EndedRow;
    await endKeptRow(repo, { ...press, directory, commit: plan.commit, row });
    expect(read(repo, directory)).toBe(ENDED);
    expect(git(repo, "log", "-1", "--format=%s").trim()).toBe("chore: record at a settle that the person took step 2");
    expect((await planSettle(repo)).removes).toEqual([directory]);
    await expect(endKeptRow(repo, { ...press, directory, commit: head(repo), row })).rejects.toThrow(ROW_GONE_SAYS);
    write(repo, pathOf(directory), withCarried(RETURNED, 1, "#12"));
    commitAll(repo, "docs: carried");
    await expect(endKeptRow(repo, { ...press, directory, commit: head(repo), row })).rejects.toThrow(ROW_GONE_SAYS);
  });

  it("leaves the record of the work item's own worktree, whose branch stands checked out there, as it is", async () => {
    const { base, repo, press } = await repository();
    const own = join(base, "own");
    git(repo, "worktree", "add", "--quiet", "-b", "work", own);
    write(repo, `${ONE}/routing.md`, routing("work"));
    const commit = commitAll(repo, "docs: the branch it was built on");
    await endKeptRow(repo, { ...press, commit });
    expect((await planSettle(repo)).removes).toEqual([ONE]);
    expect([read(own, ONE), head(own), status(own)]).toEqual([ONE_STEP, press.commit, ""]);
  });
});

describe("the answer to a row that keeps its directory", () => {
  it("is offered with what is asked, and is written into the one record as one line that breaks no block: an open question answered, a stage's question ruled on by the person, a memo's row closed by the person, one for a later part that is given up among them, in one commit each whose message holds none of its words, and then the settle removes the directory (S9, S10, S11, S16)", async () => {
    const { repo, press } = await repository();
    write(repo, pathOf(ASKED), recordOf(QUESTION, ASK));
    write(repo, MEMO, MEMO_TEXT);
    commitAll(repo, "docs: a work with questions");
    const rows = async () => (await planSettle(repo)).keeps.find(({ directory }) => directory === ASKED)?.rows ?? [];
    expect((await rows()).map(({ ends }) => ends)).toEqual([
      { row: { is: "question", id: 5 }, does: ["answer", "carry"], asks: "May the run push?", options: [], default: null },
      { row: { is: "ask", id: 6 }, does: ["answer", "carry"], asks: "Which store holds the drafts?", options: [{ label: "The kept file", implies: "It stands already." }, { label: "A new table", implies: "" }], default: "The kept file" },
      { row: { is: "memo", id: 1 }, does: ["answer", "carry"], asks: "The run on Windows." },
      { row: { is: "memo", id: 2 }, does: ["answer", "carry"], asks: "The export to CSV." },
    ]);
    const answers = async (row: EndedRow, answer: string): Promise<string[]> => {
      const commit = head(repo);
      await endKeptRow(repo, { ...press, directory: ASKED, commit, row, answer });
      expect([git(repo, "rev-parse", "HEAD~1").trim(), status(repo)]).toEqual([commit, ""]);
      return [git(repo, "log", "-1", "--format=%B").trim(), git(repo, "diff", "--name-status", commit, "HEAD").trim()];
    };
    const trailer = "\n\nAICD-Routing: no work item";
    expect(await answers({ is: "question", id: 5 }, TYPED)).toEqual([`chore: record at a settle that the person answered question 5${trailer}`, `M\t${pathOf(ASKED)}`]);
    const answered = recordOf(QUESTION, ASK).replace("state: open", `state: answered\nanswer: ${LINE}`);
    expect(read(repo, ASKED)).toBe(answered);
    expect(await answers({ is: "ask", id: 6 }, TYPED)).toEqual([`chore: record at a settle that the person answered the stage's question 6${trailer}`, `M\t${pathOf(ASKED)}`]);
    const ruling = [`${F}aicd`, "question: 7", "asks: Which store holds the drafts?", "grounds: On question 6: the crafter asked it at `build 2`, and the person answered it at a settle.", "state: answered", `answer: ${LINE}`, F, ""];
    expect(read(repo, ASKED)).toBe([answered, "", ...ruling].join("\n"));
    expect(await answers({ is: "memo", id: 1 }, TYPED)).toEqual([`chore: record at a settle that the person closed row 1 of gaps.md${trailer}`, `M\t${MEMO}`]);
    expect((await rows()).map(({ ends }) => ends?.row)).toEqual([{ is: "memo", id: 2 }]);
    await answers({ is: "memo", id: 2 }, "Given up.");
    const closed = MEMO_TEXT.replace("state: open", `state: closed\nclosure: the person, at a settle: ${LINE}`).replace("state: open", "state: closed\nclosure: the person, at a settle: Given up.");
    expect(readFileSync(join(repo, MEMO), "utf8")).toBe(closed);
    const plan = await planSettle(repo);
    expect([plan.removes, existsSync(join(repo, ASKED))]).toEqual([[ASKED], true]);
    await settleRecords(repo, plan.stamp);
    expect([existsSync(join(repo, ASKED)), status(repo)]).toEqual([false, ""]);
  });

  it("is refused, with nothing written, where it holds no words, where it is none, where a step comes with one, and where another commit ended the row", async () => {
    const { repo, press } = await repository();
    write(repo, pathOf(ASKED), recordOf(QUESTION, ASK));
    write(repo, MEMO, MEMO_TEXT);
    let commit = commitAll(repo, "docs: a work with questions");
    const stands = () => [head(repo), status(repo), read(repo, ASKED), readFileSync(join(repo, MEMO), "utf8")];
    const refused = async (sent: object, says: string): Promise<void> => {
      const before = stands();
      await expect(endKeptRow(repo, { ...press, directory: ASKED, commit, ...sent }), JSON.stringify(sent)).rejects.toThrow(says);
      expect(stands()).toEqual(before);
    };
    for (const is of ["question", "ask", "memo"] as const) {
      const row = { is, id: is === "question" ? 5 : is === "ask" ? 6 : 1 };
      for (const answer of [undefined, "", " \n\t\u0000 "]) await refused({ row, answer }, NO_ANSWER_SAYS);
      await refused({ row: { is, id: 3 }, answer: "Yes" }, ROW_GONE_SAYS);
    }
    await refused({ directory: ONE, row: { is: "step", id: 1 }, answer: "Yes" }, "A step is marked taken with no answer.");
    write(repo, pathOf(ASKED), recordOf(QUESTION, ASK).replace("state: open", "state: answered\nanswer: By hand."));
    write(repo, MEMO, MEMO_TEXT.replaceAll("state: open", "state: closed\nclosure: By hand."));
    commit = commitAll(repo, "docs: answered by hand");
    await refused({ row: { is: "question", id: 5 }, answer: "Yes" }, ROW_GONE_SAYS);
    await refused({ row: { is: "memo", id: 1 }, answer: "Yes" }, ROW_GONE_SAYS);
  });
});

describe("the carry of a row that keeps its directory", () => {
  /** The plan of `ASKED`, whose first phase merged. */
  const PLAN = `${ASKED}/frame/plan.md`;

  /** A copy whose commit holds `ASKED` with its questions, its memo and a plan of those Status cells, and what a carry of one of its rows sends. */
  async function withAsked(...statuses: string[]) {
    const { base, repo } = await repository();
    write(repo, pathOf(ASKED), recordOf(QUESTION, ASK));
    write(repo, MEMO, MEMO_TEXT);
    write(repo, PLAN, planOf(...statuses));
    commitAll(repo, "docs: a work with questions");
    const carry = (more: object = {}) => ({ directory: ASKED, branch: "main", commit: head(repo), ...more });
    const text = (path: string): string => readFileSync(join(repo, path), "utf8");
    return { base, repo, carry, text };
  }

  it("is offered beside the answer, and alone on the plan's open phases, and is written into the one record in one commit whose message holds no word of it: a question answered and a stage's question ruled on as carried to the issue, a memo's row closed so, and each open phase deferred to it, and then the settle removes the directory (S13, S14, S16)", async () => {
    const { repo, carry, text } = await withAsked("`0123abcd`", "", "in progress");
    const rows = async () => ((await planSettle(repo)).keeps.find(({ directory }) => directory === ASKED)?.rows ?? []).map(({ ends }) => [ends?.row, ends?.does]);
    const both = ["answer", "carry"];
    expect(await rows()).toEqual([[{ is: "question", id: 5 }, both], [{ is: "ask", id: 6 }, both], [{ is: "plan" }, ["carry"]], [{ is: "memo", id: 1 }, both], [{ is: "memo", id: 2 }, both]]);
    const writes = async (row: CarriedRow, issue: number): Promise<string[]> => {
      const draft = await readRowDraft(repo, ASKED, row);
      expect(draft).toMatchObject({ directory: ASKED, row, commit: head(repo), branch: "main", repository: null, blocked: null });
      expect([draft.title, draft.body].every((held) => held !== "")).toBe(true);
      const sent = carry();
      expect(await checkRowCarry(repo, sent, row)).toBe("main");
      expect([head(repo), status(repo)]).toEqual([sent.commit, ""]);
      await writeRowCarried(repo, sent, row, issue);
      expect([git(repo, "rev-parse", "HEAD~1").trim(), status(repo)]).toEqual([sent.commit, ""]);
      return [git(repo, "log", "-1", "--format=%B").trim(), git(repo, "diff", "--name-only", sent.commit, "HEAD").trim()];
    };
    const trailer = "\n\nAICD-Routing: no work item";
    expect(await writes({ is: "question", id: 5 }, 12)).toEqual([`chore: carry question 5 to #12${trailer}`, pathOf(ASKED)]);
    const answered = recordOf(QUESTION, ASK).replace("state: open", "state: answered\nanswer: carried to #12");
    expect(text(pathOf(ASKED))).toBe(answered);
    expect(await writes({ is: "ask", id: 6 }, 13)).toEqual([`chore: carry the stage's question 6 to #13${trailer}`, pathOf(ASKED)]);
    const ruling = [`${F}aicd`, "question: 7", "asks: Which store holds the drafts?", "grounds: On question 6: the crafter asked it at `build 2`, and the person carried it to an issue at a settle.", "state: answered", "answer: carried to #13", F, ""];
    expect(text(pathOf(ASKED))).toBe([answered, "", ...ruling].join("\n"));
    expect(await writes({ is: "memo", id: 2 }, 14)).toEqual([`chore: carry row 2 of gaps.md to #14${trailer}`, MEMO]);
    expect(text(MEMO)).toBe(MEMO_TEXT.replace("answerer: a later part\nstate: open", "answerer: a later part\nstate: closed\nclosure: carried to #14"));
    expect(await writes({ is: "plan" }, 15)).toEqual([`chore: carry the plan's open phases to #15${trailer}`, PLAN]);
    expect(text(PLAN)).toBe(planOf("`0123abcd`", "deferred #15", "deferred #15"));
    expect(await rows()).toEqual([[{ is: "memo", id: 1 }, both]]);
    await writes({ is: "memo", id: 1 }, 14);
    const plan = await planSettle(repo);
    expect([plan.removes, existsSync(join(repo, ASKED))]).toEqual([[ASKED], true]);
    await settleRecords(repo, plan.stamp);
    expect([existsSync(join(repo, ASKED)), status(repo)]).toEqual([false, ""]);
  });

  const ROW: CarriedRow = { is: "plan" };
  /** Each state, made after the draft was read, with the sentence the carry is refused with, and whether the next draft holds the same one: one that throws has no text to show. */
  const states: [string, (repo: string) => unknown, RegExp | string, "blocks" | "throws" | "reads"][] = [
    ["the checkout stands at another commit", (repo) => void commitAll((write(repo, "other.txt", "new\n"), repo), "docs: other"), ROW_MOVED_SAYS, "reads"],
    ["the checkout stands on another branch at the draft's commit", (repo) => git(repo, "checkout", "--quiet", "-b", "other"), ROW_MOVED_SAYS, "reads"],
    ["the checkout stands on no branch", (repo) => git(repo, "checkout", "--quiet", "--detach"), NO_BRANCH_SAYS, "blocks"],
    ["a merge is under way", (repo) => writeFileSync(join(repo, ".git", "MERGE_HEAD"), `${head(repo)}\n`), /^A merge is under way in this checkout/u, "blocks"],
    ["another record was edited by hand", (repo) => write(repo, pathOf(ONE), `${ONE_STEP}\nmore\n`), `Git lists ${pathOf(ONE)} under ${T}/ as staged, changed or not tracked`, "blocks"],
    ["git knows no name to commit with", (repo) => git(repo, "config", "user.name", ""), NO_IDENTITY_SAYS, "blocks"],
    [
      "the checkout leaves the plan out and git was told not to look",
      (repo) => {
        git(repo, "update-index", "--skip-worktree", PLAN);
        rmSync(join(repo, PLAN));
      },
      ROW_DIFFERS_SAYS,
      "blocks",
    ],
  ];

  it.each(states)("says one sentence and writes nothing where %s (S3, S13)", async (_, make, says, next) => {
    const { repo, carry } = await withAsked("`0123abcd`", "");
    const sent = carry();
    make(repo);
    const stands = () => [head(repo), status(repo), git(repo, "rev-parse", "main").trim()];
    const before = stands();
    await expect(checkRowCarry(repo, sent, ROW)).rejects.toThrow(says);
    await expect(writeRowCarried(repo, sent, ROW, 12)).rejects.toThrow(says);
    const { blocked, title } = await readRowDraft(repo, ASKED, ROW);
    expect(title).toBe("Build the phase a work item left open: `2`");
    if (next === "reads") expect(blocked).toBeNull();
    else expect(blocked).toMatch(says);
    expect(stands()).toEqual(before);
  });

  it("is refused, and has no draft, on a row that keeps the directory no longer or never did, and on the own work of the branch that stands (S13, H1)", async () => {
    const { repo, carry } = await withAsked("`0123abcd`", "deferred #7");
    for (const row of [{ is: "plan" }, { is: "question", id: 6 }, { is: "memo", id: 3 }] as CarriedRow[]) {
      await expect(readRowDraft(repo, ASKED, row), JSON.stringify(row)).rejects.toThrow(ROW_GONE_SAYS);
      await expect(writeRowCarried(repo, carry(), row, 12), JSON.stringify(row)).rejects.toThrow(ROW_GONE_SAYS);
    }
    write(repo, `${ASKED}/routing.md`, routing("main"));
    commitAll(repo, "docs: the branch it is built on");
    await expect(readRowDraft(repo, ASKED, { is: "question", id: 5 })).rejects.toThrow(ROW_GONE_SAYS);
    // A checkout that blocks the plan and holds the row no more is told of the block.
    git(repo, "checkout", "--quiet", "--orphan", "unborn");
    await expect(readRowDraft(repo, ASKED, { is: "question", id: 5 })).rejects.toThrow("holds no records root");
  });

  it("puts the plan back and says why where a hook refuses the commit, so the row stands and the next carry writes it (S15)", async () => {
    const { repo, carry, text } = await withAsked("`0123abcd`", "");
    const before = [head(repo), "", text(PLAN)];
    const hook = join(repo, ".git/hooks/pre-commit");
    standIn(hook, "echo 'the hook refuses the carry' >&2\nexit 1");
    await expect(writeRowCarried(repo, carry(), ROW, 12)).rejects.toThrow("the hook refuses the carry");
    expect([head(repo), status(repo), text(PLAN)]).toEqual(before);
    rmSync(hook);
    await writeRowCarried(repo, carry(), ROW, 12);
    expect(text(PLAN)).toBe(planOf("`0123abcd`", "deferred #12"));
  });
});

describe("a press on a kept directory's row that is refused", () => {
  /** Each state, made in a copy after the plan was read, with the sentence the press is refused with, and what the press sends in place of the plan's. */
  const states: [string, (repo: string) => unknown, RegExp | string, ((repo: string) => object)?][] = [
    ["the checkout stands at another commit", (repo) => void commitAll((write(repo, "other.txt", "new\n"), repo), "docs: other"), SETTLE_CHANGED_SAYS],
    ["the checkout stands on another branch at the plan's commit", (repo) => git(repo, "checkout", "--quiet", "-b", "other"), SETTLE_CHANGED_SAYS],
    ["the checkout stands on no branch", (repo) => git(repo, "checkout", "--quiet", "--detach"), NO_BRANCH_SAYS],
    ["a merge is under way", (repo) => writeFileSync(join(repo, ".git", "MERGE_HEAD"), `${head(repo)}\n`), /^A merge is under way in this checkout/u],
    ["a rebase is under way", (repo) => mkdirSync(join(repo, ".git", "rebase-merge")), /^A rebase is under way/u],
    ["a cherry-pick is under way", (repo) => writeFileSync(join(repo, ".git", "CHERRY_PICK_HEAD"), `${head(repo)}\n`), /^A cherry-pick is under way/u],
    ["a revert is under way", (repo) => writeFileSync(join(repo, ".git", "REVERT_HEAD"), `${head(repo)}\n`), /^A revert is under way/u],
    ["the record was edited by hand", (repo) => write(repo, pathOf(ONE), `${ONE_STEP}\nmore\n`), `Git lists ${pathOf(ONE)} under ${T}/ as staged, changed or not tracked`],
    ["the record is staged", (repo) => git(repo, "rm", "--quiet", "--cached", pathOf(ONE)), `Git lists ${pathOf(ONE)} under ${T}/ as staged, changed or not tracked`],
    ["git knows no name to commit with", (repo) => git(repo, "config", "user.name", ""), NO_IDENTITY_SAYS],
    ["another commit marked the step taken", (repo) => void commitAll((write(repo, pathOf(ONE), ONE_STEP.replace("state: left", "state: taken")), repo), "docs: taken by hand"), ROW_GONE_SAYS, (repo) => ({ commit: head(repo) })],
    ["another commit turned the step into one that keeps no directory", (repo) => void commitAll((write(repo, pathOf(ONE), recordOf(step(1, "left", "Publish the page."))), repo), "docs: another step"), ROW_GONE_SAYS, (repo) => ({ commit: head(repo) })],
    ["the row is a step that files no issue", () => undefined, ROW_GONE_SAYS, () => ({ row: { is: "step", id: 3 } })],
    ["the directory is none the plan keeps", () => undefined, ROW_GONE_SAYS, () => ({ directory: `${T}/../../..` })],
    ["the row is of a kind no press of this build ends", () => undefined, "names a step, a question, a stage's question or a row of the closing memo by its number", () => ({ row: { is: "plan" } })],
    [
      "the checkout leaves the record out and git was told not to look",
      (repo) => {
        git(repo, "update-index", "--skip-worktree", pathOf(ONE));
        rmSync(join(repo, pathOf(ONE)));
      },
      ROW_DIFFERS_SAYS,
    ],
  ];

  it.each(states)("says one sentence and writes nothing where %s (S3)", async (_, make, says, sends) => {
    const { repo, press } = await repository();
    make(repo);
    const stands = () => [head(repo), status(repo), git(repo, "rev-parse", "main").trim(), read(repo, ONE), read(repo, TWO)];
    const before = stands();
    await expect(endKeptRow(repo, { ...press, ...sends?.(repo) })).rejects.toThrow(says);
    expect(stands()).toEqual(before);
  });

  it("is one on the own work of the branch the checkout stands on, which still runs, and whose rows offer no press (H1)", async () => {
    const { repo, press } = await repository();
    write(repo, `${ONE}/routing.md`, routing("main"));
    const commit = commitAll(repo, "docs: the branch it is built on");
    const rows = (await planSettle(repo)).keeps.find(({ directory }) => directory === ONE)?.rows ?? [];
    expect(rows.map(({ line, ends }) => [line, ends])).toEqual([[null, undefined], [5, undefined]]);
    await expect(endKeptRow(repo, { ...press, commit })).rejects.toThrow(ROW_GONE_SAYS);
    expect([head(repo), status(repo), read(repo, ONE)]).toEqual([commit, "", ONE_STEP]);
  });

  it("puts the record back, its permissions among it, and says why where a hook refuses the commit and where the daemon's close ends it; a daemon that dies between the write and the commit leaves a plan that is blocked and names the record (S3, S4)", async () => {
    const { base, repo, press } = await repository();
    chmodSync(join(repo, pathOf(ONE)), 0o644);
    const putBack = (): void => {
      expect([head(repo), status(repo), read(repo, ONE)]).toEqual([press.commit, "", ONE_STEP]);
      expect(statSync(join(repo, pathOf(ONE))).mode & 0o777).toBe(0o644);
    };
    standIn(join(repo, ".git/hooks/pre-commit"), "echo 'the hook refuses the mark' >&2\nexit 1");
    await expect(endKeptRow(repo, press)).rejects.toThrow("the hook refuses the mark");
    putBack();
    // A hook that notes its process and never ends.
    const noted = join(base, "hook-pid.txt");
    standIn(join(repo, ".git/hooks/pre-commit"), `echo $$ > '${noted}'\nwhile [ ! -e '${join(base, "never")}' ] && [ -e "$0" ]; do sleep 0.2; done`);
    cleanups.unshift(() => {
      const pid = existsSync(noted) ? Number(readFileSync(noted, "utf8")) : 0;
      if (pid > 0 && runs(pid)) process.kill(pid, "SIGKILL");
    });
    const ended = new AbortController();
    const marking = endKeptRow(repo, press, { ended: ended.signal });
    await until(() => (existsSync(noted) && readFileSync(noted, "utf8").endsWith("\n") ? true : undefined), "the commit's hook to start");
    // The checkout stands here as a daemon that died in this turn leaves it: the record written and staged, and no commit.
    expect((await planSettle(repo)).blocked).toContain(`Git lists ${pathOf(ONE)} under ${T}/ as staged, changed or not tracked`);
    ended.abort();
    await expect(marking).rejects.toThrow("the commit was ended");
    putBack();
  });

  /** Has the repository's hook wait and then refuse the commit, and gives the wait for its start and what lets it go. */
  const refusing = (base: string, repo: string): { running: () => Promise<unknown>; letGo: () => void } => {
    const [noted, go] = [join(base, "hook-ran"), join(base, "go")];
    const letGo = (): void => writeFileSync(go, "");
    standIn(join(repo, ".git/hooks/pre-commit"), `echo ran > '${noted}'\nwhile [ ! -e '${go}' ] && [ -e "$0" ]; do sleep 0.1; done\necho 'the hook refuses the mark' >&2\nexit 1`);
    cleanups.unshift(letGo);
    return { running: () => until(() => (existsSync(noted) ? true : undefined), "the commit's hook to start"), letGo };
  };

  it.each<[string, (file: string, text: string) => void, (text: string) => string | null]>([
    ["edited the record as the press wrote it", (file, text) => writeFileSync(file, `${text}\nThe person's line.\n`), (text) => `${text}\nThe person's line.\n`],
    ["saved the record over from the text before the press", (file) => writeFileSync(file, `${ONE_STEP}\nThe person's line.\n`), () => `${ONE_STEP}\nThe person's line.\n`],
    ["removed the record", (file) => rmSync(file), () => null],
  ])("leaves the record as the person left it, stages nothing of it and says so, where the person %s while a hook ran that then refuses the commit (#2023)", async (_, changes, leaves) => {
    const { base, repo, press } = await repository();
    const { running, letGo } = refusing(base, repo);
    const marking = endKeptRow(repo, press);
    const refused = expect(marking).rejects.toThrow(`the hook refuses the mark\n${editedSays(pathOf(ONE))}`);
    await running();
    const written = read(repo, ONE) ?? "";
    expect(written).toBe(ONE_STEP.replace("state: left", "state: taken"));
    changes(join(repo, pathOf(ONE)), written);
    letGo();
    await refused;
    expect([read(repo, ONE), head(repo), git(repo, "diff", "--cached", "--name-only")]).toEqual([leaves(written), press.commit, ""]);
    expect((await planSettle(repo)).blocked).toContain(`Git lists ${pathOf(ONE)} under ${T}/ as staged, changed or not tracked`);
  });

  it("says nothing of an edit where the person put the record back as it stood while the hook ran, and leaves it so (#2023)", async () => {
    const { base, repo, press } = await repository();
    const { running, letGo } = refusing(base, repo);
    const refused = endKeptRow(repo, press).then(() => "", (error: unknown) => (error as Error).message);
    await running();
    writeFileSync(join(repo, pathOf(ONE)), ONE_STEP);
    letGo();
    expect(await refused).toMatch(/the hook refuses the mark$/u);
    expect([read(repo, ONE), status(repo), head(repo)]).toEqual([ONE_STEP, "", press.commit]);
  });
});
