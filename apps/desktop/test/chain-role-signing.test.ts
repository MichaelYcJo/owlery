// layer: daemon
// What the daemon's chain tells of a role's unsigned commits where git's
// settings sign commits (#2008): one heavy decision on the work item, in the
// record commit of the first stage that leaves such a commit, whether the
// stage finished, failed or was cut by the daemon's end, and none where there
// is nothing to tell. Which commits count, and what a record that holds the
// decision already comes to, are `role-signing.test.ts`'s. Each case runs a
// fix pass of a crafter on the fake adapter in a temporary repository with
// real git, whose own config signs with an SSH key the case made. The
// crafter's git takes the settings a role's launch gives. No case starts an
// agent.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { UNSIGNED_DECIDED, UNSIGNED_GROUNDS, UNSIGNED_HEAVY, signingOff } from "../src/daemon/role-signing";
import { type CrafterWork, closesBlock, fixes, givenFix, linedRecord, roundRecord } from "./chain-roles";
import { type Cleanups, commitsAfterMain, head, status, write } from "./chain-work-item";
import { CUTS, type Cut, DECISIONS, cutStages, ended, recorded, under } from "./cut-stages";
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
    expect(`${UNSIGNED_DECIDED} ${UNSIGNED_HEAVY}`).toBe("The commits a role session makes on this branch are not signed, though git's settings here sign commits. Owlery's own commits on it are signed by your git. No later commit adds a signature to one of these, and a rule that requires signed commits refuses them.");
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

  it.each([
    ["the settings do not sign", () => undefined, fixes],
    ["the stage's session made no commit", signs, (_cwd: string, prompt: string) => givenFix(prompt).open.map((finding) => closesBlock(finding, "rejected")).join("\n")],
  ] as const)("are not told where %s, and the stage finishes (S9)", async (_why, before, work) => {
    const { c, worktree, starts } = await upTo(passes((cwd, prompt) => asRole(() => work(cwd, prompt))), { before });
    await starts();
    expect((await ended(c)).state).toBe("rested");
    expect([under(worktree, PASS).length, locals(worktree)]).toEqual([1, []]);
  });

  it("are not told where git cannot read the setting, and the stage finishes (S9)", async () => {
    const { c, worktree, made, starts } = await upTo(passes((cwd, prompt) => asRole(() => fixes(cwd, prompt))), { before: signs });
    const bin = join(made.base, "failing-bin");
    const asked = join(made.base, "asked");
    mkdirSync(bin);
    const path = process.env.PATH ?? "";
    standIn(join(bin, "git"), `case "$*" in "config --type=bool "*commit.gpgsign) echo asked > '${asked}'; echo "fatal: the config does not read" >&2; exit 128;; esac\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => void (process.env.PATH = path));
    await starts();
    expect((await ended(c)).state).toBe("rested");
    rmSync(asked);
    expect([under(worktree, PASS).length, locals(worktree)]).toEqual([1, []]);
  });
});
