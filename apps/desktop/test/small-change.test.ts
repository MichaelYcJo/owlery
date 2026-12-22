// layer: process
// The daemon's count of the commits after a commit (`src/daemon/small-change.ts`)
// and the pull request check's (`pr-check/lib/small_change.py`). Each case
// runs git in a temporary repository. The parity case hands the same
// repositories and keys to both readers, the check's run with `python3`, and
// compares what each returns.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { LINES_DEFAULT, type SmallChange, readSmallChange, smallChangeBoundAt } from "../src/daemon/small-change";
import { ownPath } from "./own-repository";
import { git } from "./repositories";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const PR_CHECK_LIB = join(ownPath("pr-check", __filename), "lib");
const ITEM = "agentory/threads/1-x";

/** A history: a repository whose `base` branch holds the work item and a commit the chain's last round targets, and the commits after it, which a case counts. */
interface History {
  repo: string;
  base: string;
  target: string;
}

/** Writes lines to a path of the repository, one line a number. */
function write(repo: string, path: string, lines: number, word = "line"): void {
  mkdirSync(join(repo, path, ".."), { recursive: true });
  writeFileSync(join(repo, path), Array.from({ length: lines }, (_, at) => `${word} ${String(at)}\n`).join(""));
}

/** Commits what the repository's working tree holds, and gives the commit. */
function commit(repo: string, message: string): string {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", message);
  return git(repo, "rev-parse", "HEAD").trim();
}

/** A repository whose first commit holds the work item and two source files, with the commit the last round targets on top of it. `after` makes the commits the count reads. */
function history(after: (repo: string) => void): History {
  const { repo } = repository();
  const base = git(repo, "rev-parse", "HEAD").trim();
  write(repo, `${ITEM}/frame/design.md`, 3);
  write(repo, "src/a.ts", 10);
  write(repo, "src/b.ts", 10);
  const target = commit(repo, "the commit round 1 reads");
  after(repo);
  return { repo, base, target };
}

/** The histories the cases count, each named for what its commits after the target hold. */
const HISTORIES: { name: string; build: (repo: string) => void }[] = [
  { name: "one source file changed in two commits", build: (repo) => { write(repo, "src/a.ts", 13); commit(repo, "fix a"); write(repo, "src/a.ts", 11); commit(repo, "fix a again"); } },
  { name: "two source files", build: (repo) => { write(repo, "src/a.ts", 11); write(repo, "src/b.ts", 11); commit(repo, "fix both"); } },
  { name: "one file of sixty lines", build: (repo) => { write(repo, "src/a.ts", 60, "other"); commit(repo, "rewrite a"); } },
  { name: "only the work item's records and tests", build: (repo) => { write(repo, `${ITEM}/trail/rounds/round-2.md`, 4); write(repo, "test/a.test.ts", 30); write(repo, "src/__tests__/b.ts", 30); write(repo, "tests/c.ts", 30); commit(repo, "records and tests"); } },
  { name: "a binary file", build: (repo) => { writeFileSync(join(repo, "src/a.bin"), Buffer.from([0, 1, 2, 0, 255])); commit(repo, "add a binary file"); } },
  { name: "a merge of a side branch", build: (repo) => { git(repo, "switch", "--quiet", "-c", "side"); write(repo, "src/a.ts", 12); commit(repo, "side fix"); git(repo, "switch", "--quiet", "-"); write(repo, "docs/n.md", 2); commit(repo, "a note"); git(repo, "merge", "--quiet", "--no-ff", "-m", "merge side", "side"); } },
  { name: "a renamed file", build: (repo) => { git(repo, "mv", "src/a.ts", "src/c.ts"); commit(repo, "rename a"); } },
  { name: "no commit", build: () => undefined },
];

/** The keys a case writes into a `config.json`, each as the text of the file; null is no file. */
const CONFIGS: { name: string; text: string | null }[] = [
  { name: "no config.json", text: null },
  { name: "an empty object", text: "{}" },
  { name: "the key with no member", text: '{"Small change": {}}' },
  { name: "a bound of 10", text: '{"Small change": {"lines": 10}}' },
  { name: "a bound of 100", text: '{"Small change": {"lines": 100}}' },
  { name: "a bound of 1", text: '{"Small change": {"lines": 1}}' },
  { name: "a bound of 0", text: '{"Small change": {"lines": 0}}' },
  { name: "a negative bound", text: '{"Small change": {"lines": -5}}' },
  { name: "a bound that is a fraction", text: '{"Small change": {"lines": 50.0}}' },
  { name: "a bound that is an exponent", text: '{"Small change": {"lines": 1e2}}' },
  { name: "a bound that is a boolean", text: '{"Small change": {"lines": true}}' },
  { name: "a bound that is a string", text: '{"Small change": {"lines": "50"}}' },
  { name: "a bound that is NaN", text: '{"Small change": {"lines": NaN}}' },
  { name: "a bound of a hundred digits", text: `{"Small change": {"lines": ${"9".repeat(100)}}}` },
  { name: "no test glob", text: '{"Small change": {"tests": []}}' },
  { name: "a glob of markdown files", text: '{"Small change": {"tests": ["**/*.md"]}}' },
  { name: "the source folder as the tests", text: '{"Small change": {"tests": ["src/**"]}}' },
  { name: "tests that is a string", text: '{"Small change": {"tests": "src/**"}}' },
  { name: "tests that is an object", text: '{"Small change": {"tests": {"a": "b"}}}' },
  { name: "a glob that is empty", text: '{"Small change": {"tests": [""]}}' },
  { name: "a glob that is a number", text: '{"Small change": {"tests": [1]}}' },
  { name: "a glob git refuses", text: '{"Small change": {"tests": ["["]}}' },
  { name: "a member of another name", text: '{"Small change": {"lines": 50, "files": 2}}' },
  { name: "the key written twice", text: '{"Small change": {}, "Small change": {"lines": 10}}' },
  { name: "a member written twice", text: '{"Small change": {"lines": 10, "lines": 20}}' },
  { name: "a key that is an array", text: '{"Small change": []}' },
  { name: "a key that is a string", text: '{"Small change": "50"}' },
  { name: "a key that is null", text: '{"Small change": null}' },
  { name: "another key beside it", text: '{"Broad gate": "true", "Small change": {"lines": 10}}' },
  { name: "a config that is no JSON", text: '{"Small change": ' },
  { name: "a config with a trailing comma", text: '{"Small change": {"lines": 10,}}' },
  { name: "a config that is an array", text: "[]" },
  { name: "a config with a byte order mark", text: '﻿{"Small change": {"lines": 10}}' },
  { name: "a key name written with a unicode escape", text: '{"Small\\u0020change": {"lines": 10}}' },
  { name: "a key name written with a unicode escape and again plainly", text: '{"Small\\u0020change": {"lines": 10}, "Small change": {"lines": 10}}' },
  { name: "a bound the lines equal", text: '{"Small change": {"lines": 5}}' },
  { name: "a bound one over the lines", text: '{"Small change": {"lines": 6}}' },
  { name: "a config with a control character in a string", text: '{"Small change": {"tests": ["a\tb"]}}' },
  { name: "a config with a number that has a leading zero", text: '{"Small change": {"lines": 010}}' },
  { name: "a config after the object's end", text: '{"Small change": {}} {}' },
];

/** The answer of a reading in the shape both readers are compared in: what each decides, and no sentence. */
interface Compared {
  paths: string[];
  lines: number;
  small: boolean;
  notices: string[];
  said: boolean;
  bound: number | null;
}

function compared(got: SmallChange): Compared {
  return { paths: got.paths, lines: got.lines, small: got.small, notices: got.notices, said: got.why !== null, bound: got.bound };
}

interface Ask {
  repo: string;
  home: string | null;
  item: string;
  commit: string;
  base: string;
}

/** What `pr-check/lib/small_change.py` reads of each ask, in the shape `compared` gives. The check's own `git` is run as `chain_check.py#git` runs it. */
function checkReads(asks: Ask[]): Compared[] {
  const script = [
    "import json, subprocess, sys",
    "sys.path.insert(0, sys.argv[1])",
    "import small_change",
    "def git(root, *args):",
    "    r = subprocess.run(['git', '-C', root, *args], capture_output=True, encoding='utf-8', errors='replace', timeout=60)",
    "    return r.stdout if r.returncode == 0 else None",
    "out = []",
    "for ask in json.loads(sys.stdin.buffer.read().decode('utf-8')):",
    "    r = small_change.read(git, ask['repo'], ask['home'], ask['item'], ask['commit'], ask['base'])",
    "    out.append({'paths': r.paths, 'lines': r.lines, 'small': r.small, 'notices': r.notices, 'said': r.why is not None, 'bound': r.bound})",
    "json.dump(out, sys.stdout)",
  ].join("\n");
  const run = spawnSync("python3", ["-B", "-I", "-c", script, PR_CHECK_LIB], { input: JSON.stringify(asks), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
  if (run.error) throw run.error;
  if (run.status !== 0) throw new Error(`python3 exited ${String(run.status)}: ${run.stderr}`);
  return JSON.parse(run.stdout) as Compared[];
}

/** A folder holding a `config.json` of the text, null where the case gives none. */
function homeWith(text: string | null): string {
  const home = mkdtempSync(join(tmpdir(), "owlery-small-change-"));
  cleanups.push(() => rmSync(home, { recursive: true, force: true }));
  if (text !== null) writeFileSync(join(home, "config.json"), text);
  return home;
}

describe("the count of the commits after a commit", () => {
  it("counts the paths and lines of the commits after the target outside the work item's directory and the test globs, merge commits left out, and no rename followed", async () => {
    const read = async (build: (repo: string) => void, key = '{"Small change": {}}') => {
      const made = history(build);
      return readSmallChange(made.repo, homeWith(key), ITEM, made.target, made.base);
    };
    const build = (at: number): ((repo: string) => void) => HISTORIES[at]?.build ?? (() => undefined);
    // Each commit counts its own added and deleted lines: three added to ten lines, then two taken off.
    expect(await read(build(0))).toMatchObject({ paths: ["src/a.ts"], lines: 5, small: true, why: null, bound: 50 });
    // Fewer lines than the bound is small, and as many is not.
    expect((await read(build(0), '{"Small change": {"lines": 6}}')).small).toBe(true);
    expect((await read(build(0), '{"Small change": {"lines": 5}}')).small).toBe(false);
    // A key name is read as JSON reads it, an escape among it.
    expect((await read(build(0), '{"Small\\u0020change": {"lines": 5}}')).bound).toBe(5);
    expect((await read(build(1))).small).toBe(false);
    expect(await read(build(3))).toMatchObject({ paths: [], lines: 0, small: true });
    expect(await read(build(6))).toMatchObject({ paths: ["src/a.ts", "src/c.ts"], lines: 20, small: false });
    const merged = await read(build(5));
    expect([...merged.paths].sort()).toEqual(["docs/n.md", "src/a.ts"]);
    expect(merged.lines).toBe(4);
  });

  it("is not small by a bound the lines reach, and not where git counts no lines of a counted path, with the sentence that says so", async () => {
    const sixty = history(HISTORIES[2]?.build ?? (() => undefined));
    const over = await readSmallChange(sixty.repo, homeWith('{"Small change": {}}'), ITEM, sixty.target, sixty.base);
    expect(over).toMatchObject({ small: false, why: null, bound: 50 });
    expect(over.lines).toBeGreaterThanOrEqual(50);
    const binary = history(HISTORIES[4]?.build ?? (() => undefined));
    const bin = await readSmallChange(binary.repo, homeWith(null), ITEM, binary.target, binary.base);
    expect(bin.small).toBe(false);
    expect(bin.why).toContain("src/a.bin");
  });

  it("gives no count, and says why, where the key will not read or git does not list the commits", async () => {
    const made = history(HISTORIES[0]?.build ?? (() => undefined));
    const twice = await readSmallChange(made.repo, homeWith('{"Small change": {"lines": 1, "lines": 2}}'), ITEM, made.target, made.base);
    expect(twice).toMatchObject({ small: false, paths: [], bound: null });
    expect(twice.why).toContain("`lines` appears 2 times");
    const unknown = await readSmallChange(made.repo, homeWith(null), ITEM, "0".repeat(40), made.base);
    expect(unknown.small).toBe(false);
    expect(unknown.why).toContain("git does not list the commits");
  });

  it("reads a key that names a member the grammar does not as its defaults and names it as not read", async () => {
    const made = history(HISTORIES[0]?.build ?? (() => undefined));
    const got = await readSmallChange(made.repo, homeWith('{"Small change": {"files": 2}}'), ITEM, made.target, made.base);
    expect(got).toMatchObject({ small: true, bound: 50 });
    expect(got.notices).toEqual(["not read: `Small change` holds `files`, a member its grammar does not name"]);
  });

  it("reads a config.json that is a link to nowhere as one that will not read, and no folder as no key", async () => {
    const made = history(HISTORIES[0]?.build ?? (() => undefined));
    const home = homeWith(null);
    symlinkSync(join(home, "nowhere"), join(home, "config.json"));
    const broken = await readSmallChange(made.repo, home, ITEM, made.target, made.base);
    expect(broken).toMatchObject({ small: false, bound: null });
    expect(broken.why).not.toBeNull();
    expect(await readSmallChange(made.repo, null, ITEM, made.target, made.base)).toMatchObject({ small: true, bound: 50 });
  });

  it("gives the bound of the key as a commit holds the config, its default where the commit holds none or sets no lines, and why where the key will not read, with no commit counted (#1790)", async () => {
    const { repo } = history(() => undefined);
    const at = async (text: string | null) => {
      if (text !== null) {
        writeFileSync(join(repo, "agentory", "config.json"), text);
        commit(repo, "set the key");
      }
      return smallChangeBoundAt(repo, git(repo, "rev-parse", "HEAD").trim(), "agentory/config.json");
    };
    expect(await at(null)).toEqual({ lines: LINES_DEFAULT, why: null });
    expect(await at('{"Small change": {"lines": 12}}')).toEqual({ lines: 12, why: null });
    // The commit's text is read, whatever the worktree's file holds.
    writeFileSync(join(repo, "agentory", "config.json"), "{}");
    expect(await smallChangeBoundAt(repo, "HEAD", "agentory/config.json")).toEqual({ lines: 12, why: null });
    expect(await at('{"Small change": {}}')).toEqual({ lines: LINES_DEFAULT, why: null });
    expect(await at('{"Small change": {"lines": 0}}')).toEqual({ lines: null, why: "`Small change` will not read, so no line is counted: `lines` is not a whole number of 1 or more" });
    expect(await at("not JSON")).toMatchObject({ lines: null, why: expect.stringMatching(/^`Small change` will not read, so no line is counted: agentory\/config\.json does not parse as JSON/u) as string });
  });

  it("gives the answer pr-check/lib/small_change.py gives for each history and each key", async () => {
    const asks: Ask[] = [];
    const ours: Compared[] = [];
    const named: string[] = [];
    const made = HISTORIES.map(({ name, build }) => ({ name, ...history(build) }));
    for (const one of made) {
      for (const config of CONFIGS.slice(0, 5)) {
        const home = homeWith(config.text);
        asks.push({ repo: one.repo, home, item: ITEM, commit: one.target, base: one.base });
        named.push(`${one.name}, ${config.name}`);
        ours.push(compared(await readSmallChange(one.repo, home, ITEM, one.target, one.base)));
      }
    }
    const first = made[0];
    if (first === undefined) throw new Error("no history");
    for (const config of CONFIGS.slice(5)) {
      const home = homeWith(config.text);
      asks.push({ repo: first.repo, home, item: ITEM, commit: first.target, base: first.base });
      named.push(`${first.name}, ${config.name}`);
      ours.push(compared(await readSmallChange(first.repo, home, ITEM, first.target, first.base)));
    }
    // No records root at all, a commit git does not know, and a base git does not know.
    for (const [name, ask] of [
      ["no records root", { home: null, commit: first.target, base: first.base }],
      ["an unknown commit", { home: homeWith(null), commit: "0".repeat(40), base: first.base }],
      ["an unknown base", { home: homeWith(null), commit: first.target, base: "no-such-branch" }],
    ] as const) {
      asks.push({ repo: first.repo, item: ITEM, ...ask });
      named.push(name);
      ours.push(compared(await readSmallChange(first.repo, ask.home, ITEM, ask.commit, ask.base)));
    }
    const theirs = checkReads(asks);
    expect(theirs).toHaveLength(ours.length);
    for (const [at, name] of named.entries()) expect({ name, answer: ours[at] }).toEqual({ name, answer: theirs[at] });
  });
});
