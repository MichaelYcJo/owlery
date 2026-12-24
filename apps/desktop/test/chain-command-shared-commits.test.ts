// layer: process
// What a stage's prompt and step say the branch changed, where the branch and
// its base share two newest commits, neither of which holds the other: a
// commit of another work item this branch holds, which reached the base by a
// merge commit after this branch had merged the base. The state the two last
// shared is `src/daemon/shared-state.ts`'s. Each case runs in both orders of
// the two commits' dates, since `git merge-base` prints the newer one alone,
// and hands the stages through the chain command, as a pane's session calls
// it, but for a phase's build, which the daemon's chain alone hands
// (`build-stages.ts#buildStage`). The pull request check's reading of such a
// branch stands in `pr-check-shared-commits.test.ts`. No case starts an agent.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { buildStage } from "../src/daemon/build-stages";
import { SHARED_CONFLICT_LINE } from "../src/daemon/chain/shared-conflict-lines";
import { standingOf } from "../src/daemon/chain/standing";
import { stepOwed } from "../src/daemon/chain/step";
import { clean, crafterRouting, framedFiles, givenRound, planOf } from "./chain-roles";
import { commitAll, head, write } from "./chain-work-item";
import { BRANCH, BUNDLE, type CommandWorld, MODULE_M, commandOn, commandWorld } from "./chain-command-run";
import { DIRECTORY, cleanups, closesFixed, findingTo, read } from "./chain-command-cases";
import { dated } from "./dated-commits";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { withEnvironment } from "./with-environment";
import { world } from "./worlds";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Which of the two shared commits is the newer one, which `git merge-base` prints alone: the other work item's or the base's own. */
type Newer = "other" | "base";
const ORDERS: readonly Newer[] = ["other", "base"];

const CONFIG = "agentory/config.json";
const GUIDE = "agentory/workflows/mine/guide.md";
const PICTURE = "agentory/workflows/mine/picture.bin";
/** Nine lines, of which the case writes the first and the last. */
const nine = (first: string, last: string): string => [first, "two", "three", "four", "five", "six", "seven", "eight", last, ""].join("\n");

/** The records root's `config.json` of the world, with the command and the input of the check `lint`, far enough apart that a change of each merges. */
const configOf = (lint: string, input: readonly string[]): string =>
  `${JSON.stringify({ "Heavy commands": { lint }, "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", Workflow: "mine", "Small change": { lines: 1 }, "Check inputs": { lint: input } }, null, 2)}\n`;

/** Merges `branch` into the checked-out branch, `writes` writing what the merge commit itself holds, over a conflict too. */
function merge(repo: string, branch: string, writes?: () => void): void {
  try {
    execFileSync("git", ["merge", "--quiet", "--no-ff", "--no-commit", branch], { cwd: repo, encoding: "utf8", stdio: "pipe" });
  } catch (error) {
    if (writes === undefined) throw error;
  }
  writes?.();
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "--no-edit");
}

/** What the two shared commits write in a world beside what every world's hold, and what the branch's and the base's merges hold where they conflict. */
interface Clash {
  other: (repo: string) => void;
  base: (repo: string) => void;
  resolved: (repo: string) => void;
}

/**
 * A world on `BRANCH`: `main` holds a workflow `mine` whose module `m` runs
 * the checks `lint` and the broad gate. The branch stands on a commit of the
 * branch `other`, which writes files of its own, another work item's routing,
 * the workflow's guide, the module's guide and `lint`'s command. `main`'s own
 * commit is a merge whose resolution dropped a line of its side `side`, and
 * writes files of its own, the module's record and `lint`'s input. The
 * branch's own commit adds `feature.txt`, changes `common.txt` of `other`'s
 * commit and removes its `taken.txt`; then the branch merges `main`, and
 * `main` merges `other`.
 */
const sharedWorld = (newer: Newer, clash?: Clash) => (): CommandWorld => {
  const made = dated("2026-01-01T00:00:00Z", () => {
    const start = commandWorld();
    const { repo } = start;
    git(repo, "checkout", "--quiet", "main");
    write(repo, CONFIG, configOf("true", ["*.txt"]));
    write(repo, "agentory/workflows/mine.json", JSON.stringify({ ...(JSON.parse(read(join(BUNDLE, "workflows", "owl-chain.json"))) as object), workflow: "mine", inspector: "m" }));
    write(repo, GUIDE, "# The guide of mine\n");
    write(repo, "agentory/inspectors/m.json", JSON.stringify({ ...MODULE_M, checks: [{ name: "lint", command: { config: "lint" } }, ...MODULE_M.checks] }));
    write(repo, "agentory/inspectors/m/guide.md", "# The guide of m\n");
    write(repo, "agentory/inspectors/m/record.md", "# The record of m\n");
    write(repo, "lines.txt", nine("one", "nine"));
    write(repo, "clash.txt", nine("one", "nine"));
    const main = commitAll(repo, "feat: the repository's own workflow and module");
    git(repo, "checkout", "--quiet", "-B", BRANCH);
    return { ...start, main };
  });
  const { repo } = made;
  dated(newer === "other" ? "2026-01-03T00:00:00Z" : "2026-01-02T00:00:00Z", () => {
    write(repo, "common.txt", nine("common", "nine"));
    write(repo, "taken.txt", "Work of the other branch\n");
    write(repo, "agentory/threads/1-other/routing.md", "# Routing: 1-other\n");
    write(repo, GUIDE, "# The guide of mine, by the other work item\n");
    write(repo, "agentory/inspectors/m/guide.md", "# The guide of m, by the other work item\n");
    write(repo, CONFIG, configOf("true other", ["*.txt"]));
    clash?.other(repo);
    commitAll(repo, "feat: the other work item's commit");
  });
  git(repo, "branch", "other");
  dated(newer === "other" ? "2026-01-02T00:00:00Z" : "2026-01-03T00:00:00Z", () => {
    git(repo, "checkout", "--quiet", "-b", "side", "main");
    write(repo, "lines.txt", nine("one\na line the base's merge dropped", "nine"));
    commitAll(repo, "docs: a line on the side");
    git(repo, "checkout", "--quiet", "main");
    write(repo, "minutes.txt", "Minutes\n");
    commitAll(repo, "docs: the minutes");
    merge(repo, "side", () => {
      write(repo, "lines.txt", nine("one", "nine"));
      write(repo, "base.txt", "The base's file\n");
      write(repo, "agentory/inspectors/m/record.md", "# The record of m, by the base\n");
      write(repo, CONFIG, configOf("true", ["*.txt", "lib/"]));
      clash?.base(repo);
    });
    // Git's merge of the two holds the side of the one whose id is first at a binary file, so the other work item's is the first.
    for (let tries = 1; clash !== undefined && git(repo, "rev-parse", "main") < git(repo, "rev-parse", "other"); tries += 1) git(repo, "commit", "--quiet", "--amend", "-m", `chore: merge the side, try ${String(tries)}`);
    git(repo, "checkout", "--quiet", "other");
    write(repo, "other.txt", "The other work item's last file\n");
    commitAll(repo, "feat: the other work item's last commit");
    git(repo, "checkout", "--quiet", BRANCH);
  });
  dated("2026-01-05T00:00:00Z", () => {
    write(repo, "feature.txt", "A greeting\n");
    write(repo, "common.txt", nine("common", "nine, on the branch"));
    rmSync(join(repo, "taken.txt"));
    commitAll(repo, "feat: greet");
    merge(repo, "main", clash === undefined ? undefined : () => clash.resolved(repo));
    git(repo, "checkout", "--quiet", "main");
    merge(repo, "other", clash === undefined ? undefined : () => clash.resolved(repo));
    git(repo, "checkout", "--quiet", BRANCH);
  });
  return { ...made, built: head(repo) };
};

/** The branch's own work outside the work item's directory, in git's order. */
const OWN = ["common.txt", "feature.txt", "taken.txt"];
/** Texts only the other work item's commit or the base's commits hold, which no prompt names or quotes. */
const NOT_OWN = /1-other|base\.txt|minutes\.txt|other\.txt|The record of m, by the base|by the other work item|the base's merge dropped/u;

/** The paths a prompt lists under the line that holds `opens`. */
function listedUnder(prompt: string, opens: string): string[] {
  const lines = prompt.split("\n");
  const from = lines.findIndex((line) => line.includes(opens));
  if (from === -1) throw new Error(`the prompt holds no line with ${opens}`);
  const rest = lines.slice(from + 1);
  return rest.slice(0, rest.indexOf("")).map((line) => /^- `([^`]+)`/u.exec(line)?.[1] ?? line);
}

/** The commits a branch shares with `main`, neither of which holds another. */
const shared = (repo: string): string[] => git(repo, "merge-base", "--all", "HEAD", "main").trim().split("\n").sort();

describe("a branch that shares two newest commits with its base", () => {
  const worlds = { other: world(sharedWorld("other")), base: world(sharedWorld("base")) };

  it("is handed to round 1 and to the first inspection with the branch's own work alone, a file in which it took the other work item's work back among it, and with no merge, no value of config.json, no file of the workflow and no refusal of the module that another party's commit brought (S1, S2, S3)", async () => {
    for (const newer of ORDERS) {
      const on = await commandOn(cleanups, { world: worlds[newer] });
      expect(shared(on.repo), newer).toHaveLength(2);
      await on.said(["start"]);
      const paths = [`${DIRECTORY}/routing.md`, ...OWN];
      const round = read((await on.said(["owed"])).prompt);
      expect(listedUnder(round, "The reviewed commits changed these paths:"), newer).toEqual(paths);
      expect(round, newer).not.toMatch(NOT_OWN);
      expect(round, newer).toContain("-Work of the other branch\n");
      expect(round, newer).not.toContain("The branch changed these files of the workflow");
      await on.said(["round", on.answer("round-1.md", clean(givenRound(round)))]);
      // The module's files differ from the start both shared commits left, and no step is refused over them.
      expect([(await on.run(["gate"])).code, (await on.run(["gate"])).code], newer).toEqual([0, 0]);
      const inspection = read((await on.said(["owed"])).prompt);
      expect(listedUnder(inspection, "The branch changed these paths since it left its base:"), newer).toEqual([`${DIRECTORY}/routing.md`, `${DIRECTORY}/trail/gate.md`, `${DIRECTORY}/trail/rounds/round-1.md`, ...OWN]);
      expect(inspection, newer).not.toMatch(NOT_OWN);
      expect(inspection, newer).not.toContain("The branch changed these values");
      expect(inspection, newer).not.toContain("The branch changed these files of the workflow");
      expect(inspection, newer).not.toContain(SHARED_CONFLICT_LINE);
    }
  }, 60_000);

  it("gives the judgment of the route the branch's own paths alone, with the lines of each (S2)", async () => {
    for (const newer of ORDERS) {
      const on = await commandOn(cleanups, { world: worlds[newer], env: { OWLERY_ROUTE: '{"route":"left","destination":"stop","answered":"2026-11-29"}' } });
      await on.said(["start"]);
      const owed = await on.said(["owed"]);
      expect(owed, newer).toMatchObject({ step: "route" });
      const lines = read(owed.prompt).split("\n");
      expect(lines.filter((line) => /: \d+ added, \d+ removed$/u.test(line)), newer).toEqual(["- `common.txt`: 1 added, 1 removed", "- `feature.txt`: 1 added, 0 removed", "- `taken.txt`: 0 added, 1 removed"]);
      expect(lines.join("\n"), newer).not.toMatch(NOT_OWN);
    }
  }, 60_000);

  it("reads a branch that holds the other work item's commit and a merge of the base, and no commit of its own, as one that holds no build (S2)", async () => {
    for (const newer of ORDERS) {
      const on = await commandOn(cleanups, { world: worlds[newer], env: { OWLERY_ROUTE: '{"route":"left","destination":"stop","answered":"2026-11-29"}' } });
      git(on.repo, "checkout", "--quiet", "-B", BRANCH, "other~1");
      merge(on.repo, "main~1");
      expect(shared(on.repo), newer).toHaveLength(2);
      await on.said(["start"]);
      expect(read((await on.said(["owed"])).prompt), newer).toContain("Nothing is built yet: the branch changed no path outside the work item's directory against `main`.");
    }
  }, 60_000);

  it("starts a fix pass's heavy runs at the first parent of the branch's oldest commit, with the paths its merge of the base brought, and a first phase, its commits among them, where the branch and its base went apart, with none of either shared commit's (S4)", async () => {
    for (const newer of ORDERS) {
      const on = await commandOn(cleanups, { world: worlds[newer] });
      const [one = "", two = ""] = shared(on.repo);
      await findingTo(on, 1);
      const pass = read((await on.said(["owed"])).prompt);
      const since = /^Heavy runs since `([0-9a-f]{8})`, where the branch left its base:$/mu.exec(pass)?.[1] ?? "";
      expect(git(on.repo, "rev-parse", since), newer).toBe(git(on.repo, "rev-parse", "other~1"));
      expect(pass, newer).toContain("its input changed in `base.txt`, `common.txt`, `feature.txt`, `minutes.txt`, `taken.txt`. ");

      const build = await commandOn(cleanups, { world: worlds[newer] });
      for (const [file, text] of Object.entries(framedFiles(planOf([""])))) write(build.repo, `${DIRECTORY}/${file}`, text);
      write(build.repo, `${DIRECTORY}/routing.md`, crafterRouting(BRANCH));
      commitAll(build.repo, "chore: record the frame of the work item");
      const directory = join(build.repo, DIRECTORY);
      const standing = await standingOf(build.repo, directory, head(build.repo), "main", "head");
      const step = stepOwed(standing);
      if (step.is !== "build") throw new Error(`the order owes ${step.is}, and no build`);
      const lists = () => Promise.reject(new Error("the records root names no listing"));
      const { shown } = await buildStage({ worktree: build.repo, branch: BRANCH, directory }, standing, step, { named: "main", commit: null, reads: "main", branch: "main" }, lists);
      const start = /^- The phase starts after: `([0-9a-f]{40})`$/mu.exec(shown)?.[1] ?? "";
      expect(git(build.repo, "show", "-s", "--format=%P", start).trim().split(" ").sort(), newer).toEqual([one, two]);
      expect(git(build.repo, "log", "--first-parent", "--reverse", "--no-merges", "--format=%s", `${start}..HEAD`).trim().split("\n"), newer).toEqual(["feat: greet", "chore: record the frame of the work item"]);
      expect(shown, newer).toContain("feat: greet");
      expect(shown, newer).not.toContain("the other work item's commit");
    }
  }, 60_000);

  it("reads from the one commit `git merge-base` prints where git makes no merge of the two, as one older than 2.38 makes none (S5a)", async () => {
    for (const [newer, brought] of [["other", ["base.txt", "minutes.txt"]], ["base", ["agentory/threads/1-other/routing.md"]]] as const) {
      const on = await commandOn(cleanups, { world: worlds[newer] });
      const bin = join(on.folder, "older-git");
      mkdirSync(bin);
      const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
      standIn(join(bin, "git"), ['for a in "$@"; do [ "$a" = "--write-tree" ] && { echo "error: unknown option" >&2; exit 129; }; done', `exec '${real}' "$@"`].join("\n"));
      await withEnvironment({ PATH: `${bin}:${process.env.PATH ?? ""}` }, async () => {
        await on.said(["start"]);
        const round = read((await on.said(["owed"])).prompt);
        const paths = listedUnder(round, "The reviewed commits changed these paths:");
        expect(paths, newer).toEqual(expect.arrayContaining([...brought, "common.txt", "feature.txt"]));
        const printed = git(on.repo, "merge-base", "main", "HEAD").trim();
        expect(paths, newer).toEqual(git(on.repo, "diff", "--name-only", printed, "HEAD").trim().split("\n"));
      });
    }
  }, 60_000);
});

describe("a branch whose two shared commits conflict with each other", () => {
  const taken = "# The guide of mine, by the other work item\n";
  /**
   * Both write `clash.txt`, the workflow's guide and `lint`'s command. The
   * other work item writes the binary file `kept.bin` and one in the
   * workflow's folder, and the base another of each, so git's merge holds the
   * other work item's side whole. The branch holds a command of its own and
   * the other work item's side of the rest, so no diff from that merge names
   * the binary files.
   */
  const clash = (lint: string): Clash => ({
    other: (repo) => {
      write(repo, "clash.txt", nine("one, by the other work item", "nine"));
      write(repo, "kept.bin", "\0other");
      write(repo, PICTURE, "\0other");
    },
    base: (repo) => {
      write(repo, "clash.txt", nine("one, by the base", "nine"));
      write(repo, "kept.bin", "\0base");
      write(repo, PICTURE, "\0base");
      write(repo, GUIDE, "# The guide of mine, by the base\n");
      write(repo, CONFIG, configOf("true base", ["*.txt"]));
    },
    resolved: (repo) => {
      write(repo, "clash.txt", nine("one, by the other work item", "nine"));
      write(repo, "kept.bin", "\0other");
      write(repo, PICTURE, "\0other");
      write(repo, GUIDE, taken);
      write(repo, CONFIG, configOf(lint, ["*.txt"]));
    },
  });
  const third = world(sharedWorld("base", clash("true third")));
  const others = world(sharedWorld("other", clash("true other")));

  /** The prompts of round 1 and of the first inspection. */
  const promptsOf = async (made: typeof third) => {
    const on = await commandOn(cleanups, { world: made });
    await on.said(["start"]);
    const round = read((await on.said(["owed"])).prompt);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(round)))]);
    await on.said(["gate"]);
    await on.said(["gate"]);
    return { repo: on.repo, prompts: [round, read((await on.said(["owed"])).prompt)] };
  };
  const CLASHING = [CONFIG, GUIDE, PICTURE, "clash.txt", "kept.bin"];

  it("has the prompt of round 1 and of the first inspection name each path at which they conflict among the changed ones, a binary file whose side the branch kept among them, and say that the shared commits conflict there (S5a)", async () => {
    const { prompts } = await promptsOf(third);
    for (const prompt of prompts) {
      expect(listedUnder(prompt, "hanged these paths")).toEqual(expect.arrayContaining(CLASHING));
      expect(listedUnder(prompt, SHARED_CONFLICT_LINE).slice(0, -1).sort()).toEqual(CLASHING);
      expect(listedUnder(prompt, "The branch changed these files of the workflow `mine`")).toEqual([GUIDE, PICTURE]);
    }
  }, 60_000);

  it("names in a verifying round's prompt, whose diff starts at the last round's target, the files of the workflow alone at which they conflict, and gives the judgment of the route a path the branch's side was kept at with no line changed (S5a)", async () => {
    const on = await commandOn(cleanups, { world: third });
    await findingTo(on, 1);
    await on.said(["fix-pass", closesFixed(on, 1), "--by", "the session"]);
    const owed = await on.said(["owed"]);
    expect(owed).toMatchObject({ step: "round", round: 2 });
    expect(read(owed.prompt)).toContain([SHARED_CONFLICT_LINE, `- \`${GUIDE}\``, `- \`${PICTURE}\``, "What the branch changed since it left its base is read from git's own merge of those commits, which at such a path holds git's conflict marks, or one side whole. So each counts among the changed paths whether or not the branch wrote there, and a diff from that merge can show the marks as removed lines, or no change at all. Read the file as the branch holds it, and against its base.", ""].join("\n"));
    const left = await commandOn(cleanups, { world: third, env: { OWLERY_ROUTE: '{"route":"left","destination":"stop","answered":"2026-11-29"}' } });
    await left.said(["start"]);
    expect(read((await left.said(["owed"])).prompt)).toContain("\n- `kept.bin`: 0 added, 0 removed\n");
  }, 60_000);

  it("names a value a check runs in the inspection's prompt with the value at each shared commit where the branch's differs from both, and names none where the branch holds that of one of them (S3)", async () => {
    const own = await promptsOf(third);
    const was = (commit: string): string => `\`"${/^true \w+/mu.exec((JSON.parse(git(own.repo, "show", `${commit}:${CONFIG}`)) as { "Heavy commands": { lint: string } })["Heavy commands"].lint)?.[0] ?? ""}"\` at \`${commit.slice(0, 7)}\``;
    const [one = "", two = ""] = shared(own.repo);
    expect(own.prompts[1]).toContain(`\n- The check \`lint\`, \`lint\` of \`Heavy commands\`: ${was(one)} and ${was(two)}, the commits it last shared with its base, which conflict in that file, \`"true third"\` at your target\n`);
    expect([was(one), was(two)].map((said) => said.split(" at ")[0]).sort()).toEqual(['`"true base"`', '`"true other"`']);
    expect((await promptsOf(others)).prompts[1]).not.toContain("The branch changed these values");
  }, 60_000);
});
