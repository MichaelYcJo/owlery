// layer: process
// A work item's directory and its record of decisions on disk. The cases find
// a work item's directory by its branch as the pull request check finds it,
// name a renamed branch in its `routing.md`, and write the record
// `decisions.md` as one whole file, in temporary repositories and never in
// Owlery's own.
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { RECORD_FILE, workItemDirectories, workItemDirectory, writeRecord } from "../src/daemon/decision-record";
import { readDecisionRecord, withAnswer, withDecision, withReversal } from "../src/daemon/decision-record-text";
import { withBranch } from "../src/daemon/routing-declaration";
import { MARKER } from "../src/shared/protocol-repository";
import { REPOSITORY_FILE_BYTES } from "../src/daemon/repository-file";
import { F, HEAD, PR_CHECK_LIB, RECORD, ROUTE } from "./record-texts";
import { git, temporaryRepository } from "./repositories";

describe("the writer of a work item's record", () => {

  describe("on disk", () => {
    const cleanups: (() => void)[] = [];
    afterEach(() => {
      for (const cleanup of cleanups.splice(0).reverse()) cleanup();
    });
    const directory = (): string => {
      const made = temporaryRepository();
      cleanups.push(made.remove);
      const path = join(made.repo, "agentory", "threads", "1-x");
      mkdirSync(path, { recursive: true });
      return path;
    };
    /** The worktree of a directory `directory` made: three folders above it. */
    const worktreeOf = (path: string): string => join(path, "..", "..", "..");

    it("creates the record with its head where none stands, and returns the record as read back", () => {
      const path = directory();
      const record = writeRecord(worktreeOf(path), path, (text) =>
        withDecision(text, { kind: "route", decided: "The work item runs through the review chain, with no framer.", grounds: "`docs/roadmap.md` *Milestones* row 2 puts every pull request of a work item under the check.", by: "orchestrator" }),
      );
      expect(readFileSync(join(path, RECORD_FILE), "utf8")).toBe(`${HEAD}${ROUTE.trimEnd()}\n`);
      expect(record.decisions.map((decision) => [decision.id, decision.state.is])).toEqual([[1, "decided"]]);
      expect(readdirSync(path)).toEqual([RECORD_FILE]);
    });

    it("applies several changes as one write of the whole file", () => {
      const path = directory();
      writeFileSync(join(path, RECORD_FILE), RECORD);
      const record = writeRecord(worktreeOf(path), path, (text) => withAnswer(withReversal(text, 1, "No."), 2, "yes"));
      expect(readFileSync(join(path, RECORD_FILE), "utf8")).toBe(withAnswer(withReversal(RECORD, 1, "No."), 2, "yes"));
      expect(record).toEqual(readDecisionRecord(readFileSync(join(path, RECORD_FILE), "utf8")));
      expect(readdirSync(path)).toEqual([RECORD_FILE]);
    });

    it("throws where a record stands and cannot be read, and leaves the file as it is", () => {
      const path = directory();
      const file = join(path, RECORD_FILE);
      writeFileSync(file, `${RECORD}A line of the person's own.\n`);
      chmodSync(file, 0o000);
      cleanups.push(() => chmodSync(file, 0o600));
      expect(() => writeRecord(worktreeOf(path), path, (text) => withDecision(text, { kind: "scope", decided: "No push.", grounds: "None asked." }))).toThrow("EACCES");
      chmodSync(file, 0o600);
      expect(readFileSync(file, "utf8")).toBe(`${RECORD}A line of the person's own.\n`);
      expect(readdirSync(path)).toEqual([RECORD_FILE]);
    });

    it("throws where the record is a link, to a file outside the directory and to nothing alike, and leaves the link a link and what it leads to as it was", () => {
      const path = directory();
      const file = join(path, RECORD_FILE);
      const outside = join(path, "..", "outside.md");
      const decide = (text: string): string => withDecision(text, { kind: "scope", decided: "No push.", grounds: "None asked." });
      writeFileSync(outside, RECORD);
      symlinkSync(outside, file);
      expect(() => writeRecord(worktreeOf(path), path, decide)).toThrow("decisions.md is a link, and Owlery reads it only as a file of its own");
      expect([lstatSync(file).isSymbolicLink(), readFileSync(outside, "utf8")]).toEqual([true, RECORD]);
      // A link that leads nowhere is not a record that does not stand: a new record's head is not written over it.
      const nowhere = directory();
      symlinkSync(join(nowhere, "..", "no-such-file"), join(nowhere, RECORD_FILE));
      expect(() => writeRecord(worktreeOf(nowhere), nowhere, decide)).toThrow("decisions.md is a link");
      expect([lstatSync(join(nowhere, RECORD_FILE)).isSymbolicLink(), readdirSync(nowhere)]).toEqual([true, [RECORD_FILE]]);
    });

    it("leaves the file as it is where the change throws, and creates none", () => {
      const path = directory();
      expect(() => writeRecord(worktreeOf(path), path, (text) => withReversal(text, 1, "No."))).toThrow("the record holds no decision 1");
      expect(existsSync(join(path, RECORD_FILE))).toBe(false);
      writeFileSync(join(path, RECORD_FILE), RECORD);
      expect(() => writeRecord(worktreeOf(path), path, (text) => withAnswer(withReversal(text, 1, "No."), 6, "Another."))).toThrow("question 6 is answered");
      expect(readFileSync(join(path, RECORD_FILE), "utf8")).toBe(RECORD);
    });
  });
});

describe("a work item's directory", () => {
  const cleanups: (() => void)[] = [];
  afterEach(() => {
    for (const cleanup of cleanups.splice(0).reverse()) cleanup();
  });

  function write(folder: string, path: string, text: string): void {
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), text);
  }

  /** A `routing.md` of those rows. */
  const routing = (rows: [string, string][]): string => ["# Routing", "", "| Axis | Answer |", "|---|---|", ...rows.map(([axis, answer]) => `| ${axis} | ${answer} |`), ""].join("\n");
  const declares = (branch: string): string =>
    routing([
      ["Review", "through the review chain"],
      ["Destination", "open the pull request"],
      ["Branch", branch],
    ]);

  /** A temporary repository holding a records root of that name and those files under its `threads/`. */
  const worktree = (files: Record<string, string>, root = "agentory"): string => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    write(made.repo, `${root}/README.md`, `${MARKER}\n`);
    for (const [path, text] of Object.entries(files)) write(made.repo, `${root}/threads/${path}`, text);
    return made.repo;
  };

  /** The directory the pull request check finds for the branch, or null: `pr-check/lib/routing.py#item_dir`. */
  const checkFinds = (folder: string, branch: string): string | null => {
    const script = ["import sys", "sys.path.insert(0, sys.argv[1])", "import routing", "sys.stdout.write(routing.item_dir(sys.argv[2], sys.argv[3]))"].join("\n");
    const run = spawnSync("python3", ["-B", "-c", script, PR_CHECK_LIB, folder, branch], { encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
    if (run.error) throw run.error;
    if (run.status !== 0) throw new Error(`python3 exited ${run.status}: ${run.stderr}`);
    return run.stdout === "" ? null : run.stdout;
  };

  /** Each tree, with the directory under `threads/` that is the work item's on the branch `feature`, or null. */
  const TREES: { name: string; files: Record<string, string>; root?: string; found: string | null }[] = [
    { name: "two directories, one of which names the branch", files: { "1-a/routing.md": declares("other"), "2-b/routing.md": declares("feature") }, found: "2-b" },
    { name: "two directories that name the branch", files: { "1-a/routing.md": declares("feature"), "2-b/routing.md": declares("feature") }, found: null },
    { name: "no directory that names the branch", files: { "1-a/routing.md": declares("other"), "2-b/decisions.md": "feature\n" }, found: null },
    { name: "no directory at all", files: {}, found: null },
    { name: "a root at AgenticSeal's second name, agentic-seal, which is no root", files: { "2-b/routing.md": declares("feature") }, root: "agentic-seal", found: null },
    { name: "a branch named in a row inside a fence", files: { "2-b/routing.md": `${F}\n${declares("feature")}${F}\n` }, found: null },
    { name: "a branch named in a row inside an HTML comment", files: { "2-b/routing.md": `<!--\n${declares("feature")}-->\n` }, found: null },
    { name: "a routing whose review is no answer the check knows", files: { "2-b/routing.md": routing([["Review", "none"], ["Destination", "open the pull request"], ["Branch", "feature"]]) }, found: null },
    { name: "a routing with no destination", files: { "2-b/routing.md": routing([["Review", "straight to the PR"], ["Branch", "feature"]]) }, found: null },
    { name: "a routing that names two branches", files: { "2-b/routing.md": routing([["Review", "straight to the PR"], ["Destination", "stop before the pull request"], ["Branch", "feature"], ["Branch", "other"]]) }, found: null },
    { name: "a routing that goes straight to the pull request and stops before it", files: { "2-b/routing.md": routing([["Review", "straight to the PR"], ["Destination", "stop before the pull request"], ["Branch", "feature"]]) }, found: "2-b" },
  ];

  // Each case starts Python, which takes seconds while the rest of the suite runs beside it.
  it.each(TREES)("is found by its branch as the pull request check finds it: $name", { timeout: 30_000 }, ({ files, root = "agentory", found }) => {
    const folder = worktree(files, root);
    const expected = found === null ? null : join(folder, root, "threads", found);
    expect(workItemDirectory(folder, "feature")).toBe(expected);
    expect(checkFinds(folder, "feature")).toBe(expected);
  });

  it("is none where the `routing.md` that names the branch is a link, or holds more than the daemon reads of a file: the daemon reads neither, though the pull request check reads both", () => {
    const linked = worktree({ "elsewhere.md": declares("feature") });
    mkdirSync(join(linked, "agentory", "threads", "2-b"));
    symlinkSync("../elsewhere.md", join(linked, "agentory", "threads", "2-b", "routing.md"));
    expect(workItemDirectory(linked, "feature")).toBeNull();
    const large = worktree({ "2-b/routing.md": `${declares("feature")}${"a".repeat(REPOSITORY_FILE_BYTES)}\n` });
    expect(workItemDirectory(large, "feature")).toBeNull();
    // The same tree with a `routing.md` of its own, of a size that is read.
    expect(workItemDirectory(worktree({ "2-b/routing.md": declares("feature") }), "feature")).not.toBeNull();
  });

  it("is none in a folder with no records root, in one whose `agentory/` is the project's own, and for no branch: an empty name, and a work item with no branch yet, for which a routing whose `Branch` row the reader refuses names none", { timeout: 30_000 }, () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    expect(workItemDirectory(made.repo, "feature")).toBeNull();
    write(made.repo, "agentory/README.md", "# The project's own notes\n");
    write(made.repo, "agentory/threads/2-b/routing.md", declares("feature"));
    expect(workItemDirectory(made.repo, "feature")).toBeNull();
    expect(checkFinds(made.repo, "feature")).toBeNull();

    const rooted = worktree({ "2-b/routing.md": declares("") });
    expect(workItemDirectory(rooted, "")).toBeNull();
    // The reader gives no branch for a routing with no `Branch` row, and none for one whose review it does not know.
    const unnamed = worktree({ "2-b/routing.md": routing([["Review", "straight to the PR"], ["Destination", "open the pull request"]]), "3-c/routing.md": routing([["Review", "none"], ["Destination", "open the pull request"], ["Branch", "feature"]]) });
    expect([workItemDirectories(unnamed, null), workItemDirectory(unnamed, null), workItemDirectory(rooted, null)]).toEqual([[], null, null]);
  });

  it("is found by a renamed branch once the `Branch` row names it: the row's name alone is rewritten, with the cell's own spaces, the cells after it, each line's end and every other line as they were, and the pull request check finds the directory by the new name", { timeout: 30_000 }, () => {
    expect(withBranch(declares("feature"), "owlery/second-name")).toBe(declares("owlery/second-name"));
    const padded = ["# Routing: 2-b", "", "|Axis|Answer|", "|---|---|", "  || Review | straight to the PR", "| Destination | stop before the pull request |", "| Automation | yes |", "|Branch|   feature\t| built on feature |", "", "The branch feature was cut on | Branch | feature |.", ""];
    const renamed = padded.map((line) => (line.startsWith("|Branch|") ? "|Branch|   owlery/second-name\t| built on feature |" : line));
    expect(withBranch(padded.join("\r\n"), "owlery/second-name")).toBe(renamed.join("\r\n"));
    // A row that ends with its name, in a file whose last line has no end.
    expect(withBranch(declares("feature").trimEnd().replace(/ \|$/, ""), "second")).toBe(declares("second").trimEnd().replace(/ \|$/, ""));

    const folder = worktree({ "2-b/routing.md": withBranch(padded.join("\n"), "owlery/second-name") });
    const expected = join(folder, "agentory", "threads", "2-b");
    expect([workItemDirectory(folder, "feature"), workItemDirectory(folder, "owlery/second-name"), checkFinds(folder, "owlery/second-name")]).toEqual([null, expected, expected]);
  });

  it("is not renamed in a routing that declares no branch, and not to a name the row cannot hold", () => {
    expect(() => withBranch(routing([["Review", "none"], ["Destination", "open the pull request"], ["Branch", "feature"]]), "second")).toThrow("the routing declares no branch");
    expect(() => withBranch(`${F}\n${declares("feature")}${F}\n`, "second")).toThrow("the routing declares no branch");
    expect(() => withBranch(routing([["Review", "straight to the PR"], ["Destination", "open the pull request"], ["Branch", "feature"], ["Branch", "other"]]), "second")).toThrow("the routing declares no branch");
    expect(() => withBranch(declares("feature"), "a|b")).toThrow("the routing's `Branch` row cannot name the branch a|b");
    expect(() => withBranch(declares("feature"), "second ")).toThrow("the routing's `Branch` row cannot name the branch second ");
    expect(() => withBranch(declares("feature"), "")).toThrow("the routing's `Branch` row cannot name the branch ");
  });
});
