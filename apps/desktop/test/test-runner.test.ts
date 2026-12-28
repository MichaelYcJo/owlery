// layer: process
// Which check runs a repository's suite (`src/daemon/test-runner.ts`): the
// key `Test runner` of the records root's `config.json`, read to the answer
// each input of `./test-runner-cases.ts` gives, the value this repository's
// own file holds, and the read of the key as a work item's stored base and
// the base its pull request merges into hold it, never at the branch's head,
// by the chain command's body too. The pull request check's reader
// (`pr-check/lib/config.py#test_runner`) is held to the same answers, and its
// read of the base (`chain_check.py#runner_at`) to the daemon's. The cases of
// the daemon's reader call it with their input, the cases of the base read a
// repository's commits with git, and the check's readers run in `python3`.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { TEST_RUNNER_KEY, baseTestRunner, namedCheck, testRunner, testRunnerAt } from "../src/daemon/test-runner";
import { testRunnerBodySays } from "../src/shared/test-runner-says";
import { configWith } from "./accepted-inspectors-cases";
import { BRANCH, commandOn, inspectThrough } from "./chain-command-run";
import { type Cleanups, commitAll, write } from "./chain-work-item";
import { ownFile, ownPath } from "./own-repository";
import { git, temporaryRepository } from "./repositories";
import { RUNNER_INPUTS, type RunnerUnread } from "./test-runner-cases";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const CONFIG = "agentory/config.json";
const PR_CHECK = ownPath("pr-check", __filename);

const VALUE = ", and its value is `local` or the name of one check, as GitHub lists it on a pull request";
/** The words the check's reader says for each case of a value that does not read, as `pr-check/lib/config.py#test_runner` writes them. */
const CHECK_SAYS: Record<RunnerUnread, string> = {
  parse: "`config.json` does not parse as JSON (",
  object: "where the config is one object of keys, so `Test runner` cannot be read",
  twice: "`Test runner` appears 2 times",
  value: VALUE,
  empty: `\`Test runner\` holds an empty string${VALUE}`,
  lines: `, which holds a line break${VALUE}`,
  blank: `, which has a blank at an end${VALUE}`,
  inspection: `\`Test runner\` holds \`inspection\`, Owlery's own check, which runs no suite${VALUE}`,
};

/** Runs a script of the lines given in `python3`, with `argument` as its one argument and `input` as its input in JSON, and gives the JSON it printed. */
function python(lines: string[], argument: string, input: unknown): unknown {
  const ran = spawnSync("python3", ["-B", "-I", "-c", lines.join("\n"), argument], { input: JSON.stringify(input), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
  expect(ran.status, ran.stderr).toBe(0);
  return JSON.parse(ran.stdout) as unknown;
}

/** A repository whose `main` names the check `suite` in its second commit, and whose checked out branch `work` names `mine` in its own. */
const runnerWorld = world(() => {
  const made = temporaryRepository();
  write(made.repo, CONFIG, configWith({ [TEST_RUNNER_KEY]: "suite" }));
  commitAll(made.repo, "chore: name the check that runs the suite");
  git(made.repo, "checkout", "--quiet", "-b", "work");
  write(made.repo, CONFIG, configWith({ [TEST_RUNNER_KEY]: "mine" }));
  commitAll(made.repo, "chore: name another check on the branch");
  return { base: made.base, repo: made.repo };
});

describe("the check a repository names in `Test runner`", () => {
  it("reads each input as the local run, as the check it names byte for byte, or as a value that does not read, with the case it is and a sentence that names the file and the key (acceptance rows 1 to 3 of #1795, H1)", () => {
    for (const { is, text, name, unread } of RUNNER_INPUTS) {
      const read = testRunner(text);
      expect({ name: namedCheck(read), unread: read.is === "unread" ? read.unread : null }, is).toEqual({ name, unread });
      if (read.is === "unread") expect([read.says.includes("`agentory/config.json`"), read.says.includes("`Test runner`")], is).toEqual([true, true]);
    }
    const says = (value: unknown): string => {
      const read = testRunner(configWith({ [TEST_RUNNER_KEY]: value }));
      return read.is === "unread" ? read.says : read.is;
    };
    // The sentence says the value it did not read.
    expect(says(" test")).toBe('`Test runner` of `agentory/config.json` holds " test", which has a blank at an end, and its value is `local` or the name of one check, as GitHub lists it on a pull request');
    expect(says("inspection")).toBe("`Test runner` of `agentory/config.json` holds `inspection`, Owlery's own check, which runs no suite, and its value is `local` or the name of one check, as GitHub lists it on a pull request");
  });

  it("reads each input in the pull request check's reader to the answer the daemon's gives, the same name byte for byte and the same case of a value that does not read, each said in a sentence that names the key (acceptance rows 1 to 3 of #1795, H1)", () => {
    const answers = python(
      ["import json, sys", "sys.path.insert(0, sys.argv[1])", "import config", "texts = json.loads(sys.stdin.buffer.read().decode('utf-8'))", "json.dump([config.test_runner(text) for text in texts], sys.stdout)"],
      join(PR_CHECK, "lib"),
      RUNNER_INPUTS.map(({ text }) => text),
    ) as [string | null, string | null][];
    expect(answers.map(([name]) => name)).toEqual(RUNNER_INPUTS.map(({ name }) => name));
    RUNNER_INPUTS.forEach(({ is, unread }, index) => {
      const says = answers[index]?.[1] ?? null;
      if (unread === null) expect(says, is).toBeNull();
      else expect([says?.includes(CHECK_SAYS[unread]), says?.includes("`Test runner`")], `${is}: ${String(says)}`).toEqual([true, true]);
    });
    // A value of another type is named by its JSON type, an object among them, which the check's reader parses into a list.
    const typed = (is: string): string | null | undefined => answers[RUNNER_INPUTS.findIndex((input) => input.is === is)]?.[1];
    expect([typed("null"), typed("a number"), typed("an array of a name"), typed("an object")]).toEqual(["null", "number", "array", "object"].map((type) => `\`Test runner\` holds a JSON ${type}${VALUE}`));
  });

  it("reads each object a base can hold at `agentory/config.json` to one answer in the daemon and in the pull request check: bytes that are no UTF-8 as the same name, a folder and a link as a file that does not parse, and a submodule's commit the repository lacks and no object as no file (acceptance rows 1 to 4 of #1795, H1)", async () => {
    const { repo } = await runnerWorld.copy(cleanups);
    const at = join(repo, CONFIG);
    const put = (bytes: Buffer): void => writeFileSync(at, bytes);
    const cut = [0xff, 0x20, 0xe2, 0x82, 0x74, 0xed, 0xa0, 0x80, 0xf0, 0x9f, 0x98, 0x73];
    const objects: { is: string; place: () => void; name: string | null; unread: RunnerUnread | null }[] = [
      { is: "bytes that are no UTF-8 inside the name", place: () => put(Buffer.concat([Buffer.from(`{ "${TEST_RUNNER_KEY}": "s`), Buffer.from(cut), Buffer.from('" }')])), name: "s\ufffd \ufffdt\ufffd\ufffd\ufffd\ufffds", unread: null },
      { is: "a byte order mark and lines that end in CR LF", place: () => put(Buffer.from(`\ufeff{\r\n  "${TEST_RUNNER_KEY}": "suite"\r\n}\r\n`)), name: "suite", unread: null },
      {
        is: "a folder",
        place: () => {
          rmSync(at);
          mkdirSync(at);
          writeFileSync(join(at, "inner.json"), configWith({ [TEST_RUNNER_KEY]: "suite" }));
        },
        name: null,
        unread: "parse",
      },
      {
        is: "a link to a file that names a check",
        place: () => {
          rmSync(at, { recursive: true });
          writeFileSync(join(repo, "agentory", "other.json"), configWith({ [TEST_RUNNER_KEY]: "suite" }));
          symlinkSync("other.json", at);
        },
        name: null,
        unread: "parse",
      },
      { is: "no object", place: () => rmSync(at), name: null, unread: null },
    ];
    const commits = objects.map(({ is, place }) => {
      place();
      commitAll(repo, `chore: ${is}`);
      return git(repo, "rev-parse", "HEAD").trim();
    });
    git(repo, "update-index", "--add", "--cacheinfo", `160000,${"1".repeat(40)},${CONFIG}`);
    git(repo, "commit", "--quiet", "-m", "chore: a submodule's commit");
    commits.push(git(repo, "rev-parse", "HEAD").trim());
    const expected = [...objects, { is: "a submodule's commit", name: null, unread: null }];

    const daemons = await Promise.all(commits.map((commit) => testRunnerAt(repo, [commit])));
    expect(daemons.map((read, index) => ({ is: expected[index]?.is, name: namedCheck(read), unread: read.is === "unread" ? read.unread : null, unreadable: read.is === "unreadable" }))).toEqual(expected.map(({ is, name, unread }) => ({ is, name, unread, unreadable: false })));
    const checks = python(
      [
        "import importlib.util, json, sys",
        "spec = importlib.util.spec_from_file_location('chain_check', sys.argv[1])",
        "cc = importlib.util.module_from_spec(spec)",
        "sys.modules['chain_check'] = cc",
        "spec.loader.exec_module(cc)",
        "repo, commits = json.loads(sys.stdin.buffer.read().decode('utf-8'))",
        "json.dump([cc.runner_at(repo, 'agentory', commit) for commit in commits], sys.stdout)",
      ],
      join(PR_CHECK, "skills", "code-review", "scripts", "chain_check.py"),
      [repo, commits],
    ) as [string | null, [string, number, string] | null][];
    expect(checks.map(([name]) => name)).toEqual(expected.map(({ name }) => name));
    // A notice stands where a check is named or a value does not read, at the config, and nowhere else.
    expect(checks.map(([, notice]) => notice?.[0] ?? null)).toEqual(expected.map(({ name, unread }) => (name === null && unread === null ? null : CONFIG)));
    expect(checks.map(([, notice]) => notice?.[2].includes(CHECK_SAYS.parse) ?? false)).toEqual(expected.map(({ unread }) => unread === "parse"));
  });

  it("reads this repository's own config.json as the local run, since it names no check (acceptance row 34 of #1795)", () => {
    expect(testRunner(readFileSync(ownFile(CONFIG, __filename), "utf8"))).toEqual({ is: "local" });
  });

  it("takes the base's answer for a work item whose branch changes the key: at the base branch as git resolves it, at the commit the work starts from where the name gives none, and never at the branch's head (acceptance row 4 of #1795, H1)", async () => {
    const { repo } = await runnerWorld.copy(cleanups);
    const at = (name: string): string => git(repo, "rev-parse", name).trim();
    expect(testRunner(git(repo, "show", `HEAD:${CONFIG}`))).toEqual({ is: "named", name: "mine" });
    // The branch is moved past its base commit by the base's own later commit, so the name wins over the commit.
    expect(await baseTestRunner({ worktree: repo, baseBranch: "main", baseCommit: at("main~1") })).toEqual({ is: "named", name: "suite" });
    expect(await baseTestRunner({ worktree: repo, baseBranch: "main~1", baseCommit: null })).toEqual({ is: "local" });
    expect(await baseTestRunner({ worktree: repo, baseBranch: "gone", baseCommit: at("main") })).toEqual({ is: "named", name: "suite" });
    expect(await baseTestRunner({ worktree: repo, baseBranch: null, baseCommit: at("main") })).toEqual({ is: "named", name: "suite" });
    expect(await baseTestRunner({ worktree: repo, baseBranch: null, baseCommit: null })).toEqual({ is: "local" });
  });

  it("reads the base a pull request merges into on GitHub beside the stored one: the stored one alone under its own name there, and otherwise that branch as its remote-tracking branch holds it, a base that names a check giving the answer whatever the other says (#1795, H1)", async () => {
    const { repo } = await runnerWorld.copy(cleanups);
    const at = (name: string): string => git(repo, "rev-parse", name).trim();
    // `main~1` names no check, and `main` names `suite`.
    const remote = (branch: string, commit: string): string => git(repo, "update-ref", `refs/remotes/origin/${branch}`, commit);
    const stored = (baseBranch: string | null, merges: string) => baseTestRunner({ worktree: repo, baseBranch, baseCommit: null }, merges);
    git(repo, "branch", "plain", "main~1");
    // With no remote, the stored base's own name is the one it has on GitHub, and no other base can be read.
    expect(await stored("plain", "plain")).toEqual({ is: "local" });
    expect(await stored("plain", "main")).toEqual({ is: "unreadable", says: "Owlery could not read `Test runner` of `agentory/config.json` at main, the branch the pull request merges into on GitHub, so it cannot tell which check runs the repository's suite and does not merge the pull request: the clone has no remote to push the branch to." });
    git(repo, "remote", "add", "origin", repo);
    remote("plain", at("main"));
    remote("main", at("main"));
    remote("older", at("main~1"));
    // The stored base under its name on GitHub is read where it is stored, and nowhere else.
    expect(await stored("plain", "plain")).toEqual({ is: "local" });
    expect(await stored("origin/older", "older")).toEqual({ is: "local" });
    expect(await stored("plain", "main")).toEqual({ is: "named", name: "suite" });
    expect(await stored("main", "older")).toEqual({ is: "named", name: "suite" });
    expect(await stored("plain", "older")).toEqual({ is: "local" });
    expect(await stored(null, "main")).toEqual({ is: "named", name: "suite" });
    // Two bases that name one check agree, and two that name different ones hold.
    remote("same", at("main"));
    expect(await stored("main", "same")).toEqual({ is: "named", name: "suite" });
    remote("mine", at("HEAD"));
    expect(await stored("main", "mine")).toEqual({ is: "unreadable", differ: true, says: "The work item's base names the check suite in `Test runner`, and mine, the branch the pull request merges into on GitHub, names mine, so Owlery cannot tell which check runs the repository's suite and does not merge the pull request." });
    // A base this clone holds no copy of holds, and a stored base git cannot read holds whatever the other names.
    expect(await stored("main", "gone")).toEqual({ is: "unreadable", says: "Owlery could not read `Test runner` of `agentory/config.json` at gone, the branch the pull request merges into on GitHub, so it cannot tell which check runs the repository's suite and does not merge the pull request: git gives no commit for refs/remotes/origin/gone. Fetch gone from origin, and Owlery reads it there." });
    expect(await stored("lost", "main")).toMatchObject({ is: "unreadable", says: expect.stringContaining("git gives no commit for lost") as string });
  });

  it("names no check in the body the chain command writes where round 1's base is gone and nothing names another, so the head stands in for it, though the branch's own config names one (#1795, H1)", async () => {
    const on = await commandOn(cleanups);
    git(on.repo, "checkout", "--quiet", BRANCH);
    write(on.repo, CONFIG, `${JSON.stringify({ ...(JSON.parse(readFileSync(join(on.repo, CONFIG), "utf8")) as Record<string, unknown>), [TEST_RUNNER_KEY]: "mine" }, null, 2)}\n`);
    commitAll(on.repo, "chore: the branch names a check of its own");
    await inspectThrough(on);
    git(on.repo, "branch", "-m", "main", "trunk");
    const { body } = await on.said<{ body: string }>(["body"], { OWLERY_BASE: undefined });
    const text = readFileSync(body, "utf8");
    expect(text).toContain("## Inspection");
    expect(text).not.toContain(testRunnerBodySays("mine"));
  });

  it("says the base cannot be read, and not that it names no check, where git gives no commit for the stored base or fails (#1795, H1)", async () => {
    const { repo, base } = await runnerWorld.copy(cleanups);
    const opens = "Owlery could not read `Test runner` of `agentory/config.json` at the work item's base, so it cannot tell which check runs the repository's suite and does not merge the pull request: ";
    const lost = "1".repeat(40);
    const gone = await baseTestRunner({ worktree: repo, baseBranch: "gone", baseCommit: lost });
    expect(gone).toEqual({ is: "unreadable", says: `${opens}git gives no commit for gone or ${lost}.` });
    expect(namedCheck(gone)).toBeNull();
    const failed = await baseTestRunner({ worktree: join(base, "no-folder"), baseBranch: "main", baseCommit: null });
    expect(failed).toMatchObject({ is: "unreadable", says: expect.stringMatching(/^Owlery could not read .*[^.]\.$/u) as string });
  });
});
