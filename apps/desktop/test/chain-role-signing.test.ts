// layer: daemon
// What the daemon's chain tells of a role's unsigned commits where git's
// settings sign commits (#2008): one heavy decision on the work item, in the
// record commit of the first stage that leaves such a commit, whether the
// stage finished, failed, was cut by the daemon's end or stopped on a
// repository it left in the worktree (#470), and a commit the person made
// after such a stop is not told of. Which commits count, when there is nothing to tell, and
// what a record that holds the decision already comes to, are
// `role-signing.test.ts`'s. Each case runs a
// fix pass or a build of a crafter on the fake adapter in a temporary repository with
// real git, whose own config signs with an SSH key the case made. The
// crafter's git takes the settings a role's launch gives. No case starts an
// agent.
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { UNSIGNED_DECIDED, UNSIGNED_GROUNDS, UNSIGNED_HEAVY, signingOff } from "../src/daemon/role-signing";
import { type CrafterWork, builds, closesBlock, fixes, framedForBuild, givenFix, linedRecord, planOf, roundRecord } from "./chain-roles";
import { type Cleanups, DIRECTORY, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { CUTS, type Cut, DECISIONS, cutStages, ended, recorded, under } from "./cut-stages";
import { ready } from "./planted-repositories";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { withEnvironment } from "./with-environment";

// A suite run inside a role session inherits the settings that turn signing off, and the daemon of a case reads this process's environment.
const inherited = Object.entries(process.env).filter(([name]) => /^GIT_CONFIG_(?:COUNT|KEY_\d+|VALUE_\d+)$/u.test(name));
beforeAll(() => inherited.forEach(([name]) => delete process.env[name]));
afterAll(() => inherited.forEach(([name, value]) => (process.env[name] = value)));

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo } = cutStages(cleanups, []);
const { subject: PASS } = CUTS["fix-pass"];
/** The subject of the commit that records what a failed stage changed. */
const FAILED = "chore: record what a failed stage changed on the machine";

const passes = (crafter: CrafterWork, more: Partial<Cut["given"]> = {}): Cut => ({ ...CUTS["fix-pass"], given: { crafter, ...more } });
/** What a crafter's session does in its worktree, with the git settings a role's launch gives its commands. */
const asRole = <T>(work: () => T): T => withEnvironment(signingOff(), work);

/** Turns signing on in the repository's own config, with a key made beside its git folder, in place of the `commit.gpgsign = false` each temporary repository holds. */
function signs(worktree: string): void {
  const folder = git(worktree, "rev-parse", "--path-format=absolute", "--git-common-dir").trim();
  const key = join(folder, "..", "..", "sign");
  execFileSync("ssh-keygen", ["-q", "-t", "ed25519", "-N", "", "-C", "test@owlery.invalid", "-f", key]);
  for (const [name, value] of [["gpg.format", "ssh"], ["user.signingkey", `${key}.pub`], ["commit.gpgsign", "true"]] as const) git(worktree, "config", name, value);
}

/** The decisions of the head's record that tell of the unsigned commits. */
const told = (worktree: string) => recorded(worktree).decisions.filter(({ decided }) => decided === UNSIGNED_DECIDED);
/** The decisions of the kind `local` the head's record holds, and none where the head holds no record. */
const locals = (worktree: string): string[] => (git(worktree, "ls-files", "--", DECISIONS) === "" ? [] : recorded(worktree).decisions.filter(({ kind }) => kind === "local").map(({ decided }) => decided));
/** Whether the commit's header holds a signature. */
const signed = (worktree: string, commit: string): boolean => /^gpgsig /mu.test(git(worktree, "cat-file", "commit", commit).split("\n\n")[0] ?? "");
/** Whether the one commit under a subject holds a record that tells of them. */
const tells = (worktree: string, subject: string): boolean => {
  const [commit = "", ...more] = under(worktree, subject);
  return more.length === 0 && git(worktree, "show", `${commit}:${DECISIONS}`).includes(UNSIGNED_DECIDED);
};
/** The work item framed for a build of one phase, on a route with no review and no inspection. */
const straight: NonNullable<Cut["from"]> = (item) => {
  framedForBuild(item, planOf([""]));
  const file = `${DIRECTORY}/routing.md`;
  const rows = readFileSync(join(item.worktree, file), "utf8").replace(/^\| (?:Review|Inspection) \|.*\n/gmu, "");
  write(item.worktree, file, rows.replace("| Destination |", "| Review | straight to the PR |\n| Inspection | none |\n| Destination |"));
  commitAll(item.worktree, "chore: declare the work item's routing");
};
/** Commits a gitlink of a repository planted in the worktree, as a command of a stage could. */
const library = (planted: ReturnType<typeof ready>, cwd: string): void => {
  planted.enters(cwd, "vendor/x", planted.plants(cwd, "vendor/x"));
  git(cwd, "commit", "--quiet", "-m", "chore: a library");
};
/** Takes that repository and its gitlink out, as a person would. */
const takesOut = (worktree: string): void => {
  rmSync(join(worktree, "vendor"), { recursive: true });
  git(worktree, "update-index", "--force-remove", "vendor/x");
  git(worktree, "commit", "--quiet", "-m", "chore: no library");
};
const holdsRecord = (worktree: string, commit: string): boolean => git(worktree, "show", "--format=", "--name-only", commit).split("\n").includes(DECISIONS);

/** A proofer that finds one fault in round 1 and another in round 2, so two fix passes run. */
const twoRounds = (given: { round: number; heading: string; target: string }): string =>
  given.round === 1 ? linedRecord(given.heading, given.target, [1]) : given.round === 2 ? linedRecord(given.heading, given.target, [1], { confirms: ["round-1#1"] }) : roundRecord(given.heading, given.target, [], ["round-2#1"]);

describe("a role's unsigned commits in a repository whose settings sign (#2008)", () => {
  it("are told in one heavy decision of the first such stage's own commit, which git signs, and the next stage's commit tells them no more (S7, S8, S10)", async () => {
    const { c, worktree, runDir, made: { base }, starts } = await upTo(passes((cwd, prompt) => asRole(() => fixes(cwd, prompt)), { proofer: twoRounds }), { before: signs });
    // What Owlery read before the first such stage is kept until the commit that tells of it stands, so an end of the daemon before that loses nothing.
    const kept = join(base, "kept-at-the-commit");
    standIn(join(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim(), "commit-msg"), `if head -n 1 "$1" | grep -qx "${PASS}"; then ls '${join(runDir, "run-files")}' > '${kept}'; fi\nexit 0`);
    await starts();
    expect((await ended(c)).state).toBe("rested");
    const [first = ""] = under(worktree, PASS);
    const [second = ""] = under(worktree, "chore: record the fix pass of round 2");
    const made = under(worktree, "fix: end the greeting");
    expect([made.length, made.map((commit) => signed(worktree, commit)), [first, second].map((commit) => signed(worktree, commit))]).toEqual([2, [false, false], [true, true]]);
    expect([holdsRecord(worktree, first), readFileSync(kept, "utf8")]).toEqual([true, "1.json\n"]);
    expect(told(worktree)).toEqual([expect.objectContaining({ kind: "local", by: "owlery", heavy: UNSIGNED_HEAVY, grounds: UNSIGNED_GROUNDS, state: { is: "decided" } })]);
    expect(`${UNSIGNED_DECIDED} ${UNSIGNED_HEAVY}`).toBe("The commits the chain's agents make on this branch are not signed, though git is set to sign commits here. The commits Owlery itself makes are signed by your git. No later commit adds a signature to one of these, and a rule that requires signed commits refuses them. Reversing this decision signs none of them, since no agent of the chain holds your key. Where such a rule stands, signing them yourself, which gives each a new id, or changing the rule is up to you.");
    expect(await c.until(() => c.workItem(1)?.decisions?.find(({ says }) => says === UNSIGNED_DECIDED))).toMatchObject({ kind: "local", heavy: UNSIGNED_HEAVY });
  });

  it("are told in a failed stage's own commit, and not once more by the stage that runs again under the next daemon (S7, S8)", async () => {
    let ran = 0;
    const crafter: CrafterWork = (cwd, prompt) =>
      asRole(() => {
        ran += 1;
        // The first session leaves a file in the way of the stage's commit.
        if (ran === 1) write(cwd, "loose.txt", "loose\n");
        return fixes(cwd, prompt);
      });
    const { c, d, worktree, starts, next } = await upTo(passes(crafter), { before: signs });
    await starts();
    expect((await c.chain(1, "stopped")).stages.at(-1)).toMatchObject({ kind: "fix-pass", state: "failed" });
    expect(commitsAfterMain(worktree).at(-1)).toMatchObject({ subject: FAILED, paths: [DECISIONS] });
    expect([told(worktree).length, signed(worktree, head(worktree))]).toEqual([1, true]);
    await d.close();
    rmSync(join(worktree, "loose.txt"));
    const again = await next();
    expect(await again.c.startChain(1)).toBe("done");
    expect((await ended(again.c)).state).toBe("rested");
    expect([ran, under(worktree, PASS).length, locals(worktree)]).toEqual([2, 1, [UNSIGNED_DECIDED]]);
  });

  it("are told by the stage that runs after one the daemon's end cut, where the cut session made the commit and the next one makes none (S7, S12)", async () => {
    let made = (): void => {};
    const making = new Promise<void>((resolve) => (made = resolve));
    let ran = 0;
    const crafter: CrafterWork = async (cwd, prompt) => {
      ran += 1;
      if (ran > 1) return givenFix(prompt).open.map((finding) => closesBlock(finding, "rejected")).join("\n");
      asRole(() => fixes(cwd, prompt));
      made();
      await new Promise(() => {});
    };
    const { d, worktree, starts, next } = await upTo(passes(crafter), { before: signs });
    await starts();
    await making;
    await d.close();
    const again = await next();
    // The next daemon reads the cut chain as stopped before it starts it again.
    await again.c.chain(1, "rested");
    expect([ran, under(worktree, "fix: end the greeting").length, told(worktree).length, status(worktree)]).toEqual([2, 1, 1, []]);
  });

  it("are told in the stage's own commit once the person continued, where the stage left a repository Owlery has no record of (#470)", async () => {
    const planted = ready(cleanups);
    let ran = 0;
    const crafter: CrafterWork = (cwd, prompt) =>
      asRole(() => {
        ran += 1;
        const answer = fixes(cwd, prompt);
        library(planted, cwd);
        return answer;
      });
    const { c, worktree, starts } = await upTo(passes(crafter), { before: signs });
    await starts();
    expect((await c.chain(1, "stopped")).says).toContain("`vendor/x` in the worktree");
    expect([under(worktree, PASS), planted.ran()]).toEqual([[], false]);
    takesOut(worktree);
    expect(await c.startChain(1)).toBe("done");
    await c.chain(1, "rested");
    expect([ran, tells(worktree, PASS), told(worktree).length, planted.ran()]).toEqual([1, true, 1, false]);
  });

  it("are told in a build's own commit on a route with no review and no inspection, where no session runs after such a stop (#470)", async () => {
    const planted = ready(cleanups);
    const crafter: CrafterWork = (cwd, prompt) =>
      asRole(() => {
        const answer = builds(cwd, prompt);
        library(planted, cwd);
        return answer;
      });
    const BUILD = "chore: record phase 1 of the build";
    const { c, worktree, starts } = await upTo(
      { is: "build", given: { crafter }, subject: BUILD, record: "", then: [], from: straight },
      { before: signs },
    );
    await starts();
    expect((await c.chain(1, "stopped")).says).toContain("`vendor/x` in the worktree");
    takesOut(worktree);
    expect(await c.startChain(1)).toBe("done");
    const chain = await c.chain(1, "rested");
    expect([chain.stages.map(({ kind }) => kind), tells(worktree, BUILD), told(worktree).length, planted.ran()]).toEqual([["build"], true, 1, false]);
  });

  it("are not told of a commit the person made unsigned after such a stop, where no agent committed (#470)", async () => {
    const planted = ready(cleanups);
    let ran = 0;
    const crafter: CrafterWork = (cwd, prompt) => {
      if ((ran += 1) === 1) planted.plants(cwd, "vendor/x");
      return givenFix(prompt).open.map((finding) => closesBlock(finding, "rejected")).join("\n");
    };
    const { c, worktree, starts } = await upTo(passes(crafter), { before: signs });
    await starts();
    expect((await c.chain(1, "stopped")).says).toContain("`vendor/x` in the worktree");
    rmSync(join(worktree, "vendor"), { recursive: true });
    git(worktree, "-c", "commit.gpgsign=false", "commit", "--quiet", "--allow-empty", "-m", "chore: the person's own");
    expect(await c.startChain(1)).toBe("done");
    await c.chain(1, "rested");
    expect([ran, under(worktree, "chore: the person's own").length, locals(worktree)]).toEqual([2, 1, []]);
  });
});
