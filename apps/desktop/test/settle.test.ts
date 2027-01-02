// layer: process
// The release's settle: what it reads of every work item's `decisions.md`,
// which directories it keeps and why, and the list of the release's decisions
// made without asking. The cases read temporary repositories and never
// Owlery's own.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { withApplied, withCarried, withReversal } from "../src/daemon/decision-record-text";
import { command, listMarkdown, readSettle, readSettledAt } from "../src/daemon/settle";
import { MARKER } from "../src/shared/protocol-repository";
import { gitThat } from "./hanging-hook";
import { ownPath } from "./own-repository";
import { PART_ROW, PHASE_2_ROW, partMemo, planOf } from "./part-records";
import { HIDDEN, commitMended, commitPutOff, putOffGrounds } from "./put-off-findings";
import { git, temporaryRepository } from "./repositories";
import { ENDED, RETURNED, RETURNED_ROW } from "./returned-record";
import { METHODS, commitFiles, secondRelease, ship } from "./shipped-release";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const SCRIPT = ownPath("apps/desktop/scripts/settle.mjs", __filename);
// The entry the script bundles, which the script reads by a path of its own, is declared too, so a change of a module its imports reach lists this file.
ownPath("apps/desktop/src/daemon/settle-main.ts", __filename);

const F = "```";
/** A record of those blocks, each an `iadd` block of its lines, after a head of two lines. */
const record = (...blocks: string[][]): string => ["# Decisions and questions", "", ...blocks.flatMap((lines) => [`${F}iadd`, ...lines, F, ""])].join("\n");

const REVERSED = [
  "decision: 1 route",
  "decided: The work item runs through the review chain, with no framer.",
  "grounds: The change reaches no protocol.",
  "by: orchestrator",
  "state: reversed",
  "reversal: Frame it first: the change reaches the protocol.",
];
const OPEN = ["question: 2", "asks: May the run push the branch to `origin`?", "grounds: No document grants it.", "state: open"];
/** The row an open question of the records below gives. */
const OPEN_ROW = { line: 3, why: "question 2 is open; asks: May the run push the branch to `origin`?", ends: { row: { is: "question", id: 2 }, does: ["answer", "carry"], asks: "May the run push the branch to `origin`?", options: [], default: null } };
/** A stage's question, which holds no state: a ruling of the orchestrator that names its id is the mark. */
const ASKED = ["ask: 1", "asks: Which store holds the drafts?", "grounds: The frame names none.", "by: crafter", "at: fix-pass 1"];
const ASKED_ROW = { line: 3, why: "question 1, which a stage asked, has no ruling; asks: Which store holds the drafts?", ends: { row: { is: "ask", id: 1 }, does: ["answer", "carry"], asks: "Which store holds the drafts?", options: [], default: null } };
/** The orchestrator's ruling on it, a decision in the state given. */
const ruledBy = (...state: string[]): string[] => ["decision: 2 chosen", "decided: The kept file.", "grounds: On question 1: It is there.", "by: orchestrator", ...state];

/** Steps that file an issue: one for a finding a stage met outside its work, and the one an earlier build left for a round's follow-up issues. */
const FILES = ["step: 1", "does: File an issue for a finding outside this work: The archive loses a line.", "how: Archive a work item while its pane writes.", "grounds: Owlery sorted it to an issue.", "by: proofer"];
const FOLLOWS = ["step: 2", "does: File one follow-up issue for each open `should` of round 1 that goes to one: round-1#2.", "how: File it.", "grounds: Its fix is not small.", "by: owlery"];
const FILES_ROW = { line: 3, why: "step 1, which files an issue, is not marked taken; does: File an issue for a finding outside this work: The archive loses a line.", posts: "step 1, which files an issue, is not marked taken", ends: { row: { is: "step", id: 1 }, does: ["take"] } };
/** What ends a row whose line the reader refuses, as its words close (#2023, S6). */
const MENDED = "; the directory goes at the settle after a commit that mends decisions.md, once no other row keeps it, or in a commit that removes the directory";
const FOLLOWS_ROW = { line: 12, why: "step 2, which files an issue, is not marked taken; does: File one follow-up issue for each open `should` of round 1 that goes to one: round-1#2.", posts: "step 2, which files an issue, is not marked taken", ends: { row: { is: "step", id: 2 }, does: ["take"] } };
/** A finding kept in the list, and an action left for the person, neither of which files an issue. */
const KEPT = ["step: 3", "does: Kept in the list, a finding outside this work: The list scrolls to its top.", "how: Press a row twice.", "grounds: Owlery sorted it to the list.", "by: crafter", "state: left"];
const PUBLISHES = ["step: 4", "does: Publish the page.", "how: `make`", "grounds: It leaves the machine.", "by: crafter", "state: left"];

const cleanups: (() => void)[] = [];
afterEach(() => {
  vi.unstubAllEnvs();
  for (const cleanup of cleanups.splice(0)) cleanup();
});

/** A temporary repository holding a records root, committed. */
function repository(): string {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  write(made.repo, "agentory/README.md", `${MARKER}\n`);
  commit(made.repo, "chore: add the records root");
  return made.repo;
}

function write(repo: string, path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

function commit(repo: string, subject: string): void {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject);
}

/** The command's exit and what it printed to each stream. */
async function run(repo: string, ...args: string[]): Promise<{ code: number; out: string; err: string }> {
  let out = "";
  let err = "";
  const code = await command(args, repo, { out: (text) => (out += text), err: (text) => (err += text) });
  return { code, out, err };
}

describe("the directories a settle keeps", () => {
  it("keeps a directory whose record holds a reversed decision, and names the decision's id, its line and the reversal's message, in a record whose lines end with a carriage return too", async () => {
    const repo = repository();
    for (const end of ["\n", "\r\n"]) {
      write(repo, "agentory/threads/1-a/decisions.md", record(REVERSED).replaceAll("\n", end));
      const reading = await readSettle(repo);
      expect(reading.root, end).toBe("agentory");
      expect(reading.kept, end).toEqual([
        {
          directory: "agentory/threads/1-a",
          rows: [{ line: 3, why: "decision 1 is reversed; decided: The work item runs through the review chain, with no framer.; reversal: Frame it first: the change reaches the protocol.", decision: 1 }],
        },
      ]);
      const got = await run(repo);
      expect(got.code, end).toBe(1);
      expect(got.out, end).toContain(
        "kept agentory/threads/1-a/\n  agentory/threads/1-a/decisions.md:3: decision 1 is reversed; decided: The work item runs through the review chain, with no framer.; reversal: Frame it first: the change reaches the protocol.\n",
      );
    }
  });

  it("is run by the package's script, which prints the reading and exits 1 where it keeps a directory", async () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/decisions.md", record(REVERSED));
    const got = spawnSync(process.execPath, [SCRIPT], { cwd: repo, encoding: "utf8", env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" } });
    expect(got.stderr).toBe("");
    expect(got.stdout).toContain("kept agentory/threads/1-a/\n");
    expect(got.status).toBe(1);
  });

  it("run by the package's script, ends the git it waits for where a signal ends it, as Ctrl-C does (#2156)", async () => {
    const repo = repository();
    const hanging = gitThat(cleanups, dirname(repo), '[ "$1" = ls-tree ]', "hang");
    const script = spawn(process.execPath, [SCRIPT], { cwd: repo, env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }, stdio: "ignore" });
    cleanups.push(() => void script.kill("SIGKILL"));
    const over = new Promise((done) => script.once("exit", (code, signal) => done([code, signal])));
    await until(() => (hanging.hung().length > 0 ? true : undefined), "the script's git, which hangs");
    script.kill("SIGINT");
    expect(await over).toEqual([null, "SIGINT"]);
    expect(await hanging.ended()).toBe(1);
  });

  it("keeps a directory whose record holds an open question, and names the question's id and its text, each row in the record's order", async () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/decisions.md", record(OPEN, REVERSED));
    expect((await readSettle(repo)).kept).toEqual([
      {
        directory: "agentory/threads/1-a",
        rows: [
          OPEN_ROW,
          { line: 10, why: "decision 1 is reversed; decided: The work item runs through the review chain, with no framer.; reversal: Frame it first: the change reaches the protocol.", decision: 1 },
        ],
      },
    ]);
    const got = await run(repo);
    expect(got.code).toBe(1);
    expect(got.out).toContain("kept agentory/threads/1-a/\n  agentory/threads/1-a/decisions.md:3: question 2 is open; asks: May the run push the branch to `origin`?\n");
  });

  it("keeps a directory whose record holds a stage's question with no ruling, and names the question's id, that it has none and what it asks, whatever a decision that is no ruling on it says; a question that has its ruling keeps nothing, a decision the person took up again or a step they took among the rulings (#2009, S9, S10)", async () => {
    const repo = repository();
    const file = "agentory/threads/1-a/decisions.md";
    const kept = [{ directory: "agentory/threads/1-a", rows: [ASKED_ROW] }];
    for (const other of [[], [["decision: 2 chosen", "decided: The kept file.", "grounds: On question 1: It is there.", "by: crafter", "state: decided"]], [["decision: 3 chosen", "decided: Another.", "grounds: On question 11: It is there.", "by: orchestrator", "state: decided"]]]) {
      write(repo, file, record(ASKED, ...other));
      expect((await readSettle(repo)).kept).toEqual(kept);
      const got = await run(repo);
      expect([got.code, got.out.includes(`kept agentory/threads/1-a/\n  ${file}:3: ${ASKED_ROW.why}\n`)]).toEqual([1, true]);
    }
    const step = ["step: 2", "does: Read the flag's page.", "how: Open it.", "grounds: On question 1: The flag is a service's.", "by: orchestrator", "state: taken"];
    for (const ruling of [ruledBy("state: decided"), ruledBy("state: applied 0123abc", "reversal: Another file."), step]) {
      write(repo, file, record(ASKED, ruling));
      expect([(await readSettle(repo)).kept, (await run(repo)).code]).toEqual([[], 0]);
    }
    // A ruling the person reversed keeps the directory as any reversed decision does, and the question adds no row.
    write(repo, file, record(ASKED, ruledBy("state: reversed", "reversal: Another file.")));
    expect((await readSettle(repo)).kept.map(({ rows }) => rows.map(({ decision }) => decision))).toEqual([[2]]);
  });

  it("keeps a directory whose record holds a step that files an issue and stands `left`, one an earlier build left for a round's findings too, and names the step's id and what it does; one the person marked taken, a kept finding and any other step keep nothing (#2015 S23)", async () => {
    const repo = repository();
    const file = "agentory/threads/1-a/decisions.md";
    write(repo, file, record([...FILES, "state: left"], [...FOLLOWS, "state: left"], KEPT, PUBLISHES));
    commit(repo, "docs: the findings");
    expect((await readSettle(repo)).kept).toEqual([{ directory: "agentory/threads/1-a", rows: [FILES_ROW, FOLLOWS_ROW] }]);
    const got = await run(repo);
    expect([got.code, got.out.includes(`kept agentory/threads/1-a/\n  ${file}:3: ${FILES_ROW.why}\n  ${file}:12: ${FOLLOWS_ROW.why}\n`)]).toEqual([1, true]);
    write(repo, file, record([...FILES, "state: taken"], [...FOLLOWS, "state: left"], KEPT, PUBLISHES));
    expect((await readSettle(repo)).kept.map(({ rows }) => rows)).toEqual([[FOLLOWS_ROW]]);
    write(repo, file, record([...FILES, "state: taken"], [...FOLLOWS, "state: taken"], KEPT, PUBLISHES));
    expect([(await readSettle(repo)).kept, (await run(repo)).code]).toEqual([[], 0]);
    // A record git holds decides where the working tree lacks it, as a settle that was stopped leaves it.
    rmSync(join(repo, "agentory/threads/1-a"), { recursive: true });
    expect((await readSettle(repo)).kept).toEqual([{ directory: "agentory/threads/1-a", rows: [FILES_ROW, FOLLOWS_ROW] }]);
  });

  it("keeps a directory whose record holds a reversal the fix pass did not carry out while its step is left, in one row at the decision that holds both texts and both presses, and not once that step is taken or the decision carried, its step still left (#2048 S9, S10)", async () => {
    const repo = repository();
    const file = "agentory/threads/1-a/decisions.md";
    write(repo, file, RETURNED);
    commit(repo, "docs: a pass's word");
    expect((await readSettle(repo)).kept).toEqual([{ directory: "agentory/threads/1-a", rows: [{ line: 1, ...RETURNED_ROW }] }]);
    expect((await run(repo)).out).toContain(`${file}:1: ${RETURNED_ROW.why}\n`);
    for (const ended of [ENDED, withCarried(RETURNED, 1, "#12")]) {
      write(repo, file, ended);
      expect([(await readSettle(repo)).kept, (await run(repo)).code], ended).toEqual([[], 0]);
    }
  });

  it("keeps a directory whose step that files an issue does not read, by the refusal, and names the steps beside it that do (#2015 S23)", async () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/decisions.md", record([...FILES, "state: filed"], [...FOLLOWS, "state: left"]));
    expect((await readSettle(repo)).kept).toEqual([{ directory: "agentory/threads/1-a", rows: [{ line: 9, why: expect.stringContaining("the reader refuses the line: `state: filed`") as string, posts: `the reader refuses the line${MENDED}` }, FOLLOWS_ROW] }]);
  });

  it("keeps a directory whose record holds a block the reader refuses, and names the refusal's line and reason", async () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/decisions.md", record(["decision: 1 scope", "decided: No push.", "grounds: None asked.", "state: undone"]));
    expect((await readSettle(repo)).kept).toEqual([
      {
        directory: "agentory/threads/1-a",
        rows: [
          {
            line: 7,
            why: "the reader refuses the line: `state: undone` does not read whole as `state: <value>`: a decision's state is `decided`, `reversed`, `applied <commit>` with 7 to 40 hex digits, `returned`, or `carried <home>`" + MENDED,
            posts: `the reader refuses the line${MENDED}`,
          },
        ],
      },
    ]);
    const { code, out } = await run(repo);
    // The command says what ends the row, as the dialog does (#2023, S6).
    expect([code, out]).toEqual([1, expect.stringContaining(MENDED)]);
  });

  it("stops with exit 2 and names the record where a `decisions.md` cannot be read, and keeps reading nothing as a record with nothing open", async () => {
    const repo = repository();
    mkdirSync(join(repo, "agentory/threads/1-a/decisions.md"), { recursive: true });
    await expect(readSettle(repo)).rejects.toThrow("agentory/threads/1-a/decisions.md cannot be read");
    const got = await run(repo);
    expect([got.code, got.out]).toEqual([2, ""]);
    expect(got.err).toContain("agentory/threads/1-a/decisions.md cannot be read");
  });

  it("stops with exit 2 and names the link where a `decisions.md` links to nothing, `threads/` links to nothing, or a work item's directory is a link, and reads none of them as nothing", async () => {
    for (const [made, said] of [
      [(repo: string) => symlinkSync("nowhere.md", join(repo, "agentory/threads/1-a/decisions.md")), "agentory/threads/1-a/decisions.md cannot be read: it is a link to nothing"],
      [(repo: string) => symlinkSync("nowhere", join(repo, "agentory/threads")), "agentory/threads cannot be read: it is a link to nothing"],
      [
        (repo: string) => {
          // The directory behind the link holds a reversal, which a settle that passed the link over would neither keep nor name.
          write(repo, "elsewhere/decisions.md", record(REVERSED));
          symlinkSync("../../elsewhere", join(repo, "agentory/threads/2-b"));
        },
        "agentory/threads/2-b is a link, and the settle reads a work item's directory only where one stands",
      ],
    ] as const) {
      const repo = repository();
      if (said.startsWith("agentory/threads/")) write(repo, "agentory/threads/1-a/routing.md", "# Routing: 1-a\n");
      made(repo);
      await expect(readSettle(repo), said).rejects.toThrow(said);
      const got = await run(repo);
      expect([got.code, got.out, got.err], said).toEqual([2, "", `settle: ${said}\n`]);
    }
  });

  it("names a notice of the reader at its line and keeps nothing for it", async () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/decisions.md", ["# Decisions and questions", "", `${F}iadd decision`, "decision: 1 route", F, ""].join("\n"));
    const reading = await readSettle(repo);
    expect(reading.kept).toEqual([]);
    expect(reading.notices).toEqual([
      {
        directory: "agentory/threads/1-a",
        line: 3,
        why: "not read: `" + F + "iadd decision` opens a fence like an `aicd` block and is not one, so its lines are no fields; an `aicd` block opens with three backticks and `aicd` or `iadd` alone on the line",
      },
    ]);
    const got = await run(repo);
    expect(got.code).toBe(0);
    expect(got.out).toContain("notice agentory/threads/1-a/decisions.md:3: not read: ");
    expect(got.out).not.toContain("kept agentory/threads/");
  });

  it("keeps a directory whose batch waits, an open question of the batch being an open row, and keeps none for a batch that held no question or whose questions are answered", async () => {
    const repo = repository();
    const asked = ["question: 1", "asks: Which route does this work item take?", "grounds: The person left the route to the orchestrator.", "asked: batch", "sets: route", "option: `Whole Owl Chain`", "option: `Inspection only`", "default: `Whole Owl Chain`"];
    write(repo, "agentory/threads/1-a/decisions.md", record([...asked, "state: open"]));
    write(repo, "agentory/threads/2-b/decisions.md", record(["batch: none", 'grounds: The person chose the route in the "New work item" form, and the route runs no design stage.']));
    write(repo, "agentory/threads/3-c/decisions.md", record([...asked, "state: answered", "answer: Inspection only"]));
    const reading = await readSettle(repo);
    expect([reading.kept, reading.notices]).toEqual([[{ directory: "agentory/threads/1-a", rows: [{ line: 3, why: "question 1 is open; asks: Which route does this work item take?", ends: { row: { is: "question", id: 1 }, does: ["answer", "carry"], asks: "Which route does this work item take?", options: [{ label: "Whole Owl Chain", implies: "" }, { label: "Inspection only", implies: "" }], default: "Whole Owl Chain" } }] }], []]);
  });

  it("keeps no directory whose decisions are decided, applied or carried and whose questions are answered, nor one without a record", async () => {
    const repo = repository();
    write(
      repo,
      "agentory/threads/1-a/decisions.md",
      record(
        ["decision: 1 route", "decided: No framer.", "grounds: Small.", "state: decided"],
        ["decision: 2 default", "decided: English.", "grounds: The key.", "state: applied 0123abc", "reversal: Korean."],
        ["decision: 3 scope", "decided: No push.", "grounds: None asked.", "state: carried #5", "reversal: Push it."],
        ["question: 4", "asks: Go on?", "grounds: None stands.", "state: answered", "answer: yes"],
      ),
    );
    write(repo, "agentory/threads/2-b/routing.md", "# Routing\n");
    // A file under `threads/` is no work item's directory.
    write(repo, "agentory/threads/notes.md", "# Notes\n");
    const reading = await readSettle(repo);
    expect([reading.kept, reading.notices, reading.release.map((item) => item.id)]).toEqual([[], [], ["1-a", "2-b"]]);
    const got = await run(repo);
    expect(got.code).toBe(0);
    expect(got.out).toContain("Kept no directory.\n");
  });

  it("keeps a directory by the record HEAD holds where the working tree lacks the record, removed with its directory or alone, as a settle stopped before its commit leaves it, and stops where HEAD holds that record or its directory as a link", async () => {
    for (const removed of ["agentory/threads/1-a", "agentory/threads/1-a/decisions.md"]) {
      const repo = repository();
      write(repo, "agentory/threads/1-a/routing.md", "# Routing: 1-a\n");
      write(repo, "agentory/threads/1-a/decisions.md", record(REVERSED));
      write(repo, "agentory/threads/2-b/decisions.md", record(OPEN));
      commit(repo, "chore: two kept work items");
      rmSync(join(repo, removed), { recursive: true });
      expect((await readSettle(repo)).kept, removed).toEqual([
        {
          directory: "agentory/threads/1-a",
          rows: [{ line: 3, why: "decision 1 is reversed; decided: The work item runs through the review chain, with no framer.; reversal: Frame it first: the change reaches the protocol.", decision: 1 }],
        },
        { directory: "agentory/threads/2-b", rows: [OPEN_ROW] },
      ]);
      const got = await run(repo);
      expect(got.code, removed).toBe(1);
      expect(got.out, removed).toContain("kept agentory/threads/1-a/\n  agentory/threads/1-a/decisions.md:3: decision 1 is reversed; ");
    }
    for (const [link, target] of [
      ["agentory/threads/1-a/decisions.md", "nowhere.md"],
      ["agentory/threads/1-a", "../../elsewhere"],
    ] as const) {
      const repo = repository();
      write(repo, "elsewhere/decisions.md", record(REVERSED));
      mkdirSync(dirname(join(repo, link)), { recursive: true });
      symlinkSync(target, join(repo, link));
      commit(repo, "chore: a work item that is a link");
      rmSync(join(repo, "agentory/threads/1-a"), { recursive: true });
      const said = `${link} is a link in HEAD, and the settle reads a record only where one stands`;
      await expect(readSettle(repo), link).rejects.toThrow(said);
      expect(await run(repo), link).toEqual({ code: 2, out: "", err: `settle: ${said}\n` });
    }
  });

  it("keeps and names a directory whose plan leaves a phase open beside a closed one, and one whose memo's open row names a later part, on any branch, committed or not, and exits 1 for them; it names no other row of a memo, and none once the records name no part (#2010's S7, S9, S22)", async () => {
    const repo = repository();
    write(repo, "agentory/threads/1-p/frame/plan.md", planOf("831c70062", ""));
    write(repo, "agentory/threads/2-m/gaps.md", partMemo("open"));
    write(repo, "agentory/threads/3-o/gaps.md", partMemo("open").replace("a later part:", "the person:"));
    const kept = [
      { directory: "agentory/threads/1-p", rows: [PHASE_2_ROW] },
      { directory: "agentory/threads/2-m", rows: [PART_ROW] },
    ];
    expect((await readSettle(repo)).kept).toEqual(kept);
    const got = await run(repo);
    expect(got.code).toBe(1);
    expect(got.out).toContain(`kept agentory/threads/1-p/\n  agentory/threads/1-p/: ${PHASE_2_ROW.why}\nkept agentory/threads/2-m/\n  agentory/threads/2-m/: ${PART_ROW.why}\nKept 2 directories with an open row.\n`);
    commit(repo, "feat: the first parts");
    git(repo, "switch", "--quiet", "-c", "feat/other");
    expect((await readSettle(repo)).kept).toEqual(kept);
    // What HEAD holds decides where the working tree lacks the file, as for a record.
    rmSync(join(repo, "agentory/threads/1-p"), { recursive: true });
    rmSync(join(repo, "agentory/threads/2-m/gaps.md"));
    expect((await readSettle(repo)).kept).toEqual(kept);
    write(repo, "agentory/threads/1-p/frame/plan.md", planOf("831c70062", "deferred #7"));
    write(repo, "agentory/threads/2-m/gaps.md", partMemo("closed"));
    expect([(await readSettle(repo)).kept, (await run(repo)).code]).toEqual([[], 0]);
  });

  it("stops with exit 2 and names the file where a plan or a memo cannot be read, or HEAD holds one as a link the working tree lacks, and reads no plan where a file stands in the place of its folder (#2010)", async () => {
    for (const [file, said] of [
      ["1-a/frame/plan.md", "agentory/threads/1-a/frame/plan.md cannot be read: EISDIR"],
      ["1-a/gaps.md", "agentory/threads/1-a/gaps.md cannot be read: EISDIR"],
    ] as const) {
      const repo = repository();
      mkdirSync(join(repo, "agentory/threads", file), { recursive: true });
      expect(await run(repo), said).toEqual({ code: 2, out: "", err: `settle: ${said}\n` });
    }
    for (const link of ["1-a/frame/plan.md", "1-a/frame", "1-a/gaps.md"]) {
      const repo = repository();
      mkdirSync(dirname(join(repo, "agentory/threads", link)), { recursive: true });
      symlinkSync("../elsewhere", join(repo, "agentory/threads", link));
      commit(repo, "chore: a link");
      rmSync(join(repo, "agentory/threads/1-a"), { recursive: true });
      expect((await run(repo)).err, link).toBe(`settle: agentory/threads/${link} is a link in HEAD, and the settle reads a record only where one stands\n`);
    }
    const repo = repository();
    write(repo, "agentory/threads/1-a/frame", "no folder\n");
    expect((await readSettle(repo)).kept).toEqual([]);
  });

  it("reads nothing and keeps nothing in a repository that holds no records root, and says so", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    write(made.repo, "agentory/threads/1-a/decisions.md", record(REVERSED));
    expect(await readSettle(made.repo)).toEqual({ root: null, kept: [], notices: [], since: null, release: [] });
    const got = await run(made.repo);
    expect(got.code).toBe(0);
    expect(got.out).toContain("The repository holds no records root.\n");
  });
});

describe("the release's decisions made without asking", () => {
  /** A repository with one work item tagged as the release `v0.0.1`, which keeps a reversed decision, and two work items added after it, the second by a pull request's commit. */
  function released(): { repo: string; before: string } {
    const repo = repository();
    const before = git(repo, "rev-parse", "HEAD").trim();
    write(repo, "agentory/threads/1-a/routing.md", "# Routing: 1-a\n");
    write(repo, "agentory/threads/1-a/decisions.md", record(REVERSED));
    commit(repo, "feat: the first work item (#3)");
    git(repo, "tag", "v0.0.1");
    write(repo, "agentory/threads/2-b/routing.md", "# Routing: 2-b\n");
    write(
      repo,
      "agentory/threads/2-b/decisions.md",
      record(
        ["decision: 1 default", "decided: English.", "grounds: The key is absent.", "by: framer", "state: reversed", "reversal: Korean."],
        ["decision: 2 route", "decided: No framer.", "grounds: Small.", "state: decided"],
      ),
    );
    commit(repo, "chore: frame the second work item");
    write(repo, "agentory/threads/3-c/routing.md", "# Routing: 3-c\n");
    write(repo, "agentory/threads/3-c/decisions.md", record(["decision: 1 default", "decided: No push.", "grounds: None asked.", "state: carried #20", "reversal: Push it."], ["decision: 2 fold", "decided: Round 1's open findings change no design.", "grounds: Each is a fix in the code.", "by: orchestrator", "state: decided"]));
    commit(repo, "feat: the third work item (#12)");
    return { repo, before };
  }

  it("lists the decisions of the work items no earlier release shipped, opening with a count per kind, and names a pull request where the commit that added the routing names one", async () => {
    const { repo } = released();
    const reading = await readSettle(repo);
    expect(reading.since).toBe("v0.0.1");
    expect(reading.release.map((item) => [item.id, item.pullRequest, item.decisions.map((decision) => decision.id)])).toEqual([
      ["2-b", null, [1, 2]],
      ["3-c", 12, [1, 2]],
    ]);
    // The work item of the earlier release is kept for its reversal and is not listed again.
    expect(reading.kept.map((kept) => kept.directory)).toEqual(["agentory/threads/1-a", "agentory/threads/2-b"]);
    expect(listMarkdown(reading)).toBe(
      [
        "- `route`: 1 decision, 0 reversed by the person",
        "- `default`: 2 decisions, 2 reversed by the person",
        "- `fold`: 1 decision, 0 reversed by the person",
        "",
        "### 2-b",
        "",
        "- Decision 1, `default`: English.",
        "  - Grounds: The key is absent.",
        "  - By: framer",
        "  - State: `reversed`: Korean.",
        "- Decision 2, `route`: No framer.",
        "  - Grounds: Small.",
        "  - State: `decided`",
        "",
        "### 3-c (#12)",
        "",
        "- Decision 1, `default`: No push.",
        "  - Grounds: None asked.",
        "  - State: `carried #20`: Push it.",
        "- Decision 2, `fold`: Round 1's open findings change no design.",
        "  - Grounds: Each is a fix in the code.",
        "  - By: orchestrator",
        "  - State: `decided`",
        "",
      ].join("\n"),
    );
    const got = await run(repo, "--list");
    expect([got.code, got.out, got.err]).toEqual([0, listMarkdown(reading), ""]);
  });

  it("leaves out of a decision's grounds what each finding put off costs, since a release's pull request and its note carry the list", async () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/routing.md", "# Routing\n");
    write(repo, "agentory/threads/1-a/decisions.md", record(["decision: 1 route", "decided: Round 1's open `should` findings are weighed: round-1#1 follow-up.", "grounds: On round 1's record at blob 0123456789ab: round-1#1: It changes a stored field. What each finding put off costs a person: round-1#1 `loses`.", "by: orchestrator", "state: decided"]));
    commit(repo, "feat: add 1-a (#3)");
    const got = await run(repo, "--list");
    expect(got.out).toContain("It changes a stored field.\n");
    expect(got.out).not.toContain("loses");
  });

  it("gives no word of a finding put off as `exposes`, in the grounds of the decision, and gives them again once a later round fixed it (#2088 S30, S33)", async () => {
    const repo = repository();
    const directory = "agentory/threads/1-a";
    write(repo, `${directory}/routing.md`, "# Routing\n");
    commitPutOff(repo, directory, 1, `${"a".repeat(40)} against main`);
    const withheld = await run(repo, "--list");
    expect(withheld.out).toContain(`  - Grounds: ${putOffGrounds(1).replaceAll("#", "\\#")}\n`);
    for (const hidden of HIDDEN) expect(withheld.out).not.toContain(hidden);
    // A reversal a fix pass carried out keeps the words out, and the list says no more that the finding is put off.
    const path = `${directory}/decisions.md`;
    const before = readFileSync(join(repo, path), "utf8");
    write(repo, path, withApplied(withReversal(before, 1, "Fix it."), 1, "d".repeat(40)));
    commit(repo, "chore: carry out the reversal");
    const applied = await run(repo, "--list");
    expect(applied.out).toContain("  - Grounds: round-1\\#1: these grounds tell of a finding that the person reads in Owlery; round-1\\#2: Its fix needs a stored field.\n");
    for (const hidden of HIDDEN) expect(applied.out).not.toContain(hidden);
    commitMended(repo, directory, 2, 1, `${"b".repeat(40)} against main`, "c".repeat(40));
    expect((await run(repo, "--list")).out).toContain("since `?key=` reads the token back.");
  });

  it("gives a reversal a fix pass did not carry out as returned, with the person's words (#2048)", async () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/routing.md", "# Routing\n");
    write(repo, "agentory/threads/1-a/decisions.md", record(["decision: 1 default", "decided: No signature.", "grounds: None asked.", "state: returned", "reversal: Sign them with my key.", "answer: No key."]));
    commit(repo, "feat: add 1-a (#3)");
    expect((await run(repo, "--list")).out).toContain("  - State: `returned`: Sign them with my key.\n");
  });

  it("lists the work items added since the ref `--since` names, and every work item where no release tag stands", async () => {
    const { repo, before } = released();
    const ids = async (since?: string): Promise<string[]> => (await readSettle(repo, since)).release.map((item) => item.id);
    expect(await ids(before)).toEqual(["1-a", "2-b", "3-c"]);
    expect((await run(repo, "--list", "--since", before)).out).toContain("### 1-a (#3)\n");
    git(repo, "tag", "--delete", "v0.0.1");
    expect((await readSettle(repo)).since).toBe(null);
    expect(await ids()).toEqual(["1-a", "2-b", "3-c"]);
    expect((await run(repo)).out).toContain("\nThe release's work items are every work item: no release tag shares a commit with HEAD.\n");
  });

  it("takes the previous release from the newest tag on HEAD's own line, a tag on HEAD itself among them, so a release tagged at HEAD has no work item", async () => {
    const { repo } = released();
    expect((await readSettle(repo)).since).toBe("v0.0.1");
    git(repo, "tag", "v0.0.2");
    expect(await readSettle(repo)).toMatchObject({ since: "v0.0.2", release: [] });
  });

  it("stops with exit 2 where git cannot read the ref `--since` names, and with its usage where a flag is unknown, `--apply` and `--released-at` among them, or a ref is missing", async () => {
    const { repo } = released();
    await expect(readSettle(repo, "v9.9.9")).rejects.toThrow("v9.9.9");
    const unread = await run(repo, "--since", "v9.9.9");
    expect([unread.code, unread.out]).toEqual([2, ""]);
    expect(unread.err).toContain("v9.9.9");
    for (const [args, wrong] of [
      [["--since"], "--since names no ref"],
      [["--frobnicate"], "settle does not know `--frobnicate`"],
      [["--apply"], "settle does not know `--apply`"],
      [["--list", "--apply"], "settle does not know `--apply`"],
      [["--released-at", "HEAD"], "settle does not know `--released-at`"],
    ] as const) {
      expect(await run(repo, ...args), args.join(" ")).toEqual({ code: 2, out: "", err: `${wrong}\nusage: settle [--list] [--since <ref>]\n` });
    }
  });

  it("names each block of the release the reader refuses in the list's count and on the error stream, and `--list` exits 1 for it", async () => {
    const UNDONE = ["decision: 2 scope", "decided: No push.", "grounds: None asked.", "state: undone"];
    const WHY = "the reader refuses the line: `state: undone` does not read whole as `state: <value>`: a decision's state is `decided`, `reversed`, `applied <commit>` with 7 to 40 hex digits, `returned`, or `carried <home>`";
    const repo = repository();
    write(repo, "agentory/threads/1-a/decisions.md", record(["decision: 1 route", "decided: No framer.", "grounds: Small.", "state: decided"], UNDONE));
    write(repo, "agentory/threads/2-b/decisions.md", record(UNDONE));
    const reading = await readSettle(repo);
    expect(reading.release.map((item) => [item.id, item.refused])).toEqual([
      ["1-a", [{ line: 14, why: WHY }]],
      ["2-b", [{ line: 7, why: WHY }]],
    ]);
    const listed = listMarkdown(reading);
    expect(listed.startsWith("- `route`: 1 decision, 0 reversed by the person\n- Not listed: 2 blocks the reader cannot read (`agentory/threads/1-a/decisions.md:14`, `agentory/threads/2-b/decisions.md:7`)\n\n### 1-a\n"), listed).toBe(true);
    const got = await run(repo, "--list");
    expect(got).toEqual({ code: 1, out: listed, err: `settle: not listed agentory/threads/1-a/decisions.md:14: ${WHY}\nsettle: not listed agentory/threads/2-b/decisions.md:7: ${WHY}\n` });
    // A release whose only block the reader refuses does not say it holds no decision.
    rmSync(join(repo, "agentory/threads/1-a"), { recursive: true });
    expect(listMarkdown(await readSettle(repo))).toBe("- Not listed: 1 block the reader cannot read (`agentory/threads/2-b/decisions.md:7`)\n");
  });

  it("writes each value of the record as the record holds it, escaping outside code spans what Markdown reads as markup, and keeping the code spans the record writes", async () => {
    const repo = repository();
    write(
      repo,
      "agentory/threads/1-a/decisions.md",
      record(
        ["decision: 1 route", "decided: Name <ref> as *a*, keep `<raw>` and ``a`b`` as typed.", "grounds: a | b & c_d, an open ` stays [x](y) ~z~ #1 \\n", "by: **orchestrator**", "state: reversed", "reversal: Use <ref> here."],
        ["decision: 2 scope", "decided: No push.", "grounds: None.", "state: carried notes`x", "reversal: Push it."],
        ["decision: 3 scope", "decided: No tag.", "grounds: None.", "state: carried notes`", "reversal: Tag it."],
      ),
    );
    write(repo, "agentory/threads/2-*b*/decisions.md", record(["decision: 1 default", "decided: English.", "grounds: The key.", "state: decided"]));
    expect(listMarkdown(await readSettle(repo))).toBe(
      [
        "- `route`: 1 decision, 1 reversed by the person",
        "- `default`: 1 decision, 0 reversed by the person",
        "- `scope`: 2 decisions, 2 reversed by the person",
        "",
        "### 1-a",
        "",
        "- Decision 1, `route`: Name \\<ref\\> as \\*a\\*, keep `<raw>` and ``a`b`` as typed.",
        "  - Grounds: a \\| b \\& c\\_d, an open \\` stays \\[x\\](y) \\~z\\~ \\#1 \\\\n",
        "  - By: \\*\\*orchestrator\\*\\*",
        "  - State: `reversed`: Use \\<ref\\> here.",
        "- Decision 2, `scope`: No push.",
        "  - Grounds: None.",
        "  - State: ``carried notes`x``: Push it.",
        "- Decision 3, `scope`: No tag.",
        "  - Grounds: None.",
        "  - State: `` carried notes` ``: Tag it.",
        "",
        "### 2-\\*b\\*",
        "",
        "- Decision 1, `default`: English.",
        "  - Grounds: The key.",
        "  - State: `decided`",
        "",
      ].join("\n"),
    );
  });

  it("says so where the release holds no decision made without asking", async () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/routing.md", "# Routing: 1-a\n");
    expect(listMarkdown(await readSettle(repo))).toBe("No decision was made without asking in this release.\n");
  });
});

describe("a release's branch read as settled at a commit", () => {
  /** A repository with the work item `1-old` tagged as the release `v0.0.1`, and the work items `2-a` and `3-b` added after it, neither with a record of decisions. Returns the repository and the commit that holds them. */
  function unsettled(): { repo: string; head: string } {
    const repo = repository();
    write(repo, "agentory/threads/1-old/routing.md", "# Routing: 1-old\n");
    commit(repo, "feat: the old work item (#3)");
    git(repo, "tag", "v0.0.1");
    write(repo, "agentory/threads/2-a/routing.md", "# Routing: 2-a\n");
    write(repo, "agentory/threads/3-b/routing.md", "# Routing: 3-b\n");
    commit(repo, "feat: two work items (#4)");
    return { repo, head: git(repo, "rev-parse", "HEAD").trim() };
  }

  it("names each directory of the release that stands at the commit and no earlier release shipped, and reads the commit settled once none stands (H2)", async () => {
    const { repo, head } = unsettled();
    expect(await readSettledAt(repo, head)).toEqual({
      commit: head,
      root: "agentory",
      since: "v0.0.1",
      unsettled: [
        { directory: "agentory/threads/2-a", why: null },
        { directory: "agentory/threads/3-b", why: null },
      ],
    });
    git(repo, "rm", "--quiet", "-r", "agentory/threads/2-a", "agentory/threads/3-b");
    commit(repo, "chore: settle the release");
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([]);
    expect((await readSettledAt(repo, "HEAD~1")).unsettled.map(({ directory }) => directory)).toEqual(["agentory/threads/2-a", "agentory/threads/3-b"]);
  });

  it("reads the commit's objects and not the working tree, and writes nothing: a directory the working tree lacks stands at the commit, and one the working tree holds that the commit lacks does not", async () => {
    const { repo, head } = unsettled();
    rmSync(join(repo, "agentory/threads/2-a"), { recursive: true });
    write(repo, "agentory/threads/4-c/routing.md", "# Routing: 4-c\n");
    const status = git(repo, "status", "--porcelain");
    expect((await readSettledAt(repo, head)).unsettled.map(({ directory }) => directory)).toEqual(["agentory/threads/2-a", "agentory/threads/3-b"]);
    expect(git(repo, "status", "--porcelain")).toBe(status);
  });

  it("throws git's words where git cannot list the release tags, find what they share with the commit or read a tag's tree, and reads no tag as none (#1837's A12, #1744's S6)", async () => {
    const { repo, head } = unsettled();
    const bin = join(repo, "..", "bin");
    mkdirSync(bin);
    const path = process.env.PATH ?? "";
    for (const refused of ["tag --no-column", "merge-base --all", "merge-base --independent", "ls-tree -z --name-only"]) {
      // A `git` first on the `PATH` that refuses each call whose arguments hold the words.
      standIn(join(bin, "git"), `case " $* " in *" ${refused} "*) echo "fatal: refused" >&2; exit 128 ;; esac\nPATH='${path}' exec git "$@"`);
      vi.stubEnv("PATH", `${bin}:${path}`);
      await expect(readSettledAt(repo, head), refused).rejects.toThrow("fatal: refused");
      await expect(readSettle(repo), refused).rejects.toThrow("fatal: refused");
      vi.unstubAllEnvs();
    }
    git(repo, "tag", "--delete", "v0.0.1");
    expect((await readSettledAt(repo, head)).since).toBeNull();
  });

  /** The names of the directories a reading of the close waits for. */
  const waits = async (repo: string, revision = "HEAD"): Promise<string[]> => (await readSettledAt(repo, revision)).unsettled.map(({ directory }) => directory.slice("agentory/threads/".length));

  it.each(METHODS)("reads a second release on one branch as the work the first did not ship, where the first was shipped by a %s and its tag's merge never came back: the list leaves out the directory it kept, and the close waits for it no longer once nothing keeps it (#1744's S1, S2)", async (how) => {
    const repo = repository();
    secondRelease(repo, how);
    expect([(await readSettle(repo)).since, (await readSettle(repo)).release.map(({ id }) => id), (await readSettle(repo)).kept.map(({ directory }) => directory)]).toEqual(["v0.1.0", ["2-new"], ["agentory/threads/1-kept"]]);
    git(repo, "rm", "--quiet", "agentory/threads/1-kept/decisions.md");
    commit(repo, "docs: the question was answered");
    expect([(await readSettledAt(repo, "HEAD")).since, await waits(repo)]).toEqual(["v0.1.0", ["2-new"]]);
  });

  it("reads a release's tip as before once its own tag stands on a merge commit that holds it, and a third release as the work neither shipped (#1744's S1, S3)", async () => {
    const repo = repository();
    const { tip } = secondRelease(repo, "merge");
    const before = await readSettledAt(repo, tip);
    expect(before.unsettled.map(({ directory }) => directory)).toEqual(["agentory/threads/2-new"]);
    ship(repo, "merge", "release/next", "main", "v0.2.0");
    expect(await readSettledAt(repo, tip)).toEqual(before);
    write(repo, "agentory/threads/3-next/routing.md", "# Routing: 3-next\n");
    commit(repo, "feat: the third release (#3)");
    expect([(await readSettledAt(repo, "HEAD")).since, await waits(repo)]).toEqual(["v0.2.0", ["3-next"]]);
    // A tag on the commit itself is an earlier release of it.
    git(repo, "tag", "v0.3.0");
    expect([(await readSettledAt(repo, "HEAD")).since, await waits(repo)]).toEqual(["v0.3.0", []]);
  });

  it("reads a branch cut from a release's tag as the work added since, whether or not a later release stands on the default branch and whether its tree still holds a directory the branch holds (#1744's S4)", async () => {
    const repo = repository();
    secondRelease(repo, "merge");
    git(repo, "switch", "--quiet", "-c", "release/0.1.1", "v0.1.0");
    git(repo, "rm", "--quiet", "agentory/threads/1-kept/decisions.md");
    commitFiles(repo, "fix: the branch's own work (#4)", { "agentory/threads/4-fix/routing.md": "# Routing: 4-fix\n" });
    expect(await waits(repo)).toEqual(["4-fix"]);
    git(repo, "switch", "--quiet", "release/next");
    ship(repo, "merge", "release/next", "main", "v0.2.0");
    expect(await waits(repo, "release/0.1.1")).toEqual(["4-fix"]);
    git(repo, "rm", "--quiet", "-r", "agentory/threads/1-kept");
    commit(repo, "chore: settle the kept directory");
    ship(repo, "merge", "release/next", "main", "v0.3.0");
    expect([(await readSettledAt(repo, "release/0.1.1")).since, await waits(repo, "release/0.1.1")]).toEqual(["v0.3.0", ["4-fix"]]);
  });

  it("takes a directory a release on another line shipped out of this one's, names the highest version of the two and not the last by its letters, whatever columns the person's git prints lists in, and reads a tag that shares no commit, or stands on none, as no earlier release (#1744's S5)", async () => {
    const repo = repository();
    const { first } = secondRelease(repo, "merge");
    git(repo, "config", "column.ui", "always");
    git(repo, "tag", "v0.2.0", "v0.1.0^{}");
    // The release's branch holds `2-new`, which a hotfix cut from the first release's tip ships too.
    git(repo, "switch", "--quiet", "-c", "hotfix", first);
    commitFiles(repo, "fix: ship the new work early", { "agentory/threads/2-new/routing.md": "# Routing: 2-new\n" });
    git(repo, "tag", "v0.10.0-rc.1");
    git(repo, "tag", "v0.10.0");
    git(repo, "switch", "--quiet", "release/next");
    expect([(await readSettle(repo)).since, (await readSettle(repo)).release]).toEqual(["v0.10.0", []]);
    git(repo, "tag", "--delete", "v0.1.0", "v0.2.0", "v0.10.0", "v0.10.0-rc.1");
    git(repo, "tag", "v1.0.0", "HEAD^{tree}");
    git(repo, "switch", "--quiet", "--orphan", "other");
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "chore: another history");
    git(repo, "tag", "v2.0.0");
    expect(await readSettledAt(repo, "release/next")).toMatchObject({ since: null, unsettled: [{ directory: "agentory/threads/2-new" }] });
  });

  it.each(METHODS)("waits for and lists a work item that an earlier release shipped, by a %s, with a part still to merge once its records name none, and not before, and no later release does either once it shipped whole (#2010's S13, S14)", async (how) => {
    const repo = repository();
    git(repo, "switch", "--quiet", "-c", "release/next");
    const decided = record(["decision: 1 route", "decided: No framer.", "grounds: Small.", "state: decided"]);
    const T = "agentory/threads";
    commitFiles(repo, "feat: two first parts (#1)", { [`${T}/1-p/frame/plan.md`]: planOf("831c70062", ""), [`${T}/1-p/routing.md`]: "# Routing: 1-p\n", [`${T}/1-p/decisions.md`]: decided, [`${T}/2-m/gaps.md`]: partMemo("open") });
    ship(repo, how, "release/next", "main", "v0.1.0");
    commitFiles(repo, "feat: other work (#2)", { [`${T}/3-n/frame/plan.md`]: planOf("831c70062", "") });
    const listed = async (since?: string): Promise<string[]> => (await readSettle(repo, since)).release.map(({ id }) => id);
    // The part under way is no work of the release's list, but the first part this release added is.
    expect([await waits(repo), await listed(), await listed("v0.1.0")]).toEqual([[], ["3-n"], ["3-n"]]);
    commitFiles(repo, "feat: the last parts (#3)", { [`${T}/1-p/frame/plan.md`]: planOf("831c70062", "`0123abcd`"), [`${T}/2-m/gaps.md`]: partMemo("closed") });
    expect([await waits(repo), await listed(), await listed("v0.1.0")]).toEqual([["1-p", "2-m"], ["1-p", "2-m", "3-n"], ["1-p", "2-m", "3-n"]]);
    expect((await run(repo)).out).toMatch(/\nThe release's work items are those that no release up to v0\.1\.0 shipped, and those that shipped with a part still to merge, or with another plan, and name no such part now\.\n\n- `route`: 1 decision, 0 reversed by the person\n\n### 1-p \(#1\)\n/u);
    // A second squash of one branch meets the first, and a person resolves it to what the branch holds.
    if (how === "squash") git(repo, "tag", "v0.2.0", git(repo, "commit-tree", "release/next^{tree}", "-p", "main", "-m", "Release v0.2.0").trim());
    else ship(repo, how, "release/next", "main", "v0.2.0");
    commitFiles(repo, "docs: a line of the memo of work that shipped whole (#4)", { [`${T}/2-m/gaps.md`]: `${partMemo("closed")}\nA line.\n` });
    expect([await waits(repo), await listed()]).toEqual([[], []]);
  });

  it("keeps, and then waits for and lists, a work item that shipped whole and kept, whose plan a later release opens again with one more phase and then closes (#2010)", async () => {
    const repo = repository();
    const T = "agentory/threads";
    // A row of the person's keeps the directory, and names no part.
    const persons = (state: "open" | "closed"): string => partMemo(state).replace("a later part:", "the person:");
    commitFiles(repo, "feat: a work item in one part (#1)", { [`${T}/1-p/frame/plan.md`]: planOf("831c70062"), [`${T}/1-p/gaps.md`]: persons("open") });
    git(repo, "tag", "v0.1.0");
    const reads = async (): Promise<unknown> => [(await readSettle(repo)).kept.map(({ directory }) => directory), await waits(repo), (await readSettle(repo)).release.map(({ id }) => id)];
    commitFiles(repo, "docs: the person's row (#2)", { [`${T}/1-p/gaps.md`]: persons("closed") });
    expect(await reads()).toEqual([[], [], []]);
    commitFiles(repo, "docs: a second part (#3)", { [`${T}/1-p/frame/plan.md`]: planOf("831c70062", "") });
    expect(await reads()).toEqual([[`${T}/1-p`], [], []]);
    commitFiles(repo, "feat: the second part (#4)", { [`${T}/1-p/frame/plan.md`]: planOf("831c70062", "`0123abcd`") });
    expect(await reads()).toEqual([[], ["1-p"], ["1-p"]]);
    git(repo, "tag", "v0.2.0");
    commitFiles(repo, "docs: a line of its memo (#5)", { [`${T}/1-p/gaps.md`]: `${persons("closed")}\nA line.\n` });
    expect(await reads()).toEqual([[], [], []]);
  });

  it("throws, naming the file and the commit, where git cannot read the memo an earlier release shipped of a work item that names no part now, and asks nothing of a memo that stands as it shipped, nor of a plan that changed since (#2010)", async () => {
    const repo = repository();
    const path = "agentory/threads/1-p/gaps.md";
    write(repo, path, partMemo("open"));
    commit(repo, "feat: the first part (#1)");
    git(repo, "tag", "v0.0.1");
    const shipped = git(repo, "rev-parse", "HEAD").trim();
    const object = git(repo, "rev-parse", `HEAD:${path}`).trim();
    rmSync(join(repo, ".git", "objects", object.slice(0, 2), object.slice(2)));
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "chore: other work");
    expect(await waits(repo)).toEqual([]);
    write(repo, path, partMemo("closed"));
    commit(repo, "feat: the second part (#2)");
    const said = `1-p/gaps.md of the earlier release's commit ${shipped} cannot be read: git cannot read its object ${object}`;
    await expect(readSettledAt(repo, "HEAD")).rejects.toThrow(said);
    expect((await run(repo)).err).toContain(`settle: 1-p/gaps.md of the earlier release's commit ${shipped} cannot be read: git cat-file blob ${object} failed`);
    // With another plan than the one that shipped, the directory did not ship whole, whatever that memo held.
    write(repo, "agentory/threads/1-p/frame/plan.md", planOf("831c70062"));
    commit(repo, "docs: a plan (#3)");
    expect(await waits(repo)).toEqual(["1-p"]);
  });

  it("lets a directory a settle keeps stand, a reversed decision, an open question, a stage's question with no ruling or a step that files an issue among them, and holds on one whose record holds no row, whatever else the record says", async () => {
    const { repo, head } = unsettled();
    write(repo, "agentory/threads/2-a/decisions.md", record(REVERSED));
    write(repo, "agentory/threads/3-b/decisions.md", record(["decision: 1 route", "decided: No framer.", "grounds: Small.", "state: decided"]));
    write(repo, "agentory/threads/4-c/routing.md", "# Routing: 4-c\n");
    write(repo, "agentory/threads/4-c/decisions.md", record(OPEN));
    write(repo, "agentory/threads/5-d/routing.md", "# Routing: 5-d\n");
    write(repo, "agentory/threads/5-d/decisions.md", record(ASKED));
    write(repo, "agentory/threads/6-e/routing.md", "# Routing: 6-e\n");
    write(repo, "agentory/threads/6-e/decisions.md", record(ASKED, ruledBy("state: decided")));
    write(repo, "agentory/threads/7-f/routing.md", "# Routing: 7-f\n");
    write(repo, "agentory/threads/7-f/decisions.md", record([...FILES, "state: left"], KEPT));
    write(repo, "agentory/threads/8-g/routing.md", "# Routing: 8-g\n");
    write(repo, "agentory/threads/8-g/decisions.md", record([...FILES, "state: taken"], KEPT));
    commit(repo, "chore: record the decisions");
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual(["3-b", "6-e", "8-g"].map((id) => ({ directory: `agentory/threads/${id}`, why: null })));
    expect((await readSettledAt(repo, head)).unsettled).toHaveLength(2);
  });

  it("names a directory that is a link, one whose `decisions.md` is a link, and a `threads` that is a link, with the reader's reason, since no record stands behind them that is read", async () => {
    const { repo } = unsettled();
    symlinkSync("../../elsewhere", join(repo, "agentory/threads/4-link"));
    symlinkSync("nowhere.md", join(repo, "agentory/threads/3-b/decisions.md"));
    commit(repo, "chore: links");
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([
      { directory: "agentory/threads/2-a", why: null },
      { directory: "agentory/threads/3-b", why: "agentory/threads/3-b/decisions.md is a link, and the settle reads a record only where one stands" },
      { directory: "agentory/threads/4-link", why: "agentory/threads/4-link is a link, and the settle reads a work item's directory only where one stands" },
    ]);
    git(repo, "rm", "--quiet", "-r", "agentory/threads");
    symlinkSync("../elsewhere", join(repo, "agentory/threads"));
    commit(repo, "chore: threads is a link");
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([{ directory: "agentory/threads", why: "agentory/threads is a link, and the settle reads work items' directories only where one stands" }]);
  });

  it("reads every directory as the release's where no release tag stands, and as settled a commit that holds no records root, nor a `threads` folder", async () => {
    const { repo, head } = unsettled();
    git(repo, "tag", "--delete", "v0.0.1");
    expect(await readSettledAt(repo, head)).toMatchObject({ since: null, unsettled: [{ directory: "agentory/threads/1-old" }, { directory: "agentory/threads/2-a" }, { directory: "agentory/threads/3-b" }] });
    const bare = temporaryRepository();
    cleanups.push(bare.remove);
    write(bare.repo, "agentory/threads/1-a/routing.md", "# Routing: 1-a\n");
    commit(bare.repo, "chore: a threads folder with no records root");
    expect(await readSettledAt(bare.repo, "HEAD")).toMatchObject({ root: null, unsettled: [] });
    write(bare.repo, "agentory/README.md", "# Not the marker\n");
    commit(bare.repo, "chore: a README that is no root's");
    expect((await readSettledAt(bare.repo, "HEAD")).root).toBeNull();
    const rooted = repository();
    expect(await readSettledAt(rooted, "HEAD")).toMatchObject({ root: "agentory", since: null, unsettled: [] });
  });

  it("reads the earlier releases of the commit and not those of HEAD, and reads a README that is a folder as no records root and not an error", async () => {
    const { repo, head } = unsettled();
    git(repo, "rm", "--quiet", "-r", "agentory/threads/3-b");
    commit(repo, "chore: one of the two leaves");
    write(repo, "agentory/threads/3-b/routing.md", "# Routing: 3-b\n");
    commit(repo, "feat: it comes back");
    git(repo, "tag", "v0.0.2");
    expect(await readSettledAt(repo, head)).toMatchObject({ since: "v0.0.1", unsettled: [{ directory: "agentory/threads/2-a" }, { directory: "agentory/threads/3-b" }] });
    expect(await readSettledAt(repo, "HEAD")).toMatchObject({ since: "v0.0.2", unsettled: [] });
    const folder = temporaryRepository();
    cleanups.push(folder.remove);
    write(folder.repo, "agentory/README.md/inside.md", `${MARKER}\n`);
    commit(folder.repo, "chore: a folder where the README stands");
    expect(await readSettledAt(folder.repo, "HEAD")).toMatchObject({ root: null, unsettled: [] });
  });

  it("throws with what git said where git cannot read the commit", async () => {
    const { repo } = unsettled();
    await expect(readSettledAt(repo, "no-such-commit")).rejects.toThrow(/^git rev-parse --verify no-such-commit\^\{commit\} failed: /);
  });
});
