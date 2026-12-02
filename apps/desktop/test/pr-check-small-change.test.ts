// layer: pty
// The pull request check's count of a small last fix pass
// (`pr-check/lib/small_change.py`, read by `chain_check.py#records`): the
// commits after the last round record's `target:` are small by count where
// they change one file or none outside the work item's records and the
// paths the `tests` globs of `Small change` match, with fewer than its
// `lines` added and deleted, and a key that does not read gives no count.
// Each case runs the check as the workflow on GitHub does, with `python3` in
// a temporary repository and the pull request's payload, on a work item
// whose last round names one `fixed` finding.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { world } from "./worlds";
import { check, cleanups, commitAll, declaredBuild, fixPassBuild, type FixPass, manyLines, mergeMain, runsTheCheck, write } from "./pr-check-cases";

runsTheCheck(__filename);

const ROUND = "agentory/threads/1-x/trail/rounds/round-1.md:";
const NOTES = "agentory/threads/1-x/notes.md";
const OWED = "the inspector's confirmation is owed";
const MORE = "a verifying round is owed; the commits after it change";
const PASS: FixPass = { commits: [{ x: manyLines(3) }], findings: [{ at: "x", close: "fixed" }], confirms: ["round-1#1"] };

// Each run of the check starts Python and its git, which takes seconds while the rest of the suite runs beside it.
describe("the pull request check's count of a small last fix pass", { timeout: 30_000 }, () => {
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  // The world of the file's cases, built once (`worlds.ts#world`). A case takes a copy of it, removed when it ends.
  const declaredWork = world(() => declaredBuild());

  /** The check's answer on a copy of the declared branch after `pass`, with `before` run on the branch first, as a ready pull request with no body. */
  const answer = async (pass: FixPass, before?: (repo: string) => void): Promise<{ exit: number | null; output: string }> => {
    const made = await declaredWork.copy(cleanups);
    before?.(made.repo);
    fixPassBuild(made, pass);
    return check(made, "ready", false, false);
  };

  /** Commits a `Small change` value, as the key's text, in the records root's `config.json`. */
  const keyed = (value: string) => (repo: string): void => {
    const path = join(repo, "agentory/config.json");
    const text = readFileSync(path, "utf8");
    write(repo, "agentory/config.json", text.replace(/\}\s*$/u, `, "Small change": ${value} }\n`));
    commitAll(repo, "chore: set the bound of a small change", "1-x");
  };

  it("counts each commit after the record by the paths and lines it changes outside the records and the tests, and refuses the pass that changes two files, 50 lines or a binary file, naming the count and the bound (S7, #579)", async () => {
    const two = await answer({ ...PASS, commits: [{ x: manyLines(3), y: manyLines(3) }] });
    expect(two.exit, two.output).toBe(1);
    expect(two.output).toContain(`${ROUND}`);
    expect(two.output).toContain(`${MORE} 2 files outside the work item's records and its tests, with 7 lines added and deleted, and a change is small by count at one such file or none and fewer than 50 lines, the \`lines\` of \`Small change\``);

    // Spread over two commits, the lines of each are summed: 21 in the first and 40 in the second, each fewer than 50 and 61 in all.
    const lines = await answer({ ...PASS, commits: [{ x: manyLines(20) }, { x: manyLines(20, "other") }] });
    expect(lines.exit, lines.output).toBe(1);
    expect(lines.output).toContain(`${MORE} 1 file outside the work item's records and its tests, with 61 lines added and deleted`);

    const binary = await answer({ ...PASS, commits: [{ x: manyLines(2), "a.bin": "a\0b\n" }] });
    expect(binary.exit, binary.output).toBe(1);
    expect(binary.output).toContain("`a.bin` holds a change whose lines git does not count, as a binary file's, so the commits are not small by count");
    expect(binary.output).not.toContain(OWED);

    // The bound is fewer than 50: 49 lines added and deleted pass, and 50 do not.
    const edge = await answer({ ...PASS, commits: [{ x: manyLines(49) }] });
    expect(edge.exit, edge.output).toBe(1);
    const under = await answer({ ...PASS, commits: [{ x: manyLines(48) }] });
    expect(under.exit, under.output).toBe(0);
  });

  it("leaves out the work item's records, the paths the `tests` globs match, a merge commit's changes and the base's own commits, so a pass whose other commits are large and elsewhere is small (S7, #579)", async () => {
    const said = await answer(
      { ...PASS, tail: [{ "apps/desktop/test/a.test.ts": manyLines(80), "lib/tests/b.py": manyLines(80), "lib/__tests__/c.ts": manyLines(80), [NOTES]: manyLines(80) }], between: (repo) => mergeMain(repo, (r) => write(r, "base.txt", manyLines(120))) },
    );
    expect(said.exit, said.output).toBe(0);
    expect(said.output).not.toContain(MORE);
  });

  it("owes the verifying round, and no confirmation of the inspector's, where a merge whose resolution wrote a path outside the work item's directory follows a pass small by count, with or without a small commit before the merge (S12, #536 H3)", async () => {
    const resolved = (repo: string): void => mergeMain(repo, (r) => write(r, "base.txt", "base\n"), [], (r) => write(r, "x", "x, edited in the merge\n"));
    for (const pass of [{ ...PASS, confirms: [], between: resolved }, { ...PASS, confirms: [], tail: [{ x: manyLines(4) }], between: resolved }]) {
      const said = await answer(pass);
      expect(said.exit, said.output).toBe(1);
      expect(said.output).toMatch(/round-1\.md:0 {2}the last round's `target:` is behind HEAD: the resolution of merge `[0-9a-f]{8}` after it changed `x`, outside the work item's records; a verifying round is owed\n/u);
      expect(said.output).not.toContain(OWED);
      expect(said.output).not.toContain(MORE);
    }
  });

  it("reads a `Small change` key of its own: a smaller `lines` and an empty `tests` change what is counted, and a key that does not read, or one written twice, gives no count and the refusal says why (S7, #579)", async () => {
    const tail = { "apps/desktop/test/a.test.ts": manyLines(10) };
    const narrow = await answer(PASS, keyed('{ "lines": 4 }'));
    expect(narrow.exit, narrow.output).toBe(1);
    expect(narrow.output).toContain(`${MORE} 1 file outside the work item's records and its tests, with 4 lines added and deleted, and a change is small by count at one such file or none and fewer than 4 lines`);

    // With no test path, the 10 added lines of the test file count beside the fix: two files.
    const counted = await answer({ ...PASS, tail: [tail] }, keyed('{ "tests": [] }'));
    expect(counted.exit, counted.output).toBe(1);
    expect(counted.output).toContain(`${MORE} 2 files outside the work item's records and its tests, with 14 lines`);

    for (const [value, why] of [
      ['{ "lines": 0 }', "`lines` is 0, and it is a whole number of 1 or more"],
      ['{ "lines": "many" }', '`lines` is "many", and it is a whole number of 1 or more'],
      ['{ "lines": true }', "`lines` is true, and it is a whole number of 1 or more"],
      ['{ "tests": "x" }', '`tests` is "x", and it is an array of strings'],
      ['{ "tests": [""] }', 'an entry of `tests` is "", and each is a string of one character or more'],
      ['"none"', "its value is a JSON string, and it is an object"],
      ['{ "lines": 5, "lines": 6 }', "`lines` appears 2 times"],
    ] as const) {
      const said = await answer(PASS, keyed(value));
      expect(said.exit, `${value}\n${said.output}`).toBe(1);
      expect(said.output, value).toContain(`a verifying round is owed; \`Small change\` will not read, so no line is counted: ${why}`);
      expect(said.output, value).not.toContain(OWED);
    }
    const twice = await answer(PASS, (repo) => {
      keyed("{}")(repo);
      keyed("{}")(repo);
    });
    expect(twice.exit, twice.output).toBe(1);
    expect(twice.output).toContain("`Small change` appears 2 times");
  });

  it("names a member of the key its grammar does not name as a notice at the config, and decides nothing on it (S7, #579)", async () => {
    const said = await answer(PASS, keyed('{ "lines": 60, "files": 3 }'));
    expect(said.exit, said.output).toBe(0);
    expect(said.output).toContain("agentory/config.json:0  not read: `Small change` holds `files`, a member its grammar does not name");
  });
});
