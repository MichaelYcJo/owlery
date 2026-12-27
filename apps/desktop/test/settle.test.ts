// layer: process
// The release's settle: what it reads of every work item's `decisions.md`,
// which directories it keeps and why, and the list of the release's decisions
// made without asking. The cases read temporary repositories and never
// Owlery's own.
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { command, listMarkdown, readSettle, readSettledAt } from "../src/daemon/settle";
import { MARKER } from "../src/shared/protocol-repository";
import { ownPath } from "./own-repository";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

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
/** A stage's question, which holds no state: a ruling of the orchestrator that names its id is the mark. */
const ASKED = ["ask: 1", "asks: Which store holds the drafts?", "grounds: The frame names none.", "by: crafter", "at: fix-pass 1"];
const ASKED_ROW = { line: 3, why: "question 1, which a stage asked, has no ruling; asks: Which store holds the drafts?" };
/** The orchestrator's ruling on it, a decision in the state given. */
const ruledBy = (...state: string[]): string[] => ["decision: 2 chosen", "decided: The kept file.", "grounds: On question 1: It is there.", "by: orchestrator", ...state];

/** Steps that file an issue: one for a finding a stage met outside its work, and the one an earlier build left for a round's follow-up issues. */
const FILES = ["step: 1", "does: File an issue for a finding outside this work: The archive loses a line.", "how: Archive a work item while its pane writes.", "grounds: Owlery sorted it to an issue.", "by: proofer"];
const FOLLOWS = ["step: 2", "does: File one follow-up issue for each open `should` of round 1 that goes to one: round-1#2.", "how: File it.", "grounds: Its fix is not small.", "by: owlery"];
const FILES_ROW = { line: 3, why: "step 1, which files an issue, is not marked taken; does: File an issue for a finding outside this work: The archive loses a line.", posts: "step 1, which files an issue, is not marked taken" };
const FOLLOWS_ROW = { line: 12, why: "step 2, which files an issue, is not marked taken; does: File one follow-up issue for each open `should` of round 1 that goes to one: round-1#2.", posts: "step 2, which files an issue, is not marked taken" };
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
function run(repo: string, ...args: string[]): { code: number; out: string; err: string } {
  let out = "";
  let err = "";
  const code = command(args, repo, { out: (text) => (out += text), err: (text) => (err += text) });
  return { code, out, err };
}

describe("the directories a settle keeps", () => {
  it("keeps a directory whose record holds a reversed decision, and names the decision's id, its line and the reversal's message, in a record whose lines end with a carriage return too", () => {
    const repo = repository();
    for (const end of ["\n", "\r\n"]) {
      write(repo, "agentory/threads/1-a/decisions.md", record(REVERSED).replaceAll("\n", end));
      const reading = readSettle(repo);
      expect(reading.root, end).toBe("agentory");
      expect(reading.kept, end).toEqual([
        {
          directory: "agentory/threads/1-a",
          rows: [{ line: 3, why: "decision 1 is reversed; decided: The work item runs through the review chain, with no framer.; reversal: Frame it first: the change reaches the protocol.", decision: 1 }],
        },
      ]);
      const got = run(repo);
      expect(got.code, end).toBe(1);
      expect(got.out, end).toContain(
        "kept agentory/threads/1-a/\n  agentory/threads/1-a/decisions.md:3: decision 1 is reversed; decided: The work item runs through the review chain, with no framer.; reversal: Frame it first: the change reaches the protocol.\n",
      );
    }
  });

  it("is run by the package's script, which prints the reading and exits 1 where it keeps a directory", () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/decisions.md", record(REVERSED));
    const got = spawnSync(process.execPath, [SCRIPT], { cwd: repo, encoding: "utf8", env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" } });
    expect(got.stderr).toBe("");
    expect(got.stdout).toContain("kept agentory/threads/1-a/\n");
    expect(got.status).toBe(1);
  });

  it("keeps a directory whose record holds an open question, and names the question's id and its text, each row in the record's order", () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/decisions.md", record(OPEN, REVERSED));
    expect(readSettle(repo).kept).toEqual([
      {
        directory: "agentory/threads/1-a",
        rows: [
          { line: 3, why: "question 2 is open; asks: May the run push the branch to `origin`?" },
          { line: 10, why: "decision 1 is reversed; decided: The work item runs through the review chain, with no framer.; reversal: Frame it first: the change reaches the protocol.", decision: 1 },
        ],
      },
    ]);
    const got = run(repo);
    expect(got.code).toBe(1);
    expect(got.out).toContain("kept agentory/threads/1-a/\n  agentory/threads/1-a/decisions.md:3: question 2 is open; asks: May the run push the branch to `origin`?\n");
  });

  it("keeps a directory whose record holds a stage's question with no ruling, and names the question's id, that it has none and what it asks, whatever a decision that is no ruling on it says; a question that has its ruling keeps nothing, a decision the person took up again or a step they took among the rulings (#2009, S9, S10)", () => {
    const repo = repository();
    const file = "agentory/threads/1-a/decisions.md";
    const kept = [{ directory: "agentory/threads/1-a", rows: [ASKED_ROW] }];
    for (const other of [[], [["decision: 2 chosen", "decided: The kept file.", "grounds: On question 1: It is there.", "by: crafter", "state: decided"]], [["decision: 3 chosen", "decided: Another.", "grounds: On question 11: It is there.", "by: orchestrator", "state: decided"]]]) {
      write(repo, file, record(ASKED, ...other));
      expect(readSettle(repo).kept).toEqual(kept);
      const got = run(repo);
      expect([got.code, got.out.includes(`kept agentory/threads/1-a/\n  ${file}:3: ${ASKED_ROW.why}\n`)]).toEqual([1, true]);
    }
    const step = ["step: 2", "does: Read the flag's page.", "how: Open it.", "grounds: On question 1: The flag is a service's.", "by: orchestrator", "state: taken"];
    for (const ruling of [ruledBy("state: decided"), ruledBy("state: applied 0123abc", "reversal: Another file."), step]) {
      write(repo, file, record(ASKED, ruling));
      expect([readSettle(repo).kept, run(repo).code]).toEqual([[], 0]);
    }
    // A ruling the person reversed keeps the directory as any reversed decision does, and the question adds no row.
    write(repo, file, record(ASKED, ruledBy("state: reversed", "reversal: Another file.")));
    expect(readSettle(repo).kept.map(({ rows }) => rows.map(({ decision }) => decision))).toEqual([[2]]);
  });

  it("keeps a directory whose record holds a step that files an issue and stands `left`, one an earlier build left for a round's findings too, and names the step's id and what it does; one the person marked taken, a kept finding and any other step keep nothing (#2015 S23)", () => {
    const repo = repository();
    const file = "agentory/threads/1-a/decisions.md";
    write(repo, file, record([...FILES, "state: left"], [...FOLLOWS, "state: left"], KEPT, PUBLISHES));
    commit(repo, "docs: the findings");
    expect(readSettle(repo).kept).toEqual([{ directory: "agentory/threads/1-a", rows: [FILES_ROW, FOLLOWS_ROW] }]);
    const got = run(repo);
    expect([got.code, got.out.includes(`kept agentory/threads/1-a/\n  ${file}:3: ${FILES_ROW.why}\n  ${file}:12: ${FOLLOWS_ROW.why}\n`)]).toEqual([1, true]);
    write(repo, file, record([...FILES, "state: taken"], [...FOLLOWS, "state: left"], KEPT, PUBLISHES));
    expect(readSettle(repo).kept.map(({ rows }) => rows)).toEqual([[FOLLOWS_ROW]]);
    write(repo, file, record([...FILES, "state: taken"], [...FOLLOWS, "state: taken"], KEPT, PUBLISHES));
    expect([readSettle(repo).kept, run(repo).code]).toEqual([[], 0]);
    // A record git holds decides where the working tree lacks it, as a settle that was stopped leaves it.
    rmSync(join(repo, "agentory/threads/1-a"), { recursive: true });
    expect(readSettle(repo).kept).toEqual([{ directory: "agentory/threads/1-a", rows: [FILES_ROW, FOLLOWS_ROW] }]);
  });

  it("keeps a directory whose step that files an issue does not read, by the refusal, and names the steps beside it that do (#2015 S23)", () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/decisions.md", record([...FILES, "state: filed"], [...FOLLOWS, "state: left"]));
    expect(readSettle(repo).kept).toEqual([{ directory: "agentory/threads/1-a", rows: [{ line: 9, why: expect.stringContaining("the reader refuses the line: `state: filed`") as string, posts: "the reader refuses the line" }, FOLLOWS_ROW] }]);
  });

  it("keeps a directory whose record holds a block the reader refuses, and names the refusal's line and reason", () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/decisions.md", record(["decision: 1 scope", "decided: No push.", "grounds: None asked.", "state: undone"]));
    expect(readSettle(repo).kept).toEqual([
      {
        directory: "agentory/threads/1-a",
        rows: [
          {
            line: 7,
            why: "the reader refuses the line: `state: undone` does not read whole as `state: <value>`: a decision's state is `decided`, `reversed`, `applied <commit>` with 7 to 40 hex digits, or `carried <home>`",
            posts: "the reader refuses the line",
          },
        ],
      },
    ]);
    expect(run(repo).code).toBe(1);
  });

  it("stops with exit 2 and names the record where a `decisions.md` cannot be read, and keeps reading nothing as a record with nothing open", () => {
    const repo = repository();
    mkdirSync(join(repo, "agentory/threads/1-a/decisions.md"), { recursive: true });
    expect(() => readSettle(repo)).toThrow("agentory/threads/1-a/decisions.md cannot be read");
    const got = run(repo);
    expect([got.code, got.out]).toEqual([2, ""]);
    expect(got.err).toContain("agentory/threads/1-a/decisions.md cannot be read");
  });

  it("stops with exit 2 and names the link where a `decisions.md` links to nothing, `threads/` links to nothing, or a work item's directory is a link, and reads none of them as nothing", () => {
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
      expect(() => readSettle(repo), said).toThrow(said);
      const got = run(repo);
      expect([got.code, got.out, got.err], said).toEqual([2, "", `settle: ${said}\n`]);
    }
  });

  it("names a notice of the reader at its line and keeps nothing for it", () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/decisions.md", ["# Decisions and questions", "", `${F}iadd decision`, "decision: 1 route", F, ""].join("\n"));
    const reading = readSettle(repo);
    expect(reading.kept).toEqual([]);
    expect(reading.notices).toEqual([
      {
        directory: "agentory/threads/1-a",
        line: 3,
        why: "not read: `" + F + "iadd decision` opens a fence like an `aicd` block and is not one, so its lines are no fields; an `aicd` block opens with three backticks and `aicd` or `iadd` alone on the line",
      },
    ]);
    const got = run(repo);
    expect(got.code).toBe(0);
    expect(got.out).toContain("notice agentory/threads/1-a/decisions.md:3: not read: ");
    expect(got.out).not.toContain("kept agentory/threads/");
  });

  it("keeps a directory whose batch waits, an open question of the batch being an open row, and keeps none for a batch that held no question or whose questions are answered", () => {
    const repo = repository();
    const asked = ["question: 1", "asks: Which route does this work item take?", "grounds: The person left the route to the orchestrator.", "asked: batch", "sets: route", "option: `Whole Owl Chain`", "option: `Inspection only`", "default: `Whole Owl Chain`"];
    write(repo, "agentory/threads/1-a/decisions.md", record([...asked, "state: open"]));
    write(repo, "agentory/threads/2-b/decisions.md", record(["batch: none", 'grounds: The person chose the route in the "New work item" form, and the route runs no design stage.']));
    write(repo, "agentory/threads/3-c/decisions.md", record([...asked, "state: answered", "answer: Inspection only"]));
    const reading = readSettle(repo);
    expect([reading.kept, reading.notices]).toEqual([[{ directory: "agentory/threads/1-a", rows: [{ line: 3, why: "question 1 is open; asks: Which route does this work item take?" }] }], []]);
  });

  it("keeps no directory whose decisions are decided, applied or carried and whose questions are answered, nor one without a record", () => {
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
    const reading = readSettle(repo);
    expect([reading.kept, reading.notices, reading.release.map((item) => item.id)]).toEqual([[], [], ["1-a", "2-b"]]);
    const got = run(repo);
    expect(got.code).toBe(0);
    expect(got.out).toContain("Kept no directory.\n");
  });

  it("keeps a directory by the record HEAD holds where the working tree lacks the record, removed with its directory or alone, as a settle stopped before its commit leaves it, and stops where HEAD holds that record or its directory as a link", () => {
    for (const removed of ["agentory/threads/1-a", "agentory/threads/1-a/decisions.md"]) {
      const repo = repository();
      write(repo, "agentory/threads/1-a/routing.md", "# Routing: 1-a\n");
      write(repo, "agentory/threads/1-a/decisions.md", record(REVERSED));
      write(repo, "agentory/threads/2-b/decisions.md", record(OPEN));
      commit(repo, "chore: two kept work items");
      rmSync(join(repo, removed), { recursive: true });
      expect(readSettle(repo).kept, removed).toEqual([
        {
          directory: "agentory/threads/1-a",
          rows: [{ line: 3, why: "decision 1 is reversed; decided: The work item runs through the review chain, with no framer.; reversal: Frame it first: the change reaches the protocol.", decision: 1 }],
        },
        { directory: "agentory/threads/2-b", rows: [{ line: 3, why: "question 2 is open; asks: May the run push the branch to `origin`?" }] },
      ]);
      const got = run(repo);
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
      expect(() => readSettle(repo), link).toThrow(said);
      expect(run(repo), link).toEqual({ code: 2, out: "", err: `settle: ${said}\n` });
    }
  });

  it("reads nothing and keeps nothing in a repository that holds no records root, and says so", () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    write(made.repo, "agentory/threads/1-a/decisions.md", record(REVERSED));
    expect(readSettle(made.repo)).toEqual({ root: null, kept: [], notices: [], since: null, release: [] });
    const got = run(made.repo);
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

  it("lists the decisions of the work items added since the newest release tag, opening with a count per kind, and names a pull request where the commit that added the routing names one", () => {
    const { repo } = released();
    const reading = readSettle(repo);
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
    const got = run(repo, "--list");
    expect([got.code, got.out, got.err]).toEqual([0, listMarkdown(reading), ""]);
  });

  it("leaves out of a decision's grounds what each finding put off costs, since a release's pull request and its note carry the list", () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/routing.md", "# Routing\n");
    write(repo, "agentory/threads/1-a/decisions.md", record(["decision: 1 route", "decided: Round 1's open `should` findings are weighed: round-1#1 follow-up.", "grounds: On round 1's record at blob 0123456789ab: round-1#1: It changes a stored field. What each finding put off costs a person: round-1#1 `exposes`.", "by: orchestrator", "state: decided"]));
    commit(repo, "feat: add 1-a (#3)");
    const got = run(repo, "--list");
    expect(got.out).toContain("It changes a stored field.\n");
    expect(got.out).not.toContain("exposes");
  });

  it("lists the work items added since the ref `--since` names, and every work item where no release tag is reachable", () => {
    const { repo, before } = released();
    const ids = (since?: string): string[] => readSettle(repo, since).release.map((item) => item.id);
    expect(ids(before)).toEqual(["1-a", "2-b", "3-c"]);
    expect(run(repo, "--list", "--since", before).out).toContain("### 1-a (#3)\n");
    git(repo, "tag", "--delete", "v0.0.1");
    expect(readSettle(repo).since).toBe(null);
    expect(ids()).toEqual(["1-a", "2-b", "3-c"]);
  });

  it("takes the previous release from the newest tag reachable from HEAD, a tag on HEAD itself among them, so a release tagged at HEAD has no work item", () => {
    const { repo } = released();
    expect(readSettle(repo).since).toBe("v0.0.1");
    git(repo, "tag", "v0.0.2");
    expect(readSettle(repo)).toMatchObject({ since: "v0.0.2", release: [] });
  });

  it("stops with exit 2 where git cannot read the ref `--since` names, and with its usage where a flag is unknown, `--apply` and `--released-at` among them, or a ref is missing", () => {
    const { repo } = released();
    expect(() => readSettle(repo, "v9.9.9")).toThrow("v9.9.9");
    const unread = run(repo, "--since", "v9.9.9");
    expect([unread.code, unread.out]).toEqual([2, ""]);
    expect(unread.err).toContain("v9.9.9");
    for (const [args, wrong] of [
      [["--since"], "--since names no ref"],
      [["--frobnicate"], "settle does not know `--frobnicate`"],
      [["--apply"], "settle does not know `--apply`"],
      [["--list", "--apply"], "settle does not know `--apply`"],
      [["--released-at", "HEAD"], "settle does not know `--released-at`"],
    ] as const) {
      expect(run(repo, ...args), args.join(" ")).toEqual({ code: 2, out: "", err: `${wrong}\nusage: settle [--list] [--since <ref>]\n` });
    }
  });

  it("names each block of the release the reader refuses in the list's count and on the error stream, and `--list` exits 1 for it", () => {
    const UNDONE = ["decision: 2 scope", "decided: No push.", "grounds: None asked.", "state: undone"];
    const WHY = "the reader refuses the line: `state: undone` does not read whole as `state: <value>`: a decision's state is `decided`, `reversed`, `applied <commit>` with 7 to 40 hex digits, or `carried <home>`";
    const repo = repository();
    write(repo, "agentory/threads/1-a/decisions.md", record(["decision: 1 route", "decided: No framer.", "grounds: Small.", "state: decided"], UNDONE));
    write(repo, "agentory/threads/2-b/decisions.md", record(UNDONE));
    const reading = readSettle(repo);
    expect(reading.release.map((item) => [item.id, item.refused])).toEqual([
      ["1-a", [{ line: 14, why: WHY }]],
      ["2-b", [{ line: 7, why: WHY }]],
    ]);
    const listed = listMarkdown(reading);
    expect(listed.startsWith("- `route`: 1 decision, 0 reversed by the person\n- Not listed: 2 blocks the reader cannot read (`agentory/threads/1-a/decisions.md:14`, `agentory/threads/2-b/decisions.md:7`)\n\n### 1-a\n"), listed).toBe(true);
    const got = run(repo, "--list");
    expect(got).toEqual({ code: 1, out: listed, err: `settle: not listed agentory/threads/1-a/decisions.md:14: ${WHY}\nsettle: not listed agentory/threads/2-b/decisions.md:7: ${WHY}\n` });
    // A release whose only block the reader refuses does not say it holds no decision.
    rmSync(join(repo, "agentory/threads/1-a"), { recursive: true });
    expect(listMarkdown(readSettle(repo))).toBe("- Not listed: 1 block the reader cannot read (`agentory/threads/2-b/decisions.md:7`)\n");
  });

  it("writes each value of the record as the record holds it, escaping outside code spans what Markdown reads as markup, and keeping the code spans the record writes", () => {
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
    expect(listMarkdown(readSettle(repo))).toBe(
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

  it("says so where the release holds no decision made without asking", () => {
    const repo = repository();
    write(repo, "agentory/threads/1-a/routing.md", "# Routing: 1-a\n");
    expect(listMarkdown(readSettle(repo))).toBe("No decision was made without asking in this release.\n");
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

  it("names each directory of the release that stands at the commit and the newest release tag does not hold, and reads the commit settled once none stands (H2)", async () => {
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

  it("throws git's words where git cannot read the newest release tag, whether it lists the tags or not, and reads no tag as none (#1837's A12)", async () => {
    const { repo, head } = unsettled();
    const bin = join(repo, "..", "bin");
    mkdirSync(bin);
    const path = process.env.PATH ?? "";
    /** Puts a `git` first on the `PATH` that refuses each call whose arguments hold one of the words. */
    const refuse = (words: string): void => {
      standIn(join(bin, "git"), `case " $* " in ${words}) echo "fatal: refused" >&2; exit 128 ;; esac\nPATH='${path}' exec git "$@"`);
      vi.stubEnv("PATH", `${bin}:${path}`);
    };
    refuse('*" describe "*');
    await expect(readSettledAt(repo, head)).rejects.toThrow("fatal: refused");
    expect(() => readSettle(repo)).toThrow("fatal: refused");
    refuse('*" describe "*|*" tag "*');
    await expect(readSettledAt(repo, head)).rejects.toThrow("fatal: refused");
    vi.unstubAllEnvs();
    git(repo, "tag", "--delete", "v0.0.1");
    expect((await readSettledAt(repo, head)).since).toBeNull();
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

  it("reads every directory as the release's where no release tag is reachable, and as settled a commit that holds no records root, nor a `threads` folder", async () => {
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

  it("reads the newest release tag reachable from the commit and not the one HEAD reaches, and reads a README that is a folder as no records root and not an error", async () => {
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
