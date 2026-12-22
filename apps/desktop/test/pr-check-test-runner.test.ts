// layer: process
// The pull request check where the base names the check that runs the
// repository's suite (`pr-check/`): under the key `Test runner` of the base's
// `config.json` (`lib/config.py#test_runner`, `chain_check.py#runner_at`) the
// broad gate arm opens no `trail/gate.md` and prints one notice, and with no
// name there, or with a value that does not read, it asks for the record as
// it does without the key. Each case runs `chain_check.py` itself over a
// repository the case makes. The last reads the rule in both editions of
// `docs/aicd.md`.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { configWith } from "./accepted-inspectors-cases";
import { ownFile } from "./own-repository";
import { check, cleanups, clearedBuild, commitAll, configOnMain, DAEMONS_LINES, inspected, mergeMain, reviewedBuild, routing, run, runsTheCheck, section, write } from "./pr-check-cases";
import { git } from "./repositories";
import { world } from "./worlds";

runsTheCheck(__filename);

const KEY = "Test runner";
const CONFIG = "agentory/config.json";
const RECORD = "agentory/threads/1-x/trail/gate.md";
/** The notice of a base that names `suite`. */
const NAMED = "agentory/config.json:0  `Test runner` of `agentory/config.json` at `main` names `suite` as the check that runs the repository's suite, so this check asks for no gate record `trail/gate.md`, and it does not read how `suite` ended";
/** The refusal of a work item with no gate record. */
const ABSENT = `${RECORD}:0  git carries no gate record`;

/** The branch `reviewedBuild` builds with `files`, cleared by an inspection at its head, with no `trail/gate.md`. */
const ungated = (files: Record<string, string> = {}): { base: string; repo: string; gate: string } => {
  const made = reviewedBuild(files);
  inspected(made, section(1, made.gate, ...DAEMONS_LINES));
  return made;
};

describe("the pull request check where the base names the check that runs the suite", () => {
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  const ungatedWork = world(() => ungated());
  const gatedWork = world(() => clearedBuild());
  const reviewedWork = world(() => reviewedBuild({ "agentory/threads/2-y/routing.md": routing("2-y", "feature") }));
  /** A branch whose own commit names a check. */
  const namingWork = world(() => ungated({ [CONFIG]: configWith({ [KEY]: "suite" }) }));

  it("passes a ready pull request with a cleared inspection and no gate record, and one whose record does not read, with one notice that names the key and the check (acceptance row 21 of #1795, H4)", async () => {
    const made = await ungatedWork.copy(cleanups);
    configOnMain(made.repo, configWith({ [KEY]: "suite" }));
    const absent = check(made, "ready", false, false);
    expect(absent.exit, absent.output).toBe(0);
    expect(absent.output.split("\n").filter((line) => line === NAMED)).toHaveLength(1);
    expect(absent.output).not.toContain(RECORD);

    write(made.repo, RECORD, "# Broad gate: 1-x\n\n```iadd\nrun: nothing\n```\n");
    commitAll(made.repo, "chore: a gate record that does not read", "1-x");
    const unread = check(made, "ready", false, false);
    expect(unread.exit, unread.output).toBe(0);
    expect(unread.output).not.toContain(RECORD);
  });

  it("passes a gate record a merge of the base left behind the head, which it refuses as a lapsed inspection where the base names no check (acceptance row 21 of #1795, H4)", async () => {
    const gain = (config: string) => (repo: string): void => {
      write(repo, "base.txt", "the base moved\n");
      write(repo, CONFIG, config);
    };
    const named = await gatedWork.copy(cleanups);
    mergeMain(named.repo, gain(configWith({ [KEY]: "suite" })));
    const passed = await run(named, { body: null });
    expect(passed.exit, passed.output).toBe(0);
    expect(passed.output).toContain(NAMED);
    const plain = await gatedWork.copy(cleanups);
    mergeMain(plain.repo, gain(configWith()));
    const refused = await run(plain, { body: null });
    expect(refused.exit, refused.output).toBe(1);
    expect(refused.output).toContain(`${RECORD}:0  the newest gate run is behind HEAD`);
  });

  it("waives the gate record alone: a work item with no inspection is refused under a name, and two work items of one pull request print the notice once (acceptance row 21 of #1795, H4)", async () => {
    const made = await reviewedWork.copy(cleanups);
    configOnMain(made.repo, configWith({ [KEY]: "suite" }));
    const ran = check(made, "ready", false, false);
    expect(ran.exit, ran.output).toBe(1);
    for (const item of ["1-x", "2-y"]) expect(ran.output).toContain(`agentory/threads/${item}/inspection.md:0  git carries no inspection file`);
    expect(ran.output).not.toContain("trail/gate.md:");
    expect(ran.output.split("\n").filter((line) => line === NAMED)).toHaveLength(1);
  });

  it("refuses an absent gate record where the base names no check, by no key, by `local`, by no config.json and by a value that does not read, the last alone with a notice that names the key and why (acceptance row 22 of #1795, H4)", async () => {
    const made = await ungatedWork.copy(cleanups);
    const refused = (): string => {
      const ran = check(made, "ready", false, false);
      expect(ran.exit, ran.output).toBe(1);
      expect(ran.output).toContain(ABSENT);
      return ran.output;
    };
    expect(refused()).not.toContain(KEY);
    configOnMain(made.repo, configWith({ [KEY]: "local" }));
    expect(refused()).not.toContain(KEY);
    configOnMain(made.repo, configWith({ [KEY]: "suite " }));
    expect(refused()).toContain(
      '\nagentory/config.json:0  the check that runs the repository\'s suite does not read: `Test runner` holds "suite ", which has a blank at an end, and its value is `local` or the name of one check, as GitHub lists it on a pull request, in `agentory/config.json` at `main`, so this check asks for the gate record `trail/gate.md`\n',
    );
    configOnMain(made.repo, "{");
    expect(refused()).toContain("the check that runs the repository's suite does not read: `config.json` does not parse as JSON (");
    git(made.repo, "checkout", "--quiet", "main");
    git(made.repo, "rm", "--quiet", CONFIG);
    commitAll(made.repo, "chore: the base holds no config");
    git(made.repo, "checkout", "--quiet", "feature");
    expect(refused()).not.toContain(KEY);
  });

  it("reads the key at the base and never at the head: a branch that names a check in its own commit is asked for the record, in the working tree's read too, and one that takes the name out is not (acceptance row 4 of #1795, H1 and H4)", async () => {
    const naming = await namingWork.copy(cleanups);
    for (const args of [[], ["--worktree"]]) {
      const own = await run(naming, { body: null, args });
      expect(own.exit, own.output).toBe(1);
      expect(own.output).toContain(ABSENT);
      expect(own.output).not.toContain(NAMED);
    }
    const taken = await ungatedWork.copy(cleanups);
    mergeMain(taken.repo, (repo) => write(repo, CONFIG, configWith({ [KEY]: "suite" })));
    write(taken.repo, CONFIG, configWith({ [KEY]: "local" }));
    commitAll(taken.repo, "chore: the branch takes the name out", "1-x");
    const out = await run(taken, { body: null });
    expect(out.output).toContain(NAMED);
    expect(out.output).not.toContain(RECORD);
  });

  it("could not run where the baseline names no commit, so a base that cannot be read frees no pull request (#1795, H4)", async () => {
    const naming = await namingWork.copy(cleanups);
    const gone = await run(naming, { body: null, baseline: "gone" });
    expect(gone.exit, gone.output).toBe(2);
    expect(gone.output).not.toContain(NAMED);
  });

  it("states the rule in both editions of `docs/aicd.md`: the check asks for no gate record under a name, and a check of an earlier release refuses its absence (acceptance row 23 of #1795)", () => {
    const rule = (path: string, opens: string): string => readFileSync(ownFile(path, __filename), "utf8").split("\n").find((line) => line.startsWith(opens)) ?? "";
    const english = rule("docs/aicd.md", "**A repository names the check that runs its `Broad gate` command");
    expect(english).toContain("The pull request check reads the key at the commit it is judged against, and where a check is named there it asks for no gate record");
    expect(english).toContain("a pull request check of an earlier release refuses a work item that holds no gate record");
    const korean = rule("docs/aicd.ko.md", "**저장소는 자기 `Broad gate` 명령을 돌리는 검사를 밝힐 수 있고");
    expect(korean).toContain("PR 검사는 자신이 대조하는 커밋에서 이 키를 읽고, 거기에 검사가 밝혀져 있으면 전체 검사의 기록을 요구하지 않습니다");
    expect(korean).toContain("앞선 릴리스의 PR 검사는 전체 검사의 기록이 없는 작업을 거절합니다");
  });
});
